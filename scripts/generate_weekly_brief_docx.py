from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill)
    tc_pr.append(shading)


def set_table_borders(table, color="D9E2F3"):
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        element = OxmlElement(f"w:{edge}")
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "8")
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)
        borders.append(element)
    tbl_pr.append(borders)


def style_run(run, font_size, bold=False, color=None):
    run.bold = bold
    run.font.size = Pt(font_size)
    run.font.name = "Arial"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def add_bullet(document, title, body):
    paragraph = document.add_paragraph(style="List Bullet")
    title_run = paragraph.add_run(f"{title}：")
    style_run(title_run, 10.5, bold=True, color="1F4E79")
    body_run = paragraph.add_run(body)
    style_run(body_run, 10.5)


def main():
    root = Path(__file__).resolve().parents[1]
    output_path = root / "docs" / "K-12教育科技与AI前沿周报简讯_20260312_20260320.docx"

    document = Document()

    normal_style = document.styles["Normal"]
    normal_style.font.name = "Arial"
    normal_style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    normal_style.font.size = Pt(10.5)

    title = document.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title.add_run("K-12教育科技与AI前沿周报简讯")
    style_run(title_run, 18, bold=True, color="1F1F1F")

    subtitle = document.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle_run = subtitle.add_run("时间范围：2026-03-12 至 2026-03-20")
    style_run(subtitle_run, 10.5, color="666666")

    audience = document.add_paragraph()
    audience.alignment = WD_ALIGN_PARAGRAPH.CENTER
    audience_run = audience.add_run("面向教育官员、学校校长、教育研究者")
    style_run(audience_run, 10.5, color="666666")

    document.add_paragraph()

    heading = document.add_paragraph()
    heading_run = heading.add_run("一、核心判断")
    style_run(heading_run, 13, bold=True, color="1F4E79")

    core = document.add_paragraph()
    core_run = core.add_run(
        "3月12日以来，中央层面未出现新的K-12 AI强政策增量，最值得关注的变化来自地方教育局和学校系统："
        "AI进校园正在从单点工具试用，升级为“课程+师训+平台+治理”的系统工程。"
        "国际对照也显示，教师培训、数据边界和使用规则正在前置，正成为规模化落地的前提条件。"
    )
    style_run(core_run, 10.5)

    data_heading = document.add_paragraph()
    data_heading_run = data_heading.add_run("二、关键数据速览")
    style_run(data_heading_run, 13, bold=True, color="1F4E79")

    table = document.add_table(rows=1, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    set_table_borders(table)

    headers = ["指标", "数据", "说明"]
    for idx, text in enumerate(headers):
        cell = table.rows[0].cells[idx]
        cell.text = text
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_shading(cell, "D9EAF7")
        run = cell.paragraphs[0].runs[0]
        style_run(run, 10.5, bold=True, color="1F1F1F")

    rows = [
        ("东莞先导计划", "120节微课", "同步推进课程资源、师训和智慧校园场景"),
        ("东莞师资建设", "不少于100名先锋教师、1000名种子教师", "显示地方项目已把教师梯队建设前置"),
        ("东莞项目学校", "不少于100所应用创新项目学校", "区域推进已从单校试点转向规模化征集"),
        ("南京场景共创", "46位特级/正高级/骨干教师", "课堂落地从讲理念转向写场景说明书、做智能体"),
        ("海南智慧课堂培训", "104名骨干教师", "教师培训与国家平台、课堂流程开始结合"),
        ("英国校内CPD", "3所学校", "先补教师认知，再滚动推广，成为更现实的组织路径"),
    ]

    for metric, value, note in rows:
        cells = table.add_row().cells
        cells[0].text = metric
        cells[1].text = value
        cells[2].text = note
        for cell in cells:
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    style_run(run, 10)

    news_heading = document.add_paragraph()
    news_heading_run = news_heading.add_run("三、要闻简讯")
    style_run(news_heading_run, 13, bold=True, color="1F4E79")

    add_bullet(
        document,
        "东莞",
        "3月18日发布“人工智能+教育”先导计划，公开转引显示其已将通识课、微课、教师梯队、微认证、鸿蒙智慧校园和区域项目学校同步推进，地方实施进入系统化阶段。",
    )
    add_bullet(
        document,
        "南京",
        "3月12日启动全国首个中小学场景共创工作坊，把教师需求说明书、智能体开发和优质课例打通，释放出AI课堂落地进一步做深做实的信号。",
    )
    add_bullet(
        document,
        "淮北与海南",
        "相山区教师AI通识培训与海南智慧课堂骨干培训相继推进，说明地方正在把“先训老师、再进课堂”作为更稳妥的推进顺序。",
    )
    add_bullet(
        document,
        "英国",
        "英国教育部和学校信托案例显示，教师CPD、提示词能力训练、数据边界和校内规则正在成为AI常态化使用的基础设施。",
    )
    add_bullet(
        document,
        "美国",
        "Sonoma Valley学区在3月12日通过AI政策，明确敏感信息、学术诚信和有害内容边界，表明学校系统已开始将AI纳入正式治理规则。",
    )

    radar_heading = document.add_paragraph()
    radar_heading_run = radar_heading.add_run("四、后续跟踪")
    style_run(radar_heading_run, 13, bold=True, color="1F4E79")

    add_bullet(document, "东莞", "继续跟踪课程实施细则、项目学校名单、微认证框架和创新指导中心的后续落地。")
    add_bullet(document, "中国地方", "关注更多城市是否把教师AI素养纳入培训学分、教研评价或常态化教研安排。")
    add_bullet(document, "国际对照", "继续跟踪approved tools、学生披露规则、日志留痕和数据边界是否进一步细化。")

    source_heading = document.add_paragraph()
    source_heading_run = source_heading.add_run("五、参考来源")
    style_run(source_heading_run, 13, bold=True, color="1F4E79")

    sources = [
        "南京市教育局：教育部未来教师公益计划场景共创工作坊在宁启幕",
        "淮北市教育局：相山区中小学教师人工智能通识教育培训启动",
        "新华网海南频道（转引海南日报）：海南省百余名教师共赴“AI课堂”",
        "东莞阳光网（来源：东莞市教育局）：中小学“人工智能+教育”先导计划发布",
        "英国教育部 Teaching 博客：教师 AI 培训与校内 CPD 实践",
        "GovTech：Sonoma Valley Schools Approve Specific Rules for AI Use",
    ]
    for source in sources:
        paragraph = document.add_paragraph(style="List Bullet")
        run = paragraph.add_run(source)
        style_run(run, 10)

    document.save(output_path)
    print(output_path)


if __name__ == "__main__":
    main()
