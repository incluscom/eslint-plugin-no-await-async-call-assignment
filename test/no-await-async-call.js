"use strict";

const assignmentRule = require("../rules/no-await-async-call-assignment");
const { RuleTester } = require("@typescript-eslint/rule-tester");

// Set up test framework functions for RuleTester
RuleTester.afterAll = () => {
  // cleanup after all tests
};

RuleTester.it = (text, fn) => {
  try {
    fn();
  } catch (error) {
    console.error(`Test failed: ${text}`);
    console.error(error);
    process.exit(1);
  }
};

RuleTester.itOnly = (text, fn) => {
  RuleTester.it(text, fn);
};

RuleTester.describe = (text, fn) => {
  fn();
};

// TypeScript ESLint RuleTester with type information
const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      projectService: {
        allowDefaultProject: ['*.ts*', '*.js*'],
      },
      tsconfigRootDir: __dirname,
    },
  },
});

const errors = [{messageId: "missingAwaitAssignment"}];

// Exported test cases for reuse in integration tests
// Basic assignment test cases
const basicAssignmentTestCases = {
  valid: [
    // Properly awaited assignment
    { 
      code: "async function asyncFunc() {}; async function caller() {const result = await asyncFunc()}", 
      filename: "test.ts"
    },
    // Non-assignment calls are ignored by this rule
    { 
      code: "async function asyncFunc() {}; async function caller() {asyncFunc()}", 
      filename: "test.ts"
    },
    // Non-async function assignments are fine
    { 
      code: "function syncFunc() {}; function caller() {const result = syncFunc()}", 
      filename: "test.ts"
    },
    // Awaited class method assignments
    { 
      code: "class TestClass { async asyncMethod() {} async caller() {const result = await this.asyncMethod()} }", 
      filename: "test.ts" 
    },
  ],

  invalid: [
    // Basic assignment without await
    { 
      code: "async function asyncFunc() {}; async function caller() {const result = asyncFunc()}", 
      filename: "test.ts",
      errors 
    },
    // Variable assignment without await
    { 
      code: "let asyncFunc = async function() {}; async function caller() {const result = asyncFunc()}", 
      filename: "test.ts",
      errors 
    },
    // Arrow function assignment without await
    { 
      code: "let asyncFunc = async () => {}; async function caller() {const result = asyncFunc()}", 
      filename: "test.ts",
      errors 
    },
    // Class method assignment without await
    { 
      code: `class TestClass {
        async asyncMethod() {}
        async caller() {
            const result = this.asyncMethod();
        }
      }`,
      filename: "test.ts",
      errors
    },
    // Static method assignment without await
    { 
      code: `class TestClass {
        static async asyncMethod() {}
        async caller() {
            const result = TestClass.asyncMethod();
        }
      }`,
      filename: "test.ts",
      errors
    },
  ]
};

const crossFileAssignmentTestCases = {
  valid: [
    // Properly awaited cross-file assignment
    {
      code: `
        import { externalAsyncFunction, regularFunction } from './javascript-external.js';
        async function testCaller() {
          const result = await externalAsyncFunction(); // Should be fine - awaited assignment
          const config = regularFunction(); // Should be fine - sync function assignment
        }
      `,
      filename: "assignment-valid.ts"
    },
    // Non-assignment calls are ignored by this rule
    {
      code: `
        import { externalAsyncFunction } from './javascript-external.js';
        async function testCaller() {
          externalAsyncFunction(); // Fine - this rule only checks assignments
        }
      `,
      filename: "assignment-valid-2.ts"
    },
  ],
  
  invalid: [
    // Cross-file assignment without await
    {
      code: `
        import { externalAsyncFunction } from './typescript-external.ts';
        async function testCaller() {
          const userPromise = externalAsyncFunction(); // Should trigger assignment error
        }
      `,
      filename: "assignment-invalid.ts",
      errors: [{ messageId: "missingAwaitAssignment" }]
    },
    // Multiple assignments, some without await
    {
      code: `
        import { externalAsyncFunction } from './typescript-external.ts';
        async function testCaller() {
          const user = await externalAsyncFunction(); // OK
          const savePromise = externalAsyncFunction(); // Should trigger assignment error
        }
      `,
      filename: "mixed-assignment-invalid.ts",
      errors: [{ messageId: "missingAwaitAssignment" }]
    }
  ]
};

// Test basic assignment scenarios
ruleTester.run("no-await-async-call-assignment-basic", assignmentRule, basicAssignmentTestCases);

// Test cross-file assignment detection  
ruleTester.run("no-await-async-call-assignment-cross-file", assignmentRule, crossFileAssignmentTestCases);

console.log("All tests passed");

// Export test cases for reuse in integration tests
module.exports = {
  basicAssignmentTestCases,
  crossFileAssignmentTestCases
};