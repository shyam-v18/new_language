// ============================================================
// 0. KEYWORDS: English + Hinglish aliases
// ============================================================
const KEYWORDS = {
  let:   'LET',
  manlo: 'LET',
  print: 'PRINT',
  yooo:  'PRINT',
};

// ============================================================
// 1. LEXER: Converts source code into tokens
// ============================================================
function lexer(input) {
  const tokens = [];
  let cursor = 0;

  while (cursor < input.length) {
    const char = input[cursor];

    // Skip whitespace
    if (/\s/.test(char)) {
      cursor++;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(char)) {
      let numStr = '';
      while (cursor < input.length && /[0-9]/.test(input[cursor])) {
        numStr += input[cursor++];
      }
      tokens.push({ type: 'NUMBER', value: Number(numStr) });
      continue;
    }

    // Identifiers and keywords
    if (/[a-zA-Z_]/.test(char)) {
      let idStr = '';
      while (cursor < input.length && /[a-zA-Z0-9_]/.test(input[cursor])) {
        idStr += input[cursor++];
      }
      const kw = KEYWORDS[idStr];
      if (kw) {
        tokens.push({ type: kw, value: idStr });
      } else {
        tokens.push({ type: 'IDENTIFIER', value: idStr });
      }
      continue;
    }

    // Operators and symbols
    if (['+', '-', '*', '/', '=', ';', '(', ')'].includes(char)) {
      tokens.push({ type: 'SYMBOL', value: char });
      cursor++;
      continue;
    }

    throw new Error(`Unexpected character: ${char}`);
  }

  return tokens;
}

// ============================================================
// 2. PARSER: Builds an Abstract Syntax Tree (AST)
// ============================================================
function parser(tokens) {
  let cursor = 0;

  function peek() {
    return tokens[cursor];
  }

  function consume() {
    return tokens[cursor++];
  }

  function parseExpression() {
    let left = parseTerm();

    while (peek() && peek().type === 'SYMBOL' && ['+', '-'].includes(peek().value)) {
      const op = consume().value;
      const right = parseTerm();
      left = { type: 'BinaryExpression', operator: op, left, right };
    }

    return left;
  }

  function parseTerm() {
    let left = parseFactor();

    while (peek() && peek().type === 'SYMBOL' && ['*', '/'].includes(peek().value)) {
      const op = consume().value;
      const right = parseFactor();
      left = { type: 'BinaryExpression', operator: op, left, right };
    }

    return left;
  }

  function parseFactor() {
    const token = peek();
    if (!token) throw new Error('Unexpected end of input');

    if (token.type === 'NUMBER') {
      consume();
      return { type: 'NumberLiteral', value: token.value };
    }

    if (token.type === 'IDENTIFIER') {
      consume();
      return { type: 'Identifier', name: token.value };
    }

    if (token.type === 'SYMBOL' && token.value === '(') {
      consume(); // '('
      const expr = parseExpression();
      if (peek() && peek().type === 'SYMBOL' && peek().value === ')') {
        consume(); // ')'
        return expr;
      }
      throw new Error('Expected closing parenthesis');
    }

    throw new Error(`Unexpected token: ${JSON.stringify(token)}`);
  }

  function parseStatement() {
    const token = peek();
    if (!token) throw new Error('Unexpected end of input');

    // Variable declaration: let/manlo x = expression;
    if (token.type === 'LET') {
      consume();
      const id = consume();
      if (!id || id.type !== 'IDENTIFIER') throw new Error('Expected identifier after let/manlo');
      if (peek() && peek().type === 'SYMBOL' && peek().value === '=') {
        consume();
      } else {
        throw new Error('Expected "=" in variable declaration');
      }
      const value = parseExpression();
      if (peek() && peek().type === 'SYMBOL' && peek().value === ';') {
        consume();
      }
      return { type: 'VariableDeclaration', name: id.value, value };
    }

    // Print statement: print/yooo(expression);
    if (token.type === 'PRINT') {
      consume();
      if (peek() && peek().type === 'SYMBOL' && peek().value === '(') {
        consume();
      } else {
        throw new Error('Expected "(" after print/yooo');
      }
      const expr = parseExpression();
      if (peek() && peek().type === 'SYMBOL' && peek().value === ')') {
        consume();
      } else {
        throw new Error('Expected ")" after expression in print/yooo');
      }
      if (peek() && peek().type === 'SYMBOL' && peek().value === ';') {
        consume();
      }
      return { type: 'PrintStatement', expression: expr };
    }

    // Expression statement
    const expr = parseExpression();
    if (peek() && peek().type === 'SYMBOL' && peek().value === ';') {
      consume();
    }
    return { type: 'ExpressionStatement', expression: expr };
  }

  const ast = [];
  while (cursor < tokens.length) {
    ast.push(parseStatement());
  }
  return ast;
}

// ============================================================
// 3. INTERPRETER: Executes the AST
// ============================================================
function interpreter(ast) {
  const environment = {};

  function evaluate(node) {
    switch (node.type) {
      case 'NumberLiteral':
        return node.value;

      case 'Identifier':
        if (node.name in environment) return environment[node.name];
        throw new Error(`Undefined variable: ${node.name}`);

      case 'BinaryExpression': {
        const left = evaluate(node.left);
        const right = evaluate(node.right);
        switch (node.operator) {
          case '+': return left + right;
          case '-': return left - right;
          case '*': return left * right;
          case '/': return left / right;
          default: throw new Error(`Unknown operator: ${node.operator}`);
        }
      }

      default:
        throw new Error(`Unknown node type: ${node.type}`);
    }
  }

  for (const statement of ast) {
    switch (statement.type) {
      case 'VariableDeclaration':
        environment[statement.name] = evaluate(statement.value);
        break;
      case 'PrintStatement':
        console.log(evaluate(statement.expression));
        break;
      case 'ExpressionStatement':
        evaluate(statement.expression);
        break;
      default:
        throw new Error(`Unknown statement type: ${statement.type}`);
    }
  }
}

// ============================================================
// 4. RUN THE LANGUAGE
// ============================================================
const sourceCode = `
  manlo x = 10;
  manlo y = 5;
  manlo result = x * y + 2;
  yooo(result);
`;

interpreter(parser(lexer(sourceCode)));
// Output: 52