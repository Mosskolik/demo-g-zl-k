# Türkiye kaynakları: gerçek Türkçe kabartma Braille görüntüleri, Türkçe Braille OCR çalışmaları, gerçek sayfa temini

Araştırma tarihi: 29 Kasım 2026. Araçlar: Firecrawl web araması ve sayfa okuma, `gh search repos`, Hugging Face Hub araması. Yapılan çağrı sayısı yaklaşık 25.

## 1) Gerçek Türkçe Braille fotoğraf ya da tarama veri seti var mı (GitHub, HF, Roboflow, Kaggle, tezler)?

### Takeaway
Gerçek Türkçe kabartma Braille fotoğraflarından oluşan, herkese açık bir veri seti bulamadım. Ne GitHub'da ne Hugging Face'te ne de Roboflow, Kaggle veya Mendeley'de etiketli bir Türkçe set çıktı. En yakın aday, 2026'da açılan bir GitHub deposu (YusufGUNEL/BrailleTR). Bu depo 28 gerçek el yazısı Braille fotoğrafıyla ve 1 basılı Türkçe sayfayla test yaptığını yazıyor, ama README'ye göre fotoğrafları paylaşmıyor. Bunun için depo sahibine yazmak gerekiyor.

### Cited Findings
- `gh search repos` ile "turkish braille", "türkçe braille", "braille-turkish", "braille turkce" ve "braille tr dataset" arandı. Görüntü verisi içeren depo çıkmadı. Çıkanlar şunlar:
  - BrailleTeknikLtd/brailleturkishtables ve BrailleTeknikLtd/LiblouisTurkishBrailleTable: Türkçe liblouis çeviri tablosu, görüntü yok, 2018.
  - YusufGUNEL/BrailleTR: Türkçe Braille okuyucu PWA.
  
  Kaynak: GitHub araması, 29.11.2026. Depolar: [brailleturkishtables](https://github.com/BrailleTeknikLtd/brailleturkishtables), [LiblouisTurkishBrailleTable](https://github.com/BrailleTeknikLtd/LiblouisTurkishBrailleTable).
- BrailleTR (MIT lisanslı) kabartma Braille fotoğrafını Türkçe metne çeviriyor. Nokta tespiti için hazır DotNeuralNet (YOLOv8) modelini kullanıyor, Türkçe çözücüyü kendisi yazmış. Deponun söyledikleri:
  - "28 gerçek el yazısı Braille fotoğrafıyla denendi: 0 çökme."
  - Doğruluk "344 hücrelik basılı Türkçe sayfa, 641×910 piksellik düşük çözünürlüklü görsel" üzerinde ölçülmüş. Ham doğruluk %71,3, son işlemlerle %90,5.
  - "Bu sayılar tek bir fotoğrafla ölçüldü."
  - Yapılacaklar listesinin ilk maddesi: "Gerçek fotoğrafla test seti".
  - Fotoğraflı bir test seti klasörü yayınlanmamış. README yalnızca ekran görüntüsü ve araç kodu veriyor.
  
  Kaynak: [github.com/YusufGUNEL/BrailleTR](https://github.com/YusufGUNEL/BrailleTR)
- BrailleTR, harf karşılıklarını "gerçek fotoğraf çıktısı" ile doğruladığını yazıyor: ı=35, ş=146, ü=1256, ğ=12356. Bu, depo sahibinin elinde gerçek Türkçe basılı Braille fotoğrafları olduğunu gösteriyor. Kaynak: [BrailleTR README](https://github.com/YusufGUNEL/BrailleTR)
- Hugging Face Hub'da "turkish braille" araması sonuç vermedi. Kaynak: HF hub_repo_search, 29.11.2026.
- Roboflow Universe ve Kaggle'da "turkish braille" ya da "türkçe braille" için web aramasında sonuç çıkmadı. Kaynak: Firecrawl araması, 29.11.2026.
- Uluslararası gerçek veri setleri var, ama Türkçe değiller:
  - AngelinaDataset: 212 sayfa iki yüzlü basılı Braille kitabı ve 28 el yazısı öğrenci çalışması, Rusça ağırlıklı ([github.com/IlyaOvodov/AngelinaDataset](https://github.com/IlyaOvodov/AngelinaDataset)).
  - DSBI: 114 iki yüzlü Braille görüntüsü, Çince ([github.com/yeluo1994/DSBI](https://github.com/yeluo1994/DSBI)).
  - Amharca satır düzeyi set ([PMC11480460](https://pmc.ncbi.nlm.nih.gov/articles/PMC11480460/)).
  
  Bunlar 6 noktalı hücre geometrisi bakımından Türkçe ile aynı. Türkçe yalnızca harf eşlemesinde farklı.

### Inferences
- Nokta tespiti dilden bağımsız. Bu yüzden Angelina ve DSBI ile önceden eğitip Türkçe sayfalarla yalnızca test etmek ya da ince ayar yapmak makul bir yol. Türkçe gerçek veriyi büyük olasılıkla ekip kendisi üretmek zorunda kalacak (bkz. bölüm 3).
- BrailleTR sahibiyle iletişim kurulabilir. Bu bir ön-üniversite ya da bireysel proje, GitHub hesabı YusufGUNEL. Etiketli birkaç fotoğraf istemek düşük maliyetli bir yol, ama kişisel bir çocuğun yazıları olabileceği için gizlilik engeli çıkabilir. README'de "anne cocugunun yazdigini okuyacak" deniyor.

### Gaps
- TEKNOFEST veya TÜBİTAK 2204-A lise projelerinde Türkçe Braille fotoğraf seti yayınlayan bir proje bulamadım. Proje raporları genelde açık değil.
- Kaggle'da Türkçe etiketli bir setin olmadığını yalnızca web aramasıyla kontrol ettim. Kaggle'ın kendi araması doğrudan denenmedi.

## 2) Türk akademik çalışmaları: görüntüden Braille tanıma (tez, DergiPark, bildiriler)

### Takeaway
Görüntüden Türkçe Braille tanıma konusunda bulunabilen tek doğrudan çalışma 2010 tarihli bir Akademik Bilişim bildirisi (Bayram ve Bayram, ÇOMÜ). Bu çalışmada taranmış, kısaltmasız (grade 1) Türkçe kabartma yazı MATLAB ile şablon eşleme yöntemiyle okunuyor. Veri seti yayınlanmamış. DergiPark'taki Braille yayınları büyük çoğunlukla eğitim ve öğretim üzerine, görüntü tanıma değil. Marmara'daki proje ise ters yönde çalışıyor: metni Braille'e çeviriyor.

### Cited Findings
- **"Braille alfabesi ile yazılmış kabartma yazının bilgisayar ortamına aktarılarak okunabilir metin haline getirilmesi"**
  - Yazarlar: Ulya Bayram (Elektrik-Elektronik Müh.) ve Utku Bayram (Çanakkale Onsekiz Mart Üniversitesi, Bilgisayar Müh.).
  - Yer: Akademik Bilişim 2010 (ab10), bildiri no. 15.
  - Yöntem: Görme engellilerin kabartma kâğıdına çiviyle yazdığı metin, kabarık yüzü tarayıcıya gelecek şekilde siyah-beyaz taranıyor. MATLAB'da filtreleme yapılıyor, satır başları bulunuyor ve her harf "veri tabanında hazır bulunan Braille harfleriyle" karşılaştırılıyor.
  - Kapsam: "kısaltma yapılmayan" yani grade 1 Türkçe Braille. Kısaltma tanıma gelecek çalışma olarak bırakılmış.
  - Veri seti boyutu belirtilmemiş, yalnızca örnek bir görsel var. Veri yayınlanmamış.
  - İletişim: ubayram@comu.edu.tr, ulyabayram@gmail.com (bildirideki adresler, güncel olmayabilir).
  
  Kaynaklar: [ab.org.tr/ab10/bildiri/15.pdf](https://ab.org.tr/ab10/bildiri/15.pdf), sunum: [ab.org.tr/ab10/sunum/15.pdf](https://ab.org.tr/ab10/sunum/15.pdf)
- ÇOMÜ'de Öğr. Gör. Vildan Bayram'ın AVESİS profilinde "Görme Engelli Bireylere Braille Alfabesini..." başlıklı bir yayın görünüyor. Ayrıntısını okumadım. Kaynak: [avesis.comu.edu.tr/vildan/yayinlar](https://avesis.comu.edu.tr/vildan/yayinlar)
- **Marmara Üniversitesi BAP YL projesi, "Optik Karakter Tanıma ve Ses tanıma algoritması ile Braille Alfabesine Dönüşüm"**
  - Kişiler: Yildiz K. (yürütücü) ve Dalip F., 2021–2022.
  - Bu proje basılı (mürekkep) kitap sayfasını OCR ile okuyup Braille'e çeviriyor ve bir donanımda gösteriyor. Yani yön metinden Braille'e. Kabartma Braille görüntüsü tanıma yapmıyor, veri seti açısından işe yaramaz. İlgili tez kaydı "RaspBraille" adıyla görünüyor.
  
  Kaynaklar: [avesis.marmara.edu.tr proje sayfası](https://avesis.marmara.edu.tr/proje/c583ccfb-59d8-49bd-b0e7-9ed46071b09d/optik-karakter-tanima-ve-ses-tanima-algoritmasi-ile-braille-alfabesine-donusum), [ninovapp kaydı](https://ninovapp.com/ResearchPortal/Info/raspbralle-optk-karakter-tanima-ve-ses-tanima-algortmasi-le-bralle-alfabesne-donusum-81871)
- "Text-Braille-2 translation system" (ResearchGate) Türkçe metinden Braille'e ve Braille'den metne çeviri yapan bir sistem. Görüntü tanıma değil, metin çevirisi. Kaynak: [ResearchGate 238518933](https://www.researchgate.net/publication/238518933_Text-Braille-2_translation_system)
- DergiPark'ta "Braille kabartma yazı tanıma derin öğrenme" araması yalnızca eğitim çalışmaları getirdi. Örnekler:
  - Aslan (2022), "Yetişkin Görme Engelli Bireylerin Braille Yazıyı Kullanma Durumları" ([tebd/1065216](https://dergipark.org.tr/en/pub/tebd/article/1065216)).
  - Okyar, "Görmeyen Çocuklarla Çalışan Öğretmenlerin Braille Yazıya Yönelik Tutumları" ([tebd/1382195](https://dergipark.org.tr/en/pub/tebd/article/1382195)).
  - Avcı, "Görme Engelli Bireyler İçin Derin Öğrenme Tabanlı Nesne Tanıma Modeli". Bu çalışma 81 nesne tanıyor, Braille okumuyor ([ejosat/995726](https://dergipark.org.tr/en/pub/ejosat/article/995726)).
- tez.yok.gov.tr bağlantıları dış aramadan açılamıyor. Denenen tezDetay sayfası 404 döndü, Ulusal Tez Merkezi araması form ve oturum istiyor. Bu yüzden YÖK'teki Braille görüntü tanıma tezlerini doğrulayamadım. Kaynak: [tez.yok.gov.tr tezDetay (404)](https://tez.yok.gov.tr/UlusalTezMerkezi/tezDetay.jsp?id=ebFGZvQwL0eS2_SK9BufQA)
- DergiPark'ta görme engellilere matematik öğretimi konusundaki lisansüstü tezleri tarayan sistematik bir derleme var. Bu, Braille matematik kaynaklarını bulmak için yararlı olabilir. Kaynak: [dergipark article-file 5465888](https://dergipark.org.tr/en/download/article-file/5465888)

### Inferences
- Türkiye'de görüntüden Braille tanıma çalışması çok az, ve bulunan tek doğrudan çalışma 16 yıl önceki, şablon eşlemeye dayalı ve verisi kapalı bir bildiri. Ekibin projesi bu alanda gerçekten bir boşluğu dolduruyor. Proje raporunda "Türkçe gerçek veri seti yok" tespiti bu kaynaklarla desteklenebilir.

### Gaps
- YÖK Tez Merkezi'nde "Braille" ve "tanıma" geçen tezlerin tam listesi çıkarılamadı. Bunun için tarayıcıdan tez.yok.gov.tr → Detaylı Tarama ile "Braille" araması yapmak gerekiyor.
- SIU, ASYU ve UBMK gibi Türk mühendislik konferanslarında Türkçe Braille OCR bildirisi bulamadım. IEEE Xplore'da ayrıca aramak gerekiyor.

## 3) Gerçek Türkçe Braille sayfaları yasal olarak nereden alınır, fotoğraflamak için hangi kurumlar var?

### Takeaway
En güçlü üç yol şunlar:
1. **MEB Ders Aletleri Yapım Merkezi (DAYM), Ankara-Elmadağ.** Görme engelli öğrencilerin Braille ders kitaplarını yazıyor, basıyor ve ücretsiz dağıtıyor. Bu kitaplar metni bilinen, yani hazır cevap anahtarı olan sayfalar demek, bu yüzden çok değerli.
2. **TÜRGÖK (İzmir).** "Türkiye'nin en büyük kabartma kitap arşivi" ve ödünç kabartma kitap, test kitabı ve dergi veriyor.
3. **Ankara'daki görme engelliler ortaokulları ve dernekler** (Altınokta matbaası, Ankara Büyükşehir Görme Engelliler Eğitim ve Teknoloji Merkezi).

Bolu'da ayrı bir görme engelliler okulu bulamadım. En yakın okul ve kurumlar Ankara'da, Bolu'ya yaklaşık 190 km uzaklıkta.

### Cited Findings
**MEB, Braille ders kitaplarını kim basıyor?**
- Braille ders kitaplarının "yazımı, basımı ve dağıtımı" işini MEB Destek Hizmetleri Genel Müdürlüğü'ne bağlı **Ders Aletleri Yapım Merkezi (DAYM)** yürütüyor. Bu iş ücretsiz ders kitabı programı kapsamında yapılıyor. 2020'de merkeze yeni bir Braille baskı makinesi alınmış. Kitaplar öğrencilerin ev ya da okul adresine gönderiliyor.
  - Adres: Bahçelievler Mah. Miraç Cd. No 46 Hasanoğlan / Elmadağ / 06850 ANKARA.
  - Telefon: 0 (312) 413 50 00.
  
  Kaynak: [daym.meb.gov.tr haber 129](https://daym.meb.gov.tr/www/mudurlugumuze-yeni-alinan-braille-baski-makinesi-ile-gorme-engelliler-icin-hazirlanan-kitaplarda-kalite-ve-verimlilik-artmistir/icerik/129), iletişim: [daym.meb.gov.tr/www/iletisim.php](https://daym.meb.gov.tr/www/iletisim.php?DIL=tr)
- Braille ders kitaplarının dağıtımında gecikmeler olduğunu haberler bildiriyor ("Dönemin yarısına gelindi, ders kitapları dağıtılmadı"). Kaynak: [T24](https://t24.com.tr/egitim/gorme-engellilere-ders-kitabi-engeli-donemin-yarisina-gelindi-ders-kitaplari-dagitilmadi,1193773)
- MEB'in Braille kitap dosyalarını (BRF, PEF ya da PDF) EBA veya başka bir yerde herkese açık yayınladığına dair bir kaynak bulamadım. Aramada çıkan bir EBA dosyası 50 MB'ı aştığı için okunamadı, ne içerdiği doğrulanmadı: [ogmmateryal.eba.gov.tr/icerik-indir/176314](https://ogmmateryal.eba.gov.tr/icerik-indir/176314).

**Türkçe Braille matematik gösterimi kaynağı**
- MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürlüğü (ÖERHGM) 2017'de "Cumhuriyet tarihinde bir ilk" olarak **"Braille Matematik Öğretmen Kılavuzu"** hazırladı. İçerik:
  - 4 bölüm ve 1. ile 8. sınıf matematik kazanımlarının Braille yazımları, örnek sorular ve çözümler.
  - Terim ve sembollerin Braille karşılıkları; geometri, üslü ve köklü sayılar, cebirsel ifadeler.
  - Küptaş kasa ve abaküs kullanımı.
  
  Haber, Braille matematik işaretlerinin "1951'de Türkçeye uyarlan[dığını]" ve kılavuzun "görme engelliler okullarına ve ... sivil toplum kuruluşlarına gönderilecek" olduğunu söylüyor.
  - ÖERHGM adresi: MEB Beşevler Kampüsü A Blok, 06560 Yenimahalle/ANKARA.
  - Telefon: 0312 413 30 49 / 0312 413 30 38.
  
  Kaynak: [orgm.meb.gov.tr haber 966](https://orgm.meb.gov.tr/www/ampquotbraille-matematik-kilavuzuampquot-gorme-engelli-ogrencilere-isik-olacak/icerik/966)
- Bu kılavuzun PDF'ine açık bir indirme bağlantısı bulamadım. Haber sayfasında dosya bağlantısı yok.
- MEB "Görme Engellilere Okuma Yazma Öğretim Kılavuzu" PDF olarak açık. İçinde Türkçe Braille yazı kısaltmalarının (5 tip kısaltma) anlatımı var, bu grade 2 için temel kaynak. Kaynak: [orgm.meb.gov.tr ... 10100531_grmeklavuzu.pdf](https://orgm.meb.gov.tr/meb_iys_dosyalar/2014_09/10100531_grmeklavuzu.pdf)
- MEB'in "Bütünleştirme Kapsamında Eğitim Uygulamaları Öğretmen Kılavuz Kitabı" şöyle diyor: "Çeşitli üniversitelerin ya da görme engelliler okullarının Braille basım üniteleri vardır. Buralardan yardım isteyerek, Braille basılmış..." materyal edinilebilir. Kaynak: [orgm.meb.gov.tr Butunlestirme kılavuzu](https://orgm.meb.gov.tr/kitaplar/Butunlestirme_Kapsaminda_Egitim_Uygulamalari_Ogretmen_Kilavuz_Kitabi.pdf)
- MEB "Görme Yetersizliği RAM-Okul Projesi Öğretmenler İçin" dokümanı (2025) da var. Kaynak: [orgm.meb.gov.tr 06133757_gormeyetersizligi.pdf](https://orgm.meb.gov.tr/meb_iys_dosyalar/2025_05/06133757_gormeyetersizligi.pdf)
- Merve Atasay Sunay'ın "Braille Kabartma Baskılı Matematik Kitaplarının İncelenmesi" çalışması Türkiye'deki Braille matematik kitaplarını inceliyor. Kaynak: [ResearchGate PDF](https://www.researchgate.net/profile/Merve-Atasay-Sunay/publication/334824067_Braille_Kabartma_Baskili_Matematik_Kitaplarinin_Incelenmesi/links/5d4290d392851cd04696faf8/Braille-Kabartma-Baskili-Matematik-Kitaplarinin-Incelenmesi.pdf)

**Kütüphaneler ve dernekler (kabartma kitap ödünç veya baskı)**
- **TÜRGÖK, Türkiye Görme Özürlüler Kitaplığı (İzmir).** Kendini "Türkiye'nin En Büyük Kabartma Kitap Arşivi" olarak tanıtıyor. Sunduğu şeyler: "Ödünç Kabartma Kitaplar", "Kabartma Test Kitapları", "Kabartma Çocuk Kitapları", "İngilizce Ödünç Kabartma Ders Kitapları", bir "Kitap İsteme Formu" ve üyelik. Sitede lise ziyaretlerine dair haberler de var.
  - Adres: Mehmet Ali Akman Mah. Gürsel Aksel Bulvarı Yunusoğlu Apt. No:35/Z Üçkuyular-Konak/İZMİR.
  - Telefon: (0232) 224 26 27 / (0232) 224 32 33. Cep: 0533 607 72 83.
  - E-posta: bilgi@turgok.org.
  
  Kaynaklar: [turgok.org](https://www.turgok.org/), [ödünç kabartma listesi](https://www.turgok.org/odunc-kitap-kabartma-listesi), [kitap isteme formu](https://www.turgok.org/kitap-isteme-formu)
- **Altınokta Körler Derneği (Ankara, 1950).** Dernekte bir "Braille (Kabartma) Baskı Ünitesi" bulunuyor. Ünitede "bilgisayar, tarayıcı, kabartma yazıcı ve ciltleme bölümü" var.
  - Adres: Erzurum Mah. Dumlupınar Cad. Geçim Sk. No:21 Kurtuluş/ANKARA.
  - Telefon: 0 312 363 77 46. E-posta: altinokta1950@gmail.com.
  
  Kaynak: [altinokta.org.tr/matbaa-p-19](https://www.altinokta.org.tr/matbaa-p-19). Altınokta Vakfı: 0312 363 77 45, info@altinoktavakif.org.tr ([altinoktavakif.org.tr](https://www.altinoktavakif.org.tr/tr/7/Dernek))
- **Ankara Büyükşehir Belediyesi Görme Engelliler Eğitim ve Teknoloji Merkezi.** Haberde "Donanımlı Braille baskılı kütüphanemiz de mevcut" deniyor. Kaynak: [ankara.bel.tr haber](https://www.ankara.bel.tr/haberler/gorme-engellilerin-teknolojiye-erisim-noktasi-gorme-engelliler-egitim-ve-teknoloji-merkezi-16015)
- **Millî Kütüphane, Görme Engelliler Merkezi "Konuşan Kitaplık".** Burası sesli kitap üzerine çalışıyor, Braille kitap ödüncü konusunda açık bir bilgi bulamadım.
  - Telefon: 0312 470 83 22/25/26. E-posta: konusankitaplik@mkutup.gov.tr.
  
  Kaynaklar: [millikutuphane.gov.tr/page/gorme-engelli-kullanicilar](https://www.millikutuphane.gov.tr/page/gorme-engelli-kullanicilar), [Konuşan Kitaplık](https://www.millikutuphane.gov.tr/page/Konusan-Kitaplik)
- **6 Nokta Körler Vakfı (İstanbul).** Dijital kütüphane ve sesli kitap hizmeti veriyor. Telefon 0212 277 62 28, e-posta info@6nokta.org.tr. Kaynak: [6nokta.org.tr/iletisim](https://www.6nokta.org.tr/iletisim)
- **Ticari ve sosyal Braille baskı evleri.** Bunlar ekibin kendi hazırladığı, metni bilinen sayfaları gerçek embosserla bastırmak için kullanılabilir:
  - Braille Ofis ([brailleofis.com](https://www.brailleofis.com/))
  - Braille Matbaa Ofis, Gören Eller Eğitim ve İktisadi İşletmesi ([braillematbaa.com](https://braillematbaa.com/))
  - TÜRGED İktisadi İşletmesi kabartma baskı ([turged.org.tr](https://www.turged.org.tr/iktisadi-isletme/kabartma-braille-baski-ve-matbaa-hizmetlerimiz))
  - EMO Teknoloji Braille baskı ([emoteknoloji.com/braille-baski](https://www.emoteknoloji.com/braille-baski))
  - Braille Kart, 2000'den beri ([braillekart.com.tr](https://www.braillekart.com.tr/hakkimizda.html))

**Okullar (Bolu'ya en yakınlar)**
- TÜRGÖK'ün Türkiye'deki görme engelliler okulları listesinde Ankara'da üç okul var. Bolu, Düzce ve Sakarya'da hiç okul yok.
  - Ankara/Altındağ, Göreneller Ortaokulu ([gorenellerortaokulu.meb.k12.tr](http://gorenellerortaokulu.meb.k12.tr/))
  - Ankara/Yenimahalle, Mitat Enç Görme Engelliler Ortaokulu ([mitatenc.meb.k12.tr](http://mitatenc.meb.k12.tr/))
  - Ankara/Yenimahalle, Kani Karaca Görme Engelliler İmam Hatip Ortaokulu ([kanikaraca.meb.k12.tr](https://kanikaraca.meb.k12.tr/))
  
  Listede ayrıca İstanbul (Veysel Vardal, Türkan Sabancı), Çanakkale, Denizli, İzmir ve diğer illerdeki okullar var. Kaynak: [turgok.org/turkiye-korler-okulu](https://www.turgok.org/turkiye-korler-okulu)
- TRT Haber'deki bir foto-galeride Mitat Enç Görme Engelliler İlkokulu'ndaki öğrencilerin Braille ile çalışması anlatılıyor. Kaynak: [trthaber.com](https://www.trthaber.com/foto-galeri/gorme-engellilerin-egitim-isigi-braille-alfabesi/69337.html)
- Bolu'da Bolu İl Millî Eğitim Müdürlüğü, engelliler için Braille (kabartma) okuma-yazma kursları düzenlediğini duyurmuş. Bu, ilde Braille bilen eğitmenler ve materyal olduğunu gösteriyor. Kaynak: [bolugundem.com](https://www.bolugundem.com/haber/11919614/engelliler-icin-okuma-yazma-kursu)

### Inferences
- Ekip için en verimli yol önce **metni bilinen Türkçe Braille sayfası** bulmak. MEB Braille ders kitabı sayfaları bunu sağlar, çünkü aynı kitabın mürekkep baskısı EBA'da ya da okulda zaten var. TÜRGÖK'ün kabartma test kitapları da aynı işi görür. Bu sayfalar telefonla, farklı ışık ve açılarda fotoğraflanır.
- Okulun rehber öğretmeni ya da müdürü üzerinden resmi bir yazıyla ilerlemek en kolay yol. Bolu RAM'a (Rehberlik ve Araştırma Merkezi) ve Bolu İl MEM Özel Eğitim şubesine "kaynaştırma öğrencisi Braille kitapları" için başvurulabilir. Bolu'da kaynaştırma yoluyla okuyan görme engelli öğrencilerin Braille kitapları DAYM'dan gelir. Bu yol çıkarımdır, doğrulanmadı.
- Telif konusu: MEB ders kitaplarını yalnızca araştırma ve test amacıyla, sayfa görüntüsü olarak fotoğraflamak düşük riskli görünüyor. Ama görüntüleri herkese açık bir veri seti olarak yayınlamadan önce kurumdan yazılı izin almak gerekir. TÜRGÖK kitapları ödünç olduğu için yayın izni ayrıca sorulmalı.
- Yasal ve bağımsız bir alternatif de var: Ekip kendi yazdığı Türkçe metinleri ve matematik sorularını Altınokta matbaasına ya da ticari bir Braille baskı evine bastırabilir. Böylece telif sorunu olmaz, cevap anahtarı birebir bilinir ve gerçek embosser kabartması elde edilir.
- Gizlilik: Öğrencilerin el yazısı Braille ödevlerini fotoğraflamak kişisel veri sayılabilir. Veli ve okul izni ile KVKK onayı alınmalı.

### Gaps
- DAYM'ın Braille ders kitabı dosyalarını (BRF veya PEF) dışarıya verip vermediği bilinmiyor, bunu telefonla sormak gerekiyor.
- Türkiye Körler Federasyonu, TİHEK ve "Engelsiz Bilgi" hakkında Braille materyal temini açısından kaynak bulamadım. Bunlar için ayrı arama gerekiyor.
- Bolu RAM'ın ve Bolu İl MEM Özel Eğitim biriminin telefon numaraları doğrulanmadı. Bolu RAM'ın sitesi muhtemelen bolu ram meb.k12.tr alan adındadır, ama bu kontrol edilmedi.
- MEB Braille Matematik Öğretmen Kılavuzu'nun (2017) basılı ya da dijital kopyasının nasıl edinileceği belli değil. ÖERHGM'yi (0312 413 30 49) aramak veya Ankara'daki bir görme engelliler okulundan istemek gerekiyor.
- Grade 2 Türkçe kısaltma tablosunun resmi güncel sürümü doğrulanmadı. Bu konuda en iyi kaynak MEB okuma yazma kılavuzu.
