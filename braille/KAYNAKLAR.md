# Braille okuma modeli: kullanılan veri setleri ve kaynakça

Modelin eğitiminde ve ölçümünde kullanılan dış veri setleri ve lisansları.

## Angelina Braille Images Dataset

- Kaynak: https://github.com/IlyaOvodov/AngelinaDataset
- Lisans: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Yazar bunu Aralık 2026'da e-postayla bildirdi ve lisansı depoya ekledi.
- Nasıl kullanıldı: 191 fotoğraflık eğitim listesi (books/train, handwritten/train) modelin eğitiminde; doğrulama/test listeleri sadece ölçümde.
- Yapılan değişiklikler: Fotoğraflar küçültüldü ve kırpıldı. Hücre etiketleri, modelin öğrendiği hücre/nokta haritalarına çevrildi. Fotoğraflar bu depoda paylaşılmıyor.
- Veri setinin yazarı bu projeyi onaylamış ya da desteklemiş sayılmaz.

Atıf:

> Ovodov, I. G. (2021). Optical Braille Recognition Using Object Detection Neural Network. *Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV)*, 1741–1748.

```bibtex
@inproceedings{ovodov2021optical,
  title     = {Optical Braille Recognition Using Object Detection Neural Network},
  author    = {Ovodov, Ilya G.},
  booktitle = {Proceedings of the IEEE/CVF International Conference on Computer Vision},
  pages     = {1741--1748},
  year      = {2021}
}
```

## BrailleLens Annotated Braille Page Dataset

- Kaynak: https://huggingface.co/datasets/BrailleLens/Annotated_braille_page_dataset
- Lisans: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Nasıl kullanıldı: 1–8. sayfalar eğitimde, 9–12. sayfalar sadece ölçümde.
- Yapılan değişiklikler: Fotoğraflar küçültüldü ve kırpıldı. Etiketler hücre/nokta haritalarına çevrildi. Fotoğraflar bu depoda paylaşılmıyor.

## DSBI

- İzin isteği gönderildi, cevap bekleniyor. DSBI ile eğitilen modeller izin gelene kadar uygulamada ve depoda kullanılmaz.
