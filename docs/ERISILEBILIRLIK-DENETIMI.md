# Erişilebilirlik Denetimi: Sesli Matematik Asistanı (web + Android WebView)
**Standart:** WCAG 2.1 AA | **Tarih:** 29 Kasım 2026 | **Yöntem:** `accessibility-review` skill'i + axe-core 4.10 otomatik tarama (telefon 390 px ve masaüstü 1280 px; başlangıç ve ana ekran) + klavye odak sırası + dokunma hedefi ölçümü + 320 px yeniden akış testi + kod incelemesi.

### Özet
**Bulunan sorun:** 3 | **Kritik:** 0 | **Önemli:** 1 | **Küçük:** 2

Otomatik tarama (axe-core, WCAG 2.0/2.1 A ve AA + en iyi uygulamalar) **hiç ihlal bulmadı**: renk kontrastı, etiketler, alternatif metinler, dil (`lang="tr"`), ARIA rolleri ve canlı bölgeler (`role="status"`, `aria-live`) geçti.

### Bulgular

#### Algılanabilir
| # | Sorun | WCAG ölçütü | Önem | Öneri |
|---|---|---|---|---|
| — | Sorun bulunmadı (kontrast, alt metin, yapı geçti) | 1.1.1, 1.3.1, 1.4.3, 1.4.11 | — | — |

#### Kullanılabilir
| # | Sorun | WCAG ölçütü | Önem | Öneri |
|---|---|---|---|---|
| 1 | "Sürekli dinle" ve "Ekran okuyucu kullanıyorum" onay kutularının kendisi küçük (telefonda 15–20 px). Etiketin tamamı tıklanabilir olduğu için gerçek dokunma alanı 342×56 px; sorun yok, ama kutu tek başına odaklanınca küçük görünüyor. | 2.5.5 (AAA, öneri) | 🟢 Küçük | Kutuları 24 px'e büyütmek yeterli. |
| — | Klavyeyle tüm öğelere ulaşılıyor, odak sırası mantıklı (dokunma alanı → galeri → son yanıt → komut butonları → yazı kutusu → ayarlar), her öğede görünür odak çerçevesi var. | 2.1.1, 2.4.3, 2.4.7 | — | — |
| — | 320 px genişlikte yatay kaydırma yok (yeniden akış geçti). | 1.4.10 | — | — |

#### Anlaşılabilir
| # | Sorun | WCAG ölçütü | Önem | Öneri |
|---|---|---|---|---|
| — | Girişlerin etiketleri var, hatalar sesli ve `role="alert"` ile bildiriliyor. | 3.3.1, 3.3.2 | — | — |

#### Sağlam
| # | Sorun | WCAG ölçütü | Önem | Öneri |
|---|---|---|---|---|
| 2 | **TalkBack açıkken iki ses üst üste konuşabilir.** Uygulama kendi sesiyle konuşuyor; TalkBack da ekrandaki değişiklikleri okuyor. "Ekran okuyucu kullanıyorum" ayarı bunu çözüyor ama **elle açılması gerekiyor** ve ayar ekranın en altında. Görme engelli bir öğrenci bunu kendi başına bulamayabilir. | 4.1.2 / kullanılabilirlik | 🟡 Önemli | Android uygulamasında `AccessibilityManager.isTouchExplorationEnabled()` ile TalkBack'in açık olup olmadığı algılanıp köprü üzerinden web tarafına iletilsin; açıksa ekran okuyucu modu kendiliğinden açılsın ve bu sesle söylensin. |
| 3 | Ana dokunma alanının `aria-label`'ı çok uzun (3 cümle). TalkBack her odaklanmada hepsini okuyor. | 4.1.2 | 🟢 Küçük | Kısa etiket ("Fotoğraf çek") + ayrıntı için `aria-describedby`. |

### Renk kontrastı
axe-core'un `color-contrast` kuralı tüm metinlerde geçti (≥ 4,5:1).

### Ekran okuyucu
| Öğe | Okunan | Sorun |
|---|---|---|
| Başlangıç ekranı | "Sesli matematik asistanını başlatmak için ekrana dokun, düğme" | Yok |
| Dokunma alanı | Uzun 3 cümlelik açıklama | Bulgu 3 |
| Durum satırı | Değişince kibarca (polite) okunuyor | Yok |
| Komut butonları | Anlamlı etiketler ("Dur, sesi kes" vb.) | Yok |

### Öncelikli düzeltmeler
1. **TalkBack'i otomatik algılayıp ekran okuyucu modunu açmak:** Gerçek bir görme engelli kullanıcının uygulamayı TalkBack açıkken kullanabilmesini sağlar (Önemli).
2. Dokunma alanının etiketini kısaltmak (Küçük).
3. Onay kutularını büyütmek (Küçük).

### Sınırlar
Bu denetim otomatik tarama ve kod incelemesine dayanıyor. Gerçek TalkBack ve VoiceOver ile, tercihen görme engelli bir öğrenciyle yapılacak bir kullanıcı testi yerine geçmez.

---

## Düzeltmeler (29 Kasım 2026, uygulama sürümü 1.2)
| # | Bulgu | Durum |
|---|---|---|
| 2 | TalkBack açıkken iki ses | ✅ Düzeltildi. Android uygulaması TalkBack'i (`AccessibilityManager.isTouchExplorationEnabled`) açılışta ve açılıp kapandıkça algılıyor. Açıksa ekran okuyucu modu kendiliğinden açılıyor; uygulama kendi sesini kapatıp "Ekran okuyucunu algıladım…" bildirimini ekran okuyucuya okutuyor. TalkBack kapanınca mod geri kapanıyor ve uygulama "Ekran okuyucu kapandı, artık okumaları ben yapacağım" diyor. Kullanıcı modu elle değiştirdiyse otomatik algılama buna dokunmuyor. Eski APK'larda (yöntem yoksa) hiçbir şey değişmiyor. |
| 3 | Uzun dokunma alanı etiketi | ✅ Düzeltildi. Etiket "Fotoğraf çek"; ayrıntı `aria-describedby` ile ayrı okunuyor. |
| 1 | Küçük onay kutuları | ✅ Düzeltildi. Kutular telefonda da 28×28 px; satırın tamamı 44 px+ dokunma alanı. |

Doğrulama: TalkBack benzetimli 12 otomatik test, önceki Android uç durum testleri ve yeniden yapılan axe-core taraması (0 ihlal) geçti. Gerçek bir telefonda TalkBack ile denenmesi önerilir.
