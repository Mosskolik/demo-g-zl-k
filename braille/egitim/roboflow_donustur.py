"""
Roboflow Universe COCO dışa aktarımları → bizim gerçek fotoğraf biçimimiz
(<ad>.labeled.jpg + <ad>.labeled.csv; satır başına x1;y1;x2;y2;kod — 0..1 koordinat, kod = 6 bitlik maske, -1 = belirsiz hücre).

Sınıf adları İngilizce Braille'e (UEB) göre 6 noktaya çevrilir. Deseni belirsiz sınıflar (tırnak, parantez, vurgu…) kod -1 alır:
eğitimde bu kutuların çevresi kayıptan çıkarılır. BLANK (boş hücre) kutuları atılır — boş hücre zaten "hücre yok" demektir.
Roboflow her kaynak fotoğrafı döndürüp çoğaltmış; her kaynaktan yalnız bir kopya tutulur (dosya adındaki .rf.<özet> atılarak).
"640x640'a germe" uygulanmış setlerde, kutuların en/boy oranı Angelina'daki doğal orana (~0,67) gelecek şekilde görüntü yeniden genişletilir.
Her hücresi etiketlenmemiş setler 'kismi__' önekiyle yazılır: eğitimde yalnızca etiketli kutuların çevresinden öğrenilir.

  python roboflow_donustur.py <roboflow klasörü> <çıktı klasörü>
"""
import collections, json, os, re, statistics, sys
import cv2

HARF = {'A': '1', 'B': '12', 'C': '14', 'D': '145', 'E': '15', 'F': '124', 'G': '1245', 'H': '125', 'I': '24', 'J': '245',
        'K': '13', 'L': '123', 'M': '134', 'N': '1345', 'O': '135', 'P': '1234', 'Q': '12345', 'R': '1235', 'S': '234',
        'T': '2345', 'U': '136', 'V': '1236', 'W': '2456', 'X': '1346', 'Y': '13456', 'Z': '1356'}
RAKAM = {'1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E', '6': 'F', '7': 'G', '8': 'H', '9': 'I', '0': 'J', '10': 'J'}
UEB = {  # İngilizce Grade 2 kısaltmaları ve noktalama (UEB)
    'AND': '12346', 'FOR': '123456', 'OF': '12356', 'THE': '2346', 'WITH': '23456',
    'CH': '16', 'GH': '126', 'SH': '146', 'TH': '1456', 'WH': '156', 'ED': '1246', 'ER': '12456', 'OU': '1256', 'OW': '246',
    'AR': '345', 'ST': '34', '-ING': '346', 'EN': '26', 'IN': '35',
    'COMMA': '2', 'SEMICOLON': '23', 'COLON': '25', 'FULL STOP': '256', 'PERIOD': '256', 'EXCLAMATION MARK': '235', 'EXCLAMATION': '235',
    'QUESTION MARK': '236', 'QUESTION': '236', 'HYPHEN': '36', 'DASH': '36', 'APOSTROPHE': '3', 'SINGLE QUOTE': '3',
    'CAPS': '6', 'CAPITAL': '6', 'NUM': '3456', 'NUMBERSIGN': '3456', 'LETTER': '56',
}
ATLA = {'BLANK', 'DOTS', 'OBJECTS', 'CHARACTERS'}  # boş hücre ve Roboflow üst kategorileri


def kod(ad):
    """Sınıf adı → 6 bit maske; None = atla, -1 = belirsiz."""
    a = ad.strip().upper()
    if a in ATLA: return None
    if ' - ' in a: a = a.split(' - ')[0]          # 'A - 1' → A
    a = RAKAM.get(a, a)
    d = HARF.get(a) or UEB.get(a)
    if d is None: return -1
    return sum(1 << (int(c) - 1) for c in d)


SETLER = {  # klasör: (her hücre etiketli mi, en/boy düzeltmesi)
    'braille-v5': (True, True),
    'my-first-project-hmzkm': (False, False),
    'braille-to-text-custom-vtzmb': (False, False),
}


def main():
    kok, cikti = sys.argv[1], sys.argv[2]
    os.makedirs(cikti, exist_ok=True)
    rapor = {}
    for klasor, (tam, en_boy) in SETLER.items():
        sayac = collections.Counter(); gorulen = set(); belirsiz_ad = collections.Counter()
        for bolum in ('train', 'valid', 'test'):
            jy = os.path.join(kok, klasor, bolum, '_annotations.coco.json')
            if not os.path.exists(jy): continue
            j = json.load(open(jy))
            kat = {c['id']: c['name'] for c in j['categories']}
            kutular = collections.defaultdict(list)
            for a in j['annotations']: kutular[a['image_id']].append(a)
            for im in sorted(j['images'], key=lambda i: i['file_name']):
                kaynak = re.sub(r'\.rf\.[0-9a-f]+', '', im['file_name'])
                if kaynak in gorulen: sayac['kopya'] += 1; continue
                gorulen.add(kaynak)
                satirlar = []
                for a in kutular[im['id']]:
                    k = kod(kat[a['category_id']])
                    if k is None: continue
                    if k == -1: belirsiz_ad[kat[a['category_id']]] += 1
                    x, y, w, h = a['bbox']
                    satirlar.append((x, y, x + w, y + h, k))
                oranlar = [(r[2] - r[0]) / (r[3] - r[1]) for r in satirlar if r[4] > 0 and r[3] > r[1]]
                if len(oranlar) < 5: sayac['az_kutu'] += 1; continue
                med = statistics.median(oranlar)
                if med > 1.0 or med < 0.35: sayac['yan_cekilmis'] += 1; continue  # hücreler 90° dönük ya da bozuk
                g = cv2.imread(os.path.join(kok, klasor, bolum, im['file_name']))
                if g is None: continue
                H, W = g.shape[:2]; f = 1.0
                if en_boy:
                    f = min(1.6, max(0.8, 0.67 / med))
                    if abs(f - 1) > 0.08:
                        g = cv2.resize(g, (int(round(W * f)), H), interpolation=cv2.INTER_CUBIC); W = g.shape[1]
                    else: f = 1.0
                ad = ('' if tam else 'kismi__') + klasor + '__' + re.sub(r'[^A-Za-z0-9_.-]', '_', kaynak)[:-4]
                cv2.imwrite(os.path.join(cikti, ad + '.labeled.jpg'), g, [cv2.IMWRITE_JPEG_QUALITY, 92])
                with open(os.path.join(cikti, ad + '.labeled.csv'), 'w') as fo:
                    for x1, y1, x2, y2, k in satirlar:
                        fo.write(f'{max(0, x1 * f) / W:.6f};{max(0, y1) / H:.6f};{min(W, x2 * f) / W:.6f};{min(H, y2) / H:.6f};{k}\n')
                sayac['yazilan'] += 1; sayac['kutu'] += len(satirlar); sayac['belirsiz'] += sum(1 for s in satirlar if s[4] == -1)
        rapor[klasor] = dict(sayac); rapor[klasor]['belirsiz_siniflar'] = dict(belirsiz_ad.most_common())
        print(klasor, rapor[klasor], flush=True)
    json.dump(rapor, open(os.path.join(cikti, 'donusum_raporu.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
