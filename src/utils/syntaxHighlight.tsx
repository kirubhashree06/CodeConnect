import React from 'react';

const KEYWORDS = new Set([
  'import', 'export', 'from', 'default', 'function', 'const', 'let', 'var',
  'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue',
  'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends', 'implements',
  'interface', 'type', 'enum', 'async', 'await', 'true', 'false', 'null',
  'undefined', 'def', 'public', 'private', 'protected', 'static', 'void',
  'final', 'package', 'func', 'defer', 'go', 'chan', 'struct', 'select',
  'where', 'join', 'on', 'group', 'by', 'order', 'desc', 'asc', 'limit',
  'with', 'as', 'in', 'not', 'and', 'or', 'fn', 'let', 'mut', 'pub', 'use',
  'impl', 'match', 'self', 'yield', 'lambda', 'class', 'elif', 'except', 'raise',
  'SELECT', 'FROM', 'WHERE', 'WITH', 'AS', 'JOIN', 'LEFT', 'INNER', 'ON',
  'GROUP', 'BY', 'ORDER', 'DESC', 'ASC', 'LIMIT', 'INSERT', 'INTO', 'VALUES',
  'UPDATE', 'SET', 'DELETE', 'CREATE', 'INDEX', 'TABLE', 'AND', 'OR', 'NOT',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'UNION', 'ALL', 'OVER', 'PARTITION',
  'COALESCE', 'COUNT', 'SUM', 'AVG', 'FILTER', 'RETURNS', 'EXPLAIN', 'ANALYZE',
]);

const TYPES = new Set([
  'string', 'number', 'boolean', 'any', 'void', 'unknown', 'never', 'Promise',
  'Array', 'Record', 'Map', 'Set', 'Partial', 'Required', 'Readonly', 'Error',
  'Response', 'Request', 'Headers', 'URL', 'Date', 'Buffer', 'String', 'Integer',
  'List', 'Optional', 'CompletableFuture', 'ResponseEntity', 'ctx', 'Context',
  'str', 'int', 'float', 'bool', 'dict', 'list', 'tuple', 'Result', 'Option',
  'Vec', 'Duration', 'UUID', 'JSONB', 'TIMESTAMP', 'VARCHAR', 'BIGINT',
]);

const TOKEN_REGEX =
  /(\/\/.*$|#(?![a-fA-F0-9]{3,8}\b).*$|--.*$|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b(?=\s*\()|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

export function highlightLine(line: string, lineIndex: number): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = '';

    if (
      token.startsWith('//') ||
      token.startsWith('/*') ||
      token.startsWith('#') ||
      token.startsWith('--')
    ) {
      className = 'syn-comment';
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith('`')
    ) {
      className = 'syn-string';
    } else if (/^\d/.test(token)) {
      className = 'syn-number';
    } else if (KEYWORDS.has(token)) {
      className = 'syn-keyword';
    } else if (TYPES.has(token) || (/^[A-Z][A-Za-z0-9]+$/.test(token) && token !== 'SQL')) {
      className = 'syn-type';
    } else if (line[match.index + token.length] === '(' || /^\s*\(/.test(line.slice(match.index + token.length))) {
      className = 'syn-fn';
    }

    if (className) {
      nodes.push(
        <span key={`${lineIndex}-${match.index}`} className={className}>
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : '\u00A0';
}
