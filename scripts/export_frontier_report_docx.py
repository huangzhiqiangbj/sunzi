from __future__ import annotations

import argparse
import re
from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt


TITLE_FONT = "黑体"
BODY_FONT = "仿宋"
THIRD_SIZE_PT = 16
TABLE_SIZE_PT = 14
TITLE_SIZE_PT = 22
FIXED_LINE_SPACING_PT = 28
FIRST_LINE_INDENT_CM = 0.74


def ensure_rfonts(run, font_name: str) -> None:
    run.font.name = font_name
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.rFonts
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    for key in ("ascii", "hAnsi", "eastAsia", "cs"):
        rfonts.set(qn(f"w:{key}"), font_name)


def style_run(run, font_name: str, *, bold: bool = False, font_size: int = THIRD_SIZE_PT) -> None:
    ensure_rfonts(run, font_name)
    run.font.size = Pt(font_size)
    run.bold = bold
    run.italic = False


def style_paragraph(
    paragraph,
    *,
    title: bool = False,
    heading: bool = False,
    body: bool = False,
    table: bool = False,
) -> None:
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(0)
    paragraph.paragraph_format.left_indent = Pt(0)
    paragraph.paragraph_format.first_line_indent = Pt(0)
    if table:
        paragraph.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
        paragraph.paragraph_format.line_spacing = 1.0
    else:
        paragraph.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY
        paragraph.paragraph_format.line_spacing = Pt(FIXED_LINE_SPACING_PT)
    if title:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif heading:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
    if body:
        paragraph.paragraph_format.first_line_indent = Cm(FIRST_LINE_INDENT_CM)


def normalize_links(text: str) -> str:
    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1（\2）", text)


def add_inline_runs(
    paragraph,
    text: str,
    font_name: str,
    *,
    default_bold: bool = False,
    font_size: int = THIRD_SIZE_PT,
) -> None:
    text = normalize_links(text)
    parts = re.split(r"(\*\*.*?\*\*)", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            style_run(run, font_name, bold=True, font_size=font_size)
        else:
            run = paragraph.add_run(part)
            style_run(run, font_name, bold=default_bold, font_size=font_size)


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill)
    tc_pr.append(shading)


def add_table(document: Document, table_lines: list[str]) -> None:
    rows = [split_table_row(line) for line in table_lines if not is_separator_row(line)]
    if not rows:
        return

    table = document.add_table(rows=len(rows), cols=len(rows[0]))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"

    for row_idx, row in enumerate(rows):
        for col_idx, value in enumerate(row):
            cell = table.rows[row_idx].cells[col_idx]
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            cell.text = ""
            if row_idx == 0:
                set_cell_shading(cell, "EDEDED")
            paragraph = cell.paragraphs[0]
            style_paragraph(paragraph, table=True)
            add_inline_runs(
                paragraph,
                value,
                BODY_FONT,
                default_bold=(row_idx == 0),
                font_size=TABLE_SIZE_PT,
            )

    document.add_paragraph()


def split_table_row(line: str) -> list[str]:
    return [part.strip() for part in line.strip().strip("|").split("|")]


def is_separator_row(line: str) -> bool:
    stripped = line.strip()
    if not stripped.startswith("|"):
        return False
    cells = split_table_row(stripped)
    return all(cell.replace("-", "").replace(":", "").strip() == "" for cell in cells)


def build_docx(markdown_path: Path, output_path: Path) -> None:
    document = Document()

    section = document.sections[0]
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(2.54)
    section.right_margin = Cm(2.54)

    normal_style = document.styles["Normal"]
    normal_style.font.size = Pt(THIRD_SIZE_PT)
    normal_style.font.name = BODY_FONT
    normal_style._element.rPr.rFonts.set(qn("w:eastAsia"), BODY_FONT)

    lines = markdown_path.read_text(encoding="utf-8").splitlines()
    index = 0
    expect_date_line = False
    while index < len(lines):
        line = lines[index].rstrip()
        stripped = line.strip()

        if not stripped:
            index += 1
            continue

        if stripped.startswith("|"):
            block = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                block.append(lines[index].strip())
                index += 1
            add_table(document, block)
            continue

        if stripped.startswith("# "):
            paragraph = document.add_paragraph()
            style_paragraph(paragraph, title=True)
            add_inline_runs(
                paragraph,
                stripped[2:].strip(),
                TITLE_FONT,
                default_bold=True,
                font_size=TITLE_SIZE_PT,
            )
            expect_date_line = True
            index += 1
            continue

        if expect_date_line and not stripped.startswith("## ") and not stripped.startswith("### "):
            paragraph = document.add_paragraph()
            style_paragraph(paragraph, title=True)
            add_inline_runs(
                paragraph,
                stripped,
                TITLE_FONT,
                default_bold=False,
                font_size=TITLE_SIZE_PT,
            )
            expect_date_line = False
            index += 1
            continue

        if stripped.startswith("## "):
            text = stripped[3:].strip()
            if text == "附：参考来源":
                break
            paragraph = document.add_paragraph()
            style_paragraph(paragraph, heading=True)
            add_inline_runs(paragraph, text, TITLE_FONT, default_bold=True)
            index += 1
            continue

        if stripped.startswith("### "):
            text = stripped[4:].strip()
            paragraph = document.add_paragraph()
            style_paragraph(paragraph, heading=True)
            add_inline_runs(paragraph, text, BODY_FONT, default_bold=True)
            index += 1
            continue

        bullet_match = re.match(r"^- (.+)$", stripped)
        if bullet_match:
            paragraph = document.add_paragraph()
            style_paragraph(paragraph, body=True)
            add_inline_runs(paragraph, bullet_match.group(1), BODY_FONT)
            index += 1
            continue

        numbered_cn_match = re.match(r"^(\d+、)(.+)$", stripped)
        if numbered_cn_match:
            paragraph = document.add_paragraph()
            style_paragraph(paragraph)
            add_inline_runs(paragraph, numbered_cn_match.group(1), BODY_FONT)
            add_inline_runs(paragraph, numbered_cn_match.group(2), BODY_FONT)
            index += 1
            continue

        numbered_match = re.match(r"^(\d+\.\s+)(.+)$", stripped)
        if numbered_match:
            paragraph = document.add_paragraph()
            style_paragraph(paragraph)
            add_inline_runs(paragraph, numbered_match.group(1), BODY_FONT)
            add_inline_runs(paragraph, numbered_match.group(2), BODY_FONT)
            index += 1
            continue

        paragraph = document.add_paragraph()
        style_paragraph(paragraph, body=True)
        add_inline_runs(paragraph, stripped, BODY_FONT)
        index += 1

    output_path.parent.mkdir(parents=True, exist_ok=True)
    document.save(output_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Export weekly frontier markdown report to docx.")
    parser.add_argument("markdown_path", help="Path to the markdown report file.")
    parser.add_argument(
        "--output",
        help="Optional output .docx path. Defaults to the markdown path with a .docx suffix.",
    )
    args = parser.parse_args()

    markdown_path = Path(args.markdown_path).resolve()
    output_path = Path(args.output).resolve() if args.output else markdown_path.with_suffix(".docx")
    build_docx(markdown_path, output_path)
    print(output_path)


if __name__ == "__main__":
    main()
