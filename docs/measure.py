import subprocess, re, sys, os
sys.path.insert(0, '/home/user/NEXORA/docs')
import synopsis_content as C

PDF = '/home/user/tmp_inspect/NEXORA_Project_Synopsis_DDG_Synergy.pdf'
TARGET = {'1  INTRODUCTION': 4, '2  LITERATURE SURVEY': 5, '3  PROBLEM DEFINITION AND OBJECTIVES': 3,
          '4  PROPOSED METHODOLOGY': 5, '5  SYSTEM DESIGN AND ARCHITECTURE': 4, '6  SYSTEM REQUIREMENTS': 2,
          '7  IMPLEMENTATION AND WORK PLAN': 3, '8  EXPECTED RESULTS AND PERFORMANCE EVALUATION': 2,
          '9  CONCLUSION AND FUTURE SCOPE': 1, 'REFERENCES': 2}

n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', PDF], capture_output=True, text=True).stdout).group(1))
pages = []
for i in range(1, n + 1):
    pages.append(re.sub(r'\s+', ' ', subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', PDF, '-'],
                                                    capture_output=True, text=True).stdout).strip())
main_start = None
for idx, t in enumerate(pages):
    if t.startswith(re.sub(r'\s+', ' ', C.CHAPTERS[0]['title'])):
        main_start = idx
        break
marks = []
for idx in range(main_start, n):
    t = pages[idx]
    for ch in C.CHAPTERS:
        if re.sub(r'\s+', ' ', ch['title']) in t:
            marks.append((idx, ch['title']))
    if t.startswith('REFERENCES'):
        marks.append((idx, 'REFERENCES'))

print('total pages:', n, '| prelim:', main_start, '| main:', n - main_start)
for i, (idx, title) in enumerate(marks):
    end = marks[i + 1][0] if i + 1 < len(marks) else n
    got = end - idx
    tgt = TARGET.get(title, '?')
    flag = 'OK' if got == tgt else ('+' if got > tgt else '-')
    print(f'  {title[:46]:46s} pages={got}  target={tgt}  {flag}')
print('  cover + prelim pages =', main_start)
