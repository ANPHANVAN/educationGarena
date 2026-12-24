import { describe, expect, it } from 'vitest';
import { ANSWER_TYPES, matchesShortAnswer, normalizeShortAnswer } from './short-answer.js';

describe('normalizeShortAnswer (number)', () => {
  it.each([
    ['0,5', '0.5'],
    ['0.50', '0.5'],
    ['  2.0 ', '2'],
    ['007', '7'],
    ['+3', '3'],
    ['-0', '0'],
    ['-0.0', '0'],
    ['-1,25', '-1.25'],
    ['1 000', '1000'],
    ['.5', '0.5'],
    ['5.', '5'],
    ['- 2', '-2'],
  ])('%j becomes %j', (raw, expected) => {
    expect(normalizeShortAnswer(raw, ANSWER_TYPES.NUMBER)).toBe(expected);
  });

  it.each([
    ['', ''],
    ['   ', ''],
    ['abc', 'abc'],
    ['1/2', '1/2'],
    ['1,000,5', '1,000,5'],
    ['.', '.'],
  ])('keeps non-numbers %j as trimmed text %j for exact comparison', (raw, expected) => {
    expect(normalizeShortAnswer(raw, ANSWER_TYPES.NUMBER)).toBe(expected);
  });
});

describe('normalizeShortAnswer (string, expression)', () => {
  it('lowercases text and collapses spacing', () => {
    expect(normalizeShortAnswer('  Hà   NỘI ', ANSWER_TYPES.STRING)).toBe('hà nội');
  });

  it('drops every space in an expression without rewriting it', () => {
    expect(normalizeShortAnswer(' 2x + 1 ', ANSWER_TYPES.EXPRESSION)).toBe('2x+1');
    expect(normalizeShortAnswer('1+2x', ANSWER_TYPES.EXPRESSION)).not.toBe('2x+1');
  });
});

describe('matchesShortAnswer', () => {
  const answers = [{ valueNormalized: '0.5', aliases: ['1/2'] }];

  it('matches the value or an alias after normalizing the attempt', () => {
    expect(matchesShortAnswer('0,50', answers, ANSWER_TYPES.NUMBER)).toBe(true);
    expect(matchesShortAnswer(' 1/2 ', answers, ANSWER_TYPES.NUMBER)).toBe(true);
  });

  it('never rounds and never accepts an empty attempt', () => {
    expect(matchesShortAnswer('0.49', answers, ANSWER_TYPES.NUMBER)).toBe(false);
    expect(matchesShortAnswer('   ', answers, ANSWER_TYPES.NUMBER)).toBe(false);
  });
});
