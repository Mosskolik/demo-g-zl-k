// =============================================================
// ANA UYGULAMA — akışı yönetir
//
// Aşamalar (phase):
//   idle        → sayfa yok, fotoğraf bekleniyor
//   correcting  → öğrencinin düzeltmesi bekleniyor
//   explain     → konu anlatımı sürüyor ("devam" bekleniyor)
//   question    → soru anlatıldı; cevap, "çöz" veya serbest soru bekleniyor
//   awaitAnswer → "cevabım" dendi, cevabın kendisi bekleniyor
// =============================================================
import { speaker, listener } from './speech.js';
import { fb, unlockAudio, startThinkingTicks } from './feedback.js';
import { CameraSource, FileSource } from './imageSource.js';
import { checkQuality, detectCutEdges, QUALITY_MESSAGES } from './quality.js';
import { parseCommand, normalize, HELP_TEXT } from './commands.js';
import { askAI, errorMessage } from './api.js';
import { diag } from './diag.js';

// ---------- Ekran öğeleri ----------
const $ = (id) => document.getElementById(id);
const el = {
  start: $('startScreen'), app: $('app'), capture: $('captureArea'), video: $('video'),
  status: $('status'), reply: $('reply'), srLive: $('srLive'),
  talk: $('btnTalk'), repeat: $('btnRepeat'), slow: $('btnSlow'), yes: $('btnYes'),
  solve: $('btnSolve'), answer: $('btnAnswer'), newq: $('btnNew'), stop: $('btnStop'), help: $('btnHelp'),
  form: $('textForm'), input: $('textInput'), file: $('fileInput'),
  rate: $('rate'), rateOut: $('rateOut'), autoListen: $('autoListen'), srMode: $('srMode'),
};

// ---------- Uygulama durumu ----------
const state = {
  phase: 'idle',
  page: null,       // okunan sayfa (bkz. READ_SCHEMA)
  questions: [],    // tam görünen sorular (sırayla sorulur)
  qIndex: 0,        // şu anki soru
  presentToken: 0,
  corrections: {},  // okuma düzeltmeleri: soru sırası → "torbada dört kırmızı bilye var"   // soru sunumu sırasında başka soruya geçilirse eskisini iptal etmek için
  userStopped: false, // öğrenci "dur" dedi / ekrana dokundu
  history: [],      // [{role, text}] — sayfa hakkındaki konuşma
  busy: false,      // modelden cevap bekleniyor mu?
};

const camera = new CameraSource(el.video);
const files = new FileSource();
let cameraOk = false;

// iPhone'da canlı kamera açılmazsa telefonun kamera uygulamasını açan gizli alan
const camInput = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
camInput.setAttribute('capture', 'environment');
document.body.appendChild(camInput);

// ---------- Ayarlar (tarayıcıda hatırlanır) ----------
const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const settings = loadSettings();
el.rate.value = settings.rate; el.rateOut.textContent = Number(settings.rate).toFixed(1);
el.autoListen.checked = settings.autoListen && listener.supported;
el.autoListen.disabled = !listener.supported;
el.srMode.checked = settings.srMode;
speaker.rate = Number(settings.rate);
speaker.muted = settings.srMode;

function loadSettings() {
  const def = { rate: 1.0, autoListen: true, srMode: false, srAuto: false, explain: true }; // sürekli dinleme her cihazda varsayılan
  try { return { ...def, ...JSON.parse(localStorage.getItem('ayarlar') || '{}') }; } catch { return def; }
}
function saveSettings() {
  try {
    localStorage.setItem('ayarlar', JSON.stringify({
      rate: speaker.rate, autoListen: el.autoListen.checked, srMode: el.srMode.checked, srAuto: !!settings.srAuto, explain: settings.explain !== false,
    }));
  } catch { /* gizli sekmede kaydedilemeyebilir, sorun değil */ }
}

// ---------- Konuşma ve ekran yardımcıları ----------
let srBildirim = ''; // ekran okuyucuya bir sonraki cevapla birlikte okutulacak bildirim
function setStatus(text) { el.status.textContent = text; }

/** Asistanın asıl cevabı: ekrana büyük yazar, sesli okur, gerekirse dinlemeye geçer */
// (Sürekli dinleme açıksa, okuma bitince mikrofon kendiliğinden açılır — bkz. listenLoop)
async function reply(text) {
  el.reply.textContent = text;
  if (speaker.muted) { el.srLive.textContent = (srBildirim ? srBildirim + ' ' : '') + text; srBildirim = ''; } // ekran okuyucu okusun
  await speaker.say(text);
  listenLoop();
}

/** Kısa bilgi mesajı (tekrar et ile tekrarlanmaz) */
function notice(text) {
  setStatus(text);
  return speaker.say(text, { remember: false });
}

// Sesli okuma çalışmıyorsa (ör. telefonda Türkçe ses paketi yok) görünür uyarı + titreşim
// (Asistanın cevabı ekranda kalır; uyarı ayrı bir şerit olarak en üstte görünür.)
speaker.onBroken = () => {
  fb.error();
  const warn = $('ttsWarn');
  warn.textContent = '⚠️ SESLİ OKUMA ÇALIŞMIYOR: Telefonda Türkçe ses yok. ' +
    'Ayarlar → Sistem → Diller ve giriş → Gelişmiş → Metin okuma çıkışı → ' +
    'Tercih edilen motor: "Google Konuşma Hizmetleri" → ⚙️ → Ses verilerini yükle → Türkçe. ' +
    (window.__androidApp ? 'Sonra bu uygulamayı kapatıp yeniden aç.' : 'Sonra Chrome\'u tamamen kapatıp yeniden aç.');
  warn.hidden = false;
  // Android uygulamasında Türkçe ses verisi yükleme ekranını doğrudan aç
  if (window.__androidApp) { try { window.MatematikAndroid.openTtsSettings(); } catch { /* yoksay */ } }
};

let beepBeforeListen = true; // asistan konuştuktan sonra dinlemeye geçerken kısa bip
speaker.onChange = (on) => {
  el.capture.classList.toggle('speaking', on);
  // Asistan konuşurken mikrofonu kapat: yoksa kendi sesini öğrencinin sözü sanar
  if (on) { listener.stop(); beepBeforeListen = true; }
};
listener.onChange = (on) => {
  el.capture.classList.toggle('listening', on);
  el.talk.classList.toggle('listening', on);
  el.talk.textContent = on ? '👂 Dinliyorum…' : '🎤 Konuş';
};

