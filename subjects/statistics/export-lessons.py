"""Export the approved daily lessons to structured site content."""

import argparse
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape

CONTENT = Path(__file__).resolve().parent / "content"
FORBIDDEN = re.compile(r"slides?\b|lecturer|moodle|onedrive|thach|stated focus|61CSE214|\bDay\s+[1-7]\b", re.I)
TITLES = {
    "L02-S04": ["Box plot anatomy", "Worked box plot with the upper outlier and calculated fences"],
    "L03-S02": ["Union and intersection in a sample space"],
    "L03-S05": ["Joint and overlapping events"],
    "L03-S06": ["Tree diagram for contamination and failure"],
    "L03-S07": ["Series and parallel arrangements of independent components"],
    "L03-S08": ["Bayes tree for cracks and inspection flags"],
    "L04-S02": ["Right-continuous cumulative distribution for the example probability masses"],
    "L04-S06": ["Trials until the first or the required success"],
    "L05-S02": ["A probability as shaded area under a density"],
    "L05-S05": ["Normal curve and the empirical rule"],
    "L05-S06": ["How the continuous area corresponds to the discrete bars"],
    "L06-S02": ["Triangular support and its integration region"],
    "L07-S03": ["Skewed population and sampling distribution of a mean of 36 observations"],
    "L08-S02": ["Central 95 percent of the standard normal distribution",
                "Repeated confidence intervals with one interval missing the true mean"],
    "L08-S04": ["Central 95 percent of chi-square with 14 degrees of freedom"],
    "L09-S03": ["One- and two-sided P-values at an observed z of 1.80"],
    "L10-S01": ["Choose differences within pairs or between group means"],
    "L11-S01": ["Scatterplot with a fitted line and an indicated residual"],
    "L11-S07": ["Residual plots for two different model problems"],
    "L12-S03": ["Within-group and between-group variation"],
}


def arguments(source, count):
    cursor = 0
    values = []
    for _ in range(count):
        start = re.match(r"\s*\{", source[cursor:])
        if not start:
            raise ValueError(f"Expected argument in {source[cursor:cursor + 80]}")
        cursor += start.end()
        left = cursor
        depth = 1
        while depth:
            char = source[cursor]
            if char == "\\" and source[cursor + 1] in "{}\\":
                cursor += 2
                continue
            depth += (char == "{") - (char == "}")
            cursor += 1
        values.append(source[left:cursor - 1])
    return values, cursor


def replace_command(source, command, count, render):
    result = []
    while match := re.search(r"\\" + command + r"\b", source):
        values, size = arguments(source[match.end():], count)
        result.extend([source[:match.start()], render(*values)])
        source = source[match.end() + size:]
    return "".join(result) + source


def prose(source):
    for old, new in {"SSres": "SSRes", "MSres": "MSRes", "SStr": "SSTr", "MStr": "MSTr"}.items():
        source = re.sub(r"\\" + old + r"\b", lambda _: "\\" + new, source)
    source = source.replace(r"\sep", r"\hspace{1em}")
    source = replace_command(source, "dz", 1, lambda value: "$" + value + "$")
    source = replace_command(source, "texttt", 1, lambda value: value)
    source = replace_command(source, "textcolor", 2, lambda color, value: value)
    for command, mark in [("textbf", "**"), ("emph", "*"), ("lab", "**")]:
        source = replace_command(source, command, 1, lambda value: mark + value + mark)
    parts = re.split(r"(?<!\\)\$(.*?)(?<!\\)\$", source, flags=re.S)
    for i in range(0, len(parts), 2):
        part = re.sub(r"\\\\(?:\[[^\]]+\])?", "\n", parts[i])
        part = re.sub(r"\\(?:quad|qquad|enspace)\b", " ", part)
        part = part.replace(r"\%", "%").replace(r"\&", "&").replace(r"\,", " ").replace("\\ ", " ")
        part = part.replace(chr(96) * 2, "“").replace("''", "”").replace("--", "–").replace("~", " ")
        if "\\" in part or "{" in part or "}" in part:
            raise ValueError(f"Unhandled LaTeX in {part!r}")
        parts[i] = part
    return "$".join(parts).strip()


def paragraphs(source):
    return [{"t": "p", "x": prose(line)} for line in re.split(r"\n\s*\n", source.strip()) if line.strip()]


