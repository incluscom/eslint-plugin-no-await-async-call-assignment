// External functions for cross-file testing
// This file provides async and sync functions to test cross-file detection

/**
 * An async function that returns a Promise
 */
async function externalAsyncFunction() {
  return "async result";
}

/**
 * A regular sync function
 */
function regularFunction() {
  return "sync result";
}

/**
 * Another async function for additional testing
 */
async function anotherAsyncFunction() {
  await new Promise(resolve => setTimeout(resolve, 100));
  return "another async result";
}

module.exports = {
  externalAsyncFunction,
  regularFunction,
  anotherAsyncFunction
};