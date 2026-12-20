# Builds both exam PDFs. Needs: pip install typst pymupdf
# Order: Exam Guide -> pages.json (page of every topic and exercise) -> Quick Reference, which reads pages.json.
import json, pathlib, re
import pymupdf, typst

here = pathlib.Path(__file__).resolve().parent
guide, quick = here / "CN1_ExamGuide.typ", here / "CN1_TraNhanh_90p.typ"
CONTENTS = 3  # pages before the first topic page


def values(source, label):
    return [x["value"] for x in json.loads(typst.query(str(source), label))]


typst.compile(str(guide), output=str(guide.with_suffix(".pdf")))
doc = pymupdf.open(guide.with_suffix(".pdf"))
topics = values(guide, "<page>")
assert len(doc) == len(topics) + CONTENTS, "a page is too full and runs onto the next page"
exercises = {}
for number, page in enumerate(doc, 1):
    for m in re.finditer(r"Exercise (\d\.\d+) ", page.get_text()):
        exercises.setdefault(m[1], number)
pages = {x["key"]: i for i, x in enumerate(topics, CONTENTS + 1)}
(here / "pages.json").write_text(json.dumps({"pages": pages, "exercises": exercises}, indent=1) + "\n")
typst.compile(str(quick), output=str(quick.with_suffix(".pdf")))
q = pymupdf.open(quick.with_suffix(".pdf"))
assert len(q) == len(values(quick, "<fill>")), "a Quick Reference page is too full"
print(len(doc), "+", len(q), "pages,", len(exercises), "exercises")
