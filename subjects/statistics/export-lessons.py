"""Export the approved daily lessons to structured site content."""

import argparse
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape

CONTENT = Path(__file__).resolve().parent / "content"
FORBIDDEN = re.compile(r"slides?\b|lecturer|moodle|onedrive|thach|stated focus|61CSE214", re.I)
TITLES = {
    "L07-S03": ["Skewed population and sampling distribution of a mean of 36 observations"],
    "L08-S02": ["Central 95 percent of the standard normal distribution",
                "Repeated confidence intervals with one interval missing the true mean"],
    "L08-S04": ["Central 95 percent of chi-square with 14 degrees of freedom"],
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
    source = replace_command(source, "dz", 1, lambda value: "$" + value + "$")
    source = replace_command(source, "textcolor", 2, lambda color, value: value)
    for command, mark in [("textbf", "**"), ("emph", "*"), ("lab", "**")]:
        source = replace_command(source, command, 1, lambda value: mark + value + mark)
    parts = re.split(r"(?<!\\)\$(.*?)(?<!\\)\$", source, flags=re.S)
    for i in range(0, len(parts), 2):
        part = re.sub(r"\\\\(?:\[[^\]]+\])?", "\n", parts[i])
        part = part.replace(r"\quad", " ").replace(r"\%", "%").replace(r"\&", "&").replace(r"\,", " ")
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
            r"\usepackage{amsmath}\usetikzlibrary{arrows.meta}" "\n"
            + "\n".join(r"\definecolor{" + name + "}{HTML}{" + color + "}"
                        for name, color in [("ink", "1B2A41"), ("accent", "0B6E75"), ("tint", "E6F1F1"),
                                            ("trap", "A63D1F"), ("muted", "5B6673")])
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
    r"\\\[|\\begin\{(?:align\*|formula|defn|enumerate|itemize|tabular|tikzpicture)\}"
    r"|\\(?:head|eng|example|optexample|look|step|concl|trap|variant)\b"
)
COUNTS = {"head": 1, "eng": 1, "example": 2, "optexample": 2, "look": 2, "step": 3,
          "concl": 1, "trap": 1, "variant": 1}
EXAMPLE_CONTENT = {"eng", "look", "step", "concl", "trap", "variant", "tabular"}


def blocks(source, section, answers, tectonic, evidence):
    result = []
    example = None
    figures = 0
    while match := TOKEN.search(source):
        before = paragraphs(source[:match.start()])
        if before:
            result.extend(before)
            example = None
        token = match[0]
        source = source[match.end():]
        env = token[7:-1] if token.startswith(r"\begin") else None
        command = env or token[1:]
        if command not in EXAMPLE_CONTENT:
            example = None
        target = example["blocks"] if example else result
        if env or token == r"\[":
            end = r"\end{" + env + "}" if env else r"\]"
            body, found, source = source.partition(end)
            if not found:
                raise ValueError(f"{section} missing {end}")
            if env in ("formula", "defn"):
                target.extend(blocks(body, section, answers, tectonic, evidence))
            elif env in ("enumerate", "itemize"):
                lead, *items = re.split(r"\\item\b", body.strip())
                if lead or not items:
                    raise ValueError(body)
                target.append({"t": "list" if env == "enumerate" else "bullets", "items": list(map(prose, items))})
            elif env == "tabular":
                _, length = arguments(body, 1)
                body = re.sub(r"\\(?:rowline|midrule|toprule|bottomrule|hline)\b", "", body[length:])
                rows = [list(map(prose, re.split(r"(?<!\\)&", row))) for row in body.split(r"\\") if row.strip()]
                target.append({"t": "table", "head": rows[0], "rows": rows[1:]})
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
                target.append({"t": "math", "x": re.sub(r"\s+", " ", value.strip())})
            continue
        values, length = arguments(source, COUNTS[command])
        source = source[length:]
        if command in ("example", "optexample"):
            example = {"t": command, "prompt": prose(values[1]), "blocks": []}
            result.append(example)
        elif command == "variant":
            title, answer = next(answers)
            target.append({"t": "variant", "prompt": prose(values[0]), "answer": prose(answer),
                           "title": prose(title)})
        elif command == "step":
            target.append(dict(zip(("title", "reason", "working"), map(prose, values))) | {"t": "step"})
        elif command == "look":
            target.append({"t": "p", "x": "**Method.** " + prose(values[0]) + " **Sense check.** " + prose(values[1])})
        else:
            target.append({"t": command, "x": prose(values[0])})
    return result + paragraphs(source)


def clean(source):
    source = source.replace("Day 2 used", "Lecture 7 used")
    source = re.sub(r"(?<!\\)%[^\n]*", "", source)
    source = re.sub(r"\{\\small\\color\{muted\}Slide [^\n]+\\par\}", "", source)
    source = source.replace("The slides use $n\\ge30$ as a guideline.", "Use $n\\ge30$ as a guideline.")
    source = source.replace("In slide 40, $\\sigma=3$ and $E=0.5$, so", "For example, if $\\sigma=3$ and $E=0.5$, then")
    source = source.replace("In slide 111, $E=0.03$ and confidence is 95%:", "For example, with $E=0.03$ and 95% confidence:")
    source = re.sub(r"\bIn slide \d+, ([a-z])", lambda m: m[1].upper(), source)
    source = re.sub(r"\bIn slide \d+, ", "", source)
    source = source.replace("Slide 100 lists five properties under suitable conditions:",
                            "Under suitable conditions, the MLE has five properties:")
    for command, count in [("label", 1), ("Needspace", 1), ("renewcommand", 2), ("linespread", 1)]:
        source = replace_command(source, command, count, lambda *args: "")
    source = re.sub(r"\\(?:begin\{center\}|end\{center\}|begingroup\b|endgroup\b|selectfont\b|ainote\b|proposed\b)", "", source)
    source = re.sub(r"\{\\normalsize\\centering ([^\n]+?)\\par\}", r"\1", source)
    source = source.replace(r"{\small\color{muted}Vietnamese help: Lấy đạo hàm theo tham số, không phải theo số liệu đã quan sát.}",
                            "Vietnamese help: Lấy đạo hàm theo tham số, không phải theo số liệu đã quan sát.")
    return source.replace(r"\small\begin{tabular}", r"\begin{tabular}")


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
            answers.append((title, answer))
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("daily_source", type=Path)
    parser.add_argument("--tectonic")
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    lessons = {}
    for day, lecture, first_answer, answer_count in [(2, 7, 12, 5), (3, 8, 1, 6)]:
        lessons.update(export_lecture(args.daily_source / f"day-{day}", lecture,
                                      first_answer, answer_count, args.tectonic, args.evidence))
    output = json.dumps(lessons, ensure_ascii=False, indent=2) + "\n"
    if match := FORBIDDEN.search(output):
        raise ValueError(f"Forbidden lesson wording: {output[match.start()-30:match.end()+30]}")
    (CONTENT / "lessons.json").write_text(output, encoding="utf8")


if __name__ == "__main__":
    main()
