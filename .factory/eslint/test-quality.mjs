// Test-quality rules shared by both apps' ESLint configs (applied to test files only).
// Each rule bans a pattern that lets a test pass while proving nothing. Agents now write most
// new tests, and the test-modification rule (CHARTER.md section 3) only protects existing ones.
// This file is load-bearing (.factory/**): an agent may not loosen it on its own.

const EXPECT = "callee.object.callee.name='expect'";

export const testQualityRules = {
  "no-restricted-syntax": [
    "error",
    {
      selector:
        "MemberExpression[property.name='only'][object.name=/^(it|test|describe)$/], MemberExpression[property.name='only'][object.property.name='describe']",
      message: "A focused test (.only) silently skips every other test in the file. Remove .only.",
    },
    {
      selector: `CallExpression[callee.property.name=/^(toBe|toEqual|toStrictEqual)$/][${EXPECT}][callee.object.arguments.0.type='Literal'][arguments.0.type='Literal']`,
      message: "This compares two literals, so it can never fail. Assert on a value the code under test produced.",
    },
    {
      selector: `CallExpression[callee.property.name=/^(toBeTruthy|toBeFalsy|toBeDefined|toBeUndefined|toBeNull)$/][${EXPECT}][callee.object.arguments.0.type='Literal']`,
      message: "This asserts on a literal, so it can never fail. Assert on a value the code under test produced.",
    },
    {
      selector: "CatchClause > BlockStatement[body.length=1] > ReturnStatement[argument=null]",
      message:
        "`catch { return; }` turns a real failure into a pass. Re-throw unless you check for a specific, expected error.",
    },
    {
      selector: "CatchClause > BlockStatement[body.length=0]",
      message:
        "An empty catch turns a real failure into a pass. Re-throw unless you check for a specific, expected error.",
    },
  ],
};
