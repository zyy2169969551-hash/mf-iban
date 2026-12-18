// Validate IBANs in bulk, one per line, printing "<CC> VALID" or "<CC> INVALID".
// Checksum is ISO 13616 mod-97: move the first four chars to the end, expand
// letters to two digits (A=10 .. Z=35), the remainder must be exactly 1.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

function mod97(rearranged: string): number {
  let remainder = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    remainder = code >= 65
      ? (remainder * 100 + code - 55) % 97
      : (remainder * 10 + code - 48) % 97;
  }
  return remainder;
}

export function solve(input: string): string {
  if (input === '') return '';
  const rows = input.split('\n');
  if (rows[rows.length - 1] === '') rows.pop();
  const verdicts = rows.map((row) => {
    const compact = row.replace(/\s/g, '').toUpperCase();
    const country = /^[A-Z]{2}/.test(compact) ? compact.slice(0, 2) : 'XX';
    const shaped = compact.length >= 15 && compact.length <= 34
      && /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(compact);
    const ok = shaped && mod97(compact.slice(4) + compact.slice(0, 4)) === 1;
    return `${country} ${ok ? 'VALID' : 'INVALID'}`;
  });
  return verdicts.join('\n') + '\n';
}

function inputFiles(): string[] {
  try {
    return readdirSync('/input').filter((name) => name.endsWith('.in')).sort();
  } catch {
    return [];
  }
}

const files = inputFiles();
if (files.length === 0) {
  process.stdout.write(solve(readFileSync(0, 'utf8')));
} else {
  mkdirSync('/output', { recursive: true });
  for (const name of files) {
    const cleaned = solve(readFileSync(`/input/${name}`, 'utf8'));
    writeFileSync(`/output/${name.replace(/\.in$/, '.out')}`, cleaned);
  }
}