// ---------- Başlangıç ----------
el.start.addEventListener('click', async () => {
  // Ses ve kamera ancak dokunuştan sonra açılabilir
  unlockAudio();
  speaker.unlock();
  el.start.hidden = true;
  el.app.hidden = false;
  requestWakeLock();

  if (!speaker.supported) setStatus('Bu tarayıcı sesli okumayı desteklemiyor. Yazılar ekranda görünecek.');
  diag('basla', {
    sesliOkuma: speaker.supported, sesTanima: listener.supported, ses: speaker.voiceName, sesSayisi: speaker.voiceCount,
    surekliDinle: el.autoListen.checked, ekranOkuyucuModu: speaker.muted, ekran: `${innerWidth}x${innerHeight}`,
  });
  setTimeout(() => diag('sesler', { ses: speaker.voiceName, sesSayisi: speaker.voiceCount, diller: speaker.voiceLangs }), 3000);

  try {
    await camera.start();
    cameraOk = true;
    diag('kamera', { ok: true, w: el.video.videoWidth, h: el.video.videoHeight });
  } catch (err) {
    cameraOk = false;
    diag('kamera', { ok: false, e: err.name || err.code });
    const msg = err.name === 'NotAllowedError'
      ? 'Kamera izni verilmedi. Ekrana dokununca telefonun kamera uygulaması açılacak. İstersen ayarlardan galeriden görsel de yükleyebilirsin.'
      : 'Canlı kamera açılamadı. Ekrana dokununca telefonun kamera uygulaması açılacak.';
    await reply(msg);
  }

  const micNote = listener.supported
    ? 'Seni sürekli dinliyorum; fotoğraf için çek de diyebilirsin. Ben konuşurken susmamı istersen ekrana dokun. Komutları öğrenmek için yardım de.'
    : 'Bu tarayıcıda sesli komut çalışmıyor. Ekrandaki butonları veya yazı kutusunu kullanabilirsin.';
  await reply(
    'Merhaba! Ben matematik asistanınım. Matematik sayfasını telefonun altına koy. ' +
    'Ekranın herhangi bir yerine dokununca fotoğrafını çekerim. ' + micNote,
  );
});

// Ekranın kapanmasını engelle (gösterim sırasında)
async function requestWakeLock() {
  try { await navigator.wakeLock?.request('screen'); } catch { /* desteklenmiyorsa sorun değil */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { requestWakeLock(); listenLoop(); } });

// ---------- Fotoğraf çekme ----------
el.capture.addEventListener('click', () => {
  // Konuşurken dokunmak = sustur
  if (speaker.speaking) { state.userStopped = true; speaker.stop(); setStatus('Sustum. Fotoğraf için tekrar dokun.'); return; }
  takePhoto();
});

async function takePhoto() {
  if (state.busy) return notice('Bekle, hâlâ düşünüyorum.');
  listener.stop();
  if (!cameraOk || !camera.ready) { camInput.click(); return; } // yedek: telefonun kamera uygulaması
  try {
    const shot = await camera.capture();
    await processImage(shot, { strict: true });
  } catch {
    camInput.click();
  }
}

camInput.addEventListener('change', async () => {
  const f = camInput.files?.[0]; camInput.value = '';
  if (f) await processImage(await files.captureFile(f), { strict: true });
});

el.file.addEventListener('change', async () => {
  const f = el.file.files?.[0]; el.file.value = '';
  await useImageFile(f);
});

async function useImageFile(f) {
  if (!f) return;
  if (f.type && !f.type.startsWith('image/')) { fb.error(); return reply('Bu bir görsel dosyası değil. Fotoğraf veya resim dosyası seç.'); }
  if (!el.start.hidden) el.start.click(); // başlangıç ekranındayken bırakıldıysa önce uygulamayı aç
  try {
    await processImage(await files.captureFile(f), { strict: false });
  } catch {
    fb.error(); await reply('Bu dosyayı açamadım. Başka bir görsel dene.');
  }
}

// ---------- Bilgisayardan kullanım ----------
// Fare/klavye ile kullanılan cihazda buton "Bilgisayardan görsel yükle" olur (tıklayınca dosya seçme penceresi açılır).
// Ayrıca görsel sayfaya SÜRÜKLE-BIRAK ile ya da kopyalanıp Ctrl+V ile YAPIŞTIRILARAK da eklenebilir.
const isDesktop = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches && !('ontouchstart' in window);
if (isDesktop) {
  $('galleryLabel').textContent = '💻 Bilgisayardan görsel yükle (ya da sürükle-bırak, Ctrl+V)';
  el.file.setAttribute('aria-label', 'Bilgisayardan görsel yükle');
}
let dragDepth = 0;
const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
window.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth++; $('dropZone').hidden = false; });
window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
window.addEventListener('dragleave', () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $('dropZone').hidden = true; });
window.addEventListener('drop', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault(); dragDepth = 0; $('dropZone').hidden = true;
  const f = [...e.dataTransfer.files].find((x) => x.type.startsWith('image/')) || e.dataTransfer.files[0];
  useImageFile(f);
});
window.addEventListener('paste', (e) => {
  if (document.activeElement === el.input) return; // yazı kutusuna yapıştırılan metne karışma
  const item = [...(e.clipboardData?.items || [])].find((x) => x.type.startsWith('image/'));
  if (!item) return;
  e.preventDefault();
  useImageFile(item.getAsFile());
});

/**
 * Görüntüyü kontrol eder ve modele okutur.
 * strict=true → kamera fotoğrafı: kötü kaliteliyse hiç göndermez (kotayı korur)
 * strict=false → galeri: sadece çok karanlıksa uyarır
 */
async function processImage({ canvas, base64 }, { strict }) {
  const q = checkQuality(canvas);
  diag('foto', { kaynak: strict ? 'kamera' : 'galeri', w: canvas.width, h: canvas.height, ...q, kb: Math.round(base64.length * 0.75 / 1024) });
  if (!q.ok && (strict || q.problem === 'dark')) {
    fb.error();
    await reply(QUALITY_MESSAGES[q.problem]);
    return;
  }

  // Yapay zekâdan bağımsız ikinci kontrol: kenarlarda yarım kalmış yazı var mı?
  const pixelCut = detectCutEdges(canvas);
  fb.shutter();
  const res = await callAI({ mode: 'read', image: base64 }, 'Fotoğraf çekildi. Sayfayı okuyorum, biraz bekle.');
  if (!res) return;
  if (res.page) res.page.pikselKesik = pixelCut;
  diag('kenar-kontrol', { piksel: pixelCut.join(',') || '-', model: (res.page?.kesikKenarlar || []).join(',') || '-' });
  handlePage(res.page);
}