def diagram(tikz, identifier, title, tectonic, evidence):
    import pymupdf

    with TemporaryDirectory() as work:
        work = Path(work)
        source = (
            r"\documentclass[tikz,border=4pt]{standalone}" "\n"
            r"\usepackage{amsmath}\usetikzlibrary{arrows.meta,calc,positioning}" "\n"
            + "\n".join(r"\definecolor{" + name + "}{HTML}{" + color + "}"
                        for name, color in [("ink", "1B2A41"), ("accent", "0B6E75"), ("tint", "E6F1F1"),
                                            ("trap", "A63D1F"), ("muted", "5B6673"), ("hair", "C9D1D6")])
            + "\n" + r"\newcommand{\LF}{\mathrm{LF}}\newcommand{\UF}{\mathrm{UF}}"
            + "\n" + r"\newcommand{\wmin}{w_{\min}}\newcommand{\wmax}{w_{\max}}"
            + "\n" + r"\newcommand{\vennframe}[1]{\draw[ink,line width=.6pt] (-1.55,-.95) rectangle (1.55,.95);"
            + r"\node[font=\scriptsize] at (-1.38,.77) {$S$};\node[font=\footnotesize,below] at (0,-1) {#1};}"
            + "\n" + r"\begin{document}" + "\n" + tikz + "\n" + r"\end{document}"
        )
        (work / "drawing.tex").write_text(source, encoding="utf8")
        subprocess.run([tectonic, "drawing.tex"], cwd=work, check=True)
        pdf = work / "drawing.pdf"
        with pymupdf.open(pdf) as document:
            page = document[0]
            drawing = page.get_svg_image()
            if evidence:
                (evidence / f"{identifier}.pdf").write_bytes(pdf.read_bytes())
                page.get_pixmap(matrix=pymupdf.Matrix(2, 2)).save(evidence / f"{identifier}-pdf.png")
        drawing = drawing.replace(">", f"><title>{escape(title)}</title>", 1)
        (CONTENT / "figures").mkdir(exist_ok=True)
        (CONTENT / "figures" / f"{identifier}.svg").write_text(drawing, encoding="utf8")


TOKEN = re.compile(
    r"(?<!\\)\\\[|\\begin\{(?:align(?:at)?\*|formula|defn|enumerate|itemize|symbols|decision|tabularx?|tikzpicture)\}"
    r"|\\(?:head|eng|example|optexample|look|step|exstep|exconcl|concl|trap|variant)\b"
)
COUNTS = {"head": 1, "eng": 1, "example": 2, "optexample": 2, "look": 2, "step": 3,
          "exstep": 3, "exconcl": 1, "concl": 1, "trap": 1, "variant": 1}
EXAMPLE_CONTENT = {"eng", "look", "step", "exstep", "exconcl", "concl", "trap",
                   "variant", "tabular", "tabularx", "align*", "alignat*", "tikzpicture", "["}


def math(source):
    for old, new in {"SSres": "SSRes", "MSres": "MSRes", "SStr": "SSTr", "MStr": "MSTr"}.items():
        source = re.sub(r"\\" + old + r"\b", lambda _: "\\" + new, source)
    return re.sub(r"\s+", " ", source.strip()).replace(r"\sep", r"\hspace{1em}")


