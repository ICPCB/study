import { copyFile, cp, mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await cp(join(root, 'site'), output, { recursive: true });

for (const subject of await readdir(join(root, 'subjects'), { withFileTypes: true })) {
  if (!subject.isDirectory()) continue;
  const source = join(root, 'subjects', subject.name);
  const target = join(output, 'subjects', subject.name);
  await mkdir(join(target, 'pdf'), { recursive: true });
  await copyFile(join(source, 'index.html'), join(target, 'index.html'));
  if (subject.name === 'software-engineering-1') {
    await copyFile(join(source, 'TONG-HOP.pdf'), join(target, 'pdf', 'TONG-HOP.pdf'));
    continue;
  }

  await copyFile(join(source, 'study.json'), join(target, 'study.json'));
  const pdfs = join(source, 'docs', 'on-thi');
  for (const file of await readdir(pdfs, { withFileTypes: true })) {
    if (file.isFile() && file.name.endsWith('.pdf')) {
      await copyFile(join(pdfs, file.name), join(target, 'pdf', file.name));
    }
  }
}
