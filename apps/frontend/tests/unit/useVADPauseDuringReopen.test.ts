// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// FQ-86 (#86): a Pause that makes an in-flight reopen stale puts hearing (and hearingAttempt)
// back to what they were before that Resume, so a deliberate pause never leaves "starting"
// behind (the page would show the "can't hear you" alert after 10 s), and the next Resume moves
// hearing to "starting" again, which is what restarts the page's 10 s deadline.
// vad-web is mocked; its start() calls the hook's resumeStream on a resume, as vad-web's does.

vi.mock("@ricky0123/vad-web", () => ({ MicVAD: { new: vi.fn() } }));

import { MicVAD } from "@ricky0123/vad-web";
import { useVAD } from "../../hooks/useVAD";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Api = ReturnType<typeof useVAD>;
type Options = { resumeStream: (s: MediaStream) => Promise<MediaStream> };

const newMock = MicVAD.new as unknown as ReturnType<typeof vi.fn>;
const gum = vi.fn();

function stream(): MediaStream {
  const track = { stop: vi.fn(), label: "Mic" };
  return { getTracks: () => [track], getAudioTracks: () => [track] } as unknown as MediaStream;
}

let root: Root | null = null;
let api: Api;
// Every hearing value the hook rendered, in order, so a test can see a transition the page reacts to.
let rendered: string[];

function mount(): void {
  function Harness() {
    api = useVAD({ sendMessage: () => {}, aiSpeaking: false });
    if (rendered[rendered.length - 1] !== api.hearing) rendered.push(api.hearing);
    return null;
  }
  root = createRoot(document.createElement("div"));
  act(() => root!.render(createElement(Harness)));
}

async function startReady(): Promise<void> {
  let started = false;
  const hook: { options?: Options } = {};
  const vad = {
    start: vi.fn(() => {
      if (!started) { started = true; return Promise.resolve(); }
      return hook.options!.resumeStream(stream());
    }),
    pause: vi.fn(() => Promise.resolve()),
    destroy: vi.fn(() => Promise.resolve()),
  };
  newMock.mockResolvedValue(vad);
  mount();
  await act(() => api.startMic());
  hook.options = newMock.mock.calls[0][0] as Options;
  expect(api.hearing).toBe("ready");
}

async function flush(): Promise<void> {
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
}

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const hang = () => new Promise<MediaStream>(() => {});

beforeEach(() => {
  rendered = [];
  newMock.mockReset();
  gum.mockReset();
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: gum, enumerateDevices: vi.fn(async () => []) }, configurable: true });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  if (root) act(() => root!.unmount());
  root = null;
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("useVAD Pause during a reopen", () => {
  it('a Pause while the reopen is pending does not leave hearing "starting"', async () => {
    await startReady();
    gum.mockReturnValueOnce(hang());
    act(() => api.pauseMic());
    act(() => api.resumeMic());
    await flush();
    expect(api.hearing).toBe("starting");
    act(() => api.pauseMic());
    await flush();
    expect(api.hearing).toBe("ready");
    expect(api.hearingAttempt).toBe("start");
  });

  it('the next Resume goes through "starting" again, so the page restarts its deadline', async () => {
    await startReady();
    gum.mockReturnValueOnce(hang()).mockReturnValueOnce(hang());
    act(() => api.pauseMic());
    act(() => api.resumeMic());
    await flush();
    act(() => api.pauseMic());
    await flush();
    act(() => api.resumeMic());
    await flush();
    expect(api.hearing).toBe("starting");
    expect(api.hearingAttempt).toBe("resume");
    // ... starting (first reopen), ready (put back by the Pause), starting (second reopen)
    expect(rendered.slice(-3)).toEqual(["starting", "ready", "starting"]);
  });

  it("after a failed reopen, a Pause during the next reopen puts back the failure, not ready", async () => {
    await startReady();
    gum.mockRejectedValueOnce(Object.assign(new Error("busy"), { name: "NotReadableError" })).mockReturnValueOnce(hang());
    act(() => api.pauseMic());
    act(() => api.resumeMic());
    await flush();
    expect(api.hearing).toBe("failed");
    act(() => api.pauseMic());
    act(() => api.resumeMic());
    await flush();
    expect(api.hearing).toBe("starting");
    act(() => api.pauseMic());
    await flush();
    expect(api.hearing).toBe("failed");
    expect(api.hearingAttempt).toBe("resume");
  });

  it("a Resume right after a failed reopen, before React renders it, still puts back the failure", async () => {
    await startReady();
    const first = deferred<MediaStream>();
    gum.mockReturnValueOnce(first.promise).mockReturnValueOnce(hang());
    act(() => api.pauseMic());
    act(() => api.resumeMic());
    expect(api.hearing).toBe("starting");
    // One act: the failure, a Pause and a Resume all happen before the next render.
    const latest = api;
    await act(async () => {
      first.reject(Object.assign(new Error("busy"), { name: "NotReadableError" }));
      await new Promise((r) => setTimeout(r, 0));
      latest.pauseMic();
      latest.resumeMic();
    });
    expect(api.hearing).toBe("starting");
    act(() => api.pauseMic());
    expect(api.hearing).toBe("failed");
  });

  it("a Pause after a reopen has finished changes nothing (as before)", async () => {
    await startReady();
    gum.mockResolvedValueOnce(stream());
    act(() => api.pauseMic());
    act(() => api.resumeMic());
    await flush();
    expect(api.hearing).toBe("ready");
    const before = rendered.length;
    act(() => api.pauseMic());
    await flush();
    expect(api.hearing).toBe("ready");
    expect(api.hearingAttempt).toBe("resume");
    expect(rendered.length).toBe(before);
  });
});