/** Model sayfayı okuduktan sonra */
const ORDINALS = ['Birinci', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci', 'Altıncı', 'Yedinci', 'Sekizinci', 'Dokuzuncu', 'Onuncu',
  'On birinci', 'On ikinci', 'On üçüncü', 'On dördüncü', 'On beşinci'];
const ordinal = (i) => ORDINALS[i] || `${i + 1}.`;
// Okunuşun başındaki "Beşinci soru." / "Soru 5:" / "Soru beş." / "5. soru" kalıbı (uygulama numarayı kendisi söyler)
const NUMWORD = '(?:\\d+\\.?|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on(?: \\S+)?|yirmi(?: \\S+)?|otuz(?: \\S+)?)';
const ORDWORD = '(?:\\S*(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü)|ilk)';
const LEADING_NO = new RegExp(`^\\s*(?:soru\\s+${NUMWORD}|${ORDWORD}\\s+soru|\\d+\\.?\\s+soru)\\s*[.:,]?\\s*`, 'i');
// İlk soruda tüm seçenekleri hatırlat; sonrakilerde kısa tut (asistanın kendi sesi mikrofona
// kaçarsa komut sanılmasın diye komut kelimelerini mümkün olduğunca az söylüyoruz)
/**
 * Okunuşu soru kökü ve şıklara ayırır: "… kaçtır? A şıkkı: beş, B şıkkı: altı." →
 * { stem: "… kaçtır?", options: [{h:'A', text:'beş'}, {h:'B', text:'altı'}] }
 * (Öğrenci "şıkları oku", "C şıkkı neydi" dediğinde yapay zekâya gitmeden okunur.)
 */
function splitOptions(okunus) {
  const text = String(okunus || '').replace(LEADING_NO, '').trim();
  const first = text.search(/(^|[\s.?!,:;])A şıkkı/);
  if (first < 0) return { stem: text, options: [] };
  const stem = text.slice(0, first + (/^[\s.?!,:;]/.test(text[first]) ? 1 : 0)).trim();
  const options = [];
  const re = /([A-E]) şıkkı\s*[:,]?\s*([\s\S]*?)(?=(?:[\s.,;])[A-E] şıkkı|$)/g;
  let m;
  while ((m = re.exec(text.slice(first)))) {
    const body = m[2].trim().replace(/[,;.]+$/, '').trim();
    if (body) options.push({ h: m[1], text: body });
  }
  return { stem, options };
}

const CLOSING_FIRST = 'Acele etme, düşünmek için zamanın var. Hazır olduğunda hazırım de, sonra cevabını söyle. ' +
  'Anlamadığın yer olursa anlamadım de. Şıkları tekrar dinlemek için şıkları oku, verileri tekrar dinlemek için verilenler neydi diyebilirsin. ' +
  'Çözümü dinlemek istersen bana söylemen yeterli.';
const CLOSING = 'Acele etme. Hazır olduğunda hazırım de.';

/**
 * Model sayfayı okuduktan sonra.
 * @param {object} page  okunan sayfa (bkz. lib/prompts.js READ_SCHEMA)
 * @param {{keepIndex?:boolean}} opts  düzeltmeden sonra aynı soruda kal
 */
/**
 * Kesik kenarlara göre telefonun nasıl hareket ettirileceğini söyler.
 * Cümleyi model değil uygulama kurar: her seferinde aynı, net ve çelişkisiz olsun.
 */
function guidanceFor(sides = []) {
  const s = new Set((sides || []).filter((x) => ['ust', 'alt', 'sol', 'sag'].includes(x)));
  const fit = 'Sayfa kadraja sığmıyor. Telefonu sayfadan biraz uzaklaştır, yani biraz yukarı kaldır.';
  if (!s.size) return fit;
  if ((s.has('sol') && s.has('sag')) || (s.has('ust') && s.has('alt')) || s.size >= 3) return fit;
  const names = { ust: 'üst', alt: 'alt', sol: 'sol', sag: 'sağ' };
  const moves = { sag: 'biraz sağa kaydır', sol: 'biraz sola kaydır', alt: 'biraz kendine doğru çek', ust: 'biraz ileri, sayfanın üstüne doğru it' };
  const list = [...s];
  return `Sayfanın ${list.map((x) => names[x]).join(' ve ')} tarafı kesik. Telefonu ${list.map((x) => moves[x]).join(', sonra ')}.`;
}

/**
 * Model sayfayı okuduktan sonra.
 * @param {object} page  okunan sayfa (bkz. lib/prompts.js READ_SCHEMA)
 * @param {{keepIndex?:boolean}} opts  düzeltmeden sonra aynı soruda kal
 */
