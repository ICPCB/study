# Source of the Software Engineering 1 PDFs

The PDFs in the parent folder and `00-MUC-LUC.md` are generated. Edit the files here, then rebuild. Do not edit the PDFs by hand.

```sh
npm ci
npx playwright install chromium
node subjects/software-engineering-1/src/build.mjs
node subjects/software-engineering-1/src/check.mjs
npm run build
```

| File | Content |
|---|---|
| `curriculum.mjs` | Page order of every PDF |
| `content.mjs` | Page helpers and the main task of parts 1–5 |
| `foundations.mjs` | Use cases, sequence diagrams, activity diagrams |
| `models.mjs`, `more-models.mjs` | Statecharts, requirements, NFRs, classes |
| `testing.mjs`, `process.mjs` | Part 6: testing, then process, quality and SCM |
| `recall.mjs` | Memory pages and fill-in questions of parts 1–6 |
| `assessment.mjs`, `short-test.mjs`, `review.mjs` | Mocks, short test, final review |
| `review-topics.mjs` | Closed-book review and method chooser |
| `uml.mjs`, `scaffold.mjs` | Drawing helpers |
| `build.mjs`, `style.css`, `check.mjs` | PDF build, page style, checks |

A page has an `id`. A key for the page `x` has the id `s-x`; a shared key page links back to each question it answers. The build stops if text runs over the footer or a link is broken. Page numbers in the contents update by themselves; the page counts in `../index.html` do not, and `check.mjs` compares them.

Use only cases written for this course book. Do not add exam papers, lecture slides, recordings or private notes.
