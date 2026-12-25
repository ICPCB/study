import { buildStatistics } from './subjects/statistics/build.mjs';

import { copyFile, cp, mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await cp(join(root, 'site'), output, { recursive: true });
const katex = join(root, 'node_modules', 'katex', 'dist');
const vendor = join(output, 'vendor', 'katex');
await mkdir(vendor, { recursive: true });
await copyFile(join(katex, 'katex.min.css'), join(vendor, 'katex.min.css'));
await cp(join(katex, 'fonts'), join(vendor, 'fonts'), {
  recursive: true, filter: (path) => !/\.(woff|ttf)$/.test(path),
});

for (const subject of await readdir(join(root, 'subjects'), { withFileTypes: true })) {
  if (!subject.isDirectory()) continue;
  const source = join(root, 'subjects', subject.name);
  const target = join(output, 'subjects', subject.name);
  await mkdir(join(target, 'pdf'), { recursive: true });
  if (subject.name === 'statistics') {
    await buildStatistics(target);
    const pdf = 'Statistics_Revision_Guide.pdf';
    await copyFile(join(source, 'docs', 'on-thi', pdf), join(target, 'pdf', pdf));
    continue;
  }
  await copyFile(join(source, 'index.html'), join(target, 'index.html'));
  if (subject.name === 'software-engineering-1') {
    const pdfs = [
      ['day-1.pdf', 'use-cases.pdf'],
      ['day-2.pdf', 'sequence-diagram.pdf'],
      ['day-3.pdf', 'activity-diagram.pdf'],
      ['day-4.pdf', 'statechart.pdf'],
      ['day-5.pdf', 'requirements-and-class-diagrams.pdf'],
      ['day-6.pdf', 'testing-and-software-process.pdf'],
      ['day-8.pdf', 'final-review-and-error-correction.pdf'],
      ['day-7.pdf', 'mock-1-soundcommons.pdf'],
      ['day-7-answers.pdf', 'mock-1-soundcommons-answers.pdf'],
      ['day-7-extra.pdf', 'short-test-petpoint.pdf'],
      ['day-7-extra-answers.pdf', 'short-test-petpoint-answers.pdf'],
      ['day-8-mock-2.pdf', 'mock-2-skysessions.pdf'],
      ['day-8-answers.pdf', 'mock-2-skysessions-answers.pdf'],
      ['TONG-HOP.pdf', 'TONG-HOP.pdf'],
      ['software-engineering-review.pdf', 'software-engineering-review.pdf'],
    ];
    for (const [file, name] of pdfs) {
      await copyFile(join(source, file), join(target, 'pdf', name));
    }
    continue;
  }

  for (const route of ['flashcards', 'quiz', 'essays']) {
    await mkdir(join(target, route), { recursive: true });
    await copyFile(join(source, route, 'index.html'), join(target, route, 'index.html'));
  }
  await copyFile(join(source, 'study.json'), join(target, 'study.json'));
  const pdfs = join(source, 'docs', 'on-thi');
  for (const file of await readdir(pdfs, { withFileTypes: true })) {
    if (file.isFile() && file.name.endsWith('.pdf')) {
      await copyFile(join(pdfs, file.name), join(target, 'pdf', file.name));
    }
  }
}
