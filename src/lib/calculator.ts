export type AngleMode = 'DEG' | 'RAD';
export type HistoryEntry = { expression: string; result: string; id: number };

export function addHistory(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...history].slice(0, 10);
}

export function formatResult(value: number): string {
  if (!Number.isFinite(value)) throw new Error('Invalid Expression');
  return Number(value.toPrecision(12)).toString();
}

// A bounded recursive-descent parser, never eval or dynamically generated code.
export function calculate(expression: string, mode: AngleMode = 'DEG'): number {
  const input = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
  if (!input.trim() || input.length > 500) throw new Error('Invalid Expression');
  const tokens = input.match(/(?:\d*\.\d+|\d+\.?\d*)(?:[eE][+-]?\d+)?|[a-z]+|[()+\-*/^%]/g) ?? [];
  if (tokens.join('') !== input.replace(/\s/g, '')) throw new Error('Invalid Expression');
  let position = 0;
  const peek = () => tokens[position];
  const invalid = (): never => { throw new Error('Invalid Expression'); };
  const finite = (value: number) => Number.isFinite(value) ? value : invalid();
  function primary(): number {
    const token = tokens[position++];
    if (!token) return invalid();
    if (token === '(') {
      const value = sum();
      if (tokens[position++] !== ')') return invalid();
      return value;
    }
    if (token === 'pi') return Math.PI;
    if (token === 'e') return Math.E;
    if (/^(?:\d|\.)/.test(token)) return finite(Number(token));
    if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(token)) {
      if (tokens[position++] !== '(') return invalid();
      const value = sum();
      if (tokens[position++] !== ')') return invalid();
      const angle = mode === 'DEG' ? value * Math.PI / 180 : value;
      switch (token) {
        case 'sin': return finite(Math.sin(angle));
        case 'cos': return finite(Math.cos(angle));
        case 'tan': return Math.abs(Math.cos(angle)) < 1e-12 ? invalid() : finite(Math.tan(angle));
        case 'log': return finite(Math.log10(value));
        case 'ln': return finite(Math.log(value));
        case 'sqrt': return finite(Math.sqrt(value));
      }
    }
    return invalid();
  }
  function postfix(): number {
    let value = primary();
    while (peek() === '%') { position++; value /= 100; }
    return value;
  }
  function power(): number {
    const value = postfix();
    if (peek() === '^') { position++; return finite(value ** unary()); }
    return value;
  }
  function unary(): number {
    if (peek() === '+') { position++; return unary(); }
    if (peek() === '-') { position++; return -unary(); }
    return power();
  }
  function product(): number {
    let value = unary();
    while (true) {
      const token = peek();
      const implicit = token === '(' || token === 'pi' || token === 'e' || (token !== undefined && /^[a-z]/.test(token));
      if (token !== '*' && token !== '/' && !implicit) break;
      if (!implicit) position++;
      const right = unary();
      if (token === '/' && right === 0) throw new Error('Cannot divide by zero');
      value = finite(token === '/' ? value / right : value * right);
    }
    return value;
  }
  function sum(): number {
    let value = product();
    while (peek() === '+' || peek() === '-') {
      const operator = tokens[position++];
      const right = product();
      value = finite(operator === '+' ? value + right : value - right);
    }
    return value;
  }
  const result = sum();
  if (position !== tokens.length) return invalid();
  return finite(result);
}

export function appendInput(expression: string, input: string): string {
  if (expression.length >= 300) return expression;
  if (input === '.') {
    const current = expression.split(/[+−×÷()^%]/).at(-1) ?? '';
    if (current.includes('.')) return expression;
    return expression + (/\d$/.test(expression) ? '.' : '0.');
  }
  if (['+', '×', '÷'].includes(input)) {
    if (!expression) return expression;
    return expression.replace(/[+−×÷]+$/, '') + input;
  }
  return expression + input;
}
