# -*- coding: utf-8 -*-
"""Builds the NEXORA Project Synopsis in BCET CSE prescribed format (.docx)."""
import os, sys, math
from docx import Document
from docx.shared import Pt, Inches, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING, WD_TAB_ALIGNMENT, WD_TAB_LEADER, WD_BREAK
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synopsis_content as C

DOCS = os.path.dirname(os.path.abspath(__file__))
DIAG = os.path.join(DOCS, 'diagrams')
FONT = 'Times New Roman'
USABLE = 5.77  # A4 width 8.27in - left 1.5in - right 1.0in
FIG_SCALE = 0.74

TEAM = [
    ('Gaurav Singh', '12500123071', 'Team Leader'),
    ('Devjoyti Ball', '12500123067', 'Member'),
    ('Deepmanshu Raj', '12500123066', 'Member'),
]

# ------------------------------------------------------------------ helpers
def set_cell_font(cell, size=11, bold=False):
    for p in cell.paragraphs:
        p.paragraph_format.line_spacing = 1.0
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for r in p.runs:
            r.font.name = FONT
            r.font.size = Pt(size)
            r.font.bold = bold
            r.font.color.rgb = RGBColor(0, 0, 0)


def para(doc, text='', size=12, bold=False, italic=False, align='justify', space_before=0,
         space_after=0, line=1.5, indent_first=0.0, color=None, keep_with_next=False):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_before = Pt(space_before)
    pf.space_after = Pt(space_after)
    pf.line_spacing = line
    pf.first_line_indent = Inches(indent_first)
    pf.keep_with_next = keep_with_next
    pf.alignment = {'justify': WD_ALIGN_PARAGRAPH.JUSTIFY, 'center': WD_ALIGN_PARAGRAPH.CENTER,
                    'left': WD_ALIGN_PARAGRAPH.LEFT, 'right': WD_ALIGN_PARAGRAPH.RIGHT}[align]
    if text:
        r = p.add_run(text)
        r.font.name = FONT
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        if color:
            r.font.color.rgb = color
    return p


def rich_para(doc, runs, size=12, align='justify', line=1.5, space_after=0, indent_first=0.0):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing = line
    pf.space_before = Pt(0)
    pf.space_after = Pt(space_after)
    pf.first_line_indent = Inches(indent_first)
    pf.alignment = {'justify': WD_ALIGN_PARAGRAPH.JUSTIFY, 'center': WD_ALIGN_PARAGRAPH.CENTER,
                    'left': WD_ALIGN_PARAGRAPH.LEFT}[align]
    for item in runs:
        kind, txt = item[0], item[1]
        ital = item[2] if len(item) > 2 else False
        r = p.add_run(txt)
        r.font.name = FONT
        r.font.size = Pt(size)
        r.font.bold = (kind == 'B')
        r.font.italic = ital
    return p


def add_field(paragraph, instr):
    r = paragraph.add_run()
    fld1 = OxmlElement('w:fldChar'); fld1.set(qn('w:fldCharType'), 'begin')
    it = OxmlElement('w:instrText'); it.set(qn('xml:space'), 'preserve'); it.text = instr
    fld2 = OxmlElement('w:fldChar'); fld2.set(qn('w:fldCharType'), 'end')
    r._r.append(fld1); r._r.append(it); r._r.append(fld2)
    r.font.name = FONT
    r.font.size = Pt(11)


def set_page_numbering(section, fmt, start):
    sectPr = section._sectPr
    pg = sectPr.find(qn('w:pgNumType'))
    if pg is None:
        pg = OxmlElement('w:pgNumType'); sectPr.append(pg)
    pg.set(qn('w:fmt'), fmt)
    pg.set(qn('w:start'), str(start))


def footer_page_number(section, enabled=True):
    footer = section.footer
    footer.is_linked_to_previous = False
    p = footer.paragraphs[0]
    p.text = ''
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    if enabled:
        add_field(p, ' PAGE ')


