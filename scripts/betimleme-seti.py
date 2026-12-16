# =============================================================
# BETİMLEME ÖLÇÜM SETİ:  python3 scripts/betimleme-seti.py
# MEB ÖDSGM kazanım kavrama testlerinden (ücretsiz, herkese açık) şekilli 21 soruyu indirir,
# her soruyu ayrı bir JPEG olarak tests/betimleme/ klasörüne keser.
# Resimler MEB'e aittir (tüm hakları saklı): depoya KONMAZ (.gitignore), sadece ölçüm için kullanılır.
# Gerekli: pdftotext ve pdftoppm (poppler-utils), Python Pillow.
# =============================================================
import os, re, subprocess, sys, tempfile, urllib.request
from PIL import Image

KAYNAK = 'https://cdn.eba.gov.tr/yardimcikaynaklar/2022/11/kt/'
# (kimlik, PDF yolu, soru numarası)
SORULAR = [
    ('ucgen-120', '11kt/mat/5_1', 1), ('ucgen-45-30', '11kt/mat/5_1', 8), ('ucgen-alfa-beta', '11kt/mat/5_1', 10),
    ('yarim-cember', '11kt/mat/29', 4), ('ucgen-yarim-cember', '11kt/mat/29', 10), ('silindir-koni', '11kt/mat/35', 3),
    ('paralelkenar', '7kt/mat/24', 9), ('kare-koordinat', '11kt/mat/11_2', 4), ('kareli-ucgen', '11kt/mat/11_2', 10),
    ('kareli-noktalar', '11kt/mat/11_2', 12), ('dik-ucgen-donme', '12kt/mat/19_2', 10), ('parabol', '11kt/mat/17', 4),
    ('sikli-grafik', '11kt/mat/17', 2), ('kosinus-grafik', '11kt/mat/7', 1), ('integral-alan', '12kt/mat/35', 11),
    ('turev-grafik', '12kt/mat/27', 4), ('ustel-dogru', '12kt/mat/1', 6), ('sutun-grafik', '7kt/mat/29', 2),
    ('tablo', '7kt/mat/29', 4), ('cizgi-grafik', '7kt/mat/29', 8), ('daire-grafik', '7kt/mat/29', 11),
]
DPI = 150; S = DPI / 72
HEDEF = os.path.join(os.path.dirname(__file__), '..', 'tests', 'betimleme')


def soru_kutulari(pdf):
    """Her sayfadaki soru numaralarının yerinden soru kutularını çıkarır: {no: (sayfa, x1, y1, x2, y2)}"""
    xml = subprocess.run(['pdftotext', '-bbox', pdf, '-'], capture_output=True, text=True, check=True).stdout
    kutular = {}
    for pi, pg in enumerate(xml.split('<page ')[1:], 1):
        W = float(re.search(r'width="([\d.]+)"', pg).group(1)); H = float(re.search(r'height="([\d.]+)"', pg).group(1))
        qs = []
        for m in re.finditer(r'xMin="([\d.]+)" yMin="([\d.]+)"[^>]*>(\d{1,2})\.</word>', pg):
            x, y, n = float(m[1]), float(m[2]), int(m[3])
            col = 0 if x < 0.15 * W else (1 if 0.45 * W < x < 0.6 * W else None)
            if y >= 60 and col is not None: qs.append((col, y, n, x))
        for col, y, n, x in qs:
            alt = [q[1] for q in qs if q[0] == col and q[1] > y]
            kutular[n] = (pi, x - 8, y - 6, (0.5 * W - 8) if col == 0 else W - 12, (min(alt) - 6) if alt else H - 45)
    return kutular


def main():
    os.makedirs(HEDEF, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        pdfler = {}
        for kimlik, yol, no in SORULAR:
            if yol not in pdfler:
                pdf = os.path.join(tmp, yol.replace('/', '_') + '.pdf')
                urllib.request.urlretrieve(KAYNAK + yol + '.pdf', pdf)
                pdfler[yol] = (pdf, soru_kutulari(pdf))
            pdf, kutular = pdfler[yol]
            if no not in kutular: sys.exit(f'{kimlik}: {yol} içinde {no}. soru bulunamadı')
            pi, x1, y1, x2, y2 = kutular[no]
            png = os.path.join(tmp, 'sayfa')
            subprocess.run(['pdftoppm', '-r', str(DPI), '-f', str(pi), '-l', str(pi), '-png', '-singlefile', pdf, png], check=True)
            im = Image.open(png + '.png').convert('RGB').crop((int(x1 * S), int(y1 * S), int(x2 * S), int(y2 * S)))
            im.save(os.path.join(HEDEF, kimlik + '.jpg'), quality=90)
            print('✓', kimlik)


if __name__ == '__main__':
    main()