async function handlePage(page, { keepIndex = false, ignoreCut = false } = {}) {
  if (!page || page.okunabilir === false) {
    state.phase = state.page ? state.phase : 'idle';
    const guide = page?.kesikKenarlar?.length ? guidanceFor(page.kesikKenarlar) : (page?.not || 'Sayfayı okuyamadım.');
    await reply(guide + ' Sonra tekrar dokun ya da çek de.');
    return;
  }

  // ÇOK ÖNEMLİ: Sayfa tam görünmüyorsa görünen kısımla HİÇBİR ŞEY yapma (okuma, çözme, anlatma).
  // Sadece telefonun nasıl kaydırılacağını söyle ve yeni fotoğrafı bekle.
  // KESİK SAYFA KURALI (sunumdan sonra düzeltildi):
  //  - Yarım görünen soru ASLA okunmaz/çözülmez.
  //  - Tam görünen sorular HER ZAMAN okunur; kesik soru için sadece yön söylenir.
  //  - Hiç tam soru yoksa sadece yön söylenir.
  //  - Telefonun piksel kontrolü tek başına ENGELLEMEZ (gerçek fotoğraflarda karşı sayfa, masa
  //    deseni vb. yüzünden yanlış alarm veriyordu); sadece yapay zekâ da kesik derse yön için kullanılır.
  const modelSides = page.kesikKenarlar || [];
  const cutSides = modelSides.length && page.pikselKesik?.length ? page.pikselKesik : modelSides;
  const sorular = Array.isArray(page.sorular) ? page.sorular.filter((q) => q && q.okunus) : [];
  const partial = sorular.filter((q) => q.tam === false);
  const guide = guidanceFor(cutSides);
  diag('kesik-karar', { model: modelSides.join(',') || '-', piksel: (page.pikselKesik || []).join(',') || '-', yarim: partial.length, tam: sorular.length - partial.length });

  // Görme engelli öğrenci sayfayı göremediği için "doğru okudum mu?" diye SORMUYORUZ.
  // Asistan emin olmadığı yerleri kendisi söyler.
  const note = page.not && !keepIndex ? ` ${page.not}` : ''; // düzeltmeden sonra not okunmaz

  if (page.tur === 'konu') {
    state.page = page; state.questions = []; state.history = []; state.corrections = {};
    state.phase = 'explain';
    const cutNote = page.kesik && modelSides.length ? ` Sayfanın bir kısmı görünmüyor, görünen kısmı anlatıyorum. Tamamı için: ${guide}` : '';
    await speaker.say(`Bu bir konu anlatımı sayfası.${note}${cutNote} Konuyu anlatıyorum.`, { remember: false });
    return talk('explain', 'Bu sayfadaki konuyu bana anlatmaya başla.');
  }

  // Soru sayfası: soruları sırayla sor (yarım/kesik sorular ASLA okunmaz)
  let all = Array.isArray(page.sorular) ? page.sorular.filter((q) => q && q.okunus && q.tam !== false) : [];
  if (!all.length && page.okunus) all = [{ no: '1', tam: true, metin: page.metin, okunus: page.okunus }];
  if (!all.length) {
    state.phase = state.page ? state.phase : 'idle';
    if (partial.length || page.kesik) {
      // Hiçbir soru tam görünmüyor: sadece yön söyle
      return reply(`Soruyu tam göremiyorum. ${guide} Sonra tekrar dokun ya da çek de.`);
    }
    return reply('Bu sayfada soru bulamadım. Sayfayı tekrar çekmeyi dene.');
  }

  const prevIndex = state.qIndex;
  state.page = page;
  state.questions = all;
  if (!keepIndex) state.corrections = {}; // yeni sayfa: eski düzeltmeler silinir
  let intro = all.length > 1 ? `Bu sayfada ${all.length} soru var. Sırayla gideceğiz.` : 'Bu bir soru.';
  if (keepIndex) intro = 'Düzelttim.'; // düzeltmeden sonra sayfaya baştan başlama
  else {
    // Yarım kalan sorular okunmaz; hangileri olduğu ve telefonun nasıl kaydırılacağı söylenir
    if (partial.length && !ignoreCut) {
      const nos = partial.map((q) => q.no).filter(Boolean).join(', ');
      intro += ` ${nos ? nos + ' numaralı soru' : 'Bir soru'} tam görünmediği için onu okumuyorum. ${guide} O soru için sonra tekrar çekebilirsin.`;
    }
    if (page.ortakOkunus) intro += ` Önce birkaç soruyu ilgilendiren ortak bilgiyi okuyorum: ${page.ortakOkunus}`;
  }
  return presentQuestion(keepIndex ? Math.min(prevIndex, all.length - 1) : 0, intro + note);
}

/**
 * Soruyu öğrenciye sunar:
 *  1) Soruyu hemen okur (okunuş sayfa okumada hazırlandı).
 *  2) Aynı anda, arka planda o sorunun açıklamasını ister (mode: question).
 *  3) Okuma bitince açıklamayı söyler, sonra "Hazır olduğunda hazırım de."
 * Böylece çok sorulu sayfalarda tek seferde uzun cevap beklenmez.
 */
async function presentQuestion(i, prefix = '') {
  const q = state.questions[i];
  if (!q) return;
  const token = ++state.presentToken;
  state.qIndex = i;
  state.phase = 'question';
  state.userStopped = false;

  // Sayfadaki gerçek numarayı söyle ("Soru 7"); model okunuşa numara eklediyse onu sil (tekrar olmasın)
  let head = q.no ? `Soru ${q.no}. ` : (state.questions.length > 1 ? `${ordinal(i)} soru. ` : '');
  // Öğrenci hangi konuda olduğunu bilsin: "Bu soru ... ünitesinden, ... konusuyla ilgili."
  if (q.unite) head += `Bu soru ${q.unite} ünitesinden${q.konu ? `, ${q.konu} konusuyla ilgili` : ''}. `;
  const body = String(q.okunus).replace(LEADING_NO, '');
  const fix = state.corrections?.[i] ? ` Düzeltme: ${state.corrections[i]}.` : '';
  const readText = `${prefix ? prefix + ' ' : ''}${head}${body}${fix}`.trim();

  // Açıklamayı arka planda iste (okuma sürerken hazırlanır)
  state.busy = true; // okuma + açıklama bitene kadar mikrofon kapalı
  el.capture.classList.add('busy');
  let settled = false;
  // "Sadece oku" ayarında açıklama istenmez (deneyimli öğrenci; isterse "anlamadım" ya da "verilenler neydi" der)
  const explainP = (settings.explain === false ? Promise.resolve({ reply: '' })
    : askAI({ mode: 'question', message: 'Bu soruyu bana açıkla.', pageText: contextFor(i), history: [] }))
    .then((r) => r.reply)
    .catch((err) => { diag('aciklama-hata', { kod: err.code }); return null; })
    .finally(() => { settled = true; });

  el.reply.textContent = readText;
  await speaker.say(readText);
  if (token !== state.presentToken) return; // bu arada başka soruya geçildi

  let stopTicks = null;
  if (!settled && !state.userStopped) {
    notice('Şimdi soruyu açıklıyorum, biraz bekle.');
    stopTicks = startThinkingTicks((m) => { if (!speaker.speaking) notice(m); });
  }
  const explanation = await explainP;
  stopTicks?.();
  state.busy = false;
  el.capture.classList.remove('busy');
  if (token !== state.presentToken) return;

  const closing = state.closingSaid ? CLOSING : CLOSING_FIRST;
  state.closingSaid = true;
  const rest = [explanation, closing].filter(Boolean).join(' ');
  q.explanation = explanation || ''; // "verilenler neydi", "ne isteniyor" komutları için
  state.history = [
    { role: 'user', text: 'Soruyu bana anlat.' },
    { role: 'model', text: `${body} ${explanation || ''}`.trim() },
  ];
  el.reply.textContent = `${readText} ${rest}`;
  if (speaker.muted) el.srLive.textContent = el.reply.textContent;
  if (!state.userStopped) await speaker.say(rest);
  speaker.lastText = `${readText} ${rest}`; // "tekrar et" tamamını tekrarlasın
  listenLoop();
}