def blocks(source, section, answers, tectonic, evidence):
    result = []
    example = None
    step = None
    figures = 0
    while match := TOKEN.search(source):
        before = paragraphs(source[:match.start()])
        token = match[0]
        source = source[match.end():]
        env = token[7:-1] if token.startswith(r"\begin") else None
        command = env or token[1:]
        if before:
            if step:
                step["blocks"].extend(before)
            elif example and command in EXAMPLE_CONTENT:
                example["blocks"].extend(before)
            else:
                result.extend(before)
                example = None
        if command not in EXAMPLE_CONTENT:
            example = None
        if command not in ("[", "align*", "alignat*"):
            step = None
        target = example["blocks"] if example else result
        if step:
            target = step["blocks"]
        if env or token == r"\[":
            end = r"\end{" + env + "}" if env else r"\]"
            body, found, source = source.partition(end)
            if not found:
                raise ValueError(f"{section} missing {end}")
            if env in ("formula", "defn", "decision"):
                target.extend(blocks(body, section, answers, tectonic, evidence))
            elif env in ("enumerate", "itemize"):
                lead, *items = re.split(r"\\item\b", body.strip())
                if lead or not items:
                    raise ValueError(body)
                target.append({"t": "list" if env == "enumerate" else "bullets", "items": list(map(prose, items))})
            elif env in ("tabular", "tabularx", "symbols"):
                if env == "tabularx":
                    body = body.removeprefix(r"{\linewidth}")
                length = 0 if env == "symbols" else arguments(body, 1)[1]
                body = re.sub(r"\\(?:rowline|midrule|toprule|bottomrule|hline)\b", "", body[length:])
                rows = [list(map(prose, re.split(r"(?<!\\)&", row))) for row in body.split(r"\\") if row.strip()]
                target.append({"t": "table", "head": ["Symbol", "Meaning"] if env == "symbols" else rows[0],
                               "rows": rows if env == "symbols" else rows[1:]})
            elif env == "tikzpicture":
                identifier = f"{section}-{figures + 1}"
                title = TITLES[section][figures]
                if tectonic:
                    diagram(token + body + end, identifier, title, tectonic, evidence)
                elif not (CONTENT / "figures" / f"{identifier}.svg").exists():
                    raise ValueError(f"Build drawing {identifier} with --tectonic")
                target.append({"t": "drawing", "id": identifier, "title": title})
                figures += 1
            else:
                value = (token + body + end) if env else body
                target.append({"t": "math", "x": math(value)})
            continue
        values, length = arguments(source, COUNTS[command])
        source = source[length:]
        if command in ("example", "optexample"):
            example = {"t": command, "prompt": prose(values[1]), "blocks": []}
            result.append(example)
        elif command == "variant":
            title, answer = next(answers)
            body = blocks(answer, section, iter(()), tectonic, evidence)
            target.append({"t": "variant", "prompt": prose(values[0]), "answerBlocks": body, "title": prose(title)})
        elif command == "step":
            target.append(dict(zip(("title", "reason", "working"), map(prose, values))) | {"t": "step"})
        elif command == "look":
            target.append({"t": "p", "x": "**Method.** " + prose(values[0]) + " **Sense check.** " + prose(values[1])})
        elif command == "exstep":
            step = {"t": "step", "title": prose(values[0] + " " + values[1]),
                    "reason": prose(values[2]), "blocks": []}
            target.append(step)
        elif command == "exconcl":
            target.append({"t": "concl", "x": prose(values[0])})
        else:
            target.append({"t": command, "x": prose(values[0])})
    return result + paragraphs(source)


def clean(source):
    source = source.replace("Day 2 used", "Lecture 7 used")
    source = source.replace("khoảng dự đoán", "khoảng dự báo")
    source = re.sub(r"(?<!\\)%[^\n]*", "", source)
    source = re.sub(r"\{\\small\\color\{muted\}Slide [^\n]+\\par\}", "", source)
    source = source.replace("The slides use $n\\ge30$ as a guideline.", "Use $n\\ge30$ as a guideline.")
    source = source.replace("The slides write ", "Write ").replace("The slide writes ", "Use ")
    source = source.replace("Here the slides write", "Here we use")
    source = source.replace("Use the same table from slide 13 throughout this section.", "Use the same table throughout this section.")
    source = source.replace("Slide 58 uses this rule: if", "For this course, if")
    source = source.replace("Slides 28–29 show why the variance formula works. ", "")
    source = source.replace("Slide 45 gives the first form. The second asks for more than $t_2$ extra trials, as in slide 49.",
                            "The second form asks for more than $t_2$ extra trials.")
    source = source.replace("The slides use this as a rule of thumb", "Use this as a rule of thumb")
    source = re.sub(r"Slide \d+: in", "In", source)
    source = re.sub(r" \(slide \d+\)", "", source)
    source = source.replace(r"In slide 29 (\proposed), the", "Suppose the")
    source = source.replace("In slide 40, $\\sigma=3$ and $E=0.5$, so", "For example, if $\\sigma=3$ and $E=0.5$, then")
    source = source.replace("In slide 111, $E=0.03$ and confidence is 95%:", "For example, with $E=0.03$ and 95% confidence:")
    source = re.sub(r"\bIn slide \d+, ([a-z])", lambda m: m[1].upper(), source)
    source = re.sub(r"\bIn slide \d+, ", "", source)
    source = source.replace("Slide 100 lists five properties under suitable conditions:",
                            "Under suitable conditions, the MLE has five properties:")
    for command, count in [("label", 1), ("Needspace", 1), ("renewcommand", 2), ("linespread", 1),
                           ("vspace", 1), ("skim", 1), ("arrayrulecolor", 1)]:
        source = replace_command(source, command, count, lambda *args: "")
    source = re.sub(r"\\(?:begin\{center\}|end\{center\}|begingroup\b|endgroup\b|selectfont\b|ainote\b|proposed\b)", "", source)
    source = re.sub(r"\{\\normalsize\\centering ([^\n]+?)\\par\}", r"\1", source)
    decoration = re.compile(r"\{(?:(?:\\small|\\normalsize|\\fontsize\{[\d.]+\}\{[\d.]+\})(?:\\color\{muted\}|\\centering))")
    while match := decoration.search(source):
        (group,), length = arguments(source[match.start():], 1)
        text = group[match.end() - match.start() - 1:]
        source = source[:match.start()] + text + source[match.start() + length:]
    return re.sub(r"\\par\b", "", source.replace(r"\small\begin{tabular}", r"\begin{tabular}"))


