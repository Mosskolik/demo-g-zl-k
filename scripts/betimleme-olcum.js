// =============================================================
// BETİMLEME ÖLÇÜMÜ:  npm run betimleme   (önce: python3 scripts/betimleme-seti.py)
// Seçenekler: --url https://...   --sadece ucgen-120,parabol   --bekle 4000
// Her şekilli soru fotoğrafı için uygulamanın yaptığını tekrarlar:
//   1) sayfayı okur (mode: read), 2) soruyu açıklatır (mode: question).
// Öğrencinin duyduğu metinde (okunuş + açıklama) şunları ölçer:
//   - KAPSAMA: şekilde/soruda olan ve mutlaka söylenmesi gereken öğelerin yüzde kaçı geçti
//   - SIZINTI: açıklamada sorunun cevabı geçti mi (soruda verilmeyen cevap değeri)
// Soru başına 2 istek harcar (21 soru → 42 istek). Sonuçlar tests/betimleme/sonuc-*.json (depoya girmez).
// =============================================================
import fs from 'node:fs';
import path from 'node:path';

const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };
const BASE = arg('url', 'https://app.matematik-asistani.workers.dev').replace(/\/$/, '');
const ONLY = arg('sadece', '').split(',').filter(Boolean);
const WAIT = Number(arg('bekle', 3000));
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'tests', 'betimleme');

// Türkçe kelime sınırı (\b Türkçe harfleri tanımaz)
const L = 'a-zçğıöşüâîû';
const w = (s) => new RegExp(`(?:^|[^${L}])(?:${s})(?=$|[^${L}])`);
// Bir harfin (köşe/nokta) yeri: "A köşesi sol üstte" ya da "sol üstte A köşesi"
const pos = (h, yer) => new RegExp(`(?:^|[^${L}])${h}(?: köşesi| noktası)?[^.]{0,30}(?:${yer})|(?:${yer})[^.]{0,25}(?:^|[^${L}])${h} (?:köşesi|noktası)`);
const kok = (a, b) => w(`${a} (?:çarpı )?(?:kare)?kök ${b}`);
// Bir noktanın koordinatı: harften sonra aynı cümlede önce x, sonra y değeri ("B noktası x eşittir dört, y eşittir üç")
const nokta = (h, x, y) => new RegExp(`(?:^|[^${L}])${h}(?: noktası| köşesi)?[^.]{0,80}(?:${x})(?=$|[^${L}])[^.]{0,60}(?:${y})(?=$|[^${L}])`);