/** Modele gönderilecek bağlam: konu sayfasında tüm metin, soru sayfasında ortak bilgi + o soru */
function contextFor(i) {
  const p = state.page;
  if (!p) return '';
  const q = state.questions?.[i];
  const fix = state.corrections?.[q ? i : 'sayfa'];
  const fixLine = fix ? `\nDÜZELTME (sayfa yanlış okunmuş; bunu esas al, şıkları değiştirme): ${fix}` : '';
  if (!q) return (p.metin || '') + fixLine;
  return (p.ortakBilgi ? `Ortak bilgi: ${p.ortakBilgi}\n` : '') +
    (q.unite ? `Ünite: ${q.unite}${q.konu ? ` (konu: ${q.konu})` : ''}\n` : '') + `Soru ${q.no}: ${q.metin}` +
    // Açıklayan model fotoğrafı görmez: şekil betimlemesi okunuştadır, onsuz şekli uyduruyordu
    (q.okunus ? `\nÖğrenciye okunan hâli: ${q.okunus}` : '') + fixLine;
}
function currentContext() { return contextFor(state.qIndex); }

function moreQuestions() {
  return state.questions && state.qIndex < state.questions.length - 1;
}

// ---------- Yapay zekâya istek (bekleme sesleri ve hatalarla birlikte) ----------
async function callAI(payload, waitingText = 'Düşünüyorum.') {
  if (state.busy) { notice('Bekle, hâlâ düşünüyorum.'); return null; }
  state.busy = true;
  el.capture.classList.add('busy');
  fb.thinking();
  notice(waitingText);
  const stopTicks = startThinkingTicks((m) => { if (!speaker.speaking) notice(m); });

  try {
    const res = await askAI(payload, {
      onWait: (sec, attempt, code) => {
        const why = code === 'OVERLOADED' ? 'Yapay zekâ şu an yoğun.' : 'Çok fazla istek oldu.';
        notice(`${why} Biraz bekle, ${sec} saniye sonra kendiliğimden tekrar deneyeceğim.`);
      },
    });
    fb.ready();
    setStatus('Hazır');
    return res;
  } catch (err) {
    console.warn(err);
    fb.error();
    setStatus('Hata');
    await reply(errorMessage(err));
    return null;
  } finally {
    stopTicks();
    state.busy = false;
    el.capture.classList.remove('busy');
  }
}

/** Sayfa bağlamında sohbet modları (explain, question, check, solve, free) */
/** Duruma göre KISA yardım (17 komutu birden saymak yerine o an işe yarayanlar; hepsi için "tüm komutlar") */
function contextHelp() {
  const all = ' Bütün komutları duymak istersen tüm komutlar de.';
  if (!state.page) {
    return 'Matematik sayfasını telefonun altına koy, sonra ekrana dokun ya da çek de; fotoğrafını çekerim. ' +
      'Galeriden görsel de ekleyebilirsin. Ben konuşurken susmamı istersen ekrana dokun ya da dur de.' + all;
  }
  if (state.page.tur === 'konu' && !state.questions?.length) {
    return 'Konuyu anlatmaya devam etmem için devam de, durmam için hayır de. Tekrar dinlemek için tekrar et de. ' +
      'Merak ettiğin bir şeyi doğrudan sorabilirsin. Yeni sayfa için yeni soru de.' + all;
  }
  if (state.phase === 'awaitAnswer') return 'Seni dinliyorum. Cevabını söyle; örneğin B şıkkı ya da on üç.' + all;
  return 'Bu soruda şunları diyebilirsin. Cevap vermek için hazırım de, sonra cevabını söyle. ' +
    'Şıkları oku, soruyu tekrar oku, verilenler neydi, ne isteniyor. Anlamadım ya da ipucu ver. ' +
    'Çözümü dinlemek için çözemedim. Sorular arasında gezmek için sıradaki soru ya da önceki soru.' + all;
}

/** "şıkları oku", "C şıkkı neydi", "soruyu tekrar oku", "verilenler neydi", "ne isteniyor" */
async function readQuestionPart(kind, letter) {
  const q = state.questions?.[state.qIndex];
  if (!q) {
    if (state.page) return notice('Bu sayfada okunacak bir soru yok.');
    return notice('Önce bir sayfanın fotoğrafını çekelim. Ekrana dokun.');
  }
  const { stem, options } = splitOptions(q.okunus);
  const slow = Math.max(0.6, speaker.rate - 0.15); // şıklar ve kök biraz daha yavaş
  if (kind === 'options') {
    if (!options.length) return reply('Bu soruda şık yok. Cevabı kendin bulup söyleyeceksin.');
    const text = `Bu sorunun ${options.length} şıkkı var. ` + options.map((o) => `${o.h} şıkkı: ${o.text}.`).join(' ');
    el.reply.textContent = text; setStatus('Şıklar');
    await speaker.say(text, { rate: slow });
    return;
  }
  if (kind === 'option') {
    const o = options.find((x) => x.h === letter);
    if (!o) return reply(options.length ? `Bu soruda ${letter} şıkkı yok. Şıklar ${options.map((x) => x.h).join(', ')}.` : 'Bu soruda şık yok.');
    const text = `${o.h} şıkkı: ${o.text}.`;
    el.reply.textContent = text;
    await speaker.say(text, { rate: slow });
    return;
  }
  if (kind === 'stem') {
    const text = stem || String(q.okunus || '');
    el.reply.textContent = text;
    await speaker.say(text, { rate: slow });
    return;
  }
  const exp = String(q.explanation || '');
  if (kind === 'asked') {
    const asked = exp.match(/Senden istenen[^.?!]*[.?!]?/i)?.[0];
    return reply(asked || (stem ? `Soru şunu soruyor: ${stem}` : 'Soruyu tekrar okuyorum. ' + q.okunus));
  }
  // givens: açıklamanın tamamı (şekil + verilenler + istenen); yoksa soruyu tekrar oku
  return reply(exp ? exp.replace(/^Bu soruyu sana açıklayayım\.\s*/i, '') : `Soruyu tekrar okuyorum. ${stem || q.okunus}`);
}

async function talk(mode, message) {
  const res = await callAI({
    mode,
    message,
    pageText: currentContext(),
    history: state.history,
  });
  if (!res) return;
  state.history.push({ role: 'user', text: message }, { role: 'model', text: res.reply });
  let text = res.reply;
  // Açıklamanın tamamı ipucu sayılıp silindiyse soruyu bir kez daha oku (sessiz kalma)
  if (!text && mode === 'question') {
    const q = state.questions?.[state.qIndex];
    text = q ? `Soruyu bir kez daha okuyorum. ${String(q.okunus || '').replace(LEADING_NO, '')}` : 'Bu soruyu sana daha fazla açıklayamıyorum.';
  }
  if (mode === 'question' && res.reply) { const cq = state.questions?.[state.qIndex]; if (cq) cq.explanation = res.reply; }
  // Doğru cevaptan veya çözümden sonra, sayfada başka soru varsa nasıl geçileceğini söyle
  // Doğruluğu model [DOĞRU]/[YANLIŞ] etiketiyle bildirir (sunucu ayırır); cümleden tahmin YAPMIYORUZ
  const correct = mode === 'check' && res.correct === true;
  if ((correct || mode === 'solve') && moreQuestions()) text += ' Sıradaki soruya geçmek için sıradaki soru de.';
  else if ((correct || mode === 'solve') && state.questions?.length > 1) text += ' Bu sayfadaki son soruydu. Yeni sayfa için yeni soru de.';
  await reply(text);
}