def export_lecture(folder, lecture, first_answer, answer_count, tectonic, evidence):
    source = (folder / "lesson.tex").read_text(encoding="utf8")
    start = source.index(r"\daypart{Lecture " + str(lecture) + ":")
    _, size = arguments(source[start + len(r"\daypart"):], 3)
    source = source[start + len(r"\daypart") + size:].split(r"\daypart{", 1)[0]
    raw_answers = (folder / "variants.tex").read_text(encoding="utf8")
    answers = []
    for match in re.finditer(r"^\\wa", raw_answers, re.M):
        (number, title, answer), _ = arguments(raw_answers[match.end():], 3)
        if first_answer <= int(number) < first_answer + answer_count:
            answers.append((title, clean(answer)))
    answers = iter(answers)
    sections = {}
    headings = list(re.finditer(r"\\lesson\{(\d+)\.(\d+)\}", source))
    for i, heading in enumerate(headings):
        (_, title, _, _), length = arguments(source[heading.start() + len(r"\lesson"):], 4)
        end = headings[i + 1].start() if i + 1 < len(headings) else len(source)
        section = f"L{lecture:02}-S{int(heading[2]):02}"
        body = clean(source[heading.start() + len(r"\lesson") + length:end])
        sections[section] = blocks(body, section, answers, tectonic, evidence)
    if next(answers, None) is not None:
        raise ValueError(f"Unused Lecture {lecture} answers")
    return sections


def export_redesign(source, lecture, tectonic, evidence):
    headings = list(re.finditer(r"\\daypart\b", source))
    answers = []
    for match in re.finditer(r"\\begin\{answeritem\}", source):
        (number, title, identifier), size = arguments(source[match.end():], 3)
        if re.fullmatch(r"d[45]-var-\d+", identifier):
            answer = source[match.end() + size:].split(r"\end{answeritem}", 1)[0]
            answers.append((title, clean(answer)))
    answers = iter(answers)
    sections = {}
    for i, heading in enumerate(headings):
        (title, _, _), size = arguments(source[heading.end():], 3)
        match = re.match(r"(\d+)\.(\d+)(?:–(\d+))? · ", title)
        if not match or int(match[1]) not in lecture:
            continue
        end = headings[i + 1].start()
        section = f"L{int(match[1]):02}-S{int(match[2]):02}"
        sections[section] = blocks(clean(source[heading.end() + size:end]), section, answers, tectonic, evidence)
        if match[3]:
            sections[f"L{int(match[1]):02}-S{int(match[3]):02}"] = [{"t": "lesson-link", "id": section}]
    if next(answers, None) is not None:
        raise ValueError(f"Unused answers for Lectures {lecture}")
    return sections


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("daily_source", type=Path)
    parser.add_argument("--tectonic")
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    lessons = {}
    for day, lecture, first_answer, answer_count in [(2, 7, 12, 5), (3, 8, 1, 6), (3, 9, 7, 5),
                                                    (4, (10,), 0, 0), (5, (11, 12), 0, 0),
                                                    (1, 2, 1, 1), (1, 3, 2, 7), (1, 4, 9, 8),
                                                    (2, 5, 1, 6), (2, 6, 7, 5)]:
        if isinstance(lecture, tuple):
            source = (args.daily_source / f"day-{day}-redesign.tex").read_text(encoding="utf8")
            lessons.update(export_redesign(source, lecture, args.tectonic, args.evidence))
        else:
            lessons.update(export_lecture(args.daily_source / f"day-{day}", lecture,
                                          first_answer, answer_count, args.tectonic, args.evidence))
    output = json.dumps(lessons, ensure_ascii=False, indent=2) + "\n"
    if match := FORBIDDEN.search(output):
        raise ValueError(f"Forbidden lesson wording: {output[match.start()-30:match.end()+30]}")
    (CONTENT / "lessons.json").write_text(output, encoding="utf8")


if __name__ == "__main__":
    main()
