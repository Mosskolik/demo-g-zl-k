"""
Özensiz çizilmiş hücre kutularını iyi bir modelle düzeltir (etiketin harfi korunur, yeri modelden alınır).
Braille-V5'te kutular hücreden büyük ve kaymış; noktalar kutunun içinde değil, kenarına yakın.
Her etiketli kutu için model, kutunun içinde bulduğu hücre merkezlerinden kutu merkezine en yakın olanı verir;
yeni kutu bu merkeze, modelin ölçtüğü nokta aralığıyla (2×3 nokta) yerleştirilir.
Model kutunun içinde hücre bulamazsa kutu "belirsiz" (-1) olur ve eğitimde kayıptan çıkarılır.
Etiketin deseni ile modelin okuduğu desen hiç uyuşmayan görüntüler (uyum < en_az_uyum) atılır.

  python kutu_duzelt.py --model m.pt --girdi <klasör> --desen 'braille-v5__*.labeled.jpg' [--en_az_uyum 0.5]
Dosyalar yerinde güncellenir; orijinal CSV <ad>.labeled.csv.orijinal olarak saklanır.
"""
import argparse, glob, json, os
import numpy as np, cv2
from scipy.spatial import cKDTree
from model import yukle, on_isle
from uctan_uca import oto_oku



def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', required=True); ap.add_argument('--girdi', required=True)
    ap.add_argument('--desen', default='*.labeled.jpg'); ap.add_argument('--en_az_uyum', type=float, default=0.5)
    a = ap.parse_args()
    m = yukle(a.model)
    dosyalar = sorted(glob.glob(os.path.join(a.girdi, a.desen)))
    ozet = {'goruntu': 0, 'atilan': 0, 'kutu': 0, 'tasinan': 0, 'belirsiz_yapilan': 0, 'uyum': []}
    for i, f in enumerate(dosyalar):
        csv = f[:-4] + '.csv'; orj = csv + '.orijinal'
        if not os.path.exists(orj): os.replace(csv, orj)
        H, W = cv2.imread(f, cv2.IMREAD_GRAYSCALE).shape
        # orijinal satırlar
        satir = [l.strip().split(';') for l in open(orj) if l.strip()]
        kut = [(float(p[0]) * W, float(p[1]) * H, float(p[2]) * W, float(p[3]) * H, int(p[4])) for p in satir]
        hc, _ = oto_oku(m, on_isle(cv2.imread(f, cv2.IMREAD_GRAYSCALE)), kaba=(1.0, 1.6))  # bu sette hücreler orta boy; iki kaba ölçek yeterli
        if len(hc) < 5:
            ozet['atilan'] += 1; os.remove(f); continue
        merk = hc[:, :2]; tr = cKDTree(merk)
        d, _ = tr.query(merk, k=2); aralik = float(np.median(d[:, 1])) / 2.45  # hücre aralığı ≈ 2,45 × nokta aralığı
        bitler = (hc[:, 3:9] > 0.5).astype(int) @ (1 << np.arange(6))
        yeni, uyan, sayilan = [], 0, 0
        for x1, y1, x2, y2, k in kut:
            if k < 0: yeni.append((x1, y1, x2, y2, -1)); continue
            cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
            aday = [j for j in tr.query_ball_point((cx, cy), max(x2 - x1, y2 - y1) * 0.6)
                    if x1 - 0.1 * (x2 - x1) <= merk[j, 0] <= x2 + 0.1 * (x2 - x1) and y1 - 0.1 * (y2 - y1) <= merk[j, 1] <= y2 + 0.1 * (y2 - y1)]
            if not aday:
                yeni.append((x1, y1, x2, y2, -1)); ozet['belirsiz_yapilan'] += 1; continue
            j = min(aday, key=lambda j: (merk[j, 0] - cx) ** 2 + (merk[j, 1] - cy) ** 2)
            sayilan += 1; uyan += int(bitler[j] == k)
            nx, ny = merk[j]
            yeni.append((nx - aralik, ny - 1.5 * aralik, nx + aralik, ny + 1.5 * aralik, k)); ozet['tasinan'] += 1
        uyum = uyan / max(1, sayilan); ozet['uyum'].append(uyum); ozet['kutu'] += len(kut)
        if uyum < a.en_az_uyum:
            ozet['atilan'] += 1; os.remove(f); continue
        with open(csv, 'w') as fo:
            for x1, y1, x2, y2, k in yeni:
                fo.write(f'{max(0, x1) / W:.6f};{max(0, y1) / H:.6f};{min(W, x2) / W:.6f};{min(H, y2) / H:.6f};{k}\n')
        ozet['goruntu'] += 1
        if i % 200 == 0: print(i, len(dosyalar), 'ortalama uyum', round(float(np.mean(ozet['uyum'])), 3), flush=True)
    ozet['uyum_ortalama'] = round(float(np.mean(ozet['uyum'])), 3) if ozet['uyum'] else 0
    ozet['uyum'] = [round(u, 3) for u in ozet['uyum']]
    json.dump(ozet, open(os.path.join(a.girdi, 'kutu_duzeltme_raporu.json'), 'w'), indent=0)
    print({k: v for k, v in ozet.items() if k != 'uyum'})


if __name__ == '__main__':
    main()
