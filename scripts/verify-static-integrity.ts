import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function walkFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...walkFiles(full));
    else if (e.name.endsWith('.ts') || e.name.endsWith('.tsx')) files.push(full);
  }
  return files;
}

const srcFiles = walkFiles(path.resolve('src'));
let importChecks = 0;

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8');
  assert.ok(content.trim().length > 20, `Suspiciously empty file: ${file}`);

  // Verify every @/ or relative import resolves to an actual file
  const regex = /from\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    const spec = match[1];
    if (spec.startsWith('@/')) {
      const targetBase = path.resolve('src', spec.slice(2));
      const exists =
        fs.existsSync(targetBase) ||
        fs.existsSync(`${targetBase}.ts`) ||
        fs.existsSync(`${targetBase}.tsx`) ||
        fs.existsSync(path.join(targetBase, 'index.ts'));
      assert.ok(exists, `Broken @/ import "${spec}" in ${file}`);
      importChecks++;
    } else if (spec.startsWith('.')) {
      const targetBase = path.resolve(path.dirname(file), spec);
      const exists =
        fs.existsSync(targetBase) ||
        fs.existsSync(`${targetBase}.ts`) ||
        fs.existsSync(`${targetBase}.tsx`) ||
        fs.existsSync(path.join(targetBase, 'index.ts'));
      assert.ok(exists, `Broken relative import "${spec}" in ${file}`);
      importChecks++;
    }
  }
}

console.log(
  `STATIC INTEGRITY OK: ${srcFiles.length} source files, ${importChecks} internal imports verified.`
);
