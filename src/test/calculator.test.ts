import { describe, expect, it } from 'vitest';
import { addHistory, appendInput, calculate, formatResult } from '../lib/calculator';

describe('calculator rules', () => {
  it.each([['2+3×4', 14], ['10−4', 6], ['8÷2', 4], ['0.1+0.2', 0.3], ['50%', .5], ['200×10%', 20], ['(2+3)×4', 20], ['2π', Math.PI * 2], ['3^2', 9], ['−2^2', -4]])('evaluates %s', (expression, result) => {
    expect(calculate(expression)).toBeCloseTo(result);
  });
  it.each([['sin(30)', .5], ['cos(60)', .5], ['tan(45)', 1], ['log(100)', 2], ['ln(e)', 1], ['√(9)', 3]])('evaluates scientific %s in degrees', (expression, result) => {
    expect(calculate(expression)).toBeCloseTo(result);
  });
  it('supports radians', () => expect(calculate('sin(π÷2)', 'RAD')).toBeCloseTo(1));
  it('shows a specific divide by zero error', () => expect(() => calculate('1÷0')).toThrow('Cannot divide by zero'));
  it.each(['2+', '(3', '√(−1)', 'log(0)', 'tan(90)', 'alert(1)', '1..2', '2**3'])('rejects invalid expression %s', expression => expect(() => calculate(expression)).toThrow('Invalid Expression'));
  it('formats floating point results cleanly', () => expect(formatResult(calculate('0.1+0.2'))).toBe('0.3'));
  it('prevents duplicate decimal points', () => expect(appendInput('1.2', '.')).toBe('1.2'));
  it('replaces a trailing operator', () => expect(appendInput('1+', '×')).toBe('1×'));
  it('limits history to the latest ten calculations', () => {
    let history: ReturnType<typeof addHistory> = [];
    for (let id = 0; id < 12; id++) history = addHistory(history, { id, expression: `${id}+1`, result: `${id+1}` });
    expect(history).toHaveLength(10);
    expect(history[0]?.id).toBe(11);
    expect(history.at(-1)?.id).toBe(2);
  });
});
