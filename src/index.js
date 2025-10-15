#!/usr/bin/env node
"use strict";

/**
 * Minimal arithmetic expression evaluator using the Shunting-Yard algorithm.
 * Supports +, -, *, / and parentheses. Numbers can be integers or decimals.
 * Usage: node src/index.js "3 + 4 * (2 - 1)" 
 * Exports: { calculate(expression) }
 */

function tokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
      const numStr = expr.slice(i, j);
      if ((numStr.match(/\./g) || []).length > 1) throw new Error("Invalid number: " + numStr);
      tokens.push({ type: 'num', value: parseFloat(numStr) });
      i = j;
      continue;
    }
    if ('+-*/()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    throw new Error('Invalid character: ' + ch);
  }
  return tokens;
}

function toRPN(tokens) {
  const out = [];
  const stack = [];
  tokens.forEach(t => {
    if (t.type === 'num') {
      out.push(t);
    } else if (t.type === 'op') {
      const op = t.value;
      if (op === '(') {
        stack.push(op);
      } else if (op === ')') {
        while (stack.length && stack[stack.length - 1] !== '(') {
          out.push({ type: 'op', value: stack.pop() });
        }
        if (stack.length === 0) throw new Error('Mismatched parentheses');
        stack.pop(); // pop '('
      } else {
        const prec = (op === '+' || op === '-') ? 1 : 2;
        while (stack.length && stack[stack.length - 1] !== '(') {
          const top = stack[stack.length - 1];
          const topPrec = (top === '+' || top === '-') ? 1 : 2;
          if (topPrec >= prec) {
            out.push({ type: 'op', value: stack.pop() });
          } else {
            break;
          }
        }
        stack.push(op);
      }
    }
  });
  while (stack.length) {
    const top = stack.pop();
    if (top === '(' || top === ')') throw new Error('Mismatched parentheses');
    out.push({ type: 'op', value: top });
  }
  return out;
}

function evalRPN(rpn) {
  const st = [];
  for (const t of rpn) {
    if (t.type === 'num') {
      st.push(t.value);
    } else {
      const b = st.pop();
      const a = st.pop();
      if (a === undefined || b === undefined) throw new Error('Invalid expression');
      switch (t.value) {
        case '+': st.push(a + b); break;
        case '-': st.push(a - b); break;
        case '*': st.push(a * b); break;
        case '/': st.push(a / b); break;
        default: throw new Error('Unknown operator: ' + t.value);
      }
    }
  }
  if (st.length !== 1) throw new Error('Invalid expression');
  return st[0];
}

function calculate(expression) {
  if (typeof expression !== 'string') throw new Error('Expression must be a string');
  const tokens = tokenize(expression);
  if (tokens.length === 0) throw new Error('Empty expression');
  const rpn = toRPN(tokens);
  return evalRPN(rpn);
}

if (require.main === module) {
  const expr = process.argv[2];
  try {
    const result = calculate(expr);
    console.log(result);
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(2);
  }
}

module.exports = { calculate };
