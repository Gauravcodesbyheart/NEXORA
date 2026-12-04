# -*- coding: utf-8 -*-
"""Iteratively builds the synopsis, converting to PDF to resolve real page numbers."""
import os, re, subprocess, json, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synopsis_content as C
import generate_docx as G

DOCS = os.path.dirname(os.path.abspath(__file__))
OUT = '/home/user/NEXORA/NEXORA_Project_Synopsis_DDG_Synergy.docx'
TMP = '/home/user/tmp_inspect'
PDF = os.path.join(TMP, 'NEXORA_Project_Synopsis_DDG_Synergy.pdf')

PRELIM = ['Certificate of Approval', 'Declaration', 'Acknowledgement', 'Abstract',
          'Table of Contents', 'List of Figures', 'List of Tables and Abbreviations']

FIG_CAPS = ['Layered system architecture of the NEXORA platform',
            'Data flow diagram, level 1',
            'Entity relationship diagram for the core commercial entities',
            'Project schedule as a Gantt chart',
]

TAB_CAPS = [v['caption'] for v in C.TABLES.values() if 'UNUSED' not in v['caption'] and True]
TAB_CAPS = [v['caption'] for k, v in C.TABLES.items() if k != 'TAB_8_2_UNUSED']


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


def roman(n):
    vals = [(10, 'x'), (9, 'ix'), (5, 'v'), (4, 'iv'), (1, 'i')]
    out = ''
    for v, sym in vals:
        while n >= v:
            out += sym; n -= v
    return out


def convert():
    if os.path.exists(PDF):
        os.remove(PDF)
    subprocess.run(['libreoffice', '--headless', '--convert-to', 'pdf', OUT, '--outdir', TMP],
                   check=True, capture_output=True)
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', PDF], capture_output=True, text=True).stdout).group(1))
    pages = []
    for i in range(1, n + 1):
        t = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', PDF, '-'],
                           capture_output=True, text=True).stdout
        pages.append(norm(t))
    return n, pages


def compute_map(pages):
    pm = {}
    main_start = None
    for idx, txt in enumerate(pages):
        if txt.startswith(norm(C.CHAPTERS[0]['title'])):
            main_start = idx
            break
    if main_start is None:
        raise RuntimeError('chapter 1 page not found')

    # preliminary pages 2..main_start  -> roman numbering starting at i on page index 1
    for idx in range(1, main_start):
        r = roman(idx)  # page index 1 => i
        for name in PRELIM:
            if pages[idx].startswith(norm(name)) or pages[idx].startswith(norm(name).upper()):
                pm['PAGE:' + name] = r
    for idx in range(main_start, len(pages)):
        arabic = idx - main_start + 1
        txt = pages[idx]
        if txt.startswith('LIST OF FIGURES') or txt.startswith('LIST OF TABLES'):
            continue
        for ch in C.CHAPTERS:
            if norm(ch['title']) in txt:
                pm.setdefault('CH:' + ch['title'], arabic)
            for sec_title, _ in ch['sections']:
                if norm(sec_title) in txt:
                    pm.setdefault('SEC:' + sec_title, arabic)
        if 'REFERENCES' in txt and 'REFERENCES' not in pm.get('', ''):
            pm.setdefault('CH:REFERENCES', arabic)
        for cap in FIG_CAPS:
            if norm(cap) in txt:
                pm.setdefault('FIG:' + cap, arabic)
        for cap in TAB_CAPS:
            if norm(cap) in txt:
                pm.setdefault('TAB:' + cap, arabic)
    return pm, main_start


if __name__ == '__main__':
    pm = {}
    for it in range(3):
        G.build(OUT, pm)
        n, pages = convert()
        new_pm, main_start = compute_map(pages)
        total = n
        print(f'iteration {it}: pages={n} main_start_index={main_start} main_pages={n - main_start}')
        if new_pm == pm:
            print('page map stable')
            break
        pm = new_pm
    json.dump(pm, open(os.path.join(DOCS, 'page_map.json'), 'w'), indent=1, ensure_ascii=False)
    missing = [k for k, v in pm.items() if v in ('', None)]
    print('mapped keys:', len(pm), 'missing:', missing[:5])
