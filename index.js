"use strict";

module.exports = {
  meta: {
    name: "eslint-plugin-no-await-async-call-assignment",
    version: "1.0.0"
  },
  rules: {
    "no-await-async-call-assignment": require("./rules/no-await-async-call-assignment")
  }
};