def page_break(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(0)
    p.add_run().add_break(WD_BREAK.PAGE)


def toc_line(doc, label, page, size=12, bold=False, right_tab=USABLE):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing = 1.05
    pf.space_before = Pt(0)
    pf.space_after = Pt(1)
    pf.tab_stops.add_tab_stop(Inches(right_tab), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
    r = p.add_run(label)
    r.font.name = FONT; r.font.size = Pt(size); r.font.bold = bold
    r2 = p.add_run('\t' + str(page))
    r2.font.name = FONT; r2.font.size = Pt(size); r2.font.bold = bold
    return p


def add_figure(doc, relpath, caption, width_in, page_map):
    path = os.path.join(DIAG, relpath) if not relpath.startswith('..') else os.path.normpath(os.path.join(DIAG, relpath))
    key = 'FIG:' + caption
    num = page_map.get(key, '')
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    p.add_run().add_picture(path, width=Inches(min(width_in, USABLE) * FIG_SCALE))
    cp = para(doc, caption, size=11, align='center',
              line=1.15, space_after=8)
    return cp


def add_table_block(doc, spec, page_map, caption_with_page=True):
    cap = spec['caption']
    num = page_map.get('TAB:' + cap, '')
    label = cap
    para(doc, label, size=11, bold=True, align='left', line=1.15, space_before=10, space_after=4,
         keep_with_next=True)
    rows = spec['rows']
    tbl = doc.add_table(rows=len(rows) + 1, cols=len(spec['headers']))
    tbl.style = 'Table Grid'
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    # repeat the header row when a table breaks across pages
    trPr = tbl.rows[0]._tr.get_or_add_trPr()
    hdr_el = OxmlElement('w:tblHeader'); hdr_el.set(qn('w:val'), 'true'); trPr.append(hdr_el)
    for ci, h in enumerate(spec['headers']):
        cell = tbl.cell(0, ci)
        cell.text = h
        set_cell_font(cell, size=10.5, bold=True)
        shade = OxmlElement('w:shd'); shade.set(qn('w:val'), 'clear')
        shade.set(qn('w:fill'), 'E8EEF2')
        cell._tc.get_or_add_tcPr().append(shade)
    for ri, row in enumerate(rows, start=1):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri, ci)
            cell.text = str(val)
            set_cell_font(cell, size=10.5)
    for ci, w in enumerate(spec['widths']):
        for row in tbl.rows:
            row.cells[ci].width = Inches(w)
    para(doc, '', size=6, line=1.0, space_after=4)
    return tbl


# ------------------------------------------------------------------ builder
def build(out_path, page_map=None):
    page_map = page_map or {}
    doc = Document()

    # base style
    st = doc.styles['Normal']
    st.font.name = FONT
    st.font.size = Pt(12)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
    st.paragraph_format.line_spacing = 1.5
    st.paragraph_format.space_after = Pt(0)
    st.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    # ---------------- SECTION 1: COVER (no page number)
    s1 = doc.sections[0]
    s1.page_width = Inches(8.27); s1.page_height = Inches(11.69)
    s1.top_margin = Inches(1); s1.bottom_margin = Inches(1)
    s1.left_margin = Inches(1.5); s1.right_margin = Inches(1)
    footer_page_number(s1, enabled=False)

    emblem = os.path.join(DOCS, 'bcet_emblem.png')
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(4)
    p.add_run().add_picture(emblem, width=Inches(1.15))

    para(doc, 'BENGAL COLLEGE OF ENGINEERING & TECHNOLOGY', size=15, bold=True, align='center', line=1.1)
    para(doc, 'DURGAPUR, WEST BENGAL', size=12.5, bold=True, align='center', line=1.1, space_after=2)
    para(doc, 'Department of Computer Science & Engineering', size=12, bold=True, align='center',
         line=1.1, space_after=12)

    para(doc, 'FINAL YEAR PROJECT SYNOPSIS', size=13, bold=True, align='center', line=1.1, space_after=2)
    para(doc, 'ON', size=12, bold=True, align='center', line=1.1, space_after=4)
    para(doc, 'NEXORA \u2014 The All-in-One Business Operating System', size=19, bold=True,
         align='center', line=1.15, space_after=2)
    para(doc, 'An AI-Powered Multi-Tenant Cloud ERP and Business Management SaaS Platform', size=11.5,
         italic=True, align='center', line=1.1, space_after=10)

    para(doc, 'Submitted in partial fulfilment of the requirements for the award of the degree of',
         size=12, align='center', line=1.1, space_after=4)
    para(doc, 'BACHELOR OF TECHNOLOGY', size=13.5, bold=True, align='center', line=1.1, space_after=2)
    para(doc, 'IN', size=12, bold=True, align='center', line=1.1, space_after=2)
    para(doc, 'COMPUTER SCIENCE & ENGINEERING', size=13, bold=True, align='center', line=1.1, space_after=12)

    para(doc, 'Submitted by', size=12, bold=True, align='center', line=1.1, space_after=4)
    t = doc.add_table(rows=3, cols=2)
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (nm, roll, role) in enumerate(TEAM):
        t.cell(i, 0).text = nm + ('  (Team Leader)' if role == 'Team Leader' else '')
        t.cell(i, 1).text = roll
        for ci in range(2):
            set_cell_font(t.cell(i, ci), size=12, bold=(ci == 0))
            t.cell(i, ci).paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    for row in t.rows:
        row.cells[0].width = Inches(2.9)
        row.cells[1].width = Inches(2.4)

    para(doc, '', size=8, line=1.0, space_after=6)
    para(doc, 'Under the guidance of', size=12, bold=True, align='center', line=1.1, space_after=3)
    para(doc, 'Mrs. Puja Chakraborty', size=13, bold=True, align='center', line=1.1, space_after=1)
    para(doc, 'Assistant Professor, Department of Computer Science & Engineering', size=11.5,
         align='center', line=1.1, space_after=8)
    para(doc, 'Academic Session: 2026\u20132027  |  Semester VII', size=12, bold=True, align='center', line=1.1)

    # ---------------- SECTION 2: PRELIMINARY PAGES (roman)
    s2 = doc.add_section(WD_SECTION.NEW_PAGE)
    s2.page_width = Inches(8.27); s2.page_height = Inches(11.69)
    s2.top_margin = Inches(1); s2.bottom_margin = Inches(1)
    s2.left_margin = Inches(1.5); s2.right_margin = Inches(1)
    set_page_numbering(s2, 'lowerRoman', 1)
    footer_page_number(s2, enabled=True)
    s2.footer.is_linked_to_previous = False
    fp = s2.footer.paragraphs[0]; fp.text = ''; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_field(fp, ' PAGE ')

    def prelim_heading(txt):
        para(doc, txt, size=16, bold=True, align='center', line=1.2, space_after=14)

    # Certificate of Approval
    prelim_heading('CERTIFICATE OF APPROVAL')
    para(doc, 'This is to certify that the project synopsis entitled \u201cNEXORA \u2014 The All-in-One Business '
              'Operating System\u201d, submitted by the students of the 7th Semester, Department of Computer Science '
              '& Engineering, Bengal College of Engineering & Technology, Durgapur, has been prepared under the '
              'guidance of the assigned project supervisor.', space_after=10)
    para(doc, 'The proposed work has been examined and is approved for further development as part of the final year '
              'B.Tech project for the academic session 2026\u20132027. The students shall carry out the proposed work in '
              'accordance with the academic requirements of the Department and the University.', space_after=10)

    sub = doc.add_table(rows=3, cols=2)
    sub.alignment = WD_TABLE_ALIGNMENT.CENTER
    sub.cell(0, 0).text = 'Submitted by'
    sub.cell(0, 1).text = 'Supervisor'
    sub.cell(1, 0).text = 'Gaurav Singh (12500123071)\nDevjoyti Ball (12500123067)\nDeepmanshu Raj (12500123066)'
    sub.cell(1, 1).text = 'Mrs. Puja Chakraborty\nAssistant Professor, Dept. of CSE'
    sub.cell(2, 0).text = 'Team DDG Synergy  |  Semester VII'
    sub.cell(2, 1).text = 'BCET, Durgapur'
    for ri, row in enumerate(sub.rows):
        for ci in range(2):
            set_cell_font(sub.cell(ri, ci), size=11, bold=(ri == 0))
            sub.cell(ri, ci).paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    for row in sub.rows:
        row.cells[0].width = Inches(2.9)
        row.cells[1].width = Inches(2.4)

    para(doc, '', size=10, line=1.0, space_after=26)
    sig = doc.add_table(rows=2, cols=2)
    sig.alignment = WD_TABLE_ALIGNMENT.CENTER
    sig.cell(0, 0).text = '____________________________'
    sig.cell(0, 1).text = '____________________________'
    sig.cell(1, 0).text = 'Signature of Project Supervisor'
    sig.cell(1, 1).text = 'Signature of Project Coordinator / Convener'
    for row in sig.rows:
        for c in row.cells:
            c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            set_cell_font(c, size=11)
    para(doc, '', size=10, line=1.0, space_after=24)
    para(doc, '____________________________', size=11, align='center', space_after=2)
    para(doc, 'Signature and Seal of HOD, CSE', size=11, align='center')

    page_break(doc)

    # Declaration
    prelim_heading('DECLARATION')
    para(doc, 'We hereby declare that the project synopsis entitled \u201cNEXORA \u2014 The All-in-One Business '
              'Operating System\u201d is an original proposal prepared by us under the guidance of our assigned project '
              'supervisor. All research papers, books, datasets, software libraries and other materials consulted have '
              'been duly acknowledged and cited.', space_after=10)
    para(doc, 'We further declare that the proposed work has not been submitted elsewhere for the award of any degree '
              'or diploma. We shall be responsible for the authenticity of the information, experimental findings and '
              'technical work presented during the course of the project.', space_after=10)
    para(doc, 'All figures reported from the demonstration dataset of the platform are clearly identified as '
              'demonstration data, and no commercial customer, certification or partnership is claimed as fact.',
         space_after=16)

    dt = doc.add_table(rows=4, cols=3)
    dt.style = 'Table Grid'
    hdr = ['Name', 'University roll number', 'Signature']
    for ci, h in enumerate(hdr):
        dt.cell(0, ci).text = h
        set_cell_font(dt.cell(0, ci), size=11, bold=True)
    for ri, (nm, roll, role) in enumerate(TEAM, start=1):
        for ci, v in enumerate([nm, roll, '']):
            dt.cell(ri, ci).text = v
            set_cell_font(dt.cell(ri, ci), size=11)
    for ci, w in enumerate([2.1, 1.8, 1.9]):
        for row in dt.rows:
            row.cells[ci].width = Inches(w)
    para(doc, '', size=10, line=1.0, space_after=16)
    para(doc, 'Date: ____________', size=12, align='left')
    para(doc, 'Place: Durgapur', size=12, align='left')

    page_break(doc)

    # Acknowledgement
    prelim_heading('ACKNOWLEDGEMENT')
    para(doc, 'It gives us great pleasure to present this synopsis for our final year project. The completion of this '
              'work would not have been possible without the guidance, encouragement and support that we received '
              'from many people, and we wish to record our gratitude to them.', space_after=8)
    para(doc, 'We express our sincere gratitude to our project guide, Mrs. Puja Chakraborty, Assistant Professor, '
              'Department of Computer Science and Engineering, Bengal College of Engineering & Technology, Durgapur, '
              'for her continuous supervision, patient review of every iteration of this work, and her insistence on '
              'precision in both the engineering and the documentation. Her suggestions on the multi-tenant design and '
              'on the evaluation methodology materially shaped the final system.', space_after=8)
    para(doc, 'We are grateful to the Head of the Department of Computer Science and Engineering for providing the '
              'laboratory facilities and the academic environment in which this project could be carried out, and to '
              'the Principal of Bengal College of Engineering & Technology for the institutional support extended to '
              'us throughout the session.', space_after=8)
    para(doc, 'We thank the faculty members of the department for their instruction during the course of our programme, '
              'and the members of the evaluation committee for their time and their constructive criticism. We also '
              'thank our classmates who reviewed early builds of the platform and reported defects.', space_after=8)
    para(doc, 'Finally, we thank our families for their patience and their constant encouragement during the long '
              'months in which this work was carried out.', space_after=18)
    para(doc, 'Team DDG Synergy', size=12, bold=True, align='right')
    for nm, roll, _ in TEAM:
        para(doc, f'{nm}  ({roll})', size=12, align='right')

    page_break(doc)

    # Abstract
    prelim_heading('ABSTRACT')
    para(doc, C.ABSTRACT, space_after=10)
    ap = doc.add_paragraph()
    ap.paragraph_format.line_spacing = 1.5
    ap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    r = ap.add_run('Keywords: ')
    r.font.name = FONT; r.font.size = Pt(12); r.font.bold = True
    r2 = ap.add_run(C.KEYWORDS)
    r2.font.name = FONT; r2.font.size = Pt(12); r2.font.italic = True

    page_break(doc)

    # Table of Contents
    prelim_heading('TABLE OF CONTENTS')
    toc_line(doc, 'Certificate of Approval', page_map.get('PAGE:Certificate of Approval', 'ii'), bold=False)
    toc_line(doc, 'Declaration', page_map.get('PAGE:Declaration', 'iii'))
    toc_line(doc, 'Acknowledgement', page_map.get('PAGE:Acknowledgement', 'iv'))
    toc_line(doc, 'Abstract', page_map.get('PAGE:Abstract', 'v'))
    toc_line(doc, 'Table of Contents', page_map.get('PAGE:Table of Contents', 'vi'))
    toc_line(doc, 'List of Figures', page_map.get('PAGE:List of Figures', 'vii'))
    toc_line(doc, 'List of Tables and Abbreviations',
             page_map.get('PAGE:List of Tables and Abbreviations', 'viii'))
    para(doc, '', size=6, line=1.0, space_after=6)
    for ch in C.CHAPTERS:
        title = ch['title']
        toc_line(doc, title, page_map.get('CH:' + title, ''), bold=True)
        for sec_title, _ in ch['sections']:
            toc_line(doc, '        ' + sec_title, page_map.get('SEC:' + sec_title, ''), size=11.5)
    para(doc, '', size=6, line=1.0, space_after=6)
    toc_line(doc, 'REFERENCES', page_map.get('CH:REFERENCES', ''), bold=True)

    page_break(doc)

    # List of Figures
    prelim_heading('LIST OF FIGURES')
    fig_rows = [('Fig. 5.1', 'Layered system architecture of the NEXORA platform'),
                ('Fig. 5.2', 'Data flow diagram, level 1'),
                ('Fig. 5.3', 'Entity relationship diagram for the core commercial entities'),
                ('Fig. 7.1', 'Project schedule as a Gantt chart'),
                ]
    # include methodology figure reference (Fig 4.1 is textual, keep list to embedded figures)
    for num, cap in fig_rows:
        key = None
        for k in page_map:
            if k.startswith('FIG:') and k.endswith(cap):
                key = k
        toc_line(doc, f'{num}   {cap}', page_map.get(key, '') if key else '')

    page_break(doc)

    # List of Tables and Abbreviations
    prelim_heading('LIST OF TABLES AND ABBREVIATIONS')
    tab_list = [('Table 2.1', 'Comparative analysis of reviewed literature and identified gaps'),
                ('Table 3.1', 'Mapping of objectives to implementing modules and verification method'),
                ('Table 5.1', 'Principal collections and their purpose'),
                ('Table 6.1', 'Hardware requirements'),
                ('Table 6.2', 'Software requirements and versions used'),
                ('Table 7.1', 'Work breakdown and responsibility assignment'),
                ('Table 8.1', 'Representative cases from the automated end-to-end suite'),
]
    for num, cap in tab_list:
        key = None
        for k in page_map:
            if k.startswith('TAB:') and k.endswith(cap):
                key = k
        toc_line(doc, f'{num}   {cap}', page_map.get(key, '') if key else '', size=11.5)
    para(doc, '', size=8, line=1.0, space_after=6)
    para(doc, 'Abbreviations', size=12, bold=True, align='left', space_after=4)
    at = doc.add_table(rows=len(C.ABBREVIATIONS) + 1, cols=2)
    at.style = 'Table Grid'
    at.cell(0, 0).text = 'Abbreviation'
    at.cell(0, 1).text = 'Expansion'
    for ci in range(2):
        set_cell_font(at.cell(0, ci), size=10.5, bold=True)
        shade = OxmlElement('w:shd'); shade.set(qn('w:val'), 'clear'); shade.set(qn('w:fill'), 'E8EEF2')
        at.cell(0, ci)._tc.get_or_add_tcPr().append(shade)
    for ri, (a, e) in enumerate(C.ABBREVIATIONS, start=1):
        at.cell(ri, 0).text = a
        at.cell(ri, 1).text = e
        set_cell_font(at.cell(ri, 0), size=9.5, bold=True)
        set_cell_font(at.cell(ri, 1), size=9.5)
        for p_ in at.cell(ri, 0).paragraphs + at.cell(ri, 1).paragraphs:
            p_.paragraph_format.space_before = Pt(0)
            p_.paragraph_format.space_after = Pt(0)
    for row in at.rows:
        row.cells[0].width = Inches(1.3)
        row.cells[1].width = Inches(4.4)

    # ---------------- SECTION 3: MAIN BODY (arabic)
    s3 = doc.add_section(WD_SECTION.NEW_PAGE)
    s3.page_width = Inches(8.27); s3.page_height = Inches(11.69)
    s3.top_margin = Inches(1); s3.bottom_margin = Inches(1)
    s3.left_margin = Inches(1.5); s3.right_margin = Inches(1)
    set_page_numbering(s3, 'decimal', 1)
    s3.footer.is_linked_to_previous = False
    fp3 = s3.footer.paragraphs[0]; fp3.text = ''; fp3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_field(fp3, ' PAGE ')

    equations = {
        'EQ_SLOPE': 'b = \u03a3 (x\u1d62 \u2212 x\u0304)(y\u1d62 \u2212 \u0233) / \u03a3 (x\u1d62 \u2212 x\u0304)\u00b2 ,      a = \u0233 \u2212 b\u00b7x\u0304',
        'EQ_FORECAST': '\u0177(n+k) = a + b\u00b7(n + k) ,   with the residual band  \u0177 \u00b1 1.96\u03c3\u2091',
        'EQ_ZSCORE': 'z = (x \u2212 \u03bc) / \u03c3 ,   anomaly flagged when |z| > 2.5',
    }

    first_chapter = True
    for ch in C.CHAPTERS:
        if not first_chapter:
            page_break(doc)
        first_chapter = False
        para(doc, ch['title'], size=16, bold=True, align='center', line=1.2, space_after=14,
             keep_with_next=True)
        for sec_title, blocks in ch['sections']:
            para(doc, sec_title, size=14, bold=True, align='left', line=1.25, space_before=12,
                 space_after=6, keep_with_next=True)
            for block in blocks:
                if isinstance(block, tuple):
                    if block[0] == 'TABLE':
                        add_table_block(doc, C.TABLES[block[1]], page_map)
                    elif block[0] == 'FIGURE':
                        rel, cap, w = block[1]
                        add_figure(doc, rel, cap, w, page_map)
                    elif block[0] == 'EQUATION':
                        eq = doc.add_paragraph()
                        eq.alignment = WD_ALIGN_PARAGRAPH.CENTER
                        eq.paragraph_format.line_spacing = 1.5
                        eq.paragraph_format.space_before = Pt(4)
                        eq.paragraph_format.space_after = Pt(4)
                        r = eq.add_run(equations[block[1]])
                        r.font.name = FONT; r.font.size = Pt(12); r.font.italic = True
                    continue
                # list of runs separated by ||P|| / ||L||
                runs, ital = [], False
                for item in block:
                    if item == C.P:
                        if runs:
                            rich_para(doc, runs, space_after=6)
                        runs = []
                    elif item == C.L:
                        runs.append(('N', ' ', False))
                    else:
                        runs.append(item)
                if runs:
                    rich_para(doc, runs, space_after=6)

    # References
    page_break(doc)
    para(doc, 'REFERENCES', size=16, bold=True, align='center', line=1.2, space_after=12,
         keep_with_next=True)
    for i, ref in enumerate(C.REFERENCES, start=1):
        p = doc.add_paragraph()
        pf = p.paragraph_format
        pf.line_spacing = 1.35
        pf.space_after = Pt(6)
        pf.left_indent = Inches(0.45)
        pf.first_line_indent = Inches(-0.45)
        pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        r = p.add_run(f'[{i}]  ')
        r.font.name = FONT; r.font.size = Pt(11.5)
        r2 = p.add_run(ref)
        r2.font.name = FONT; r2.font.size = Pt(11.5)

    doc.save(out_path)
    return out_path


if __name__ == '__main__':
    import json
    pm_path = os.path.join(DOCS, 'page_map.json')
    pm = {}
    if os.path.exists(pm_path):
        pm = json.load(open(pm_path))
    out = build('/home/user/NEXORA/NEXORA_Project_Synopsis_DDG_Synergy.docx', pm)
    print('Saved', out)
