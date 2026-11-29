# Real (non-synthetic) Braille detection datasets on Roboflow Universe — fact sheets (as of 2026-11-29)

Method note (applies to all sections): `universe.roboflow.com` blocks plain curl with a Cloudflare challenge (HTTP 403), and the Roboflow REST API returns 401 "This method requires your API key" without a key. All project data below were therefore read through Firecrawl scrapes of the public Universe pages: the search pages for `braille` (5 pages × 50 results, "Showing 1-50 of 300") plus `braille dot cell class:dot`, and the raw HTML of 24 project pages. Each project page embeds a JSON blob (`window.ssrData`) and a schema.org JSON-LD block that give license, created date, `dateModified`, image count, splits, per-class box counts, preprocessing/augmentation settings and sample image ids. For each fact-sheet project, 5 sample images were downloaded from `source.roboflow.com/{owner}/{imageId}/original.jpg` and overlaid with Roboflow's own annotation PNG to check by eye whether the images are real photos or renders, how many cells each image holds, and whether boxes are per cell or per dot. Search-result thumbnails (one per project, about 130 projects) were used only to triage the long list. Where a judgment rests on a thumbnail alone, the text says so.

## Q1. Which Roboflow Universe projects contain REAL photographed/scanned embossed Braille with bounding boxes, and how do they rank for a small cell detector (cell centre + 6 dot bits)?

### Takeaway
About a dozen real-photo, box-annotated Braille projects are worth a look. Only four are page-level with dense per-cell boxes whose class maps cleanly to a 6-dot pattern: **computervision-bzuxs/braille-v5** (2,777 page photos, English Grade 2, CC BY 4.0), **braille-dataset/my-first-project-hmzkm** (745 high-res book-page photos, CC BY 4.0), **braille-to-text-0xo2p/braille-to-text-custom-vtzmb** (362 page photos, a–z) and the **DSBI-derived** 130-scan project, which has explicit `pattern_XXXXXX` 6-bit classes. The much larger "letters A–Z" family (1k–16k images) mostly re-uploads one shared set of close-up phone and webcam photos, and its annotations are often partial. No project contains Turkish Braille, and no project has per-dot boxes on real embossed paper of any useful size.

### Cited Findings