/**
 * Okuma düzeltmesi ("yanlış okudun, torbada dört kırmızı bilye var").
 * Sayfayı yapay zekâya YENİDEN YAZDIRMIYORUZ (canlı testte şıkları kendiliğinden değiştirdi).
 * Düzeltme o sorunun yanına not olarak kaydedilir; okuma, açıklama, kontrol ve çözüm bunu esas alır.
 */
async function correctPage(correction) {
  const key = state.questions?.length ? state.qIndex : 'sayfa';
  state.corrections[key] = state.corrections[key] ? `${state.corrections[key]}; ${correction}` : correction;
  state.phase = state.questions?.length ? 'question' : (state.page?.tur === 'konu' ? 'explain' : 'idle');
  state.history.push({ role: 'user', text: `Okuma düzeltmesi: ${correction}` }, { role: 'model', text: 'Tamam, not aldım.' });
  diag('duzeltme', { kelime: correction.split(/\s+/).length });
  return reply(`Tamam, not aldım: ${correction}. Bu soruyu bundan sonra buna göre değerlendireceğim.`);
}


// ---------- Komutları işleme ----------
/**
 * Duyulan söz, asistanın son söylediklerinin bir parçası mı? (hoparlörden mikrofona kaçan ses)
 * Kısa komutlar ("evet", "hazırım") asistanın cümlelerinde de geçebildiği için sadece
 * 3+ kelimelik ve büyük ölçüde örtüşen sözler yankı sayılır.
 */
function isEcho(raw) {
  const words = normalize(raw).split(' ').filter(Boolean);
  if (!words.length) return false;
  const spoken = ' ' + normalize(speaker.recentSpoken) + ' ';
  // Kısa yankı: asistanın son cümlesinin SON kelimeleriyle birebir aynı ve konuşma biter bitmez duyulduysa
  // (ör. "…hazırım de" → mikrofon "hazırım de" duydu). Öğrencinin kendi "hazırım"ı bununla eşleşmez.
  if (Date.now() - speaker.lastSpeechEndAt < 10000 && spoken.trimEnd().endsWith(' ' + words.join(' '))) return true;
  if (words.length < 3) return false;
  if (spoken.includes(' ' + words.join(' ') + ' ')) return true;
  // Kısa komutlar ("soruyu tekrar oku", "c şıkkı neydi") asistanın cümlelerinde de geçen kelimelerden oluşur;
  // kelime örtüşmesine bakmak onları yanlışlıkla yankı sayar. Komutlarda sadece birebir tekrar (yukarıdaki iki kural) yankıdır.
  const type = parseCommand(raw).type;
  if (type !== 'free' && type !== 'answer') return false;
  const spokenWords = new Set(spoken.split(' '));
  const overlap = words.filter((w) => spokenWords.has(w)).length / words.length;
  return overlap >= 0.8 && Date.now() - speaker.lastSpokeAt < 60000;
}

/**
 * @param {string} raw  söylenen veya yazılan metin
 * @param {{voice?:boolean}} opts  voice=true → mikrofondan geldi (gürültü filtresi uygulanır)
 */
