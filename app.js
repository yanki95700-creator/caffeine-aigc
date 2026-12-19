/* 咖啡因AIGC工作室 案例库 */
(() => {
'use strict';
const D = window.KFY, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const A = D.assets || null;                                   // 线上版把图片打进网页时用
const art = (kind, id) => A ? (A[kind] && A[kind][id]) || '' : `assets/${kind}/${id}.webp`;
const F = Object.fromEntries(D.films.map(f => [f.id, f]));
const C = Object.fromEntries(D.cats.map(c => [c.id, c]));
const order = D.films.map(f => f.id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const morph = (go, done) => { const vt = document.startViewTransition(go); vt.ready.catch(() => {}); vt.finished.catch(() => {}).then(done); };
const canMorph = () => document.startViewTransition && !calm.matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const phr = s => (String(s).match(/[^，。、：；]+[，。、：；]*/g) || [s]).map(x => `<span class="ph">${esc(x)}</span>`).join('');   // 中文按短句换行，不把一个词劈成两半
const clock = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const keep = { get(k) { try { return JSON.parse(localStorage.getItem('kfy:' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('kfy:' + k, JSON.stringify(v)); } catch (e) {} } };
const fileOf = f => f.src || (D.mode === 'file' && f.file ? 'videos/' + encodeURIComponent(f.file) : '');
const ico = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const setIco = (b, n) => b.querySelector('use').setAttribute('href', '#i-' + n);

/* ---------- 图片：本地直接读文件；线上版图片随网页陆续到，到一张挂一张 ---------- */
const waiting = new Map();
function bindArt(el, kind, id, put) {
  const u = art(kind, id);
  if (u) put(u); else { const k = kind + id; waiting.set(k, [...(waiting.get(k) || []), put]); }
}
window.KFY_ART = (kind, id, uri) => { (A[kind] = A[kind] || {})[id] = uri; const k = kind + id; (waiting.get(k) || []).forEach(f => f(uri)); waiting.delete(k); };

$$('[data-ph]').forEach(p => p.innerHTML = phr(p.textContent.replace(/\d+(?= 个 AI)/, D.films.length)));

/* ---------- 首屏：彩条 -> 画面 ---------- */
$('#bars').innerHTML = D.cats.map((c, i) => {
  const n = D.films.filter(f => f.cat === c.id).length;
  return `<a class="bar${i ? '' : ' on'}" href="#c-${c.id}" style="--c:${c.color};--x:${c.hero.x}%;--y:${c.hero.y}%"><span class="pic"><img alt="" decoding="async" draggable="false"></span><span class="tag"><b>${c.name}</b><i>${n} 个案例</i></span></a>`;
}).join('');
const t0 = performance.now();
$$('.bar').forEach((b, i) => {
  const img = b.querySelector('img');
  bindArt(img, 'bars', D.cats[i].id, u => { img.src = u; (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => setTimeout(() => b.classList.add('lit'), calm.matches ? 0 : Math.max(0, 520 - (performance.now() - t0)) + i * 95)); });
  const on = () => { $$('.bar.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); };
  b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && on()); b.addEventListener('focus', on);
});

/* ---------- 题材章节 ---------- */
const processButton = f => `<button class="show-process" type="button" data-process="${f.id}" aria-label="查看制作过程 · ${esc(f.title)}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="3" width="6" height="6" rx="1"/><rect x="16" y="15" width="6" height="6" rx="1"/><path d="M8 12h2c4 0 1-6 6-6M10 12c4 0 1 6 6 6"/></svg>查看制作过程</button>`;
const tile = (id, cls = '') => { const f = F[id], r = f.crop ? f.crop[0] / f.crop[1] : f.ratio;
  return `<div class="work-card ${cls}" style="--r:${r.toFixed(3)}"><a class="tile" href="#f${id}" data-id="${id}"><span class="fr"><img alt="《${esc(f.title)}》画面" decoding="async" draggable="false"></span><span class="dna" title=""></span><span class="cap"><b>${esc(f.title)}</b><time>${clock(f.dur)}</time></span></a>${processButton(f)}</div>`; };
function row(s) {
  let m;
  if ((m = s.match(/^(\d+)>(\d+)$/))) return `<div class="row pin">${tile(m[1], 'l')}${tile(m[2])}</div>`;
  if ((m = s.match(/^(\d+)<(\d+)$/))) return `<div class="row pin up">${tile(m[1])}${tile(m[2], 'l')}</div>`;
  if ((m = s.match(/^(\d+)\|(\d+),(\d+)$/))) return `<div class="duo tall">${tile(m[1])}<div class="col">${tile(m[2])}${tile(m[3])}</div></div>`;
  if ((m = s.match(/^(\d+)\+(\d+),(\d+)$/))) return `<div class="duo wide">${tile(m[1])}<div class="col">${tile(m[2])}${tile(m[3])}</div></div>`;
  return `<div class="row">${s.trim().split(/\s+/).map(i => tile(i)).join('')}</div>`;
}
$('#works').innerHTML = D.cats.map(c => {
  const bleed = c.rows.filter(r => r.endsWith('!')), rest = c.rows.filter(r => !r.endsWith('!'));
  return `<section class="chapwrap" id="c-${c.id}" style="--c:${c.color}" aria-labelledby="h-${c.id}"><div class="chap"><div class="side"><h2 id="h-${c.id}">${c.name}</h2><p>${phr(c.desc)}</p></div><div class="rows">${rest.map(row).join('')}</div></div>${bleed.map(r => `<div class="bleed">${tile(r.slice(0, -1))}</div>`).join('')}</section>`;
}).join('');
/* 封面提前一屏取，走进视线再从色带里揭开 */
const got = new Map();
const fetchStill = t => { if (!got.has(t)) got.set(t, new Promise(done => { const img = t.querySelector('img'); img.onload = img.onerror = done; bindArt(img, 'stills', t.dataset.id, u => { img.src = u; if (img.complete) done(); }); })); return got.get(t); };
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); fetchStill(e.target); } }), { rootMargin: '120% 0px' });
const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { reveal.unobserve(e.target); fetchStill(e.target).then(() => requestAnimationFrame(() => e.target.classList.add('in'))); } }), { threshold: .08 });
$$('.tile').forEach(t => { bindArt(t, 'color', t.dataset.id, u => t.style.setProperty('--k', `url("${u}")`)); near.observe(t); reveal.observe(t); });

