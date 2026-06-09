import { readFileSync } from 'fs';
import { parse } from '@typescript-eslint/typescript-estree';

/**
 * Extract all import/require paths from a JS/TS file.
 * Returns an array of raw import specifier strings (may include external packages).
 */
export function extractImports(filePath) {
  let code;
  try {
    code = readFileSync(filePath, 'utf-8');
  } catch {
    return [];
  }

  let ast;
  try {
    ast = parse(code, {
      jsx: true,
      comment: false,
      loc: false,
      range: false,
    });
  } catch {
    return [];
  }

  const imports = [];
  const stack = [ast];

  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== 'object') continue;

    switch (node.type) {
      case 'ImportDeclaration':
      case 'ExportAllDeclaration':
        if (typeof node.source?.value === 'string') imports.push(node.source.value);
        break;
      case 'ExportNamedDeclaration':
        if (typeof node.source?.value === 'string') imports.push(node.source.value);
        break;
      case 'ImportExpression':
        if (node.source?.type === 'Literal' && typeof node.source.value === 'string') {
          imports.push(node.source.value);
        }
        break;
      case 'CallExpression':
        if (
          node.callee?.type === 'Identifier' &&
          node.callee.name === 'require' &&
          node.arguments?.[0]?.type === 'Literal' &&
          typeof node.arguments[0].value === 'string'
        ) {
          imports.push(node.arguments[0].value);
        }
        break;
    }

    for (const val of Object.values(node)) {
      if (Array.isArray(val)) {
        for (const child of val) {
          if (child && typeof child === 'object' && child.type) stack.push(child);
        }
      } else if (val && typeof val === 'object' && val.type) {
        stack.push(val);
      }
    }
  }

  return imports;
}
