# eslint-plugin-no-await-async-call-assignment

> **Note**: This is a fork and significant rewrite of [eslint-plugin-no-await-async-call](https://github.com/christensson/eslint-plugin-no-await-async-call), updated for ESLint v9 and TypeScript ESLint. Now only including one rule.

Enforces that async function calls assigned to variables are properly awaited that `@typescript-eslint` will not handle (see [this issue](https://github.com/typescript-eslint/typescript-eslint/issues/3359) and [this issue](https://github.com/typescript-eslint/typescript-eslint/issues/10822) and probably more)

To enforce awaiting on async function calls not assigning to a variable, the `@typescript-eslint/no-floating-promises` rule works fine for that.

## Installation

```bash
npm install eslint-plugin-no-await-async-call-assignment --save-dev
npm install @typescript-eslint/parser --save-dev
```

## Requirements

- TypeScript ESLint parser (`@typescript-eslint/parser`)
- TypeScript project with `tsconfig.json`
- ESLint 9.0+

## Usage

### Flat Config Format (ESLint 9+)

```js
// eslint.config.js
import noAwaitAsyncCallAssignment from 'eslint-plugin-no-await-async-call-assignment';

export default [
  {
    languageOptions: {
      parser: '@typescript-eslint/parser',
      parserOptions: {
        project: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'no-await-async-call-assignment': noAwaitAsyncCallAssignment
    },
    rules: {
      'no-await-async-call-assignment/no-await-async-call-assignment': 'error'
    }
  }
];
```

### Legacy .eslintrc Format

```js
{
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "project": true
  },
  "plugins": ["no-await-async-call-assignment"],
  "rules": {
    "no-await-async-call-assignment/no-await-async-call-assignment": "error"
  }
}
```

## Rules

### no-await-async-call-assignment

This rule enforces that async function calls assigned to variables are properly awaited to prevent accidentally storing Promise objects instead of their resolved values.

```ts
// utils.ts
export async function fetchData() {
  return fetch('/api/data');
}

// main.ts
import { fetchData } from './utils';

// ❌ Invalid - assignment without await  
async function main() {
  const data = fetchData(); // Error: Call to async function without await on assignment
}

// ✅ Valid - assignment with await
async function main() {
  const data = await fetchData();
}

// ✅ Valid - non-assignment calls are ignored by this rule
async function main() {
  fetchData(); // This rule doesn't check non-assignment calls
  await updateData(); // Also valid
}
```

## Recommended Setup

For comprehensive async/await enforcement, combine this plugin with the standard TypeScript ESLint rule:

```js
export default [
  {
    // ... other config
    rules: {
      '@typescript-eslint/no-floating-promises': 'error', // Catches all unawaited async calls
      'no-await-async-call-assignment/no-await-async-call-assignment': 'error' // Specifically for assignments
    }
  }
];
```
