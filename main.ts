// First to pass: reverse the lines of a file.
//
// Lines come back in reverse order, each with every byte it had.
// Working on the raw Buffer and splitting only on LF bytes keeps
// that literal: no decoding, no trimming, empty lines kept, a
// final line without LF still counts, and each output line is
// LF-terminated.
//
// Input is the single /input/<id>.in; output is /output/<id>.out
// with the same id. MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR redirect
// both directories for a local dry run.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const inputName = readdirSync(inputDir)
  .sort()
  .find((name) => name.endsWith('.in'));
if (!inputName) {
  throw new Error('no .in file in the input directory');
}

const buf = readFileSync(join(inputDir, inputName));

const lines: Buffer[] = [];
let start = 0;
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 0x0a) {
    lines.push(buf.subarray(start, i));
    start = i + 1;
  }
}
if (start < buf.length) lines.push(buf.subarray(start));

const newline = Buffer.from('\n');
// Walk backwards, one concat at the end.
const parts: Buffer[] = [];
for (let i = lines.length - 1; i >= 0; i--) {
  parts.push(lines[i], newline);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, inputName.replace(/\.in$/, '.out')),
  Buffer.concat(parts),
);
