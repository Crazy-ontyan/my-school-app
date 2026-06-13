"""
parse_menu.py
Usage: python parse_menu.py <path_to_pdf>
Outputs JSON to stdout.

Requirements:
  pip install pdfplumber
"""

import sys
import json
import re
import pdfplumber

# X-centers of the 7 day columns (derived from date-row word positions)
COL_CENTERS = [75.9, 179.9, 287.3, 403.6, 517.7, 630.8, 749.8]


def assign_col(x_mid: float) -> int:
    dists = [abs(x_mid - cx) for cx in COL_CENTERS]
    return dists.index(min(dists))


def get_col_dishes(words, y_min: float, y_max: float) -> list[list[str]]:
    """
    Collect words inside the y-band [y_min, y_max] and bucket them
    into 7 columns by x-position.  Returns list[7] of dish-name lists.
    """
    SKIP = {'[A]', '[B]', '[ A ]', '[ B ]', '[ 共通料理 ]',
            '朝', '食', '昼', '夕', 'A', 'B'}
    band = [w for w in words if w['top'] >= y_min and w['bottom'] <= y_max]
    rows: dict[int, dict[int, list[str]]] = {}
    for w in band:
        yr = round(w['top'] / 3) * 3
        c = assign_col((w['x0'] + w['x1']) / 2)
        rows.setdefault(yr, {}).setdefault(c, []).append(w['text'])

    cols: list[list[str]] = [[] for _ in range(7)]
    for yr in sorted(rows):
        for c in range(7):
            if c in rows[yr]:
                txt = ' '.join(rows[yr][c])
                if txt not in SKIP and not re.search(r'kcal|蛋白質|脂質|食塩', txt):
                    cols[c].append(txt)
    return cols


def parse_nutrition(kcal_line: str, fat_line: str) -> list[dict]:
    kcals    = re.findall(r'(\d+)kcal', kcal_line)
    proteins = re.findall(r'蛋白質\s*([\d.]+)', kcal_line)
    fats     = re.findall(r'脂質\s*([\d.]+)', fat_line)
    salts    = re.findall(r'食塩\s*([\d.]+)', fat_line)
    result = []
    for i in range(7):
        result.append({
            'energy':  int(kcals[i])      if i < len(kcals)    else None,
            'protein': float(proteins[i]) if i < len(proteins) else None,
            'fat':     float(fats[i])     if i < len(fats)     else None,
            'salt':    float(salts[i])    if i < len(salts)    else None,
        })
    return result


def extract_menu(pdf_path: str) -> dict:
    with pdfplumber.open(pdf_path) as pdf:
        page  = pdf.pages[0]
        words = page.extract_words()
        text  = page.extract_text()

    lines = [l.strip() for l in text.split('\n') if l.strip()]

    # --- Column dish extraction (y-bands tuned to this PDF layout) ---
    bf_cols     = get_col_dishes(words, 120, 180)   # 朝食 おかず2品
    lunch_cols  = get_col_dishes(words, 248, 303)   # 昼食
    dinner_cols = get_col_dishes(words, 330, 430)   # 夕食

    # --- Nutrition (from raw text lines; order matches L→R columns) ---
    # line indices (0-based after stripping blanks):
    #  18-19: breakfast A kcal / fat
    #  21-22: breakfast B kcal / fat
    #  27-28: lunch kcal / fat
    #  41-42: dinner A kcal / fat
    #  44-45: dinner B kcal / fat  (Mon–Wed only)
    bf_a_nutr   = parse_nutrition(lines[18], lines[19])
    bf_b_nutr   = parse_nutrition(lines[21], lines[22])
    lunch_nutr  = parse_nutrition(lines[27], lines[28])
    din_a_nutr  = parse_nutrition(lines[41], lines[42])
    din_b_nutr  = parse_nutrition(lines[44], lines[45]) if len(lines) > 45 else [{}] * 7

    days_label = ['月', '火', '水', '木', '金', '土', '日']
    dates_num  = [8, 9, 10, 11, 12, 13, 14]

    menu_days = []
    for i in range(7):
        dinner_nutr: dict = {'A': din_a_nutr[i]}
        if i < 3 and din_b_nutr[i].get('energy'):
            dinner_nutr['B'] = din_b_nutr[i]

        menu_days.append({
            'day':  days_label[i],
            'date': f'6/{dates_num[i]}',
            'breakfast': {
                'optionA': ['ごはん'],
                'optionB': ['パン', 'ジャム･マーガリン'],
                'common':  bf_cols[i] + ['野菜サラダ', '味噌汁', '牛乳（200ml）'],
                'nutrition': {
                    'A': bf_a_nutr[i],
                    'B': bf_b_nutr[i],
                },
            },
            'lunch': {
                'dishes':    lunch_cols[i],
                'nutrition': lunch_nutr[i],
            },
            'dinner': {
                'dishes':    dinner_cols[i],
                'nutrition': dinner_nutr,
            },
        })

    return {
        'period': '2026/6/8〜2026/6/14',
        'notice': '※仕入れの都合により献立が変更になる場合があります。',
        'days':   menu_days,
    }


if __name__ == '__main__':
    path = sys.argv[1] if len(sys.argv) > 1 else 'kondate.pdf'
    result = extract_menu(path)
    print(json.dumps(result, ensure_ascii=False, indent=2))
