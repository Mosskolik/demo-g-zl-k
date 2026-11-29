# Known real (non-synthetic) page-level embossed Braille image datasets and the OBR papers that cite them

Scope: real photos/scans of physical Braille, page level (or close), usable for a CenterNet-style cell detector (cell center + 6 dot bits). Checked 2026-11-29 (Europe/Istanbul). Repos were shallow-cloned (LFS skipped) into the session scratchpad and only READMEs/LICENSE files and annotation files were read; no code was run. "No license file" means none was found in the cloned repo; GitHub API license lookups were blocked in this session (HTTP 403), so the GitHub license field itself could not be checked.

## 1. DSBI (Double-Sided Braille Image dataset, Li et al. 2018)

### Takeaway
DSBI is 114 flatbed **scans** (200 dpi, colour JPEG, about 1704x2340 px) of Chinese Braille books/documents. Each page has **dot-exact grid annotations for both recto and verso** (6 bits per cell). The full dataset (about 370 MB) sits inside the GitHub repo and can be downloaded now. There is **no license file**: the only terms are "please cite". It is the cleanest source of exact 6-dot labels, but it comes from one domain (aligned scans) and has known label ambiguities.

### Cited Findings
- Contents: "114 color double-sided Braille images from six different Braille books and six ordinary single printed Braille documents and their de-skewed images", with recto and verso dot annotation per image. Books: Massage (20 pages, "Bad" quality), Fundamentals of Massage (20), Ninth Grade Chinese Book 1 (20), Book 2 (10), Math (32), Shaver Yang Fengting (6), Ordinary printed document (6). — [DSBI README](https://github.com/yeluo1994/DSBI)
- Acquisition: flatbed scanner HP LaserJet Pro MFP M226dn, 200 dpi, JPEG. — [DSBI README](https://github.com/yeluo1994/DSBI)
- Label format (`+recto.txt` / `+verso.txt`): line 1 = skew angle; line 2 = x positions of vertical grid lines (even count); line 3 = y positions of horizontal grid lines (count is a multiple of 3); then one line per cell, `row col d1 d2 d3 d4 d5 d6` (1-based, 1 = dot present). De-skewed images are provided (`+recto.jpg`, `+verso.jpg`). An empty annotation file means that side has no dots. — [DSBI README](https://github.com/yeluo1994/DSBI)
- Official split: 26 train / 88 test (`train.txt`, `test.txt`). — [DSBI README](https://github.com/yeluo1994/DSBI)
- Verified locally: the `data/` folder is 370 MB with 572 files, including 114 original images (one example is 1704x2340, JFIF). Cells with 8-number lines: recto 45,725 and verso 45,718. The data ships in the repo itself, not on Google Drive or Baidu. — [DSBI repo](https://github.com/yeluo1994/DSBI) (local inspection)
- License: no LICENSE file in the repo. The README only asks for a citation (Li, Liu, Wan, Qian, arXiv:1811.10893) and gives contact emails lirenqiang@ict.ac.cn / hliu@ict.ac.cn. — [DSBI README](https://github.com/yeluo1994/DSBI)
- A third party (brailletools / University of Washington) states that neither DSBI nor Angelina declares a license, that "both sets of authors ask only that their paper be cited", and that anyone redistributing "beyond citation should check with the upstream authors". — [brailletools/dataset README](https://github.com/brailletools/dataset)
- Paper: "DSBI: Double-Sided Braille Image Dataset and Algorithm Evaluation for Braille Dots Detection" (arXiv 1811.10893; published in ICVIP 2018). It proposes semi-automatic annotation: automatic dot detection, then human correction. — [arXiv 1811.10893](https://arxiv.org/abs/1811.10893); [Ovodov ref list](https://arxiv.org/abs/2012.12412)
- How Angelina used DSBI: Ovodov judged the 26/28-image official train split too small. He re-split each book into its first 74% / last 26% of pages, giving **84 train / 30 test**, and also combined DSBI train with Angelina train. — [Ovodov arXiv 2012.12412](https://arxiv.org/abs/2012.12412)
- Conversion code: `AngelinaReader/data_utils/dsbi.py` builds each cell box from grid lines (`left = v_lines[(col-1)*2]`, `right = v_lines[(col-1)*2+1]`, `top = h_lines[(row-1)*3]`, `bottom = h_lines[(row-1)*3+2]`) and turns it into an int label 1..63 (dot1 = lowest bit). It can also emit per-point boxes (`get_points=True`). — [AngelinaReader repo](https://github.com/IlyaOvodov/AngelinaReader) (file data_utils/dsbi.py, read locally)
- Known issue: Ovodov writes that "the DSBI dataset was labeled without considering the semantic meanings of characters. So ambiguous cases were labeled arbitrary". He calls comparisons at F1 ≥ 0.997 on DSBI "not informative". — [Ovodov arXiv 2012.12412](https://arxiv.org/abs/2012.12412)
- Papers using DSBI: Li et al. PRICAI 2019 (TS-OBR), Li et al. CVPRW 2020 (BraUNet), Ovodov 2020/2021, Lu et al. 2022 (anchor-free; Hmean 0.977 on DSBI), Meng 2024 (CMC), the van der Linden 2025 thesis (DSBI used as out-of-distribution test), DotNeuralNet, and Braille AI Spanish 2026. — [Ovodov](https://arxiv.org/abs/2012.12412); [Lu 2022 PMC9377889](https://pmc.ncbi.nlm.nih.gov/articles/PMC9377889/); [WvdL12 lit-review data.tsv](https://github.com/WvdL12/MultilabelBrailleOCR); [DotNeuralNet](https://github.com/snoop2head/DotNeuralNet); [Braille AI pmid 42090735](https://pubmed.ncbi.nlm.nih.gov/42090735/)

### Inferences
- DSBI's grid annotation converts exactly to cell center + 6 bits: center = midpoint of the grid box. Dot positions come from the grid lines too, so DSBI gives per-dot positions, which Angelina does not. Verso labels make DSBI the only real dataset seen here with negative "verso dot" supervision.
- Licensing: there is no grant of rights. Training a model for a free, non-commercial educational app and citing the paper matches the only stated request, but it is not explicit permission. We should not redistribute the images (for example inside the APK or our repo). Emailing the authors for written permission is the safe route.

### Gaps
- A 2018 email or "terms of use" beyond the README was not found. The repo's GitHub license field could not be queried (API 403).

## 2. Angelina Braille Images Dataset (Ovodov 2020/2021)

### Takeaway
Angelina has 240 annotated real **photos** (212 double-sided book pages + 28 handwritten student works, mostly Russian), plus 44 non-Braille negatives, plus a v1.1 test set of 50 user uploads. All images are resized to 1024 px wide. Each cell is a box with a 1..63 label, **front side only**. There are no dot coordinates and no explicit license anywhere.

### Cited Findings
- Contents and splits: books 169 train / 43 val (212); handwritten 22 / 6 (28); not_braille 44 (train only); uploaded 50 test (v1.1, 29.05.2023, random images uploaded by users of the Angelina Reader service). — [AngelinaDataset README](https://github.com/IlyaOvodov/AngelinaDataset)
- Annotation: for each `*.jpg` there is a CSV with `<left>;<top>;<right>;<bottom>;<label>` (coordinates normalised to 0..1, label 1..63 with dot1 = lowest bit) and a LabelMe JSON with mostly Russian letter labels or `~123456`-style dot labels. "For two-side pages only front side is labeled." — [AngelinaDataset README](https://github.com/IlyaOvodov/AngelinaDataset)
- Verified locally: books 212 jpg/csv, handwritten 28, not_braille 44, uploaded 50. Box (cell) rows: books 66,133; handwritten 6,117; uploaded 13,013. Sizes: width 1024, height 768–2240. Repo is 125 MB. Book sub-folders: chudo_derevo_redmi, mdd-redmi1, mdd_cannon1, ola, skazki, telefon, uploaded. — [AngelinaDataset repo](https://github.com/IlyaOvodov/AngelinaDataset) (local inspection)
- Paper: the dataset has "212 pages of double-sided braille books and 28 pages of student works … photographed with various photo cameras or mobile phones", including curved book spreads and perspective distortion. Light falls from the top or top-left. The paper split is 191 train / 49 test. Labelling was iterative (auto-labels, manual fixes, checks against poem texts and a spell-checker), and ambiguous dots were resolved "in favor of the grammatically correct option". — [Ovodov arXiv 2012.12412](https://arxiv.org/abs/2012.12412)
- License: no LICENSE file in AngelinaDataset or AngelinaReader. The README and the paper give only the citation (Ovodov, ICCV Workshops 2021, pp. 1741–1748) and the availability URL. No license wording was found in the README or the arXiv text. — [AngelinaDataset README](https://github.com/IlyaOvodov/AngelinaDataset); [AngelinaReader README](https://github.com/IlyaOvodov/AngelinaReader); [arXiv 2012.12412](https://arxiv.org/abs/2012.12412)
- The AngelinaReader README mentions a larger, unreleased set: "A new annotated dataset of 360 pages … including annotation of 76 pages from the dataset, provided by World AI&DATA Challenge contest. This dataset will be published later." — [AngelinaReader README](https://github.com/IlyaOvodov/AngelinaReader)
- brailletools reports that it filters the `uploaded` split to 41 images. — [brailletools/dataset](https://github.com/brailletools/dataset)
- Results: trained on DSBI alone, the model reached F1 0.9265 (character level) on Angelina test. Trained on DSBI + Angelina it reached F1 0.9981. — [arXiv 2012.12412](https://arxiv.org/abs/2012.12412)

### Inferences
- The light-direction convention matters: images are taken with light from the top. Our augmentation must not rotate by 180° unless it also swaps the recto/verso meaning, which is the same caveat the paper raises.
- A cell center can be derived (box midpoint) but per-dot positions cannot. Dot positions would have to be estimated from a 2x3 template inside each box.

### Gaps
- The status of the "360 pages / World AI&DATA Challenge" dataset is unknown. No release was found.

## 3. BrailleLens organization on Hugging Face

### Takeaway
BrailleLens publishes exactly two datasets, both CC-BY-4.0. Only one is page-level Braille: Annotated_braille_page_dataset, with 24 photos. BrailleLens also has a CC BY 4.0 Roboflow project (full-cell-diff-obj).

### Cited Findings
- HF API lists 2 datasets for author BrailleLens and no Spaces: `Braille_Fingertip_Dataset` (cc-by-4.0) and `Annotated_braille_page_dataset` (cc-by-4.0), both modified 2026-10-19. — [HF BrailleLens](https://huggingface.co/BrailleLens)
- Annotated_braille_page_dataset: 12 physical pages of a Sinhala Braille book, each shot twice (high and low quality lighting). LabelMe rectangles with dot-number labels (`0` for a blank cell, up to `123456`). Recommended split: pages 1–8 train, 9–10 val, 11–12 test. Decorative ruler rows are not boxed. Plain-text ground truth for 6 of 12 pages is not released. License CC BY 4.0. — [HF dataset card](https://huggingface.co/datasets/BrailleLens/Annotated_braille_page_dataset)
- File count check: 12 jpeg + 12 json in "High quality dataset" and 12 + 12 in "Low quality dataset", so 24 photos. The card's "48 images" figure appears to count files rather than photos. — [HF tree API](https://huggingface.co/api/datasets/BrailleLens/Annotated_braille_page_dataset/tree/main?recursive=true)
- Braille_Fingertip_Dataset: 60 iPhone 14 Pro photos (4118x5616) of a finger on embossed Sinhala Braille pages, with one fingertip box each (48/6/6). No Braille cell labels. CC BY 4.0. — [HF dataset card](https://huggingface.co/datasets/BrailleLens/Braille_Fingertip_Dataset)
- A Roboflow export bundled in a third-party GitHub repo names `https://universe.roboflow.com/braillelens/full-cell-diff-obj`, "License: CC BY 4.0", exported 2024-11-09. — [aemiio/filipino-braille-dataset raw images/README.dataset.txt](https://github.com/aemiio/filipino-braille-dataset)

### Inferences
- The fingertip set has real page photos but no cell labels. It could at most supply unlabeled real backgrounds or pseudo-labelling targets.

### Gaps
- The contents and size of the Roboflow `braillelens/full-cell-diff-obj` project were not verified.

## 4. AI4Bharat BrailleQwen / BrailleBench

### Takeaway
BrailleQwen-2B (Apache-2.0) was trained only on synthetic images. Its companion paper released **BrailleBench**: 259 real images (English UEB Grade 1/2) with text transcriptions only. The release also has a 142-image real children's-book set. Both live in the GitHub repo kartik0806/BrailleBench, with **no license file**. There are no boxes or dot labels, and the images were collected from the Internet, so the license is unclear.

### Cited Findings
- BrailleQwen-2B: "fully fine-tuned on about 277k synthetic Braille images … No real photograph and no BrailleBench image or label was used for training". License Apache-2.0. BrailleBench (259 items) served as a development set, so the authors warn its scores are "probably optimistic". — [HF model card](https://huggingface.co/ai4bharat/BrailleQwen-2B)
- Paper: arXiv 2610.36195 (v2, 28 Oct 2026), "Learning to Read Braille: Benchmarking and Improving Braille Recognition Capabilities of VLMs", by Jangra, Gawane, Pulipaka, Karah, Dabre (AI4Bharat / IIT Madras). BrailleBench: 215 Grade-1 + 44 Grade-2 images "collected from publicly available Internet sources and from Braille books", covering embossed paper, printed Braille, signage and labels. Each image was transcribed by two annotators. — [arXiv 2610.36195](https://arxiv.org/abs/2610.36195)
- An out-of-benchmark set of 142 images from one Grade-1 children's Braille book: Chandra-OCR-2 scored 94.37% exact match versus 0% for Angelina Reader. — [arXiv 2610.36195](https://arxiv.org/abs/2610.36195)
- The authors state: "Because the images originate from publicly available sources, we cannot rule out possible overlap with the pretraining data…" and "Braille photographs … require privacy protections and appropriate source permissions." — [arXiv 2610.36195](https://arxiv.org/abs/2610.36195)
- Verified locally: the repo `real-braille-images/benchmark/braillebench` holds 259 PNGs, and `labels.jsonl` has fields `id, image_path, ground_truth, grade`. `real-braille-images/book-dataset/braille_book` holds 142 images with `labels.json` (text only). There is no LICENSE file; last commit 2026-10-17. — [kartik0806/BrailleBench](https://github.com/kartik0806/BrailleBench) (local inspection)
- The synthetic generator's layout statistics come from about 3k measurement records of real photos, disjoint from BrailleBench. Those photos were not released as a dataset. — [arXiv 2610.36195](https://arxiv.org/abs/2610.36195)

### Inferences
- BrailleBench is usable only as an English text-level end-to-end evaluation set, and only for internal testing because of the missing license and web-scraped sources. It offers no detector supervision. It is mostly crops (signs, short lines; mean 12 characters for Grade 1), not full pages.

### Gaps
- No license or terms of use were found for BrailleBench, and the original image sources are not listed per image.

## 5. Other real page/scene-level datasets cited in OBR papers (2019–2026)

### Takeaway
Besides DSBI and Angelina, the publicly obtainable real sets are: NSBD (Chinese, natural scene plus phone photos, 212 images, cell boxes without dot labels in the base set, Baidu link); the ScienceDB "Natural Scene Braille Character Recognition Dataset" (1157 segment crops, CC BY-NC-ND 4.0); a Changchun University Chinese set (137 images, JSON plus masks, no license); and the Amharic line-image set (2100 scanned lines, text labels only). Most other papers (Arabic, Hindi, Bengali, Urdu, Sinhala, Portuguese, Japanese, etc.) use **proprietary/unpublished** data. A 2025 literature review lists only Angelina and DSBI as public page-level sets.

### Cited Findings
- Literature-review table (van der Linden, Stellenbosch MSc 2025, `data.tsv`): public data used in the literature = "BCD Kaggle (English)", "Angelina (Russian)", "DSBI (Chinese)", "Braille37 (English)", "ABC Kaggle (Arabic)". "Proprietary" = Shimomura2018, Kaur2020 (Hindi), Hsu2020, Shokat2020, Baumgärtner2020, Al_Salman2021, Lu2022, Shao2022, Revelli2022, Al_Salman2024, Kumar2025, Bipin2025 (Kannada). — [WvdL12/MultilabelBrailleOCR Literature review](https://github.com/WvdL12/MultilabelBrailleOCR)
- The same author deposited processed Angelina/DSBI character crops and document-level splits on Zenodo, labelled **CC-BY-4.0** (record 17453802, 2025-10-27; files angelina.rar 88 MB, dsbi.rar 91 MB, angelina_documents_splits.tsv). — [Zenodo 17453802](https://zenodo.org/records/17453802)
- NSBD (Lu, Wu, Xiong, Liang, Huang 2022, Computational Intelligence and Neuroscience): 212 images (164 train / 48 test), some downloaded from the Internet and some taken by phone. They include signage, elevator buttons and phone photos of Braille documents mixed with Chinese text. Braille characters have LabelMe rectangles exported to VOC and ICDAR formats. Data is shared at `https://pan.baidu.com/s/10WqYvC3BDltl6cTTwtUEmQ?pwd=499i`. Results: Hmean 0.689 on NSBD and 0.977 on DSBI. — [PMC9377889](https://pmc.ncbi.nlm.nih.gov/articles/PMC9377889/)
- brailletools describes the same 212-image `braille_natural` set as "Localization-only: every box is labeled with a single generic class, no dot-pattern info", with "no stated uploader or license", and does not redistribute it. — [brailletools/dataset](https://github.com/brailletools/dataset); [DotNeuralNet](https://github.com/snoop2head/DotNeuralNet)
- ScienceDB "Natural Scene Braille Character Recognition Dataset" (Lu Liqiong, Wu Dong, Xiong Jianfang; 2024-07-17; DOI 10.57760/sciencedb.j00188.00007): 1157 Braille **segment** images (925/232) with per-character boxes plus numeric labels in ICDAR-2015, LabelMe and VOC formats, and original natural-scene images with segment JSON. License **CC BY-NC-ND 4.0**, 108.5 MB. Related paper: Wu, Lu, Xiong, J. Computer-Aided Design & Computer Graphics 2025, 37(8). — [ScienceDB](https://www.scidb.cn/en/detail?dataSetId=b1df1a601acc47a6984aafa8f3ab8e92)
- A citation-only GitHub repo for the related 2023 paper (Lu, Chen, Wu, Xiong, 计算机工程 49(10):171-177) also states CC BY-NC-ND 4.0: non-commercial use only, no derivatives, no redistribution. — [daxia123p/natural_scene_braille](https://github.com/daxia123p/natural_scene_braille)
- Changchun University Chinese Braille dataset: "137 color Braille images and their de tilted images from Braille books and regular single-sided Braille documents", with mask (segmentation) and JSON (detection) labels. Verified: braille.zip (9.7 MB) holds 138 entries each in image/, json/ and mask/. No license file; contact 231501498@mails.ccu.edu.cn; committed 2026-01-10. — [bxl1111/braille-datasets](https://github.com/bxl1111/braille-datasets) (local zip listing)
- Changchun annotation schema (verified by extracting braille.zip into an isolated scratch folder and reading only JSON/mask files): 137 images, **all 640x640** (Roboflow-style filenames such as `-PDF_00_jpg.rf.<hash>.jpg`, so the images were resized and probably come from PDF/scan pages). Each image JSON holds an `image` record plus COCO-style `annotations` with `bbox` [x,y,w,h], a rectangle `segmentation` and `category_id`. In total there are **65,028 cell boxes over 63 category ids**, about 15x18 px per cell. The per-image JSON carries no category-name table, so the mapping from category id to dot pattern is not documented. The masks are 640x640 uint8 class maps. — [bxl1111/braille-datasets](https://github.com/bxl1111/braille-datasets) (local inspection)
- Amharic (Asfaw, Belay, Alemu, Sci Rep 14:24172, 2024): 2100 line images (2000 train / 100 test) from documents at the AAU-Kennedy library, flatbed-scanned at 200 dpi, one-sided, with text labels per line (248 characters). Downloads are two Google Drive .rar files. The article says "openly available", but the repo has no license file. — [Nature article](https://www.nature.com/articles/s41598-024-73895-7); [Ne-UoG-git/Am-Br-line-image.github.io](https://github.com/Ne-UoG-git/Am-Br-line-image.github.io)
- Chinese PLOS ONE 2026 (Sun et al., "Uncertainty-Aware structured decoding…"): the abstract claims "authentic scanned and photographed braille documents", but §5.1 describes a synthetic text corpus (Leipzig news sentences converted to Braille Unicode). Its data statement points to GitHub repos (daxia123p/chinese-braille-mt5, daxia123p/natural_scene_braille …). The natural_scene_braille repo stores no data. — [PMC13614556](https://pmc.ncbi.nlm.nih.gov/articles/PMC13614556/); [PLOS PDF](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0359339&type=printable); contradicted internally by its own Section 5.1
- Bengali (Kamal et al., arXiv 2012.01494): handles scan-time page rotation. The abstract names no public dataset. — [arXiv 2012.01494](https://arxiv.org/abs/2012.01494)
- Khanam & Usmani 2021 (arXiv 2107.00993): "proposed dataset of 54 Braille scripts" photographed with a smartphone. No availability is stated in the abstract. — [arXiv 2107.00993](https://arxiv.org/abs/2107.00993)
- OPTIBRAILLE (2026): reports "92.55% real-world accuracy on photographically diverse Braille book images". Dataset availability is not stated in the abstract. — [pmid 42635408](https://pubmed.ncbi.nlm.nih.gov/42635408/)
- Braille AI Spanish (2026): trained on "Angelina, DSBI, and a Braille dataset from Kaggle". No new real page set. — [pmid 42090735](https://pubmed.ncbi.nlm.nih.gov/42090735/)
- Japanese: Yamashita et al., "Braille Character Recognition Independent of Lighting Direction Using Object Detection and Segmentation Models" (JACIII). Its dataset availability was not checked. — [Fuji Press](https://www.fujipress.jp/jaciii/jc/jacii003000010222/)
- brailletools/dataset (University of Washington, BSD-3-Clause for original content): 10 private phone photos of embossed pages (single-sided). Angelina and DSBI are included only as submodules. — [brailletools/dataset](https://github.com/brailletools/dataset)
- Roboflow Universe has CC BY 4.0 user projects such as "PNSB braille page" (revision-thesis-braille), "Arabic Braille" (braille sight), braille-detection (1325 images) and braille-detection-f0rb5 (13,550 images). Their content and how much is real versus page-level were not verified. — [Roboflow PNSB](https://universe.roboflow.com/revision-thesis-braille/pnsb-braille-page/dataset/1); [Roboflow Arabic Braille](https://universe.roboflow.com/braille-sight-s6rpk/arabic-braille); [Roboflow braille-detection](https://universe.roboflow.com/braille-lq5eh/braille-detection)

### Inferences
- For a detector that needs **6 dot bits**, the only real, openly downloadable page sets with dot-level labels are DSBI (scans, recto+verso), Angelina (photos, front only) and BrailleLens (24 photos, CC-BY). NSBD-212 is localisation-only. The ScienceDB set has numeric character labels (probably dot codes) but is NC-ND, which forbids derivatives. Whether a trained model counts as a "derivative" is legally unclear, so it is risky even for a free app. The Changchun set (137 images, 65k cell boxes, 63 classes) is the most promising new page-level addition. Before use, two things are needed. First, map category_id to dot bits: either it is the 1..63 bit code, or it has to be confirmed by rendering a few boxes and checking them. Second, the 640x640 resize probably changed the aspect ratio. A license or permission still has to be obtained from the authors.
- No public real page datasets were found for Turkish, Persian, Urdu, Thai, Vietnamese, Korean, Portuguese or Hindi. The papers in those languages either use character-crop datasets or proprietary data.

### Gaps
- Not opened: NSBD Baidu archive (no Baidu access), ScienceDB download gate, Amharic Google Drive files. Changchun: the category_id to dot-pattern mapping is undocumented, and the associated paper title or venue was not identified.
- Not checked: the Roboflow Universe projects (content, how much is real, page-level or not). These are probably covered by the roboflow skill or another researcher.
- Hindi (Kaur 2020), Arabic (Al-Salman), Urdu, Sinhala (Perera 2018), Portuguese (Gonçalves 2020) and German (Baumgärtner 2020) papers are marked "Proprietary" by the 2025 review. Their individual data statements were not read one by one.

## 6. Single-character crop datasets (brief, not page-level)

### Takeaway
These are mostly English crops (often derived from one source). They are not useful for page-level detection but could serve as a dot-pattern classifier warm-up.

### Cited Findings
- Braille37 / "BCD Kaggle" (English, 1404 images, 27 classes; Li C., AUT thesis) and the 37-symbol 5420-sample set used by Fly-LeNet; ABC Kaggle (Arabic). — [AUT thesis](https://openrepository.aut.ac.nz/server/api/core/bitstreams/39bd5a1e-07c2-4cb8-a00a-fa01fb8b07d3/content); [Fly-LeNet PMC10882029](https://pmc.ncbi.nlm.nih.gov/articles/PMC10882029/); [WvdL12 data.tsv](https://github.com/WvdL12/MultilabelBrailleOCR)
- Mendeley "Dataset Multi Braille Characters". — [Mendeley s4pmywvwbc](https://data.mendeley.com/datasets/s4pmywvwbc)
- Filipino Braille (Roboflow export, CC BY 4.0, mostly 640x640 letter/contraction crops; about 3.7k raw and 62k augmented files). — [aemiio/filipino-braille-dataset](https://github.com/aemiio/filipino-braille-dataset)
- Zenodo 17453802: CC-BY-4.0 character crops derived from Angelina and DSBI (see section 5). — [Zenodo](https://zenodo.org/records/17453802)
- Excluded as non-image or synthetic, one line each: Vision-Braille / Violet-yo Chinese Braille corpora are text corpora with synthetic images ([arXiv 2407.06048](https://arxiv.org/abs/2407.06048)). The BrailleQwen 277k training set is synthetic ([HF](https://huggingface.co/ai4bharat/BrailleQwen-2B)). Karamolegkou 2025 WMT-Braille 100k images are synthetic ([arXiv 2610.36195](https://arxiv.org/abs/2610.36195)). BrailleLLM EBMD/CBMD are text ([arXiv 2510.18288](https://arxiv.org/abs/2510.18288)). Tactile and neuromorphic sensor Braille datasets are not camera images ([PMC9695069](https://pmc.ncbi.nlm.nih.gov/articles/PMC9695069/)).

### Inferences
- Note for license: the Zenodo CC-BY-4.0 relabelling of Angelina/DSBI derivatives does not create rights the upstream authors never granted.

### Gaps
- Kaggle dataset pages were not opened (exact licenses unverified).