/* ---------- 导航 ---------- */
$('#cats').innerHTML = D.cats.map(c => `<a href="#c-${c.id}" style="--c:${c.color}">${c.name}</a>`).join('');
new IntersectionObserver(([e]) => $('#nav').classList.toggle('solid', !e.isIntersecting)).observe($('#sky'));   // 一往下滚，导航就有底色，不和大标题叠在一起
new IntersectionObserver(([e]) => $('#nav').classList.toggle('past', !e.isIntersecting), { rootMargin: '-70px 0px 0px' }).observe($('.hero h1'));
const spy = new IntersectionObserver(es => es.forEach(e => {
  const a = $(`#cats a[href="#${e.target.id}"]`); if (!a) return;
  if (e.isIntersecting) { $$('#cats a[aria-current]').forEach(x => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); const box = $('#cats'); if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: a.offsetLeft - 60, behavior: 'smooth' }); }
  else a.removeAttribute('aria-current');
}), { rootMargin: '-30% 0px -65%' });
$$('.chapwrap').forEach(s => spy.observe(s));

/* 透明视频。浏览器无法还原 Alpha、限制自动播放或暂停视频时，使用同源循环动图。 */
const brands = $$('.brand');
function brandLoop(brand, light) {
  const path = 'assets/brand/intro-' + (light ? 'light' : 'dark');
  const fallback = brand.querySelector('img');
  if (fallback.getAttribute('src') !== path + '.webp') fallback.src = path + '.webp';
  // 网络较慢时，视频从动图已经播放到的位置接上，避免开头连续打字两次。
  let started = fallback.complete ? performance.now() : null;
  fallback.onload = () => { started = performance.now(); };
  brand.classList.remove('playing');
  brand.querySelector('video')?.remove();
  const loop = document.createElement('video');
  if (!loop.canPlayType('video/webm; codecs="vp9"')) return;
  loop.muted = loop.defaultMuted = loop.loop = loop.autoplay = loop.playsInline = true;
  loop.disablePictureInPicture = true;
  loop.setAttribute('aria-hidden', 'true');
  const useImage = () => {
    if (brand.contains(loop)) brand.classList.remove('playing');
  };
  loop.onpause = loop.onwaiting = loop.onerror = useImage;
  let firstPlay = true;
  loop.onplaying = () => {
    if (!brand.contains(loop)) return;
    try {
      const sample = document.createElement('canvas');
      sample.width = sample.height = 1;
      const ctx = sample.getContext('2d');
      ctx.drawImage(loop,0,0,1,1,0,0,1,1);
      if (ctx.getImageData(0,0,1,1).data[3] < 10) {
        if (firstPlay && started !== null && loop.duration > 0) {
          firstPlay = false;
          const elapsed = ((performance.now() - started) / 1000) % loop.duration;
          if (Math.abs(elapsed - loop.currentTime) > 0.12) {
            loop.currentTime = elapsed;
            return;
          }
        }
        brand.classList.add('playing');
        return;
      }
    } catch {}
    loop.pause();
    loop.remove();
  };
  brand.append(loop);
  loop.src = path + '.webm';
  loop.play().catch(useImage);
}
const lamp = $('#lights');
function lights(on, save) {
  const go = () => { document.documentElement.dataset.lights = on ? 'on' : 'off'; brands.forEach(brand => brandLoop(brand, on)); lamp.querySelector('span').textContent = on ? '关灯' : '开灯'; setIco(lamp, on ? 'off' : 'on'); lamp.setAttribute('aria-pressed', on); $('meta[name=theme-color]').content = on ? '#e6e9e4' : '#131615'; };
  if (save) { try { localStorage.setItem('kfy:lights', on ? 'on' : 'off'); } catch (e) {} }
  save && canMorph() ? morph(go) : go();
}
lights(document.documentElement.dataset.lights === 'on');
lamp.onclick = () => lights(document.documentElement.dataset.lights !== 'on', true);

