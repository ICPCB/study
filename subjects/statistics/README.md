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
- Formula solve cards, 71 explanation questions, and 84 calculation questions in Recall. In Formulas, recall the method, reveal it with a clue, enter your result, then see the worked solution. **Do it again later** moves the exercise to the end of the current round.
- Searchable English and Vietnamese formula cards, symbol tables and exam phrases for Lectures 2–12, with look-alike symbols near the top.
- 14 calculator task cards in four groups, with input-field tables and links from Lectures 2–12.
- A 26-page revision PDF with lecture summaries, a method guide, and worked problems.
- English UI, questions and answers, with concise Vietnamese tips about common mistakes.

The lessons, problems and PDF are study materials based on the course topics.

## Reviewed site corrections

Keep these corrections when importing course exports; they were made on the site and are not present in the private export source.

- **L09-S02, short concept:** with the alternative and $\sigma$ held fixed, a larger $n$ lets both error rates be smaller; increasing sample size is not the only way to improve the tradeoff.
- **L09-S05, full lesson:** bracket $q=P(T_\nu\ge|t_0|)$ first, then use the signed upper-/lower-tail rule or $2q$ for two sides. For $1-q$, complement the endpoints in reverse order.
- **L09-S06, short concept and full lesson:** the chi-square variance test requires independent observations from a normal population.
- **L12-S03, short concept:** balance guarantees equality of unweighted and observation-weighted population means; without balance the means may differ, but need not.
- **L06-S04, short panel and full lesson:** a single failed pmf cell rules out independence; for a pdf compare formulas over the whole region, not at an isolated point. The displayed product formulas are unchanged.

The names reference also distinguishes Poisson rates from count means, the CDF left-hand limit and derivative, conditional mass from density, and least-squares loss from likelihood. It includes the additional notation used in Lectures 2–12, equivalent Poisson/permutation names, and explicit capital/lowercase response readings. Rounded binomial and exponential results use approximation signs.

## Regenerate and verify

The site build generates the overview, lecture pages, Recall, Names and Calculator with KaTeX. From the repository root, run:

```sh
npm ci && npm run build
npm test
python3 subjects/statistics/verify.py
npm run check:formulas
```

The formula browser check needs Chrome and WebKit (`npx playwright install chromium webkit` once). It checks lecture displays and the solve flow at 1365px and 390px, in light and dark. KaTeX CSS and fonts are served locally. A single long expression can scroll inside its display.

The tests check content coverage and the generated pages. The legacy verifier checks `study.json` and recalculates 83 quiz keys from independent formulas. Review conceptual keys and written interpretations as well as numerical results when editing content.

- `content/sections.json` holds the lecture sections and written practice. It is exported from a private course workspace.
- `content/recall.json` holds formula reference entries and explanation questions. `content/solve-*.tsv` holds the exercises; `[[...]]` marks numerical inputs in the prompt. The number of decimal places in the answer sets the displayed rounding precision.
- Run `uv run subjects/statistics/verify-solve.py` to recompute every solve answer, plus table-rounded alternatives. This check uses independent calculations and SciPy's distributions, not the worked solutions. Where the exam table gives a different rounded result, Recall accepts both; integer answers and P-value bracket endpoints remain exact.
- `export-lessons.py` exports the approved lecture text and variant answers into `content/lessons.json`. To regenerate figures, pass the authorized lesson source directory and the Tectonic executable path with `--tectonic` in a Python environment with PyMuPDF.
- `content/formula-names.json` provides the Vietnamese formula names and usage for the reference and lecture panels.
- The calculator paths follow Casio's fx-580VN X manual for [Statistics](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/using_calculation_modes/statistical_calculations/), [Distribution inputs](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/using_calculation_modes/distribution_calculations/variables.html), [integration](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/integration_calculations/), [permutations and combinations](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/permutation.html), [factorials](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/factorial.html) and [variables](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/basic_calculations/memory_functions/variables.html).
- `study.json` supplies the PDF content and selected calculation questions. `content/calculation-overrides.json` updates selected web prompts and explanations.

`build_revision.py` generates only the revision PDF from `study.json`. To rebuild it, install ReportLab in a Python 3.10+ environment and run this command from `subjects/statistics/`:

```sh
python3 build_revision.py --font /path/to/full-unicode.ttf --bold-font /path/to/bold.ttf
```

Defaults use macOS Arial Unicode and Arial Bold. The generator checks Unicode coverage and replaces a few unsupported math subscripts with readable `_i` notation in the PDF. The normal site build uses the committed PDF.
