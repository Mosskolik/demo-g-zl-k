# Real (non-synthetic) Braille image datasets on Kaggle, Hugging Face, Zenodo, Figshare, Mendeley Data, IEEE DataPort, Harvard Dataverse, OSF and GitHub (as of 29 Nov 2026)

Scope and method: Kaggle CLI searches ("braille" pages 1-4, plus "braille detection", "braille ocr", "braille dots", "braille images", "braille recognition", "braille page"). For each candidate I read the metadata, listed files and, for unclear cases, downloaded and looked at one sample image or label file (each under 35 KB). Hugging Face: dataset search for "braille", "embossed", "brl" and "angelina", plus paper search. Zenodo REST API: all 29 records with type=dataset for "braille", the first 75 general hits, and the queries "braille recognition", "braille images" and "optical braille". Figshare API: top 100 hits. Mendeley Data search API: 43 hits. Harvard Dataverse API: 15 hits. IEEE DataPort via web search. GitHub search API over 8 queries, then shallow clones of about 11 repositories (READMEs read, no code run). Roboflow Universe was not covered because another researcher has it. We already have Angelina and BrailleLens Annotated Braille Page, so they are only mentioned where other datasets derive from them.

## Q1. Which page-level datasets of REAL photographed or scanned embossed Braille exist, beyond Angelina and BrailleLens?

### Takeaway
Only one genuinely independent page-level dataset with cell + 6-dot labels turned up: **DSBI** (114 scanned Chinese Braille pages with per-cell dot annotation). It has no declared license. The second most useful find is an Indonesian(?) Kaggle set of about 3,000 YOLO-labelled 640×640 phone-photo crops of embossed paper. It is real, but its license is "unknown" and its class names are unverified. Most other "page" sets on Kaggle and Hugging Face are re-exports of Angelina, often relabelled with a permissive license they cannot actually grant. Natural-scene sets (signs, jewellery) carry only word or segment boxes.

### Cited Findings

