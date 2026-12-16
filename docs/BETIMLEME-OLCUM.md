# Şekil betimleme ölçümü

*16 Aralık 2026, Türkiye saati. Ölçülen: canlı uygulama (app.matematik-asistani.workers.dev).*

## Nasıl ölçülüyor?

1. `python3 scripts/betimleme-seti.py`: MEB ÖDSGM kazanım kavrama testlerinden şekilli 21 soruyu indirir ve her soruyu ayrı bir resim olarak keser. Testler 7., 11. ve 12. sınıf düzeyinde. Resimler MEB'e ait olduğu için depoya konmaz.
2. `npm run betimleme`: Her resim için uygulamanın yaptığını tekrarlar: önce sayfayı okur, sonra soruyu açıklatır. Öğrencinin duyacağı metni (okunuş + açıklama) dört açıdan ölçer:
   - **Kapsama:** şekilde olan ve söylenmesi gereken öğelerin (kenar değerleri, açılar, noktaların koordinatları, tablo satırları, grafik değerleri) yüzde kaçı söylendi.
   - **Yanlış okuma:** bilinen hatalı okumalar geçti mi.
   - **Cevap sızıntısı:** açıklamada sorunun cevabı geçti mi.
   - **Uzunluk:** kelime sayısı.
3. `npm run betimleme -- --yeniden tests/betimleme/sonuc-….json`: Kayıtlı cevapları güncel kontrol listesiyle yeniden puanlar. Kota harcamaz.

Soru türleri:
- 7 geometri: üçgen, yarım çember, silindir ve koni, paralelkenar.
- 4 koordinat düzlemi.
- 6 fonksiyon grafiği: parabol, kosinüs, integral alanı, türev, üstel fonksiyon; bir soruda şıklar grafik.
- 4 veri sorusu: sütun grafiği, tablo, çizgi grafiği, daire grafiği.

## İlk ölçüm (değişiklikten önce)

| Ölçü | Sonuç |
|---|---|
| Ortalama kapsama | %96 |
| Yanlış okuma | 5 (4 soruda) |
| Cevap sızıntısı | 0 |
| Ortalama uzunluk | 208 kelime (yaklaşık 1,5 dakika dinleme) |

Okumaların 17'si yedek model `gemini-3.1-flash-lite` ile yapıldı. Ana modelin günlük ücretsiz hakkı azdı.

## Bulunan sorunlar

1. **Kareli zeminde koordinatlar yanlış ya da eksik.**
   - Kareli üçgen sorusunda üç noktadan ikisi yanlış okundu: B(4, 3) yerine (3, 3), C(−3, −1) yerine (−2, −2). Öğrenci bu bilgiyle yanlış cevap bulur.
   - Noktalar sorusunda dört noktanın yalnızca bölgesi söylendi ("dördüncü bölgede"); koordinatları söylenmedi. Bu bilgiyle soru çözülemez.
2. **Açıklamayı yapan model fotoğrafı görmüyor; uyduruyor ya da "şekil yok" diyor.**
   - Kareli üçgen sorusunda okuma koordinatları vermişti. Açıklama ise "Soruda şekil veya koordinat değerleri yazılı değil" dedi.
   - Yarım çember sorusunda okuma "B çapın sol ucunda" dedi. Açıklama "B, O'ya yakın bir yerde" diye yanlış bir yer uydurdu.
3. **Türev ve integral gösterimi belirsiz ya da bozuk okunuyor.**
   - f′(x) "f üssü x" diye okundu. Sınıfta A′ için "A üssü" denebiliyor. Ama MEB "üssü" kelimesini kuvvet için kullanıyor ve aynı sette a^x de "a üssü x" diye okundu. Dinleyen öğrenci ikisini ayıramaz.
   - f″ "f çift üssü" diye okundu.
   - İntegral sınırları birbirine yapıştı: "eksi üçon beşe".
   - Okuma kurallarında türev, integral ve limit gösterimi yok. Hangi okunuşun kullanılacağı ("f türev x" gibi) öğretmenlere sorulmalı.
4. **Aynı bilgi iki kez söyleniyor.** Şekil önce okunuşta, sonra açıklamada baştan anlatılıyor. Öğrenci ortalama 208 kelime dinliyor.
5. **Şekilli şıklar belirsiz anlatılıyor.** Sütun grafiği sorusunda daire grafiği şıkları "L dilimi ile M dilimi arasında altmış derecelik açı" diye anlatıldı; hangi dilimin kaç derece olduğu net değil.

Önceki düzeltme (16 Aralık): İpucu süzgeci "Sonra B köşesi sağ altta" gibi yer anlatan cümleleri siliyordu. Düzeltildi ve testleri yazıldı (`npm test`).
