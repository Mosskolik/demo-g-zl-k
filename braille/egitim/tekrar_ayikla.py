"""
Tekrar ve test sızıntısı kontrolü (algısal özet / "parmak izi").
Aynı fotoğraf farklı veri setlerinde (yeniden boyutlanmış, sıkıştırılmış hâliyle) tekrar tekrar bulunabiliyor.
  python tekrar_ayikla.py --egitim <liste.txt> --test <test_liste.txt> [--esik 30] [--cikti temiz_liste.txt]
liste dosyaları: her satırda bir görüntü yolu.
Çıktı: eğitimdeki kendi içinde tekrarlar atılır (ilki tutulur), test görüntülerine benzeyen eğitim görüntüleri atılır.
"""
import argparse
import cv2, numpy as np


def ozet(yol, boyut=32):
    """Fark özeti (dHash), 32x32 → 1024 bit (16x16 aynı kitabın farklı sayfalarını karıştırıyordu). Gri, yeniden boyutlanmış görüntünün yatay parlaklık farklarının işareti."""
    g = cv2.imread(yol, cv2.IMREAD_GRAYSCALE)
    if g is None: return None
    k = cv2.resize(g, (boyut + 1, boyut), interpolation=cv2.INTER_AREA).astype(np.int16)
    return np.packbits((k[:, 1:] > k[:, :-1]).ravel())


def uzaklik(a, b):
    return int(np.unpackbits(np.bitwise_xor(a, b)).sum())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--egitim', required=True); ap.add_argument('--test', default='')
    ap.add_argument("--esik", type=int, default=30, help="1024 bitte en fazla kaç bit farklıysa aynı sayılır (gerçek kopya ~10, farklı sayfa ~80)")
    ap.add_argument('--cikti', default='')
    a = ap.parse_args()
    egitim = [l.strip() for l in open(a.egitim) if l.strip()]
    test = [l.strip() for l in open(a.test) if l.strip()] if a.test else []
    test_oz = [o for o in (ozet(t) for t in test) if o is not None]
    tut, tekrar, sizinti = [], 0, 0
    tutulan_oz = []
    for y in egitim:
        o = ozet(y)
        if o is None: continue
        if any(uzaklik(o, t) <= a.esik for t in test_oz):
            sizinti += 1; print('TEST SIZINTISI:', y); continue
        if any(uzaklik(o, t) <= a.esik for t in tutulan_oz):
            tekrar += 1; continue
        tut.append(y); tutulan_oz.append(o)
    print(f'eğitim {len(egitim)} → tutulan {len(tut)} (kendi içinde tekrar {tekrar}, test sızıntısı {sizinti})')
    if a.cikti: open(a.cikti, 'w').write('\n'.join(tut) + '\n')


if __name__ == '__main__':
    main()
