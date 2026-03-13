import { describe, test, expect } from 'vitest';
import { generateId } from '../id';

describe('generateId', () => {
  test('返回格式正确的 ID：{prefix}_{ts36}_{rand6}', () => {
    const id = generateId('pr');
    expect(id).toMatch(/^pr_[a-z0-9]+_[a-z0-9]{6}$/);
  });

  test('不同前缀生成不同类型 ID', () => {
    expect(generateId('vl')).toMatch(/^vl_/);
    expect(generateId('sa')).toMatch(/^sa_/);
  });

  test('连续调用不产生重复 ID', () => {
    const ids = new Set(Array.from({ length: 1000 }, () => generateId('pr')));
    expect(ids.size).toBe(1000);
  });

  test('ID 包含三个部分（prefix、timestamp、random）', () => {
    const id = generateId('pr');
    const parts = id.split('_');
    expect(parts).toHaveLength(3);
    expect(parts[0]).toBe('pr');
    // timestamp 部分是 base36 编码的数字
    expect(parseInt(parts[1], 36)).toBeGreaterThan(0);
    // random 部分 6 字符
    expect(parts[2]).toHaveLength(6);
  });
});