**Rank 1: computervision-bzuxs / Braille-V5** — https://universe.roboflow.com/computervision-bzuxs/braille-v5
- 2,777 images (splits train 2,499 / valid 167 / test 111). Object detection. License CC BY 4.0. Created 2023-03-11, JSON-LD `dateModified` 2023-03-11 (page says "updated 4 years ago"). 2 stars. No trained model. — [project page](https://universe.roboflow.com/computervision-bzuxs/braille-v5); [version 1](https://universe.roboflow.com/computervision-bzuxs/braille-v5/dataset/1)
- Classes: 67 class ids. A preprocessing "remap" turns them into BLANK, A–Z (A–J doubling as digits 1–0), the English Grade-2 contractions AND, FOR, OF, THE, WITH, CH, GH, SH, TH, WH, ED, ER, OU, OW, EN, IN, ST, AR, -ING, punctuation (COMMA, SEMICOLON, COLON, FULL STOP, EXCLAMATION, BRACKET, QUESTION, DOUBLE/SINGLE QUOTE, HYPHEN) and the indicators ACCENT, ABBREVIATION, NUM, EMPHASIS, CAPS, LETTER. Very large box counts, e.g. class "0"/BLANK = 41,718 boxes, "5"/E = 22,961. — [project page](https://universe.roboflow.com/computervision-bzuxs/braille-v5)
- Samples are 1600×1200 phone photos of whole embossed pages (spiral notebook visible), with 20–46 boxes per image and one box per cell. Version 1 adds 5× augmentation (rotate ±6°, shear 16°/7°, brightness ±10%). The 2,777 count is source images. — [version 1](https://universe.roboflow.com/computervision-bzuxs/braille-v5/dataset/1)
- The version page lists export formats COCO JSON, CreateML, Pascal VOC, TFRecord, YOLO Darknet, YOLOv3/v11/v12, among others. — [version 1](https://universe.roboflow.com/computervision-bzuxs/braille-v5/dataset/1)

**Rank 2: braille-dataset / My First Project (hmzkm)** — https://universe.roboflow.com/braille-dataset/my-first-project-hmzkm
- 745 images (596/74/75). CC BY 4.0. Created 2025-04-15, `dateModified` 2025-09-14. 10 versions, 1 model. Roboflow records **314 labelling hours**, the most of any Braille project inspected. — [project page](https://universe.roboflow.com/braille-dataset/my-first-project-hmzkm)
- 55 classes: A–Z (no A in the listing; letters only uppercase), digits 0–9, `capital`, `numbersign`, and punctuation (period, comma, colon, semicolon, question, exclamation, apostrophe, quotation marks, parentheses, dash, underscore, asterisk, greaterthan, underline). Large counts, e.g. N = 8,780 and E = 8,153. — [project page](https://universe.roboflow.com/braille-dataset/my-first-project-hmzkm)
- Samples are 3000×4000, 3000×3000 and 2048×2048 photos of embossed Braille book pages, with 8–38 boxes in the sampled images and one small box per cell. Some images are of spiral-bound books with diagrams. Versions apply grayscale and histogram equalisation, plus 3× augmentation (brightness ±15%, blur 1 px, noise 1%). — [project page](https://universe.roboflow.com/braille-dataset/my-first-project-hmzkm)

**Rank 3: braille-to-text-0xo2p / braille to text custom** — https://universe.roboflow.com/braille-to-text-0xo2p/braille-to-text-custom-vtzmb
- 362 images (283/73/6). CC BY 4.0. Created and `dateModified` 2025-07-30. 1 model. — [project page](https://universe.roboflow.com/braille-to-text-0xo2p/braille-to-text-custom-vtzmb)
- 26 lowercase classes a–z (a = 2,656 boxes, e = 2,011). Samples are phone photos of embossed pages, letterboxed to 1600×2000, with 11–18+ dense per-cell boxes. Because the classes are letters only, any number, punctuation or contraction cells were either left unlabelled or forced into a letter. This was not verified. — [project page](https://universe.roboflow.com/braille-to-text-0xo2p/braille-to-text-custom-vtzmb)

**Rank 4: xus-workspace-hnham / Braille to text DSBI full (fork)** — https://universe.roboflow.com/xus-workspace-hnham/braille-to-text-dsbi-full-rbtpk-esbzt
- 130 images (115/10/5). CC BY 4.0 (search snippet: "License: CC BY 4.0"). Created 2025-07-30. The SSR shows `forkedFrom` another project, and the parent `braille-to-text-0xo2p/braille-to-text-dsbi-full-rbtpk` also lists 130 images. — [project page](https://universe.roboflow.com/xus-workspace-hnham/braille-to-text-dsbi-full-rbtpk-esbzt); [search result](https://universe.roboflow.com/search?q=braille)
- 64 classes, mostly named `pattern_XXXXXX` (e.g. `pattern_010010` = 1,888 boxes, `pattern_000010` = 3,725), plus some letter names (y, r, n) and `space`. These are explicit 6-dot bit patterns. Image names (`M-8-verso`, `math-6-recto`, `OPD-5-recto`) and the brown 1600×2000 scans match the DSBI double-sided Braille image set, with 34–58 boxes per sampled image and one box per cell. — [project page](https://universe.roboflow.com/xus-workspace-hnham/braille-to-text-dsbi-full-rbtpk-esbzt)

**Rank 5: esubalew-kifle-g11tj / Braille (Amharic)** — https://universe.roboflow.com/esubalew-kifle-g11tj/braille-hxfeu
- 33 images (22/11/0). License **Public Domain** (JSON-LD CC0 1.0). Created 2022-08-09 ("updated 4 years ago"). — [project page](https://universe.roboflow.com/esubalew-kifle-g11tj/braille-hxfeu)
- 54 classes: Ethiopic (Amharic) syllables (e.g. ል, ን, ም), Latin-accented placeholders, dot-pattern names (`123456`, `2356ነጥብ`, `36ነጥብ`), and `space` (1,409 boxes). Samples are 1700×2200 full-page scans or photos of embossed Braille (`verse-4-002.jpg` etc.), with 10–39 dense per-cell boxes. — [project page](https://universe.roboflow.com/esubalew-kifle-g11tj/braille-hxfeu)
- Sibling copies of 33 images exist from the same owner family (`esubalew-kifle-7jpw2/braille-oberh`, `esubalew-kifle-7jpw2/braille-ocwo7`, `esubalew/kitsi`, and probably `wende-w1l5v/final-76w15`). Their thumbnails show the same scanned-page style. — [search](https://universe.roboflow.com/search?q=braille)

**Rank 6: the "letters A–Z close-up photo" family** (one shared image pool re-uploaded many times)
- **mingyu1123/braille** — 4,993 images (3,985/558/450). **Public Domain** (CC0). Created and modified 2024-06-12. 26 classes A–Z (E = 10,755 boxes). 2 models. A fork with the same count exists at jason-achla/braille-ifwv9-2zgzj. — [project](https://universe.roboflow.com/mingyu1123/braille-ifwv9); [fork](https://universe.roboflow.com/jason-achla/braille-ifwv9-2zgzj)
- **braillwithotherdata/braille_buddy2** — 15,831 images (14,107/1,021/703). CC BY 4.0. Created and modified 2024-12-27. A–Z plus stray classes (`A-`, `b-`, `letters`). Mixes the same phone photos (`IMG20230421…`), video frames (`VID_20241220_…`) and rendered chart images (`db9_png.jpg` shows black printed dots). — [project](https://universe.roboflow.com/braillwithotherdata/braille_buddy2)
- **braille-eitpg/braille detection** — 3,891 images. CC BY 4.0. Created 2024-10-27, `dateModified` **2026-02-09** (the most recently updated in this family). 10 versions, 4 stars. A–Z. Mixes real photos, a screenshot of rendered Braille, istockphoto stock images and a single red-dot game card. Versions are grayscale with brightness and noise augmentation. — [project](https://universe.roboflow.com/braille-eitpg/braille-detection-f0rb5)
- **binus-if3z9/Braille Classification** (object detection despite the name) — 3,512 images. CC BY 4.0. Modified 2023-12-10. Classes 0–25 remapped to A–Z. Includes an "American Braille alphabet" chart scan. — [project](https://universe.roboflow.com/binus-if3z9/braille-classification)
- **update-braille-dataset/Breil** — 6,004 images. CC BY 4.0. Modified 2023-12-20. Classes 0–25 (same letter-index scheme). — [project](https://universe.roboflow.com/update-braille-dataset/breil)
- **ntut-ksxbq/braille** — 2,111 images. CC BY 4.0. Modified 2024-06-26. Its class list shows empty in SSR. — [project](https://universe.roboflow.com/ntut-ksxbq/braille-cjbzq)
- **nicco-van-hamja-b1vxy/braillify** — 2,062 images. CC BY 4.0. Modified 2023-05-16. A–Z. Augmentation: 3× with noise, hue and exposure. — [project](https://universe.roboflow.com/nicco-van-hamja-b1vxy/braillify)
- **adarsh-kdu4l/braille** — 800 images (all train). CC BY 4.0. Modified 2024-12-13. Classes 0–25. No versions generated. — [project](https://universe.roboflow.com/adarsh-kdu4l/braille-gqmji)
- Common content: 640×640 (stretched) photos of embossed English Braille on grey or white paper, often with a finger in frame, plus timestamped webcam frames ("28-08-2022 23:32:57"). Boxes are per cell, 3–26 per image. The same file names (`181.jpg`, `3004.jpg`, `2885.jpg`, `IMG20230421113137.jpg`) recur across these projects. — [mingyu1123](https://universe.roboflow.com/mingyu1123/braille-ifwv9); [binus](https://universe.roboflow.com/binus-if3z9/braille-classification); [braille-eitpg](https://universe.roboflow.com/braille-eitpg/braille-detection-f0rb5)

**Rank 7: webcam-frame family with numeric classes**
- **nmiet/braille** — 1,092 images (758/167/167). CC BY 4.0. Created 2022-09-26, modified 2022-09-29. 34 classes "0"–"25" plus 40, 41, 43, 44, 48, 50, 58, 60, 62. Samples are 1600×1200 green-tinted webcam frames of embossed pages held by fingers, with per-cell boxes. Some sampled images have 0 boxes. — [project](https://universe.roboflow.com/nmiet/braille-p9fsh)
- **braille-lq5eh/Braille Detection** — 1,325 images. CC BY 4.0. Modified 2023-04-27. Its numeric class histogram is identical to nmiet's ("0": 381, "1": 720, … "60": 576), with A–Z added on top. The description says "The images used in the project are not mine and was sourced from dataset available on Roboflow." — [project](https://universe.roboflow.com/braille-lq5eh/braille-detection); [dataset v2](https://universe.roboflow.com/braille-lq5eh/braille-detection/dataset/2)

**Rank 8: Filipino Grade-1 projects (few cells per image, some page photos)**
- **finetunewrittenbraille/written-braille-g1** — 2,916 images. CC BY 4.0. Created 2025-04-03, modified 2025-04-09. 32.6 labelling hours. 67 classes: a–z, A–Z, 0–9, `capital` (2,675), `number` (8,355), `dot_4`, `enye`/`ENYE`. Samples mix 640×640 single-cell photos with handwritten labels and 2048×2048 page photos with up to 48 boxes. A Grade-2 sibling (`written-braille-g2`, 2.63k images) uses Filipino contraction classes. — [project](https://universe.roboflow.com/finetunewrittenbraille/written-braille-g1); [search](https://universe.roboflow.com/search?q=braille)
- **thesis-zghtq/g1** — 8,252 images. CC BY 4.0. Created 2025-01-18. Same class scheme, with 3× augmentation (rotate, shear, grayscale, hue, brightness). Samples are mostly 1–9 cells per image, and some are rendered black-dot images. — [project](https://universe.roboflow.com/thesis-zghtq/g1-pdujg)

**Rank 9: Korean projects with 6-bit classes**
- **jake-ngenc/brailleYOLOv8** — 530 annotated images (total 2,850 including unannotated). CC BY 4.0. Modified 2024-06-23. 31.6 labelling hours. 64 classes named directly as 6-bit strings (`100000` … `111111`). Samples include real elevator buttons and a pendant (with per-cell boxes), several unannotated images and a printed Korean Braille chart. — [project](https://universe.roboflow.com/jake-ngenc/brailleyolov8)

**Rank 10: "few cells + handwritten label" English sets**
- **thesisbr/Br_tbc** — 9,758 images. CC BY 4.0. Modified 2023-11-14. 45 classes (A–Z, NE, CAPITAL, NUMBER, PERIOD, COMMA, HYPHEN, BOLD …). — [project](https://universe.roboflow.com/thesisbr/br_tbc)
- **brpages/br_page_tbc** — 9,744 images. CC BY 4.0. Modified 2023-12-04. 27 classes. — [project](https://universe.roboflow.com/brpages/br_page_tbc)
- Samples in both are 640×640 photos of 1–17 embossed cells with a handwritten letter under each. Many file names start with `images_original_…_<uuid>`, which is the naming of an augmented export that was re-imported.

**Low-value or other**
- **prasarnmit-demonstration-school/Braille** — 1,561 images. CC BY 4.0. 6-bit classes (`100000` …). Sampled images are 28×28 single-cell crops (names `x1-JPG11rot.jpg`, i.e. rotated augmentations) plus 1024×1376 page photos named `IMG_2019…-labeled.jpg` (Angelina-style names) with 0 boxes. — [project](https://universe.roboflow.com/prasarnmit-demonstration-school/braille-xpelz)
- **brailledetect/braille-detect** — 1,963 images. **MIT**. Modified 2025-04-29. The single class is `braille_dot`, but each box covers a whole single Korean cell on augmented, rotated crops (`쉼표-1_aug_7.JPG`). A near-copy exists at brailledetect/braille-detect-iwrpx (1.98k). — [project](https://universe.roboflow.com/brailledetect/braille-detect-axiiy)
- **s-workspace-krtat/single_sided_dot_detection** — 37 tiny PNG crops (about 140–260 px wide). CC BY 4.0. Created **2026-11-28** (one day before this check). One class `dot`, 682 boxes. The sampled crops show only some dots boxed. A sibling `dot_dection_mix` (84 images) exists. — [project](https://universe.roboflow.com/s-workspace-krtat/single_sided_dot_detection); [search](https://universe.roboflow.com/search?q=braille%20dot%20cell%20class%3Adot)
- **alpha-bkxh4/Braille YOLO Detector** — 230 images. CC BY 4.0. Class `cell` (1,759 boxes). The images are web pictures of signs, an elevator button, a cap and an ID card, not paper pages. — [project](https://universe.roboflow.com/alpha-bkxh4/braille-yolo-detector)

**Other real-looking box projects found in search but not opened** (judged from the thumbnail only; counts and classes come from search cards): datasetsdiah/braille-train-dataset (2.39k, 0–25), datasetsdiah/braille-dataset-testing (301, a–z), braille-dpcya/braille-genesis1 (72), braille-wh0zj/braille-genesis1-cmkbv (89), braille-m3uyq/braille-genesis (63), revision-thesis-braille/pnsb-braille-page (44 page photos, A–Z), julia-vz17a/braille_alphabet_pages-2 (50), arfyani-deiastuti/braille-dataset-new (48), brailledetector/brailledetectionv2-yskdf (227), project-f7z2k/braille-sdwlp (47, semantic segmentation, DSBI-like brown pages), fareehas-workspace/braille-dataset-bjidm (1.82k, Grade-2 classes incl. dot45/dot456), joans-workspace-gerye/donnie-braille (2.81k), edwin-hurtado/braille-iberoamericano-dataset (4.66k, single cells), braillelens-4wg19/asd-gpcfd (5.96k, single-cell photos), ta-avdrf/ta-raed8 (2.87k), alung-giduw/apakah-bisa (958), unifrom-detection/braille_ocr_dataset (75), braile/braille_hangeul (242, Korean), braillefinalretrained/braille_buddy1 and braillefinal/braille_buddy (1.51k, a printed UEB chart in the thumbnail), test-braille/braille-test and wasyer/braille-qgjs9 / braille-v2 (vowels only). — [search p1–p5](https://universe.roboflow.com/search?q=braille)

### Inferences
- For a Turkish cell detector, the useful quantity is the number of correctly boxed real cells, not the image count. Braille-V5 (~400k boxes on 2,777 page photos) and hmzkm (~110k boxes on 745 high-res pages) together probably give more distinct real page geometry than the entire letters A–Z family. All four top-ranked sets map to 6-dot bits through a static lookup table:
  - English Grade 2: the class name corresponds to exactly one cell pattern.
  - DSBI: the class name already is the pattern.
  - a–z: trivial mapping.
- Because Turkish letters ç, ğ, ı, ö, ş, ü are absent everywhere, these sets can teach "where is a cell, which dots are raised" but cannot supply Turkish class supervision. That matches the plan to predict 6 dot bits rather than characters.
- `mingyu1123/braille` (CC0, 4,993 images) is the cleanest-licensed large source of finger-in-frame, close-up, low-light phone photos. That domain resembles what a blind student's phone camera will produce, so it is a good augmentation and hard-negative source despite the partial labels.
- The DSBI-derived project likely overlaps with data Angelina already uses (Angelina's public training data includes DSBI). This should be checked before counting it as new.

### Gaps
- The exact real-vs-augmented split inside each project could not be confirmed. Roboflow's project "images" count is normally source images, but several sets (br_tbc, br_page_tbc, buddy2) contain re-imported augmented exports, so the true count of unique photos is lower than shown and unknown.
- No project description states the photographing device, paper, or how many distinct physical pages were shot. Most descriptions are empty.
- The meaning of nmiet's numeric classes 40–62 is not documented. They might be integer-coded dot patterns (e.g. 60 = dots 3-4-5-6 = number sign if bit *i−1* stands for dot *i*), but this is unverified.
- Projects listed as "not opened" were judged from one thumbnail and the search card only.

## Q2. What licenses apply, and how can the data be downloaded?

### Takeaway
Almost all relevant projects are **CC BY 4.0**, which is fine for a free non-commercial educational app as long as attribution is given. `mingyu1123/braille` and the Amharic `esubalew-kifle-g11tj/braille-hxfeu` are **Public Domain (CC0)**, and `brailledetect/braille-detect` is **MIT**. Every download needs a (free) Roboflow login or API key. There is no anonymous direct ZIP.

### Cited Findings
- License per project, as read from the page's embedded data and JSON-LD:
  - **CC BY 4.0**: braille-v5, my-first-project-hmzkm, braille-to-text-custom-vtzmb, the DSBI fork, braille_buddy2, braille-eitpg, binus, Breil, ntut, braillify, adarsh, nmiet, braille-lq5eh, written-braille-g1, g1-pdujg, brailleYOLOv8, Br_tbc, br_page_tbc, prasarnmit, alpha-bkxh4, single_sided_dot_detection.
  - **Public Domain** (`https://creativecommons.org/publicdomain/zero/1.0/`): mingyu1123/braille, esubalew-kifle-g11tj/braille-hxfeu.
  - **MIT**: brailledetect/braille-detect-axiiy.
  - Sources: [braille-v5](https://universe.roboflow.com/computervision-bzuxs/braille-v5); [mingyu1123](https://universe.roboflow.com/mingyu1123/braille-ifwv9); [esubalew](https://universe.roboflow.com/esubalew-kifle-g11tj/braille-hxfeu); [braille-detect](https://universe.roboflow.com/brailledetect/braille-detect-axiiy)
- The Roboflow Universe skill guidance says: no license listed means all rights reserved; CC BY 4.0 allows commercial use and modification with attribution; Public Domain needs no attribution; MIT requires keeping the license copy. Fork or download from Universe requires a logged-in Roboflow account. Exports include COCO, YOLO, VOC, CreateML, TFRecord and others. — [Roboflow Universe skill (roboflow/computer-vision-skills)](https://github.com/roboflow/computer-vision-skills)
- Every inspected project's JSON-LD declares `"distribution":[{"@type":"DataDownload","requiresSubscription":true,"encodingFormat":"zip",…}]`. — [braille-lq5eh dataset v2](https://universe.roboflow.com/braille-lq5eh/braille-detection/dataset/2)
- The Roboflow API returned HTTP 401 `{"message":"This method requires your API key."}` to an unauthenticated search call (`api.roboflow.com/universe/search?q=braille`). The universe.roboflow.com HTML is behind a Cloudflare "Just a moment…" challenge for curl. — direct test in this session (no public URL).
- Braille-V5 version 1 lists COCO JSON, CreateML, Pascal VOC, TFRecord, YOLO Darknet, YOLOv3, YOLOv11 and YOLOv12 among its export formats. — [Braille-V5 v1](https://universe.roboflow.com/computervision-bzuxs/braille-v5/dataset/1)
- braille-lq5eh openly states its images were "sourced from dataset available on Roboflow" without naming the source. — [braille-lq5eh](https://universe.roboflow.com/braille-lq5eh/braille-detection)

### Inferences
- In practice: create a free Roboflow account, then put the API key in an environment variable on the training machine only. It must never go into the app, APK or repository, per project rules. Download the chosen versions with the `roboflow` Python package in YOLO or COCO format.
- Because many CC BY sets are re-uploads of other people's photos, attribution should name both the uploading project and, where known, the earlier source project. For the letters A–Z family, the provenance chain is unclear.
- For a non-commercial school app, CC BY 4.0, CC0 and MIT are all compatible. There is no NC or SA restriction among the projects inspected.

### Gaps
- The download flow itself (versions, ZIP size, whether original resolution is kept or only 640×640 stretched versions) was not tested, because no API key was available. Most versions apply "Stretch to 640×640", which distorts cell aspect ratio. Whether original-resolution images can be exported (they can be fetched as `original.jpg` per image) needs a logged-in check.
- I could not confirm whether the DSBI-derived project's CC BY 4.0 label is consistent with the original DSBI release terms. The original DSBI license was not checked here.

## Q3. Quality, overlap and what is excluded

### Takeaway
The biggest quality risks are (a) heavy duplication across the letters A–Z family, (b) partial labelling (only some cells boxed) and letter-only class sets, which leave unlabelled real cells that would teach a detector false negatives, and (c) 640×640 stretching. The rendered, synthetic and non-paper projects below should be ignored.

### Cited Findings
- Identical numeric class histograms in nmiet/braille (created 2022-09) and braille-lq5eh/Braille Detection (2023-04) show that the latter is a copy of the former plus extra letter data. — [nmiet](https://universe.roboflow.com/nmiet/braille-p9fsh); [braille-lq5eh](https://universe.roboflow.com/braille-lq5eh/braille-detection)
- The same sample file names (`181.jpg`, `3004.jpg`, `2885.jpg`, `IMG20230421113137.jpg`, the timestamped webcam frames) appear in adarsh, binus, braille-eitpg, braille_buddy2, mingyu1123, braillify, ntut and Breil. — [mingyu1123](https://universe.roboflow.com/mingyu1123/braille-ifwv9); [adarsh](https://universe.roboflow.com/adarsh-kdu4l/braille-gqmji); [Breil](https://universe.roboflow.com/update-braille-dataset/breil)
- In the adarsh sample `2368.jpg` and the binus/mingyu page photos, many visible embossed cells carry no box, because only letter cells are labelled. — visual check of sample images with Roboflow annotation overlays from [adarsh](https://universe.roboflow.com/adarsh-kdu4l/braille-gqmji) and [mingyu1123](https://universe.roboflow.com/mingyu1123/braille-ifwv9)
- Most projects use the preprocessing "Stretch to 640×640" (e.g. Braille-V5, mingyu1123, braillify, Breil, g1). — project pages above
- Some sampled images had 0 boxes: nmiet (`2867.jpg`, `1569.jpg`), jake-ngenc (`0001964.jpg`, `20240217_115226.jpg`) and prasarnmit page photos. — [nmiet](https://universe.roboflow.com/nmiet/braille-p9fsh); [jake-ngenc](https://universe.roboflow.com/jake-ngenc/brailleyolov8)

**Excluded list** (one line each; synthetic/rendered unless stated; "thumb" = judged from the search thumbnail only):
- yolo-s6flm/braille-p4poi: cells pasted onto a street photo (composite) (thumb)
- braille-fe6xg/braille-translator-szsak (10.1k): rendered black dots (thumb)
- gunnybag-0s4ft/brailledetection-cigxg: rendered dots (thumb)
- uradela/braille-grade-1-j3j6u (3.86k) and uradela/braille-test-0kump: rendered charts (thumb)
- elective-3/braille-detection-7z1jb, zhejiang-university-lavt2/braille-detection-4wdwj, new-workspace-a42jb/de-braille-kec5a, braille-lbjdk/braille-v1, yolo-porque-si/braille-es-letras-diacriticas: rendered single cells (thumb)
- universitas-udayana-4k0hf/bangkit-brait and finalproject-jx4jm/better-dataset-with-one-class: rendered mug mock-ups (thumb)
- braille-dm1g5/new-braille-qar7s: black printed dots (thumb)
- braille-gtfu9/braille-wvmcp: printed illustration chart (thumb)
- braille-vabrx/braille-lrklk and braillefinal/braille_buddy: printed red-dot UEB chart (ink print, not embossed) (thumb)
- braillebuddy-xrke1/braillebuddy: printed "The braille alphabet" chart (thumb)
- **Classification only (no boxes)**: brailledataset-hndac/braille-17t9z, kornu/braille-fw1oz, school-sdk3v/braille-ej8mc, brailleann/braille-eu9qu, capstone-usvgm/braille-classifier-774zr, satwika-paul-tr5id/braille-translator (+ more-braille, more-detailed-braille), cpe4c/braille-thesis, shruthi-guru-fywck/braille-recognition-9tceu, traffic-project-qpzhc/braille-class, nn-a1bmw/braille-to-text, braille-kp/braille-alphabet-v2, revision-thesis-braille/pnsb-braille-cell and single-braille-cells, project-rcgmx/braille-detection-fqajv, venistro/braiulele-azpdf
- **Single-cell blurred crops (object detection, but 1 cell per image)**: braille-sight-s6rpk/braille-okym2 and arabic-braille (3.1k/3.16k, Arabic), venistro/braille-ezhch, projet1-bbon4, iurychagas/braille-8ok2o, my-projects-ikthf/braille-text, yudtkme/braille-detector-uqy4q (thumb)
- **Not paper Braille**: tactile paving / "braille block" projects (leein, 2022block, klugboard, metamong, mingyu1123/braille-sidewalk-blocks, tong-gae, jin-lhvrf …); signage, elevator and packaging projects (braille-sign/braille-sign, braille-detection-cbmqe, project-mp5by, project-k2zdq, test1-icwkm, rsdmzs/mzs_test1, project-qwc0o/braille-frames); LEGO/tile projects (braillelego, projetos-jsnsk/braille-ai); unrelated hits (smartglass-ejxdr/braille-zc51u, karomi/braille-m08bk, thesis-2ed2d/braille-fumzg, new-workspace-mxpl2/2022-8itvs, detection-yzwgr/…)
- Source for all of the above: [Universe search "braille" p1–p5](https://universe.roboflow.com/search?q=braille)

### Inferences
- Recommended pull order for the training mix:
  1. Braille-V5
  2. hmzkm
  3. braille-to-text-custom
  4. esubalew (CC0, Amharic pages for layout diversity)
  5. One deduplicated pass over mingyu1123 (CC0) for close-up, finger-occluded domain shots
- Deduplicate everything by perceptual hash before splitting into train and test, because the same photos sit in many projects and would leak across splits.
- Use letter-only sets either with loss masking (ignore unboxed regions) or as negatives-free classification of already-boxed cells. Do not use them as complete "all cells are boxed" detection ground truth.
- For the dot-bit head, convert each class to a 6-bit vector with a lookup table. For Grade-2 English classes (Braille-V5), build the table from the UEB contraction list, keeping in mind that "A – 1" and similar classes share a pattern by design.
- Re-export at original resolution, or at least use "Fit" instead of "Stretch", so the 2×3 cell geometry is not distorted.

### Gaps
- Label quality (box tightness, wrong classes) was checked by eye on only 5 sampled images per project.
- Whether `s-workspace-krtat/single_sided_dot_detection` (created 2026-11-28) belongs to this project's own team could not be determined from the public page.
- Any Braille projects that are private, deleted (e.g. project-k2zdq/braille-yolo now says "does not exist") or not surfaced by the `braille` search ranking are not covered.