async function handleInput(raw, { voice = false } = {}) {
  // YANKI FİLTRESİ: mikrofon asistanın kendi sözünü duyduysa yok say
  if (voice && isEcho(raw)) {
    diag('yanki', { kelime: raw.trim().split(/\s+/).length });
    setStatus('Dinliyorum…');
    return;
  }
  const cmd = parseCommand(raw);
  if (cmd.type === 'empty') return;
  diag('komut', { tur: cmd.type, kaynak: voice ? 'ses' : 'yazi/buton', asama: state.phase, kelime: raw.trim().split(/\s+/).length });
  setStatus('Duyduğum: ' + raw);

  // Cevap bekleniyorsa söylenen şey (komut değilse) öğrencinin cevabıdır
  if (state.phase === 'awaitAnswer' && ['free', 'yes', 'no', 'continue', 'answer'].includes(cmd.type)) {
    const answer = cmd.type === 'answer' ? cmd.arg : raw;
    if (!answer) return reply('Seni dinliyorum. Cevabını söyle.');
    state.phase = 'question';
    return talk('check', 'Öğrencinin cevabı: ' + answer);
  }

  // Öğrenci düşünürken kendi kendine söylediği tek kelimeleri yapay zekâya gönderme
  // (ücretsiz istek hakkını korur). Komutlar ve cevaplar bundan etkilenmez.
  if (voice && cmd.type === 'free' && !['correcting'].includes(state.phase) && raw.trim().split(/\s+/).length < 2) {
    setStatus('Anlamadım: "' + raw + '". Komutlar için yardım de.');
    return;
  }

  // Bekleme aşamalarında söylenen şey doğrudan o işe gider
  if (state.phase === 'correcting' && ['free', 'no'].includes(cmd.type)) {
    return correctPage(cmd.arg || raw);
  }

  switch (cmd.type) {
    case 'stop':
      state.userStopped = true;
      speaker.stop(); listener.stop(); setStatus('Durdum.');
      return;
    case 'capture':
      return takePhoto();
    case 'repeat':
      return speaker.lastText ? reply(speaker.lastText) : notice('Henüz tekrar edecek bir şey söylemedim.');
    case 'slow':
      setRate(Math.max(0.5, speaker.rate - 0.2));
      return speaker.lastText ? reply(speaker.lastText) : notice('Bundan sonra daha yavaş okuyacağım.');
    case 'fast':
      setRate(Math.min(3.0, speaker.rate + 0.25)); // görme engelli dinleyiciler ortalama ~2 kat, deneyimliler ~3 kat hızı takip ediyor (Bragg 2018)
      return notice('Bundan sonra daha hızlı okuyacağım.');
    case 'help':
      return reply(contextHelp());
    case 'helpAll':
      return reply(HELP_TEXT);
    case 'newq':
      state.presentToken++; state.busy = false;
      state.page = null; state.history = []; state.questions = []; state.qIndex = 0; state.phase = 'idle'; state.closingSaid = false; state.corrections = {};
      el.reply.textContent = '';
      return reply('Tamam, yeni soruya geçiyoruz. Sayfayı yerleştir ve ekrana dokun ya da çek de.');
    case 'yes':
    case 'continue':
      if (state.phase === 'explainOffer') {
        state.phase = 'explain';
        return talk('explain', 'Bu sayfanın görünen kısmındaki konuyu bana anlatmaya başla.');
      }
      if (state.phase === 'explain') return talk('explain', 'Devam et.');
      // Soru sayfasında "sonraki/devam" → sıradaki soru
      if (cmd.type === 'continue' && state.phase === 'question' && moreQuestions()) return presentQuestion(state.qIndex + 1);
      if (!state.page) return notice('Önce bir sayfanın fotoğrafını çekelim. Ekrana dokun.');
      return talk('free', raw);
    case 'forceContinue':
      // Artık gerek yok: tam görünen sorular zaten her zaman okunuyor (eski komut kırılmasın diye duruyor)
      return notice('Tam görünen soruları zaten okuyorum. Kesik bir soru için telefonu kaydırıp tekrar çek.');
    case 'nextq':
      if (!state.questions?.length) return notice('Şu an soru yok. Bir soru sayfasının fotoğrafını çek.');
      if (!moreQuestions()) return reply('Bu sayfadaki son sorudaydık. Yeni sayfa için yeni soru de.');
      return presentQuestion(state.qIndex + 1);
    case 'prevq':
      if (!state.questions?.length) return notice('Şu an soru yok.');
      if (state.qIndex === 0) return reply('Zaten ilk sorudayız.');
      return presentQuestion(state.qIndex - 1);
    case 'gotoq': {
      if (!state.questions?.length) return notice('Şu an soru yok.');
      const n = state.questions.length;
      if (cmd.arg === -2) return presentQuestion(n - 1); // "son soru"
      // Önce sayfadaki numaraya bak ("yedinci soru" → 7 numaralı soru), yoksa sıraya
      const byNo = state.questions.findIndex((q) => Number(q.no) === cmd.arg + 1);
      if (byNo >= 0) return presentQuestion(byNo);
      if (cmd.arg < 0 || cmd.arg >= n) {
        const nos = state.questions.map((q) => q.no).filter(Boolean).join(', ');
        return reply(`Bu sayfadaki sorular: ${nos || n + ' soru'}. Bunlardan birini söyle.`);
      }
      return presentQuestion(cmd.arg);
    }
    // ----- Sorunun parçalarını tekrar dinleme (yapay zekâya gitmez) -----
    case 'options':
    case 'option':
    case 'stem':
    case 'givens':
    case 'asked':
      return readQuestionPart(cmd.type, cmd.arg);
    case 'explainOff':
      settings.explain = false; saveSettings();
      return notice('Tamam, bundan sonra soruları sadece okuyacağım, açıklama yapmayacağım. Açıklama istersen anlamadım de. Geri açmak için açıklamayı aç de.');
    case 'explainOn':
      settings.explain = true; saveSettings();
      return notice('Tamam, bundan sonra her soruyu okuduktan sonra açıklayacağım.');
    case 'hint':
      // İpucu YOK (öğrenci soruyu kendisi çözmeli). Pólya'nın "soruyu anlama" soruları yönlendirmez.
      if (!state.questions?.length) return notice('Önce bir sorunun fotoğrafını çekelim. Ekrana dokun.');
      return reply('Sana ipucu vermiyorum, çünkü bu soruyu kendin çözebilirsin. Şunları kendine sor: ' +
        'Bilinmeyen ne? Hangi bilgiler verilmiş? Bu bilgiler birbiriyle nasıl bağlantılı? ' +
        'Verileri tekrar dinlemek için verilenler neydi, şıkları dinlemek için şıkları oku diyebilirsin. ' +
        'Çözümü dinlemek istersen çözemedim de.');
    case 'explainAgain':
      if (!state.page) return notice('Önce bir sayfanın fotoğrafını çekelim. Ekrana dokun.');
      if (state.phase === 'awaitAnswer') state.phase = 'question';
      // Soru açıklama moduna gider: sunucudaki ipucu filtresi burada da çalışır (serbest mod çözmeye başlayabilir)
      return talk('question', 'Soruyu anlamadım. Soruyu daha kısa parçalarla, tek tek ve yavaşça tekrar anlatır mısın? Matematik sözcüklerini değiştirme, yorum katma.');
    case 'misread':
      // "yanlış okudun, x küp olacak" → düzelt; sadece "yanlış okudun" → düzeltmeyi sor
      if (!state.page) return notice('Önce bir sayfanın fotoğrafını çekelim.');
      if (cmd.arg) return correctPage(cmd.arg);
      state.phase = 'correcting';
      return reply('Neyi yanlış okudum? Doğrusunu söyle. Ya da yeniden çekmek için ekrana dokun veya çek de.');
    case 'no':
      if (state.phase === 'explain') {
        state.phase = 'question';
        return reply('Tamam, burada duruyorum. Sormak istediğin bir şey varsa sorabilirsin.');
      }
      return state.page ? talk('free', raw) : notice('Önce bir sayfanın fotoğrafını çekelim.');
    case 'solve':
      if (!state.page) return notice('Önce sorunun fotoğrafını çekmelisin. Ekrana dokun.');
      state.phase = 'question';
      return talk('solve', cmd.arg === 'gaveUp'
        ? 'Çözemedim, cevabı söyler misin? (Öğrencinin söylediği: ' + raw + ')'
        : 'Bu soruyu adım adım çöz.');
    case 'ready':
      if (!state.page) return reply('Önce sorunun fotoğrafını çekelim. Ekrana dokun ya da çek de.');
      state.phase = 'awaitAnswer';
      return reply('Tamam, seni dinliyorum. Cevabını söyle.');
    case 'answer':
      if (!state.page) return notice('Önce sorunun fotoğrafını çekmelisin. Ekrana dokun.');
      if (!cmd.arg) { state.phase = 'awaitAnswer'; return reply('Tamam, cevabını söyle.'); }
      state.phase = 'question';
      return talk('check', 'Öğrencinin cevabı: ' + cmd.arg);
    case 'free':
    default:
      return talk('free', cmd.arg || raw);
  }
}

// ---------- Dinleme ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let loopRunning = false;
let emptyListens = 0;

function handsFreeOn() {
  return el.autoListen.checked && listener.supported && !speaker.muted;
}

/**
 * SÜREKLİ DİNLEME (eller serbest): asistan susunca mikrofon kendiliğinden açılır,
 * söylenen her şey işlenir, sonra tekrar dinlenir. Buton gerekmez.
 * Asistan konuşurken veya düşünürken mikrofon kapalıdır.
 */
