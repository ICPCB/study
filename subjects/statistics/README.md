# Statistics

[Open Statistics on Study Hub](https://study-hub-opal-mu.vercel.app/subjects/statistics/) · [Subject index](../../README.md)

## How to study

1. Start at [Lecture 2](https://study-hub-opal-mu.vercel.app/subjects/statistics/lecture-02/) or pick a lecture from the Statistics overview. Solve each written problem on paper before opening its worked solution.
2. Use [Recall](https://study-hub-opal-mu.vercel.app/subjects/statistics/recall/) to practise formulas, explanations, and calculations. Filter by lecture or choose **Only missed** to retry weak items. The site saves practice progress in your browser.
3. Use the [Statistics Revision Guide](https://study-hub-opal-mu.vercel.app/subjects/statistics/pdf/Statistics_Revision_Guide.pdf) for lecture summaries and a method guide. Print it if you prefer working on paper.
4. Look up bilingual [names and symbols](https://study-hub-opal-mu.vercel.app/subjects/statistics/names/) and [fx-580VN X key sequences](https://study-hub-opal-mu.vercel.app/subjects/statistics/calculator/).

## What's included

- 11 lecture pages with 75 written problems and worked solutions.
- 71 full lesson sections for Lectures 2–12, with worked examples and figures.
- 64 formula cards, 71 explanation questions, and 84 calculation questions in Recall.
- Searchable English and Vietnamese formula cards, symbol tables and exam phrases for Lectures 2–12, with look-alike symbols near the top.
- 14 calculator task cards in four groups, with input-field tables and links from Lectures 2–12.
- A 26-page revision PDF with lecture summaries, a method guide, and worked problems.
- English UI, questions and answers, with concise Vietnamese tips about common mistakes.

The lessons, problems and PDF are study materials based on the course topics.

## Regenerate and verify

The site build generates the overview, lecture pages, Recall, Names and Calculator with KaTeX. From the repository root, run:

```sh
npm ci && npm run build
npm test
python3 subjects/statistics/verify.py
```

The tests check content coverage and the generated pages. The legacy verifier checks `study.json` and recalculates 83 quiz keys from independent formulas. Review conceptual keys and written interpretations as well as numerical results when editing content.

- `content/sections.json` holds the lecture sections and written practice. It is exported from a private course workspace.
- `content/recall.json` holds the formula and explanation decks.
- `export-lessons.py` exports the approved lecture text and variant answers into `content/lessons.json`. To regenerate figures, pass the authorized lesson source directory and the Tectonic executable path with `--tectonic` in a Python environment with PyMuPDF.
- `content/formula-names.json` provides the Vietnamese formula names and usage shared by the reference, lecture panels and flashcards.
- The calculator paths follow Casio's fx-580VN X manual for [Statistics](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/using_calculation_modes/statistical_calculations/), [Distribution inputs](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/using_calculation_modes/distribution_calculations/variables.html), [integration](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/integration_calculations/), [permutations and combinations](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/permutation.html), [factorials](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/factorial.html) and [variables](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/basic_calculations/memory_functions/variables.html).
- `study.json` supplies the PDF content and selected calculation questions. `content/calculation-overrides.json` updates selected web prompts and explanations.

`build_revision.py` generates only the revision PDF from `study.json`. To rebuild it, install ReportLab in a Python 3.10+ environment and run this command from `subjects/statistics/`:

```sh
python3 build_revision.py --font /path/to/full-unicode.ttf --bold-font /path/to/bold.ttf
```

Defaults use macOS Arial Unicode and Arial Bold. The generator checks Unicode coverage and replaces a few unsupported math subscripts with readable `_i` notation in the PDF. The normal site build uses the committed PDF.
