"use strict";

const { ESLintUtils } = require("@typescript-eslint/utils");

const createRule = ESLintUtils.RuleCreator(
  name => `https://github.com/christensson/eslint-plugin-no-await-async-call/blob/main/docs/rules/${name}.md`
);

module.exports = createRule({
  name: "no-await-async-call-assignment",
  meta: {
    type: "problem",
    docs: {
      description: "Enforces that all calls to async functions within an async function are awaited and assigned",
      recommended: false,
    },
    messages: {
      missingAwait: "Call to async function without await",
      missingAwaitAssignment: "Call to async function without await on assignment"
    },
    schema: []
  },
  defaultOptions: [],

  create(context) {
    const services = ESLintUtils.getParserServices(context);
    
    function isInAsyncFunction(node) {
      let current = node.parent;
      while (current) {
        if (
          (current.type === "FunctionDeclaration" ||
           current.type === "FunctionExpression" ||
           current.type === "ArrowFunctionExpression") &&
          current.async
        ) {
          return true;
        }
        if (current.type === "MethodDefinition" && current.value.async) {
          return true;
        }
        current = current.parent;
      }
      return false;
    }

    function isCallToAsyncFunction(node) {
      if (!services.program) {
        return false;
      }

      const checker = services.program.getTypeChecker();
      
      try {
        const tsCalleeNode = services.esTreeNodeToTSNodeMap.get(node.callee);
        if (!tsCalleeNode) return false;
        
        const calleeType = checker.getTypeAtLocation(tsCalleeNode);
        if (!calleeType) return false;
        
        const callSignatures = calleeType.getCallSignatures();
        
        for (const signature of callSignatures) {
          const returnType = signature.getReturnType();
          
          try {
            const promiseSymbol = checker.getGlobalSymbol("Promise");
            if (promiseSymbol) {
              const promiseTypeAtLocation = checker.getTypeOfSymbolAtLocation(promiseSymbol, tsCalleeNode);
              if (promiseTypeAtLocation && checker.isTypeAssignableTo(returnType, promiseTypeAtLocation)) {
                return true;
              }
            }
          } catch (e) {
            // Fall through to string-based checking
          }
          
          const returnTypeString = checker.typeToString(returnType);
          if (returnTypeString.startsWith('Promise<') || 
              returnTypeString === 'Promise<any>' || 
              returnTypeString === 'Promise<unknown>') {
            return true;
          }

          if (returnType.symbol && 
              (returnType.symbol.getName() === 'Promise' || 
               returnType.symbol.getName() === '__type')) {
            const typeStr = checker.typeToString(returnType);
            if (typeStr.includes('Promise')) {
              return true;
            }
          }
        }
      } catch (error) {
        return false;
      }
      
      return false;
    }

    return {
      CallExpression(node) {
        if (!isInAsyncFunction(node)) {
          return;
        }

        // For assignment rule, only check if parent is an assignment
        const parentIsAssign = node.parent && 
          (node.parent.type === "AssignmentExpression" || 
           node.parent.type === "VariableDeclarator");

        if (!parentIsAssign) return;

        if (isCallToAsyncFunction(node)) {
          context.report({
            node,
            messageId: "missingAwaitAssignment"
          });
        }
      }
    };
  }
});
