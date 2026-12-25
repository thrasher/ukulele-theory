import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import scales from '../src/scales.json';

describe('scales.json', () => {
  it('has no duplicate keys in the raw JSON file', () => {
    const raw = readFileSync(resolve(__dirname, '../src/scales.json'), 'utf8');
    const keys = [...raw.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((m) => m[1]);
    const uniqueKeys = new Set(keys);
    expect(keys.length).toBe(uniqueKeys.size);
  });

  it('defines valid abbreviations and interval spellings for every chord type', () => {
    const entries = Object.entries(scales);
    expect(entries.length).toBe(14);

    for (const [name, def] of entries) {
      expect(name.trim().length).toBeGreaterThan(0);
      expect(typeof def.abbr).toBe('string');
      expect(def.abbr.trim().length).toBeGreaterThan(0);
      expect(typeof def.spelling).toBe('string');

      const tokens = def.spelling.trim().split(/\s+/);
      expect(tokens.length).toBeGreaterThanOrEqual(3);
      for (const token of tokens) {
        expect(token).toMatch(/^[1-9][#b]?$/);
      }
    }
  });
});
