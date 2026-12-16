"""
DSBI (Double-Sided Braille Image dataset, github.com/yeluo1994/DSBI) → bizim gerçek fotoğraf biçimimiz
(Angelina tipi: <ad>.labeled.jpg + <ad>.labeled.csv, satır başına x1;y1;x2;y2;kod — koordinatlar 0..1, kod = 6 bitlik maske).

DSBI etiketleri, eğikliği düzeltilmiş "+recto.jpg" görüntüleri içindir. Dikey çizgiler hücrenin iki nokta sütununun,
yatay çizgiler üç nokta satırının konumudur (nokta merkezleri). Kutu, noktaların yarım aralık dışına genişletilir;
böylece degerlendir.nokta_yeri noktaları tam merkezlerine koyar. Sadece ön yüz (recto) hücreler etiketlenir; arka yüz
çukurları etiketsiz kalır ve model onları "hücre değil" olarak öğrenir.

  python dsbi_donustur.py <DSBI klasörü> <çıktı klasörü> [test_her=4]
Her test_her. sayfa test için ayrılır (<çıktı>/test), gerisi eğitim (<çıktı>/egitim).
"""
import glob, os, shutil, sys
import cv2


def oku(txt):
    with open(txt) as f:
        satir = [s.rstrip('\n') for s in f]
    if len(satir) < 4: return []
    v = [float(x) for x in satir[1].split()]
    h = [float(x) for x in satir[2].split()]
    hucreler = []
    for s in satir[3:]:
        p = s.split()
        if len(p) != 8: continue
        r, c = int(p[0]), int(p[1])
        bit = p[2:]
        kod = sum(1 << i for i, b in enumerate(bit) if b == '1')
        if kod == 0: continue
        sol, sag = v[(c - 1) * 2], v[(c - 1) * 2 + 1]
        ust, alt = h[(r - 1) * 3], h[(r - 1) * 3 + 2]
        dx, dy = sag - sol, (alt - ust) / 2
        hucreler.append((sol - dx / 2, ust - dy / 2, sag + dx / 2, alt + dy / 2, kod))
    return hucreler


def main():
    kaynak, cikti = sys.argv[1], sys.argv[2]
    test_her = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    txtler = sorted(glob.glob(os.path.join(kaynak, 'data', '**', '*+recto.txt'), recursive=True))
    sayac = {'egitim': 0, 'test': 0}; hucre = 0
    for i, t in enumerate(txtler):
        jpg = t[:-4] + '.jpg'
        if not os.path.exists(jpg): continue
        hc = oku(t)
        if not hc: continue
        im = cv2.imread(jpg); H, W = im.shape[:2]
        bolum = 'test' if i % test_her == test_her - 1 else 'egitim'
        hedef = os.path.join(cikti, bolum); os.makedirs(hedef, exist_ok=True)
        ad = 'dsbi__' + os.path.relpath(t, os.path.join(kaynak, 'data'))[:-len('+recto.txt')].replace('/', '__').replace(' ', '_').replace('+', '_')
        shutil.copy(jpg, os.path.join(hedef, ad + '.labeled.jpg'))
        with open(os.path.join(hedef, ad + '.labeled.csv'), 'w') as f:
            for x1, y1, x2, y2, k in hc:
                f.write(f'{max(0, x1) / W:.6f};{max(0, y1) / H:.6f};{min(W, x2) / W:.6f};{min(H, y2) / H:.6f};{k}\n')
        sayac[bolum] += 1; hucre += len(hc)
    print(sayac, 'hücre:', hucre)


if __name__ == '__main__':
    main()
