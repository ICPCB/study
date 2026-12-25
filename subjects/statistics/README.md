# Statistics

[Open Statistics on Study Hub](https://study-hub-opal-mu.vercel.app/subjects/statistics/) · [Subject index](../../README.md)

## How to study

1. Start at [Lecture 2](https://study-hub-opal-mu.vercel.app/subjects/statistics/lecture-02/) or pick a lecture from the Statistics overview. Solve each written problem on paper before opening its worked solution.
2. Use [Recall](https://study-hub-opal-mu.vercel.app/subjects/statistics/recall/) to practise formulas, explanations, and calculations. Filter by lecture or choose **Only missed** to retry weak items. The site saves practice progress in your browser.
3. Use the [Statistics Revision Guide](https://study-hub-opal-mu.vercel.app/subjects/statistics/pdf/Statistics_Revision_Guide.pdf) for lecture summaries and a method guide. Print it if you prefer working on paper.

## What's included

- 11 lecture pages with 75 written problems and worked solutions.
- 64 formula cards, 71 explanation questions, and 84 calculation questions in Recall.
- A 26-page revision PDF with lecture summaries, a method guide, and worked problems.
- English UI, questions and answers, with concise Vietnamese tips about common mistakes.

The problems and PDF are original revision materials, not official exam questions. No raw instructor slides, exam papers, textbooks, personal contact information or private source paths are included. The local course materials were used to identify scope; they are not copied into this subject.

## Regenerate and verify

`build.mjs` generates the overview, lecture pages, and Recall at build time with KaTeX. The subject's `index.html` is generated in `dist/`. From the repository root, run:

```sh
npm ci && npm run build
npm test
python3 subjects/statistics/verify.py
```

The tests check content coverage and the generated pages. The legacy verifier checks `study.json` and recalculates 83 quiz keys from independent formulas. Review conceptual keys and written interpretations as well as numerical results when editing content.

- `content/sections.json` holds the lecture sections and written practice. It is exported from a private course workspace.
- `content/recall.json` holds the formula and explanation decks.
- `study.json` supplies the PDF content and selected calculation questions. `content/calculation-overrides.json` updates selected web prompts and explanations.

`build_revision.py` generates only the revision PDF from `study.json`. To rebuild it, install ReportLab in a Python 3.10+ environment and run this command from `subjects/statistics/`:

```sh
python3 build_revision.py --font /path/to/full-unicode.ttf --bold-font /path/to/bold.ttf
```

Defaults use macOS Arial Unicode and Arial Bold. The generator checks Unicode coverage and replaces a few unsupported math subscripts with readable `_i` notation in the PDF. The normal site build uses the committed PDF.
