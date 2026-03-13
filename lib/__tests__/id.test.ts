import { describe, test, expect } from 'vitest';
import { generateId } from '../id';

describe('generateId', () => {
  test('returns correctly formatted ID: {prefix}_{ts36}_{rand6}', () => {
    const id = generateId('pr');
    expect(id).toMatch(/^pr_[0-9a-z]+_[0-9a-z]{6}$/);
  });

  test('different prefixes generate different types of IDs', () => {
    expect(generateId('pr')).toMatch(/^pr_/);
    expect(generateId('vl')).toMatch(/^vl_/);
    expect(generateId('sa')).toMatch(/^sa_/);
  });

  test('consecutive calls do not produce duplicate IDs', () => {
    const ids = new Set();
    for (let i = 0; i < 100; i++) {
      ids.add(generateId('test'));
    }
    expect(ids.size).toBe(100);
  });

  test('ID contains three parts (prefix, timestamp, random)', () => {
    const id = generateId('abc');
    const parts = id.split('_');
    expect(parts).toHaveLength(3);
    expect(parts[0]).toBe('abc');
    // timestamp part is base36 encoded number
    expect(parseInt(parts[1], 36)).toBeGreaterThan(0);
    // random part is 6 characters
    expect(parts[2]).toHaveLength(6);
  });
});