async function listenLoop() {
  if (loopRunning || !handsFreeOn()) return;
  loopRunning = true;
  let fails = 0;
  try {
    while (handsFreeOn()) {
      if (speaker.speaking || state.busy || document.visibilityState !== 'visible') { await sleep(250); continue; }
      // Asistan sustuktan hemen sonra dinlemeye başlama: Android'de ses hoparlörden
      // tam bitmeden "bitti" denebiliyor ve mikrofon asistanın kendi sesini duyuyor (yankı).
      if (beepBeforeListen) { await sleep(800); if (speaker.speaking) continue; fb.listen(); beepBeforeListen = false; await sleep(200); }
      setStatus('Dinliyorum…');
      const t0 = Date.now();
      try {
        const text = await listener.listenOnce();
        fails = 0;
        if (text) { emptyListens = 0; await handleInput(text, { voice: true }); }
        else {
          if (++emptyListens % 10 === 0) diag('dinleme-bos', { sayi: emptyListens, ms: Date.now() - t0 });
          if (Date.now() - t0 < 800) await sleep(800); // çok hızlı bittiyse biraz bekle
        }
      } catch (err) {
        diag('dinleme-dongu-hata', { e: err.code, sayi: fails + 1 });
        if (err.code === 'not-allowed' || err.code === 'service-not-allowed') {
          el.autoListen.checked = false; saveSettings(); fb.error();
          await speaker.say((window.__androidApp ? 'Mikrofon izni verilmedi. Telefonun Ayarlar, Uygulamalar, Matematik Asistanı, İzinler bölümünden mikrofon iznini aç.' : 'Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofon iznini aç.') + ' O zamana kadar ekrandaki butonlar ve yazı kutusu kullanılabilir.');
          break;
        }
        if (++fails >= 5) {
          fb.error();
          await speaker.say(err.code === 'network'
            ? 'Ses tanıma için internet gerekiyor. Bağlantını kontrol et.'
            : 'Ses tanıma şu an çalışmıyor. Ekrana dokunup sayfayı yeniden açmayı dene.');
          break;
        }
        await sleep(1000 * fails);
      }
    }
  } finally {
    loopRunning = false;
  }
}

/** Sürekli dinleme kapalıyken Konuş butonu: bir kez dinler */
async function listenOnceManual() {
  if (state.busy) return notice('Bekle, hâlâ düşünüyorum.');
  if (!listener.supported) {
    el.input.focus();
    return notice('Bu tarayıcıda sesli komut çalışmıyor. Aşağıdaki kutuya yazabilir ya da klavyedeki mikrofonla söyleyebilirsin.');
  }
  speaker.stop();
  fb.listen();
  setStatus('Dinliyorum…');
  try {
    const text = await listener.listenOnce();
    if (text) await handleInput(text, { voice: true });
    else setStatus('Bir şey duymadım.');
  } catch (err) {
    fb.error();
    setStatus(err.code === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses tanıma çalışmadı. Tekrar dene ya da yaz.');
  }
}

function setRate(r) {
  speaker.rate = Math.round(r * 10) / 10;
  el.rate.value = speaker.rate;
  el.rateOut.textContent = speaker.rate.toFixed(1);
  saveSettings();
}

// ---------- Butonlar ----------
el.talk.addEventListener('click', () => {
  if (handsFreeOn()) { speaker.stop(); listenLoop(); return; } // zaten dinliyor; konuşuyorsa sustur
  if (listener.active) listener.stop(); else listenOnceManual();
});
el.repeat.addEventListener('click', () => handleInput('tekrar et'));
el.slow.addEventListener('click', () => handleInput('yavaş oku'));
el.yes.addEventListener('click', () => handleInput('evet'));
el.solve.addEventListener('click', () => handleInput('çöz'));
el.answer.addEventListener('click', () => handleInput('cevabım'));
el.newq.addEventListener('click', () => handleInput('yeni soru'));
el.stop.addEventListener('click', () => handleInput('dur'));
el.help.addEventListener('click', () => handleInput('yardım'));

el.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = el.input.value.trim();
  el.input.value = '';
  if (text) handleInput(text);
});

el.rate.addEventListener('input', () => setRate(Number(el.rate.value)));
el.rate.addEventListener('change', () => speaker.say('Okuma hızı bu şekilde.', { remember: false }));
el.autoListen.addEventListener('change', () => { saveSettings(); if (el.autoListen.checked) listenLoop(); else listener.stop(); });
el.srMode.addEventListener('change', (e) => {
  if (e.isTrusted) settings.srAuto = false; // kullanıcı elle değiştirdiyse otomatik algılama artık geri çevirmesin
  speaker.muted = el.srMode.checked;
  if (speaker.muted) { speaker.stop(); listener.stop(); }
  saveSettings();
  listenLoop();
});

// İnternet bağlantısı değişince haber ver
window.addEventListener('offline', () => { fb.error(); notice('İnternet bağlantısı kesildi.'); });
window.addEventListener('online', () => notice('İnternet bağlantısı geri geldi.'));

// Uygulama kodu sorunsuz yüklendi (index.html'deki açılma koruması bunu kontrol eder)
window.__appReady = true;

// Ekran okuyucu (TalkBack) algılama — Android uygulamasında.
// Açıksa uygulama kendi sesini kapatır, okumaları ekran okuyucu yapar (iki ses üst üste konuşmasın).
function ekranOkuyucuyaUy(acik) {
  if (acik && !el.srMode.checked) {
    settings.srAuto = true;
    el.srMode.checked = true; el.srMode.dispatchEvent(new Event('change'));
    // Hemen ardından gelen karşılama mesajı bunu ezmesin: bir sonraki cevabın başına eklenir
    srBildirim = 'Ekran okuyucunu algıladım, kendi sesimi kapattım. Okumaları ekran okuyucun yapacak. İstersen ayarlardan değiştirebilirsin.';
    el.srLive.textContent = srBildirim;
  } else if (!acik && el.srMode.checked && settings.srAuto) {
    settings.srAuto = false;
    el.srMode.checked = false; el.srMode.dispatchEvent(new Event('change'));
    speaker.say('Ekran okuyucu kapandı. Artık okumaları ben yapacağım.', { remember: false });
  }
}
if (typeof window.__ekranOkuyucuAcik === 'function') {
  const durum = window.__ekranOkuyucuAcik();
  if (durum !== null) ekranOkuyucuyaUy(durum);
}
window.addEventListener('ekranokuyucu', (e) => ekranOkuyucuyaUy(!!(e.detail && e.detail.on)));

// Android uygulamasında dokunma beklemeden başla (görme engelli öğrenci başlangıç ekranını bulmak zorunda kalmasın)
if (window.__androidApp) setTimeout(() => el.start.click(), 300);