**1. DSBI (Double-Sided Braille Image dataset)**: [GitHub yeluo1994/DSBI](https://github.com/yeluo1994/DSBI), paper [arXiv:1811.10893](https://arxiv.org/abs/1811.10893)
- Owner: Institute of Computing Technology, Chinese Academy of Sciences (Li, Liu, Wan, Qiang, 2018). The repository was last pushed 2020-11-18 (GitHub API). — [GitHub](https://github.com/yeluo1994/DSBI)
- Content: "114 color double-sided Braille images from six different Braille books and six ordinary single printed Braille documents and their de-skewed images". Scanned on an HP LaserJet Pro MFP M226dn at 200 dpi, stored as JPEG. The books are Massage (20 pages, quality "Bad"), Fundamentals of Massage (20), Ninth Grade Chinese Book 1 (20) and Book 2 (10), **Math (32)**, Shaver Yang Fengting (6), and ordinary printed documents (6). — [DSBI README](https://github.com/yeluo1994/DSBI)
- Annotation: "Braille recto dots, Braille verso dots annotation … skewed angle … vertical and horizontal lines position and each Braille cell information with location and six dots". That is exactly cell position plus 6 dot bits, and verso (back-side) dots are labelled as well. The split is 26 train / 88 test pages, listed in train.txt / test.txt. — [DSBI README](https://github.com/yeluo1994/DSBI)
- My shallow clone shows 576 files, of which 343 are images (originals plus de-skewed copies).
- License: the README has no LICENSE file and no license statement, only a request to cite the arXiv paper. The brailletools project independently confirms "no `LICENSE` file in either upstream repo [Angelina, DSBI], and GitHub reports no detected license". — [brailletools/dataset README](https://github.com/brailletools/dataset)
- Language/script: Chinese Braille, including one math textbook. Real flatbed scans, not phone photos.

**2. Kaggle `niputudiahputriutami/datasets-braille`**: [Kaggle](https://www.kaggle.com/datasets/niputudiahputriutami/datasets-braille)
- Published 2024-06-29, 89 MB, license field "unknown", no description. — Kaggle metadata/listing (CLI)
- Files: 2,400 train, 300 valid and 300 test JPGs, each with a YOLO txt label (6,000 files in total). Filenames are Roboflow exports of phone photos (`IMG_5226_JPG.rf.<hash>.jpg`). — Kaggle file listing (CLI)
- I looked at one sample (test/IMG_5226). It is a real, zoomed phone photo of white embossed paper with clearly raised dots, 640×640. Its label file has 5-field YOLO boxes with numeric class ids 1–12+, one box per cell. — downloaded sample
- Class names are not known: no data.yaml was found in the listing. My guess (inference) is letter classes, not dot bits. The 2,400/300/300 split suggests Roboflow ×3 augmentation of about 1,000 source images (inference). The owner name suggests an Indonesian/Balinese author, but the language is not stated.

**3. Kaggle `aemiio/filipino-grade-1-braille-dataset` and `aemiio/filipino-grade-1-and-grade-2-braille-dataset`**: [Kaggle G1](https://www.kaggle.com/datasets/aemiio/filipino-grade-1-braille-dataset), [Kaggle G1+G2](https://www.kaggle.com/datasets/aemiio/filipino-grade-1-and-grade-2-braille-dataset)
- Published 2025-06-22 and 2025-06-23. Sizes: 635 MB (G1) and 2.15 GB (G1+G2, folder `braille_dataset_51K`, filenames with `_aug0_N`, i.e. heavily augmented). The Kaggle license is **CC-BY-NC-SA-4.0**, but the embedded Roboflow data.yaml says `license: CC BY 4.0` (Roboflow project thesis-vglk4/grade1-0t4ax v3). — Kaggle metadata and data.yaml
- Description: "Simulated Braille – digitally generated Braille using black dot representations" plus "Written/Embedded Braille – captured from real Braille paper with lighting that reveals dot shadows". The images are 640×640 with YOLO labels. — [Kaggle description](https://www.kaggle.com/datasets/aemiio/filipino-grade-1-braille-dataset)
- Classes: G1 has 67 (letters, digits, capital/number signs, ñ/ng, dot_4). G1+G2 has 156 (adds Filipino contractions). These are character classes, not dot bits. — data.yaml
- One real sample I viewed shows photos of embossed sheets with **handwritten pencil labels under each cell**, laid out as sparse alphabet charts, not running text. This means a model could learn the handwriting. — downloaded sample
- The authors' app is at [github.com/aemiio/filipino-braille-recognition-app](https://github.com/aemiio/filipino-braille-recognition-app). They ask for citation as Celajes, Jaspe & Luardo (2025). — Kaggle description

**4. Kaggle `alexsandrocostasilva/brailledataset` and `/braillebr` (Brazilian Portuguese)**: [Kaggle BrailleDataset](https://www.kaggle.com/datasets/alexsandrocostasilva/brailledataset), [Kaggle BrailleBr](https://www.kaggle.com/datasets/alexsandrocostasilva/braillebr)
- Published 2025-09-24 (8,031 images, 48 classes, 1.4 GB) and 2025-11-06 (7,352 images, 38 classes, 0.9 GB). The Kaggle license is MIT, while the embedded Roboflow data.yaml says CC BY 4.0 (workspace "flamengo", project meu-dataset-pmnd5 v21/v22). The README says "Celulabraille are annotated in YOLOv11 format", with no augmentation. — README.roboflow.txt / data.yaml
- Classes are letters and digits plus Portuguese accented letters (aAgudo, cedilha, …), not dot bits. — data.yaml
- Filenames like `IMG_20190715_112912_labeled_jpg` and `03_labeled_jpg` match Angelina's naming, so this is **at least partly an Angelina re-export**. The MIT/CC BY relabelling is therefore not valid for the Angelina portion (inference). — Kaggle file listing

**5. Kaggle `nagabushan/braille-dataset`** (227 images + 227 labels, MIT claimed, 2025-07-23) and **`prabhpreetsingh5/braille-merged`** (files prefixed `angelina_…labeled.jpg`, 26 classes a–z, license unknown, 2026-05-31) — Kaggle listings/data.yaml
- Both are Angelina-derived re-exports (filenames `01.labeled.jpg` / `angelina_…`). They add nothing new for us.

**6. Kaggle `valeryzuev/unlabeled-braille-photos`**: [Kaggle](https://www.kaggle.com/datasets/valeryzuev/unlabeled-braille-photos)
- Subtitle: "1731 picture of Grade 1 English Braille books". The books are "Jane Eyre" and "Scarlett Letter", with the matching Gutenberg texts in `ref/`. It links to [braille-systems/brl_data_tools](https://github.com/braille-systems/brl_data_tools). 2.9 GB, published 2021-05-29, license "unknown". The raw files are full-resolution JPGs of about 1 MB (e.g. `1_raw/jane_eyre/vol1/IMG_2744.JPG`). — Kaggle metadata/listing
- Real page photos, **unlabelled** (only page-level reference text). Useful for pseudo-labelling or self-training, not for supervised training.

**7. GitHub `brailletools/dataset`**: [GitHub](https://github.com/brailletools/dataset)
- "10 private phone photos of embossed Braille pages used for OCR pipeline development. Collected by Jennifer Mankoff. All single-sided." The original content is BSD-3-Clause. Angelina and DSBI are git submodules that are explicitly **not** covered by that license. — README
- The README lists no labels for the 10 photos, so they are evaluation material only. The repo was last pushed 2026-11-29.
- The same README documents the DotNeuralNet "braille_natural" set: 212 images (164 train + 48 test), localization-only "single generic class, no dot-pattern info", Baidu Netdisk link, "no stated uploader or license". — README

**8. Hugging Face `meheru/braille`**: [HF](https://huggingface.co/datasets/meheru/braille)
- Roboflow COCO export "braille to text custom v2" (2025-07-31): "The dataset includes 362 images. Characters are annotated in COCO format", resized to 1600×2000. HF license: MIT. — README.roboflow.txt
- I did not inspect a sample, so real vs synthetic is unverified. Classes are characters.

**9. Hugging Face `prasanthmj/braille-reader-results`**: [HF](https://huggingface.co/datasets/prasanthmj/braille-reader-results)
- A handful of full-resolution phone photos (1.2–3.5 MB, dated March 2026) plus `results.jsonl` holding Braille-Unicode transcriptions. The name suggests these are model outputs, not verified ground truth. There is no license tag or card. — HF file listing

**10. Natural-scene Braille (signs and objects; segment/word boxes, no dot bits)**
- **IEEE DataPort "Braille Image Dataset for Natural Scenes"** (Wenhao Chen, Changchun University; 2025-08-18; DOI 10.21227/1hrk-t370). License: **CC BY 4.0**. Format jpg/txt/xml in a 216 MB zip with train.txt/test.txt. Downloading the files needs an IEEE login. — [IEEE DataPort](https://ieee-dataport.org/documents/braille-image-dataset-natural-scenes)
- **Kaggle `changjianli/braille-dataset-for-scene-text-recognition`** (2022-01-24, 342 MB, license "unknown"): 1,600 train + 400 val images with ICDAR-style polygon labels and the **English word** as text, e.g. `"miracle"`. The sample image is a silver heart pendant with Braille. — Kaggle listing and downloaded sample
- **Chinese natural-scene Braille dataset** (Lu, Chen, Wu, Xiong, *Computer Engineering* 2023, 49(10):171-177). License **CC BY-NC-ND 4.0** (no derivatives). Labels are Braille-segment bounding boxes. — [GitHub daxia123p/natural_scene_braille](https://github.com/daxia123p/natural_scene_braille). The ScienceDB listing says 1,157 segment images (925 train / 232 test). — [scidb.cn](https://www.scidb.cn/en/detail?dataSetId=b1df1a601acc47a6984aafa8f3ab8e92)
- An MDPI 2025 YOLOv11 natural-scene paper shares its data only via a Baidu Cloud link. — [MDPI Applied Sciences 15(18):10288](https://www.mdpi.com/2076-3417/15/18/10288)

**11. Real images, but not of embossed paper (listed for completeness)**
- HF `BrailleLens/Braille_Fingertip_Dataset`: "60 photographs of a reader's index finger resting on embossed Sinhala Braille pages, each annotated with one bounding box around the fingertip pad". CC-BY-4.0. — [HF](https://huggingface.co/datasets/BrailleLens/Braille_Fingertip_Dataset). Could serve as occlusion/hard-negative pages, but it has no cell labels.
- Kaggle `dlngoncalves/donnie-braille`: 2,818 JPGs + 2,808 Pascal-VOC XMLs (2020, license unknown). The sample is an office photo of a red toy/LEGO-style Braille brick with blue pegs, not paper. — Kaggle listing and downloaded sample
- Kaggle `shivam3376/refreshable-braille-display-cell`: snapshots of a refreshable display cell (2019, license unknown). — Kaggle listing

### Inferences
- For our cell-center + 6-bit detector, DSBI is the only new source whose annotations map directly to our target, and it adds math-book pages. It is Chinese Braille, but the dot geometry is language-independent. It is scanned (not phone-photographed) and double-sided, so verso dots must be treated as negatives, which matches our use case.
- The Kaggle Indonesian(?) set (niputudiahputriutami) is the only other real page-like set of meaningful size. It probably needs class→dot-pattern remapping before use. Its real source count is likely about 1,000 photos once augmentation is removed.
- Many "MIT"/"CC BY" Kaggle braille detection sets are Angelina re-exports. Using them would not avoid Angelina's no-license status and would leak Angelina test pages into training. These should be de-duplicated against Angelina by filename.
- Natural-scene sets are useful only for a "where is Braille" localisation stage, not for reading dots.

### Gaps
- The class names and language of `niputudiahputriutami/datasets-braille` could not be confirmed: no data.yaml was found and Kaggle rate limits (HTTP 429) cut off further listing.
- The exact real-vs-simulated image counts inside the aemiio Filipino sets are not stated anywhere.
- I did not check whether `meheru/braille` is real or synthetic.
- IEEE DataPort natural-scene files are login-gated, so their contents and annotation granularity are unverified.
- I found no Turkish embossed Braille image dataset on any of the searched platforms. A web search for "Turkish braille dataset images embossed" returned none.

## Q2. Single-character crop datasets (brief)

### Takeaway
There are plenty of crop datasets, but most are tiny (28×28 or 50×50) and heavily augmented, and many come from one sheet or from screenshots. Two are worth noting: **Zenodo 17453802**, standardised character crops extracted from Angelina and DSBI with multilabel dot targets under CC-BY-4.0 (but derived from unlicensed sources), and **Mendeley "Dataset Multi Braille Characters"**, 9,777 files from scanned Braille books, CC BY 4.0.

### Cited Findings
- **Zenodo 17453802, "Multilabel optical character recognition of Braille text at SU"** (van der Linden, 2025-10-27, CC-BY-4.0). It contains "extracted, standardised Braille character datasets with target labels" from the Angelina set and DSBI (angelina.rar 88 MB, dsbi.rar 91 MB) plus Angelina document-level splits. It belongs to a J.UCS paper on multilabel (per-dot) classification. — [Zenodo](https://zenodo.org/records/17453802); paper [Zenodo 19910996](https://zenodo.org/records/19910996)
- **Mendeley `s4pmywvwbc`, "Dataset Multi Braille Characters"** (Made Ayu Dusea Widyadara, published 2026-01-02, CC BY 4.0). "Data obtained through scanning Braille books and data augmentation". Single and multi-character crops, JPG. The API lists 9,777 files, of which 6,606 start with `grup` (multi-character). Files are Roboflow-named and about 870 bytes each, with syllable-like class names (ba, me, ni, …). — [Mendeley Data](https://data.mendeley.com/datasets/s4pmywvwbc)
- **Zenodo 23175901, Gujarati printed Braille** (Jariwala & Popat, 2026-10-06, CC-BY-4.0): "Labelled 28×28 cell images of **ink-printed** Gujarati Braille", 51 pages scanned at 150 dpi, 30,477 cells, with bbox crops and trained models. Not embossed. — [Zenodo](https://zenodo.org/records/23175901)
- **Kaggle `shanks0465/braille-character-dataset`** (2019, CC BY 4.0, 4,642 downloads): 28×28 B/W, "26 characters * 3 Augmentations * 20". This is the widely used 1,404/1,560-image English letter set. — Kaggle metadata
- **Kaggle `adviksharma/braille-images-for-english-characters`**: 26 images of 28×28 (license "other"). — Kaggle metadata
- **Kaggle `nagwaelaraby/arabic-braille-characters`**: 50×50 Arabic letters with noise/rotation augmentations, cite [doi:10.1016/j.ipm.2023.103545](https://doi.org/10.1016/j.ipm.2023.103545), license unknown. **`ashfaq099/arabic-braille-dataset-extended`** (2026-09-19) extends it to 45 classes × 99 images, license unknown. **`sajanakhleh/braillecharacterdataset2`** is a copy. — Kaggle metadata/listing
- **Kaggle `shemescobal/braille-dataset-2`** (Apache-2.0, 2024): Roboflow-augmented real photo crops; the sample is a blurry close-up of a raised dot. **`sinhaudi/braille-mergedall` / `-with-hash`** (MIT, 2025–26) reuse the same `A-w1-…` files. — Kaggle listing and sample
- **Kaggle `nadatarekmohamed/braille-all`** (2024, unknown license): augmented crops in folders named by 6-bit patterns (`000000/`…), probably derived from Angelina (inference). — Kaggle listing and sample
- **GitHub `BBanstola/Grade-1-Braille-Letter-s-Dataset`**: 1,117 self-made letter images in 32 classes; the author calls them "poorly made"; no license. — README via shallow clone
- **HF `satwikapaul/braille_dataset_4`, `PIsForPotato/BrailleDataset1`, `uphar-gay/braille_dataset_4`** ("Braille Translator" Roboflow folder exports, openrail): crops of about 700 bytes whose filenames are mostly `Screen-Shot-2023-07-…png`, i.e. screenshot-derived. — HF file listing
- **Kaggle `aemiio/…`** cells and the **Kaggle `mdismielhossenabir/braille-character-image-classification`** set (2,600 PNGs of 129 bytes, MIT; almost certainly rendered, so it is excluded).

### Inferences
- For a 6-bit dot head, Zenodo 17453802 is the cleanest crop source because it is already multilabel and covers Angelina+DSBI. Its CC-BY-4.0 label does not cure the missing upstream license, though.
- 28×28 letter-only sets cover only 26 of 64 patterns and do not represent page context. They have little value for a page detector.

### Gaps
- I did not check whether the Mendeley multi-character set is Balinese or Indonesian Braille, or what its annotation format is.

## Q3. Excluded datasets (synthetic, rendered, text-only or irrelevant)

### Takeaway
Excluded: Kaggle `rafidbinbakhtiarrafi/bangla-braille-synthetic-dataset` (explicitly synthetic), `drmwnnrafi/braille-text-from-jpeg-compressed-pixel-art` (rendered), `mdismielhossenabir/braille-character-image-classification` (129-byte rendered PNGs), `brailledigital/*` (tables), `emmathompson01/unicode-invisible-characters…`, `cookiefinder/braille-urdu` (text chunks), `swaraj6955/braille-swaraj` (model file only), `enescanakyazi/morse-braille…`, `venujathu/braille-literacy…` (tabular), `nithin00123/echosight-mobilityassist`, `wogus12/braille-block-dataset-v2` and `imjongseok/braille-dataset2` (Korean tactile paving blocks, not Braille text); HF Violet-yo Chinese-Braille corpora, `sunwu51/chinese_braille_3k_rows`, `jeongyoun/speech-nemeth_braille`, `sumeetemail27/braillemini` (all text), `joel8601/braille` (empty); Zenodo Tactile Braille Letters v1/v2 (robotic tactile-sensor time series), "Formella Braille" (3D model), braille-translation audit packages; Harvard Dataverse "3D printable models - Braille"; IEEE DataPort "Braille for Arabic Alphabet" (6-LED mapping); HF `satwikapaul`/`PIsForPotato`/`uphar-gay` screenshot crops.

### Cited Findings
- The Bangla set calls itself "Real world simulation of Bangla Braille. Random Characters" (DbCL-1.0). — [Kaggle](https://www.kaggle.com/datasets/rafidbinbakhtiarrafi/bangla-braille-synthetic-dataset)
- The Zenodo Tactile Braille Letters set contains "reading of single braille letters by sliding a robotic tactile sensor", saved as pickle time series. — [Zenodo 7050094](https://zenodo.org/records/7050094), [Zenodo 13841759](https://zenodo.org/records/13841759)
- The `wogus12`/`imjongseok` files are `MP_SEL_SUR_*.jpg` sidewalk images with `braille_O-001` folders, i.e. tactile paving. — Kaggle file listings
- The Violet-yo vision-braille-dataset is a "Chinese ↔ 通用盲文 (Chinese Braille) parallel training data" text corpus. — [HF](https://huggingface.co/datasets/Violet-yo/vision-braille-dataset)

### Inferences
- None beyond the classification above.

### Gaps
- None material.

## Q4. License fitness for training a model in a free, non-commercial educational app

### Takeaway
Clearly usable with attribution: IEEE natural-scene (CC BY 4.0), Mendeley multi-char (CC BY 4.0), Zenodo Gujarati (CC BY 4.0), shanks0465 (CC BY 4.0), HF Fingertip (CC BY 4.0), brailletools sample photos (BSD-3). Usable non-commercially with share-alike strings attached: aemiio Filipino (CC BY-NC-SA 4.0 on Kaggle, but CC BY 4.0 on Roboflow). Not legally clear: DSBI (no license), the niputudiahputriutami set (unknown), valeryzuev (unknown), changjianli (unknown), and all Angelina re-exports, whatever license they claim. The Chinese natural-scene set is CC BY-NC-ND, so no modified copies may be shared.

### Cited Findings
- DSBI and Angelina both lack an explicit license. "Both sets of authors ask only that their paper be cited … Anyone redistributing or building on those submodules beyond citation should check with the upstream authors". — [brailletools/dataset README](https://github.com/brailletools/dataset)
- The aemiio Kaggle license is CC-BY-NC-SA-4.0, while its embedded Roboflow export says `license: CC BY 4.0`. — Kaggle metadata vs data.yaml (see Q1 item 3)
- The alexsandrocostasilva sets claim MIT on Kaggle and CC BY 4.0 in Roboflow, yet contain Angelina-named images. — Kaggle data.yaml/listing
- The Chinese natural-scene dataset is "CC BY-NC-ND 4.0 … 禁止：修改数据集、制作衍生版本、二次公开发布/分发数据集文件" (forbids modifying, making derivatives, and redistributing). — [daxia123p/natural_scene_braille](https://github.com/daxia123p/natural_scene_braille)

### Inferences
- For DSBI (as for Angelina), the safe path is to train privately without redistributing images, cite the paper, and ideally email the listed contacts (lirenqiang@ict.ac.cn / hliu@ict.ac.cn per README) for written permission.
- Where Kaggle and Roboflow licenses conflict, the more restrictive one (NC-SA) should be assumed.

### Gaps
- Whether model weights trained on CC BY-NC-SA data must themselves be shared under SA is legally unsettled. I found no authoritative source on it in this round.

## Q5. Platform coverage notes

### Takeaway
Kaggle and GitHub produced most of the candidates. Zenodo added DSBI/Angelina crops and the Gujarati printed set. Mendeley added one crop set and IEEE DataPort one natural-scene set. Figshare, Harvard Dataverse and OSF yielded nothing relevant.

### Cited Findings
- Zenodo "braille" returns 431 records, 29 of them typed as dataset. The only image datasets among them were 17453802 and 23175901 (both above). — [Zenodo API](https://zenodo.org/api/records?q=braille&type=dataset)
- Figshare's top 100 "braille" hits were mostly tactile-sensor or materials articles. The PLOS ONE Chinese Braille transcription article (2026-09-25) points its data to the daxia123p GitHub repos (Q1 item 10). — [Figshare API](https://api.figshare.com/v2/articles/search), [PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0359339)
- Harvard Dataverse returned 15 hits, none of them image datasets. — [Dataverse API](https://dataverse.harvard.edu/api/search?q=braille)
- Mendeley returned 43 hits; apart from s4pmywvwbc they are Braille music scores and embosser data. — [Mendeley Data](https://data.mendeley.com/datasets/s4pmywvwbc)

### Inferences
- Within these platforms, the pool of real, cell-and-dot-labelled embossed page data outside Angelina and BrailleLens is essentially DSBI.

### Gaps
- OSF: the API search endpoint returned "Not found" and a title filter on nodes returned nothing, so OSF was not effectively searched.
- Kaggle listing was cut short by HTTP 429 rate limits, so exact file counts for several sets (aemiio, valeryzuev, nadatarekmohamed, shemescobal) are from descriptions, not counts.
- The Hugging Face dataset search for "braille" returned 22 repositories; I assume that is the full set.
