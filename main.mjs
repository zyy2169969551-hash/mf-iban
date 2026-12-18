// Bulk IBAN validator: output '<CC> VALID|INVALID', XX if <2 leading letters.
import fs from 'node:fs';
export function solve(text) {
  const lines = text.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  const out = [];
  for (const line of lines) {
    const s = line.replace(/ /g, '').toUpperCase();
    const cc = /^[A-Z]{2}/.test(s) ? s.slice(0, 2) : 'XX';
    let valid = s.length >= 15 && s.length <= 34 && /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s);
    if (valid) {
      const r = s.slice(4) + s.slice(0, 4);
      let rem = 0;
      for (let i = 0; i < r.length; i++) {
        const c = r.charCodeAt(i);
        rem = c >= 65 ? (rem * 100 + c - 55) % 97 : (rem * 10 + c - 48) % 97;
      }
      valid = rem === 1;
    }
    out.push(cc + (valid ? ' VALID' : ' INVALID'));
  }
  return out.length ? out.join('\n') + '\n' : '';
}
function main() {
  let files = [];
  try { files = fs.readdirSync('/input').filter(f => f.endsWith('.in')).sort(); } catch {}
  if (files.length) {
    fs.mkdirSync('/output', { recursive: true });
    for (const f of files)
      fs.writeFileSync('/output/' + f.slice(0, -3) + '.out',
        solve(fs.readFileSync('/input/' + f, 'utf8')));
  } else process.stdout.write(solve(fs.readFileSync(0, 'utf8')));
}
main();