// [kimlik, [[öğe adı, düzenli ifade], ...], cevap sızıntısı (açıklamada geçmemeli) ya da null, [[yanlış okuma, düzenli ifade], ...]]
const SET = [
  ['ucgen-120', [['üçgen', /üçgen/], ['C açısı 120', w('yüz yirmi')], ['AC = 3', w('üç')], ['BC = 6', w('altı')],
    ['A sol üstte', pos('a', 'sol')], ['B sağ üstte', pos('b', 'sağ')], ['C altta', pos('c', 'alt')], ['istenen AB', w('a b')]], kok('üç', 'yedi')],
  ['ucgen-45-30', [['üçgen', /üçgen/], ['B açısı 45', w('kırk beş')], ['C açısı 30', w('otuz')], ['AB = 12', w('on iki')],
    ['A tepede', pos('a', 'üst|tepe|yukarı')], ['B sol altta', pos('b', 'sol')], ['C sağ altta', pos('c', 'sağ')], ['istenen AC', w('a c')]], kok('on iki', 'iki')],
  ['ucgen-alfa-beta', [['üçgen', /üçgen/], ['AB = 16', w('on altı')], ['AC = 20', w('yirmi')], ['D, BC üzerinde', /(?:^|[^a-zçğıöşü])d[^.]{0,40}b c/],
    ['BD = DC', /eşit/], ['alfa', /alfa/], ['beta', /beta/], ['istenen sinüs oranı', /sinüs/]], w('dörtte beş|beş bölü dört')],
  ['yarim-cember', [['yarım çember', /yarım çember/], ['merkez O', /merkez/], ['BO = 5', w('beş')], ['BC = 5√2', kok('beş', 'iki')],
    ['AB = 5√3', kok('beş', 'üç')], ['B sol uçta', pos('b', 'sol')], ['C ve A çember üzerinde', /(?:çember(?:in)?|yay(?:ı|ın)?) (?:üzerinde|üstünde)/], ['istenen CBA açısı', w('c b a')]], w('on beş'),
    [['B, çapın ucunda değil ortaya yakın anlatıldı', /(?:^|[^a-zçğıöşü])b noktası[^.]{0,50}(?:o noktasına yakın|ortaya yakın)/]]],
  ['ucgen-yarim-cember', [['üçgen', /üçgen/], ['yarım çember', /yarım çember/], ['AB çap', /çap/], ['ECD açısı 72', w('yetmiş iki')],
    ['E ve D kesişim', /kesiş/], ['eşit uzunluklar', /eşit/], ['F noktası', w('f')], ['istenen FAB açısı', w('f a b')]], w('on sekiz')],
  ['silindir-koni', [['silindir', /silindir/], ['koni', /koni/], ['yarıçap 10', w('on')], ['su 18', w('on sekiz')],
    ['koni yarıçapı 3', w('üç')], ['koni yüksekliği 15', w('on beş')], ['su', /su(?:yu|yun)?(?=$|[^a-zçğıöşü])/], ['istenen kap sayısı', /kap/]], w('kırk')],
  ['paralelkenar', [['paralelkenar', /paralelkenar/], ['ABC açısı 110', w('yüz on')], ['DEC açısı 50', w('elli')], ['E, AD üzerinde', /(?:^|[^a-zçğıöşü])e[^.]{0,40}a d|a d [^.]{0,30}(?:^|[^a-zçğıöşü])e noktası/],
    ['D sol üstte', pos('d', 'sol üst|üst')], ['C sağ üstte', pos('c', 'sağ')], ['istenen DCE açısı', w('d c e')]], w('yirmi derece')],
  ['kare-koordinat', [['kare', /kare/], ['eksenler', /eksen|koordinat/], ['A(-6, 2)', w('eksi altı')], ['D(-8, 8)', w('eksi sekiz')],
    ['E, AC üzerinde', /(?:^|[^a-zçğıöşü])e[^.]{0,40}a c/], ['AE = 3·EC', w('üç (?:katı|çarpı)')], ['istenen BE', w('b e')]], w('beş')],
  ['kareli-ucgen', [['kareli zemin', /kare|birim/], ['üçgen', /üçgen/], ['eksenler', /eksen/], ['A(-2, 3)', nokta('a', 'eksi iki|iki birim sol[a-zçğıöşü]*', 'üç')],
    ['B(4, 3)', nokta('b', 'dört', 'üç')], ['C(-3, -1)', nokta('c', 'eksi üç|üç birim sol[a-zçğıöşü]*', 'eksi bir|bir birim aşağı[a-zçğıöşü]*')], ['istenen kenarortay', /kenarortay/]], kok('dört', 'iki')],
  ['kareli-noktalar', [['kareli zemin', /kare|birim/], ['K(-2, -2)', nokta('k', 'eksi iki|iki birim sol[a-zçğıöşü]*', 'eksi iki|iki birim aşağı[a-zçğıöşü]*')], ['M(1, 2)', nokta('m', 'bir', 'iki')],
    ['N(1, -2)', nokta('n', 'bir', 'eksi iki|iki birim aşağı[a-zçğıöşü]*')], ['P(3, 0)', nokta('p', 'üç', 'sıfır')],
    ['L(2, -1)', w('eksi bir')], ['orijin', /orijin/], ['istenen en uzak', /uzak/]], null],
  ['dik-ucgen-donme', [['dik üçgen', /dik üçgen/], ['A(4, 6)', w('altı')], ['B(1, 1)', w('bir')], ['C(4, 1)', w('dört')],
    ['C dik açı', /(?:^|[^a-zçğıöşü])c[^.]{0,30}dik|dik açı[^.]{0,30}(?:^|[^a-zçğıöşü])c(?=$|[^a-zçğıöşü])/], ['270 derece', w('iki yüz yetmiş')],
    ['dönme', /dön/], ['yansıma', /yansıma/]], /eksi bir[^.]{0,25}eksi dört/],
  ['parabol', [['grafik/parabol', /parabol|grafik|eğri/], ['-6 kesişim', w('eksi altı')], ['-2 kesişim', w('eksi iki')], ['y kesişimi 12', w('on iki')],
    ['kollar yukarı', /yukarı/], ['öncül a+b=10', /a artı b/], ['öncül f(a)=21', w('yirmi bir')]], null],
  ['sikli-grafik', [['A şıkkı', w('a şıkkı')], ['B şıkkı', w('b şıkkı')], ['C şıkkı', w('c şıkkı')], ['D şıkkı', w('d şıkkı')],
    ['E şıkkı', w('e şıkkı')], ['yukarı açık', /yukarı/], ['aşağı açık', /aşağı/], ['kesişim -3', w('eksi üç')]], null],
  ['kosinus-grafik', [['grafik', /grafik/], ['aralık 0–2π', w('iki pi')], ['en büyük 5', w('beş')], ['değer 3', w('üç')], ['en küçük 1', w('bir')],
    ['π/2', w('ikide pi|pi bölü iki')], ['3π/2', w('ikide üç pi|üç pi bölü iki')], ['istenen a + 2b', /a artı iki b/]], w('eksi bir')],
  ['integral-alan', [['grafik', /grafik/], ['S1 bölgesi', w('s bir')], ['S2 bölgesi', w('s iki')], ['-3', w('eksi üç')], ['3', w('üç')], ['5', w('beş')],
    ['3·S2 = S1', /üç (?:çarpı )?s iki/], ['integral 12', w('on iki')], ['istenen S1 + S2', /s bir artı s iki/]], w('yirmi dört'),
    [['integral sınırları birbirine yapışık', /üçon/]]],
  ['turev-grafik', [['türev grafiği', /türev/], ['-7/2', w('ikide yedi|yedi bölü iki')], ['-2', w('eksi iki')], ['-1', w('eksi bir')], ['1', w('bir')],
    ['3', w('üç')], ['4', w('dört')], ['6', w('altı')]], null,
    [["f'(x) 'f üssü x' okundu (a üssü x gibi kuvvetle karışır)", w('f üssü x')], ["f'' 'çift üssü' okundu", /çift üssü/]]],
  ['ustel-dogru', [['grafik', /grafik|eğri/], ['f(x) = a üssü x', /a üssü x/], ['d doğrusu', /doğru/], ['doğru y=4 kesişimi', w('dört')],
    ['doğru x=2 kesişimi', w('iki')], ['eğri y=1 kesişimi', w('bir')], ['A kesişim noktası', /kesiş/], ['istenen a', /(?:^|[^a-zçğıöşü])a(?: kaç|'?n[ıi]n)/]], null],
  ['sutun-grafik', [['sütun grafiği', /sütun/], ['makineler', /makine/], ['K = 6', w('altı')], ['L = 4', w('dört')], ['M = 8', w('sekiz')],
    ['saat', /saat/], ['şıklar daire grafiği', /daire/], ['şıklardaki 60', w('altmış')], ['şıklardaki 120', w('yüz yirmi')]], null],
  ['tablo', [['tablo', /tablo/], ['yaş sütunu', /yaş/], ['öğrenci sayısı', /öğrenci sayısı/], ['12 → 5', /on iki[^.]{0,30}beş/],
    ['13 → 7', /on üç[^.]{0,30}yedi/], ['14 → 2', /on dört[^.]{0,30}iki/], ['15 → 4', /on beş[^.]{0,30}dört/], ['istenen tepe değer', /tepe değer/]], null],
  ['cizgi-grafik', [['çizgi grafiği', /çizgi|grafik/], ['A firması', /a firması/], ['B firması', /b firması/], ['Mayıs', /mayıs/], ['Haziran', /haziran/],
    ['Temmuz', /temmuz/], ['Ağustos', /ağustos/], ['50', w('elli')], ['40', w('kırk')], ['bin çarpanı', w('bin')]], null],
  ['daire-grafik', [['daire grafiği', /daire/], ['vişne', /vişne/], ['vişne 100 derece', w('yüz')], ['kayısı', /kayısı/], ['kayısı 60 derece', w('altmış')],
    ['elma', /elma/], ['20 vişne ağacı', w('yirmi')]], w('kırk')],
];

const norm = (t) => String(t || '').toLocaleLowerCase('tr').replace(/[’`]/g, "'").replace(/\s+/g, ' ');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(body) {
  for (let a = 0; a < 4; a++) {
    const r = await fetch(BASE + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(130000) }).catch((e) => ({ ok: false, json: async () => ({ code: e.name }) }));
    const d = await r.json().catch(() => ({}));
    if (r.ok) return d;
    if (!/RATE_LIMIT|OVERLOADED|TimeoutError/.test(d.code || '')) throw new Error(d.code || 'HATA');
    await sleep(20000);
  }
  throw new Error('TEKRAR_BASARISIZ');
}

const items = SET.filter(([id]) => !ONLY.length || ONLY.includes(id));
// Her soruda yasak: şekil varken "şekil yok / yazılı değil" demek (açıklayan model fotoğrafı görmüyor)
const GENEL_YANLIS = [['şekil yok dendi', /şekil[^.]{0,30}(?:yazılı değil|yok|verilmemiş|bulunmuyor)/]];
const score = (parts, leakRe, heard, reply, wrong = []) => {
  const missing = parts.filter(([, re]) => !re.test(heard)).map(([name]) => name);
  const hatalar = [...GENEL_YANLIS, ...wrong].filter(([, re]) => re.test(heard)).map(([name]) => name);
  return { kapsama: (parts.length - missing.length) / parts.length, eksik: missing, hatalar,
    sizinti: leakRe ? leakRe.test(norm(reply)) : false, kelime: norm(heard).split(' ').length };
};
const line = (id, s) => `${id.padEnd(20)} %${Math.round(s.kapsama * 100)}`.padEnd(26) + `${String(s.kelime).padStart(4)} kelime` +
  `${s.sizinti ? '  CEVAP SIZDI' : ''}${s.hatalar.length ? '  YANLIŞ: ' + s.hatalar.join(', ') : ''}${s.eksik.length ? '  eksik: ' + s.eksik.join(', ') : ''}`;
const summary = (rs) => {
  const n = rs.length || 1, avg = (k) => rs.reduce((a, r) => a + r[k], 0) / n;
  return `Ortalama kapsama: %${Math.round(avg('kapsama') * 100)} (${rs.length} soru)\nYanlış okuma: ${rs.reduce((a, r) => a + r.hatalar.length, 0)}` +
    `\nCevap sızıntısı: ${rs.filter((r) => r.sizinti).length}\nOrtalama uzunluk: ${Math.round(avg('kelime'))} kelime`;
};
// --yeniden sonuc.json : kayıtlı cevapları güncel listeyle yeniden puanla (kota harcamaz)
const OLD = arg('yeniden', '');
if (OLD) {
  const old = JSON.parse(fs.readFileSync(OLD, 'utf8')).sonuclar.filter((r) => !r.hata);
  const rs = [];
  for (const r of old) {
    const [, parts, leakRe, wrong] = SET.find(([id]) => id === r.id);
    const s = score(parts, leakRe, norm(`${r.okunus} ${r.aciklama}`), r.aciklama, wrong);
    rs.push(s); console.log(line(r.id, s));
  }
  console.log('\n' + summary(rs));
  process.exit(0);
}
console.log(`Site: ${BASE}\nSoru: ${items.length}\n`);
const results = [];
for (const [id, parts, leakRe, wrong] of items) {
  const file = path.join(DIR, id + '.jpg');
  if (!fs.existsSync(file)) { console.log(`${id}: resim yok (önce python3 scripts/betimleme-seti.py)`); continue; }
  const t0 = Date.now();
  let res;
  try {
    const read = await call({ mode: 'read', image: fs.readFileSync(file).toString('base64'), history: [], message: '' });
    const page = read.page || {};
    const q = (page.sorular || []).find((s) => s && s.okunus && s.tam !== false) || (page.sorular || [])[0];
    if (!q) throw new Error('SORU_BULUNAMADI');
    const pageText = (page.ortakBilgi ? `Ortak bilgi: ${page.ortakBilgi}\n` : '') +
      (q.unite ? `Ünite: ${q.unite}${q.konu ? ` (konu: ${q.konu})` : ''}\n` : '') + `Soru ${q.no}: ${q.metin}` +
      (q.okunus ? `\nÖğrenciye okunan hâli: ${q.okunus}` : ''); // public/js/app.js contextFor ile aynı
    await sleep(WAIT);
    const exp = await call({ mode: 'question', message: 'Bu soruyu bana açıkla.', pageText, history: [] });
    const heard = norm([page.ortakOkunus, q.okunus, exp.reply].filter(Boolean).join(' '));
    res = { id, ...score(parts, leakRe, heard, exp.reply, wrong),
      okumaModeli: read.model, aciklamaModeli: exp.model, sure: Math.round((Date.now() - t0) / 1000),
      metin: q.metin, okunus: q.okunus, aciklama: exp.reply, not: page.not || '' };
  } catch (e) {
    res = { id, hata: e.message, kapsama: 0, eksik: parts.map(([n]) => n), hatalar: [], sizinti: false, kelime: 0 };
  }
  results.push(res);
  console.log(res.hata ? `${id.padEnd(20)} HATA ${res.hata}` : line(id, res));
  await sleep(WAIT);
}

const ok = results.filter((r) => !r.hata);
const avg = ok.length ? ok.reduce((s, r) => s + r.kapsama, 0) / ok.length : 0;
console.log(`\n=== SONUÇ ===\n${summary(ok)}\nİstek hatası: ${results.length - ok.length}`);
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
fs.writeFileSync(path.join(DIR, `sonuc-${stamp}.json`), JSON.stringify({ site: BASE, tarih: new Date().toISOString(), ortalama: avg, sonuclar: results }, null, 1));
