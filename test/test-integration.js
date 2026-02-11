// Test that the plugin works correctly when imported as a package
const plugin = require('../index.js');
const { basicAssignmentTestCases, crossFileAssignmentTestCases } = require('./no-await-async-call.js');
const { RuleTester } = require("@typescript-eslint/rule-tester");

// Set up test framework functions for RuleTester
RuleTester.afterAll = () => {};
RuleTester.it = (text, fn) => {
  try {
    fn();
  } catch (error) {
    console.error(`Integration test failed: ${text}`);
    console.error(error);
    return false;
  }
  return true;
};
RuleTester.itOnly = RuleTester.it;
RuleTester.describe = (text, fn) => fn();

async function testPluginWithCrossFileDetection() {
  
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

  let success = true;
  
  try {
    // Test basic assignment rule scenarios
    ruleTester.run("no-await-async-call-assignment-basic-integration", plugin.rules["no-await-async-call-assignment"], basicAssignmentTestCases);
    
    // Test cross-file assignment detection
    ruleTester.run("no-await-async-call-assignment-cross-file-integration", plugin.rules["no-await-async-call-assignment"], crossFileAssignmentTestCases);
    
  } catch (error) {
    console.error("Integration test failed:", error.message);
    success = false;
  }
  
  return success;
}

testPluginWithCrossFileDetection().then(success => {
  if (success) {
    console.log("Integration tests passed");
  } else {
    console.log("Integration tests failed");
    process.exit(1);
  }
}).catch(err => {
  console.error("Integration tests error:", err);
  process.exit(1);
});