/* ---------- 案例库列表 ---------- */
const longest = Math.max(...D.films.map(f => f.dur));
function list(sort) {
  const ids = sort === 'dur' ? [...order].sort((a, b) => F[b].dur - F[a].dur) : order;
  $('#lines').innerHTML = ids.map(id => `<li><a class="ln" href="#f${id}" data-id="${id}" style="view-transition-name:ln${id}"><b>${esc(F[id].title)}</b><span class="trk"><i style="--w:${(F[id].dur / longest * 100).toFixed(2)}%"></i></span><time>${clock(F[id].dur)}</time></a></li>`).join('');
  $$('.ln').forEach(l => bindArt(l, 'color', l.dataset.id, u => l.style.setProperty('--k', `url("${u}")`)));
}
list('cat');
$$('.sort button').forEach(b => b.onclick = () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  const go = () => { $$('.sort button').forEach(x => x.setAttribute('aria-pressed', x === b)); list(b.dataset.sort); };
  canMorph() ? morph(go) : go();
});

/* ---------- 指到色带：时间 + 那一刻的画面 ---------- */
const pl = $('#pl');
const tip = $('#tip'), tipPic = tip.querySelector('.tip-pic'), tipTime = tip.querySelector('time');
const tipHome = () => { const h = document.fullscreenElement || (pl.open ? pl : document.body); if (tip.parentNode !== h) h.append(tip); };   // 弹层和全屏会盖住外面的东西，小预览要跟进去
function showTip(f, p, x, y) {
  tipHome();
  const s = art('scrub', f.id); tip.classList.toggle('bare', !s);
  if (s) { const k = Math.min(99, Math.floor(p * 100)); const r = f.crop ? f.crop[0] / f.crop[1] : f.ratio; tipPic.style.cssText = `--r:${r};width:${r < 1 ? 118 : 208}px;background-image:url("${s}");background-position:${k % 10 / 9 * 100}% ${Math.floor(k / 10) / 9 * 100}%`; }
  tipTime.textContent = clock(p * f.dur); tip.classList.add('show');
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)))}px,${Math.round(y - h - 10)}px)`;
}
const hideTip = () => tip.classList.remove('show');
const partOf = (el, x) => { const b = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - b.left) / b.width)); };
const band = t => { const l = t.closest && t.closest('.ln'); return (l && l.querySelector('.trk i')) || (t.closest && t.closest('.dna')) || null; };
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || $('#pl').open) return;
  const b = band(e.target); if (!b) return hideTip();
  const r = b.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right) return hideTip();
  showTip(F[b.closest('[data-id]').dataset.id], partOf(b, e.clientX), e.clientX, r.top);
}, { passive: true });
document.addEventListener('pointerleave', hideTip);
addEventListener('blur', hideTip);

/* ---------- 有本地视频时，鼠标停在封面上，画面从那一帧动起来 ---------- */
let live = null, liveTimer = 0;
const stopLive = () => { clearTimeout(liveTimer); if (live) { const v = live; live = null; v.classList.remove('live'); setTimeout(() => { v.removeAttribute('src'); v.load(); v.remove(); }, 380); } };
$$('.tile').forEach(t => {
  const f = F[t.dataset.id], src = fileOf(f); if (!src) return;
  t.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse' || !mouse.matches || calm.matches || navigator.connection?.saveData) return; stopLive();
    liveTimer = setTimeout(() => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('webkit-playsinline', ''); v.preload = 'auto'; v.src = src + '#t=' + f.still; v.onplaying = () => v.classList.add('live'); t.querySelector('.fr').append(v); live = v; v.play().catch(() => {}); }, 550);
  });
  t.addEventListener('pointerleave', stopLive);
});

/* ---------- 放映 ---------- */
const box = $('#box'), screen = $('#screen'), scrub = $('#scrub'), toast = $('#toast');
const seen = keep.get('seen') || {};
let cur = null, vid = null, came = null, pushed = false, toastTimer = 0, idleTimer = 0;
const here = () => location.pathname + location.search;

function say(html, ms = 5200) { toast.innerHTML = html; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), ms); }
function fill(f) {
  const c = C[f.cat];
  const r = f.frame || f.ratio; pl.style.setProperty('--r', r); pl.style.setProperty('--c', c.color);
  screen.classList.toggle('port', r < 1);
  bindArt(scrub, 'color', f.id, u => cur === f && scrub.style.setProperty('--k', `url("${u}")`));
  bindArt($('#amb'), 'stills', f.id, u => cur === f && $('#amb').style.setProperty('--amb', `url("${u}")`));
  $('#pl-t').textContent = f.title; $('#pl-by').textContent = f.ep === '单集' ? c.name : c.name + '，' + f.ep;
  $('#info').innerHTML = `<p>${esc(f.plot)}</p><p class="sub">${esc(f.point)}${f.tip ? `<br>${esc(f.tip)}。` : ''}</p>${f.by ? `<p class="sub by">${esc(f.by)}</p>` : ''}`;
  $('#info').insertAdjacentHTML('beforeend', processButton(f));
  $('.pl-top .show-process')?.remove();
  $('#pl-x').insertAdjacentHTML('beforebegin', processButton(f));
  $('#c-dur').textContent = clock(f.dur); mark(0);
}
function mark(t) {
  const p = cur ? Math.min(1, t / cur.dur) : 0; scrub.style.setProperty('--p', (p * 100).toFixed(3) + '%');
  $('#c-now').textContent = clock(t); scrub.setAttribute('aria-valuenow', Math.round(p * 100)); scrub.setAttribute('aria-valuetext', clock(t));
}
function poster(f) { const i = new Image(); i.className = 'still'; i.alt = ''; bindArt(i, 'stills', f.id, u => i.src = u); if (f.crop) i.style.objectFit = 'contain'; return i; }

function load(f, t) {
  unload(); cur = f; fill(f);
  own(f, fileOf(f), t, poster(f));
}
function own(f, src, t, still) {
  const v = vid = document.createElement('video'); v.playsInline = true; v.setAttribute('webkit-playsinline', ''); v.preload = 'auto'; v.src = src; v.volume = keep.get('vol') ?? 1; v.muted = !!keep.get('mute'); v.playbackRate = rate;
  screen.replaceChildren(v, still);
  const back = t == null ? seen[f.id] : 0, from = t != null ? t : back > 12 && back < f.dur - 20 ? back : 0;
  if (from) v.currentTime = from; mark(from);
  if (t == null && from) { say(`从 ${clock(from)} 接着放<button type="button">从头看</button>`); toast.querySelector('button').onclick = () => { v.currentTime = 0; v.play(); toast.classList.remove('show'); }; }
  const start = document.createElement('button');
  start.className = 'start-film';
  start.type = 'button';
  start.setAttribute('aria-label', '播放视频');
  start.innerHTML = ico('play');
  start.hidden = true;
  screen.append(start);
  start.onclick = () => v.play().catch(() => {});
  v.onplaying = () => { start.hidden = true; still.classList.add('off'); };
  v.onseeked = () => still.classList.add('off');
  v.onplay = v.onpause = () => { setIco($('#c-play'), v.paused ? 'play' : 'pause'); $('#c-play').setAttribute('aria-label', v.paused ? '播放' : '暂停'); awake(); };
  v.ontimeupdate = () => { if (vid !== v) return; if (!dragging) mark(v.currentTime); if (v.currentTime > 5) { seen[f.id] = Math.floor(v.currentTime); } };
  v.onvolumechange = () => { setIco($('#c-mute'), v.muted || !v.volume ? 'mute' : 'vol'); const x = v.muted ? 0 : v.volume; $('#c-vol').value = x; $('#c-vol').style.setProperty('--v', x * 100 + '%'); keep.set('vol', v.volume); keep.set('mute', v.muted); }; v.onvolumechange();
  v.onclick = () => v.paused ? v.play() : v.pause(); v.ondblclick = full;
  v.onended = () => { delete seen[f.id]; keep.set('seen', seen); const n = F[step(1)];
    const m = msg(`<h3>下一个案例《${esc(n.title)}》</h3><div><button type="button" class="btn">看下一个案例</button><button type="button" class="btn alt">重看</button></div>`);
    const [a, b] = m.querySelectorAll('button'); a.onclick = () => swap(1); b.onclick = () => { m.remove(); v.currentTime = 0; v.play(); }; a.focus(); };
  v.onerror = () => {
    if (vid !== v) return;
    const pos = v.currentTime || from;
    const m = msg('<h3>视频加载失败</h3><button type="button" class="btn">重新加载</button>');
    m.querySelector('button').onclick = () => load(f, pos);
  };
  v.play().catch(e => {
    if (vid === v && e.name === 'NotAllowedError') {
      start.hidden = false;
      setIco($('#c-play'), 'play');
      $('#c-play').setAttribute('aria-label','播放');
    }
  });
}
function msg(html) { screen.querySelectorAll('.msg').forEach(x => x.remove()); const m = document.createElement('div'); m.className = 'msg'; m.innerHTML = html; screen.append(m); return m; }
function unload() { toast.classList.remove('show'); if (vid) { const v = vid; vid = null; v.onerror = v.ontimeupdate = v.onpause = null; v.pause(); v.removeAttribute('src'); v.load(); keep.set('seen', seen); } screen.replaceChildren(); }
const step = d => order[(order.indexOf(cur.id) + d + order.length) % order.length];
function swap(d) { const f = F[step(d)]; load(f); came = null; try { history.replaceState({ film: f.id }, '', here() + '#f' + f.id); } catch (e) {} }

/* 开场和收场：封面长成画面，画面缩回封面 */
function open(id, t, from) {
  const f = F[id]; if (!f || pl.open) return; hideTip(); stopLive(); came = from || null;
  const go = () => { pl.showModal(); load(f, t); pl.scrollTop = 0; $('#pl-x').focus({ preventScroll: true }); };
  const shot = from && from.querySelector('.fr');
  if (mouse.matches && canMorph() && shot) {
    shot.style.viewTransitionName = 'film';
    morph(() => { shot.style.viewTransitionName = ''; go(); screen.style.viewTransitionName = 'film'; }, () => screen.style.viewTransitionName = '');
  } else go();
  try { if (location.hash !== '#f' + id) { history.pushState({ film: id }, '', here() + '#f' + id); pushed = true; } } catch (e) {}
}
function shut(viaBack) {
  if (!pl.open) return; if (document.fullscreenElement) document.exitFullscreen();
  const back = cur && $(`.tile[data-id="${cur.id}"]`), b = back && back.querySelector('.fr').getBoundingClientRect(), vis = b && b.bottom > 80 && b.top < innerHeight - 40;
  const go = () => { hideTip(); document.body.append(tip); unload(); pl.close(); };
  if (mouse.matches && canMorph() && vis && came) {
    const shot = back.querySelector('.fr'); screen.style.viewTransitionName = 'film';
    morph(() => { screen.style.viewTransitionName = ''; go(); shot.style.viewTransitionName = 'film'; }, () => shot.style.viewTransitionName = '');
  } else go();
  if (!viaBack) { try { pushed ? history.back() : history.replaceState(null, '', here()); } catch (e) {} } pushed = false;
  if (came) came.focus({ preventScroll: true });
}
const board = window.makeBoard(F, () => {
  hideTip(); stopLive();
  const playing = vid && !vid.paused ? vid : null;
  playing?.pause();
  return () => { if (playing && playing === vid) playing.play().catch(() => {}); };
});
addEventListener('popstate', e => {
  if (board.navigate(e.state)) return;
  const m = location.hash.match(/^#f(\d+)$/); if (!m) shut(true); else if (!pl.open) open(m[1]); });
pl.addEventListener('cancel', e => { e.preventDefault(); shut(); });
$('#pl-x').onclick = () => shut();

/* 全站点击：片子 -> 放映；站内锚点 -> 平滑滚动（线上平台会改写相对链接，所以自己接管） */
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault();
  const id = a.dataset.id;
  if (id) { const b = e.detail ? band(e.target) : null; let t; if (b && (b.matches('.dna') || e.target.closest('.trk'))) { const r = b.getBoundingClientRect(); if (e.clientX <= r.right) t = partOf(b, e.clientX) * F[id].dur; } return open(id, t, a.classList.contains('tile') ? a : null); }
  const to = document.getElementById(a.getAttribute('href').slice(1)); if (to) to.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
});
$('#shuffle').onclick = () => { const left = order.filter(i => i !== (keep.get('last') || '')); const id = left[Math.floor(Math.random() * left.length)]; keep.set('last', id); open(id); };

/* ---------- 控制条 ---------- */
let rate = 1, dragging = false, wasPlaying = false, want = null;
const RATES = [1, 1.25, 1.5, 2, .5, .75];
const jump = d => { if (vid) { vid.currentTime = Math.max(0, Math.min(cur.dur - .2, vid.currentTime + d)); mark(vid.currentTime); awake(); } };
$('#c-play').onclick = () => vid && (vid.paused ? vid.play() : vid.pause());
$('#c-back').onclick = () => jump(-10); $('#c-fwd').onclick = () => jump(10);
$('#c-prev').onclick = () => swap(-1); $('#c-next').onclick = () => swap(1);
$('#c-rate').onclick = () => { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; $('#c-rate').textContent = rate + 'x'; if (vid) vid.playbackRate = rate; };
$('#c-mute').onclick = () => { if (vid) { vid.muted = !vid.muted; if (!vid.muted && !vid.volume) vid.volume = .6; } };
$('#c-vol').oninput = e => { if (vid) { vid.volume = +e.target.value; vid.muted = !+e.target.value; } };
$('#c-pip').hidden = !document.pictureInPictureEnabled;
$('#c-pip').onclick = () => vid && (document.pictureInPictureElement ? document.exitPictureInPicture() : vid.requestPictureInPicture().catch(() => say('这个浏览器不让开小窗')));
function full() {
  if (document.fullscreenElement) return document.exitFullscreen();
  const native = () => { if (vid?.webkitEnterFullscreen) vid.webkitEnterFullscreen(); };
  if (box.requestFullscreen && document.fullscreenEnabled) box.requestFullscreen().catch(native); else native();
}
$('#c-full').onclick = full;
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; setIco($('#c-full'), on ? 'min' : 'max'); $('#c-full').setAttribute('aria-label', on ? '退出全屏' : '全屏'); awake(); });
function awake() { box.classList.remove('idle'); clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (document.fullscreenElement && vid && !vid.paused && !dragging) { box.classList.add('idle'); hideTip(); } }, 2400); }
box.addEventListener('pointermove', awake);

/* 进度条：按住拖，画面跟着走；松手从那里接着放 */
const pump = () => { if (vid && want != null && !vid.seeking) { vid.currentTime = want; want = null; } };
function at(e) { const p = partOf(scrub, e.clientX); showTip(cur, p, e.clientX, scrub.getBoundingClientRect().top); return p * cur.dur; }
scrub.addEventListener('pointerdown', e => {
  if (e.button || !cur) return; e.preventDefault(); scrub.setPointerCapture(e.pointerId); scrub.focus({ preventScroll: true }); dragging = true; scrub.classList.add('drag');
  const t = at(e); mark(t); if (vid) { wasPlaying = !vid.paused; vid.pause(); want = t; pump(); vid.addEventListener('seeked', pump); screen.querySelectorAll('.msg').forEach(x => x.remove()); }
});
scrub.addEventListener('pointermove', e => { if (!cur) return; if (dragging) { const t = at(e); mark(t); if (vid) { want = t; pump(); } } else if (e.pointerType === 'mouse') at(e); });
scrub.addEventListener('pointerenter', e => { if (mouse.matches && cur && !dragging && e.pointerType === 'mouse') at(e); });   // 放映层打开时鼠标正好停在进度条上，也要给预览
const drop = e => {
  if (!dragging) return; dragging = false; scrub.classList.remove('drag'); if (e.pointerType !== 'mouse') hideTip();
  const t = Math.min(partOf(scrub, e.clientX) * cur.dur, cur.dur - .3);
  if (vid) { vid.removeEventListener('seeked', pump); want = null; vid.currentTime = t; mark(t); if (wasPlaying || vid.ended) vid.play().catch(() => {}); }
};
scrub.addEventListener('pointerup', drop); scrub.addEventListener('pointercancel', drop);
scrub.addEventListener('pointerleave', () => dragging || hideTip());

pl.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(), inVol = e.target.id === 'c-vol', btn = e.target.closest('button,a');
  if (k === 'n') swap(1); else if (k === 'p') swap(-1);
  else if (!vid) return;
  else if (k === ' ' && btn && btn.id !== 'pl-x') return;
  else if (k === ' ' || k === 'k') vid.paused ? vid.play() : vid.pause();
  else if (k === 'arrowleft' && !inVol) jump(-5); else if (k === 'arrowright' && !inVol) jump(5); else if (k === 'j') jump(-10); else if (k === 'l') jump(10);
  else if (k === 'arrowup' && !inVol) { vid.muted = false; vid.volume = Math.min(1, vid.volume + .1); } else if (k === 'arrowdown' && !inVol) vid.volume = Math.max(0, vid.volume - .1);
  else if (k === 'm') $('#c-mute').click(); else if (k === 'f') full();
  else if (/^\d$/.test(k)) { vid.currentTime = cur.dur * +k / 10; mark(vid.currentTime); } else return;
  e.preventDefault();
});
addEventListener('pagehide', () => keep.set('seen', seen));

/* 直接打开某一支的链接（网址#f13）；或某个题材 */
const m = location.hash.match(/^#f(\d+)$/);
if (m && F[m[1]]) open(m[1]); else if (location.hash.length > 1) { const to = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (to) requestAnimationFrame(() => to.scrollIntoView()); }
})();
