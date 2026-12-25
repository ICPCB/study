"""Rebuild the original revision PDF from study.json.

Requires Python 3.10+ and ReportLab. Font paths may be passed for other systems.
The normal site build uses the committed outputs and needs only Node.js.
"""
import argparse
import json
from html import escape
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / 'study.json').read_text())
PDF_NAME = 'Statistics_Revision_Guide.pdf'
def build_pdf(font, bold_font):
    pdfmetrics.registerFont(TTFont('Revision', font))
    pdfmetrics.registerFont(TTFont('RevisionBold', bold_font))
    pdfmetrics.registerFontFamily('Revision', normal='Revision', bold='RevisionBold')
    # Superscript y and the integral fraction slash are not in every Unicode font.
    replacements = {'∫₀ʸ⁄²': 'integral from 0 to y/2', '∫₀¹': 'integral from 0 to 1', '∫₀²': 'integral from 0 to 2',
                    'ᵢ': '_i', 'ᵧ': '_y', 'ₓ': '_x', 'ₚ': '_p', 'ⱼ': '_j'}
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle('BodyRevision', fontName='Revision', fontSize=9.5, leading=14, spaceAfter=6, textColor=colors.HexColor('#221b30')))
    styles.add(ParagraphStyle('TipRevision', parent=styles['BodyRevision'], fontSize=8.7, leading=12, textColor=colors.HexColor('#61576d')))
    styles.add(ParagraphStyle('TitleRevision', fontName='RevisionBold', fontSize=28, leading=34, spaceAfter=18, textColor=colors.HexColor('#30214b')))
    styles.add(ParagraphStyle('HeadingRevision', fontName='RevisionBold', fontSize=17, leading=22, spaceAfter=12, textColor=colors.HexColor('#4c3286')))
    styles.add(ParagraphStyle('SubRevision', fontName='Revision', fontSize=10.5, leading=14, textColor=colors.HexColor('#4c3286'), spaceBefore=8, spaceAfter=5, keepWithNext=True))
    story = []

    def para(text, style='BodyRevision'):
        for old, new in replacements.items():
            text = text.replace(old, new)
        # Body stays in the full Unicode face, including emphasized formulas.
        text = escape(text.replace('**', ''))
        available = pdfmetrics.getFont('Revision').face.charToGlyph
        missing = {c for c in text if ord(c) not in available and c not in '\n\r\t'}
        if missing:
            raise ValueError(f'Font missing characters: {missing}')
        return Paragraph(text, styles[style])

    story += [Spacer(1, 60), para('Statistics', 'TitleRevision'), para('Original revision guide · 12 lectures', 'HeadingRevision'),
              para('61CSE214 · Study Hub'),
              para('A compact course review with 96 recall prompts and 24 original written problems with worked answers. The companion website has 120 multiple-choice and fill-in questions.'),
              para('Questions, answers and worked solutions are in English. Concise Vietnamese notes highlight common mistakes. This is independent study material, not an official examination or an instructor slide collection.'),
              Spacer(1, 12), para('How to study', 'SubRevision'),
              para('1. Recall each answer before reading it. 2. Work each problem on paper. 3. Compare the assumptions, method, substitution, result and interpretation. 4. Retry missed online questions.'),
              para('Rounding: retain intermediate precision; probabilities generally use four decimals. A provided rounded critical value may cause a small last-digit difference.'),
              para('Online practice: https://study-hub-opal-mu.vercel.app/subjects/statistics/'), PageBreak()]
    story += [para('Choose the method', 'HeadingRevision')]
    for text in [
        'One mean: known population SD → z; unknown SD → t with n−1 df under the appropriate normality or large-sample conditions.',
        'One variance: normal population → chi-square with n−1 df. Quantiles here are lower-tail percentiles unless explicitly stated otherwise.',
        'One proportion: large-sample z with adequate expected counts; use p₀ in a test SE and p̂ in an approximate CI SE. Sparse counts need another method.',
        'Two means: paired observations → one-sample t on pair differences. Independent samples → Welch unless a common population variance is justified for pooling.',
        'Two proportions: equality test uses pooled p̂; the usual CI uses separate p̂ values. Two normal variances → F with numerator and denominator df in the correct order.',
        'Several means: one-way ANOVA with independent normal equal-variance errors. A significant omnibus F identifies at least one difference, not every pair.',
        'Response versus predictor: simple linear regression. Error df=n−2. A mean-response CI and a prediction interval answer different questions.',
        'Category counts: goodness of fit has df=k−1−m; contingency-table independence has df=(r−1)(c−1). Verify expected counts.',
        'Continuous paired differences with a median question: a sign test can avoid normality; remove zero differences and use Binomial(n,0.5) under H₀.'
    ]:
        story.append(para(text))
    story += [para('A complete written answer', 'SubRevision'), para('Define the target and hypotheses if needed. State assumptions. Identify the distribution or pivot and degrees of freedom. Substitute the actual numbers. Give units, rounding and a conclusion in the question’s context.'),
              para('Common traps', 'SubRevision'), para('Variance is not SD; SD is not SE. A p-value is not P(H₀ is true). A confidence level describes a repeated-sampling method. n=30 is a heuristic for normal approximation, not a universal theorem. Correlation is not causation. Round planned sample sizes upward.'), PageBreak()]
    for ch in DATA:
        story.append(para(f'Lecture {ch["chapter"]} · {ch["title"]}', 'HeadingRevision'))
        story.append(para(ch['overview']))
        for _, prompt, definition, note, _ in ch['cards']:
            story += [para(prompt, 'SubRevision'), para(definition), para(note, 'TipRevision')]
        story.append(PageBreak())
        story.append(para(f'Lecture {ch["chapter"]} · Worked problems', 'HeadingRevision'))
        for i, item in enumerate(ch['problems'], 1):
            story += [para(f'{i}. {item["title"]}', 'SubRevision'), para(item['prompt'])]
            for step, text in enumerate(item['steps'], 1):
                story.append(para(f'{step}. {text}'))
            story.append(para(f'Lưu ý: {item["tip"]}', 'TipRevision'))
        if ch is not DATA[-1]:
            story.append(PageBreak())

    def footer(canvas, doc):
        canvas.setFont('Revision', 8)
        canvas.setFillColor(colors.HexColor('#61576d'))
        canvas.drawString(42, 25, 'Study Hub · Statistics · Original revision')
        canvas.drawRightString(A4[0] - 42, 25, str(doc.page))

    path = ROOT / 'docs' / 'on-thi' / PDF_NAME
    path.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=42, rightMargin=42, topMargin=38, bottomMargin=42,
                            title='Statistics · Original Revision Guide', author='Study Hub', subject='12-lecture revision and original worked problems')
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return doc.page


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--font', default='/Library/Fonts/Arial Unicode.ttf')
    parser.add_argument('--bold-font', default='/System/Library/Fonts/Supplemental/Arial Bold.ttf')
    args = parser.parse_args()
    pages = build_pdf(args.font, args.bold_font)
    print(f'Generated {PDF_NAME} ({pages} pages)')
