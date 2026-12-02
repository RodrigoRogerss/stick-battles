(function(){
const M={"app/engines/stickvid/fighters/archer.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = q => q * q * (3 - 2 * q);
const HOOD = '#2f7a3a', WOOD = '#8a5a2b', SHAFT = '#e8d3a8', TIP = '#cfd7ea', FLETCH = '#e8433f', GLOW = '#b6ffb0';

function blob(c, fn, fill, lw = 5) { c.beginPath(); fn(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke() }

function arrow(c, x, y, ang, len, charged) {
  const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx, bx = x - dx * len, by = y - dy * len;
  c.save(); c.lineCap = 'round';
  if (charged) { c.shadowColor = '#6fdc6f'; c.shadowBlur = 22 }
  c.beginPath(); c.moveTo(bx, by); c.lineTo(x, y); c.strokeStyle = NAVY; c.lineWidth = 8; c.stroke(); c.strokeStyle = charged ? GLOW : SHAFT; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(x + dx * 16, y + dy * 16); c.lineTo(x + px * 7, y + py * 7); c.lineTo(x - px * 7, y - py * 7); c.closePath(); c.fillStyle = charged ? '#eaffe6' : TIP; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.stroke();
  c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + dx * 14 + px * 8, by + dy * 14 + py * 8); c.lineTo(bx + dx * 20, by + dy * 20); c.lineTo(bx + dx * 14 - px * 8, by + dy * 14 - py * 8); c.closePath(); c.fillStyle = FLETCH; c.fill(); c.lineWidth = 2; c.strokeStyle = NAVY; c.stroke();
  c.restore();
}

function loose(G, o, charged) {
  const R = o.R;
  G.proj.push({ owner: o, x: o.x + o.face * 70, y: o.y - 118, vx: o.face * (charged ? R.chgSpd : R.arrowSpd), checked: false, t: 0, react: 270, hitR: 22, parryCol: SHAFT, parryN: 12, charged, dmg: charged ? R.chgDmg : R.arrowDmg });
  G.ev.push([charged ? 'chgloose' : 'loose', G.t]);
  if (charged) G.fx.push({ k: 'ring', x: o.x + o.face * 70, y: o.y - 118, t: 0, dur: .3, col: '#6fdc6f', R: 60 });
}

module.exports = {
  id: 'archer', name: 'Robyn', title: 'The Archer', color: '#6fdc6f', dark: '#3f9c3f', ultName: 'Arrow Rain', bannerTxt: 'ARROW RAIN!', dodgeWord: 'arrows',
  RULE: { hp: 200, ultTime: 15, arrowDmg: 6, arrowSpd: 1200, shotCd: 1.0, aimT: 0.3, chgDmg: 11, chgSpd: 1550, chgCd: 6, chgAim: 0.6, hopCd: 2.8, rainDur: 3.2, rainEvery: 0.11, rainDmg: 2.5, rainR: 42, archerSpd: 255 },
  init(G, o) { o.s.rainT = 0; o.s.rainNext = 0; o.s.rain = []; o.s.stuck = []; o.s.volley = []; o.s.chg = false; o.s.aimDur = 0.42 },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { if (o.s.aiming) { o.s.aiming = false; o.cdA = Math.min(o.cdA, 0.2); if (o.s.chg) o.cdC = Math.min(o.cdC, 0.5) } o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'aim') {
      o.vx = 0; o.stT -= dt; o.face = dir;
      if (o.s.chg && G.fr() < 0.5) G.parts.push({ x: o.x + o.face * (50 + G.fr() * 30), y: o.y - 118 + (G.fr() - .5) * 30, vx: 0, vy: -40, t: .3, col: '#6fdc6f', s: 3 + G.fr() * 3, g: 0 });
      if (o.stT <= 0) { o.s.aiming = false; loose(G, o, o.s.chg); o.st = 'loose'; o.stT = 0.2 }
      return;
    }
    if (o.st === 'loose') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'ultaim') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.3) {
        o.fired = true; G.ev.push(['volley', G.t]);
        for (let i = 0; i < 9; i++) o.s.volley.push({ x: o.x + o.face * 40, y: o.y - 150, vx: o.face * (120 + G.fr() * 220), vy: -1500 - G.fr() * 300, t: 0 });
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && !e.hidden && o.grounded) {
      o.ult = 0; o.st = 'ultaim'; o.stT = 0.8; o.fired = false; o.vx = 0; o.s.rainT = R.rainDur; o.s.rainNext = 0.75;
      C.banner(G, o, 'ARROW RAIN!'); G.ev.push(['ult_archer', G.t]); return;
    }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 135 && o.cdB <= 0 && o.grounded && !e.hidden) {
      o.cdB = R.hopCd;
      if (wallBehind) C.jump(o, dir * 560, -1080); else C.jump(o, -dir * 430, -900);
      C.pop(G, o.x, o.y - 200, 'HOP!', '#b6ffb0', 28); G.ev.push(['jump', G.t]); return;
    }
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 480 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.archerSpd } else if (ad > 760) { o.st = 'walk'; o.vx = dir * R.archerSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 110 && !e.hidden) {
      const chg = o.cdC <= 0; o.s.chg = chg; if (chg) o.cdC = R.chgCd;
      o.st = 'aim'; o.stT = chg ? R.chgAim : R.aimT; o.s.aimDur = o.stT; o.s.aiming = true; o.cdA = R.shotCd + G.r() * 0.3; o.vx = 0; G.ev.push([chg ? 'chgdraw' : 'draw', G.t]);
    }
  },
  projTrail(G, o, f) { if (f.charged && G.fr() < 0.8) G.parts.push({ x: f.x - Math.sign(f.vx) * 30, y: f.y + (G.fr() - .5) * 10, vx: -f.vx * 0.05, vy: 0, t: .25, col: '#6fdc6f', s: 3 + G.fr() * 3, g: 0 }) },
  projHit(G, o, tg, f) {
    const dir = Math.sign(f.vx);
    if (f.charged) { G.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0, dur: .35, col: '#6fdc6f', R: 90 }); C.hurt(G, tg, f.dmg, dir, 650, 380, '#6fdc6f', o); C.pop(G, tg.x, tg.y - 235, 'KNOCKBACK!', '#b6ffb0', 30); G.ev.push(['chghit', G.t]) }
    else { C.burst(G, f.x, f.y, SHAFT, 8, 200); C.hurt(G, tg, f.dmg, dir, 160, 0, '#6fdc6f', o); G.ev.push(['arrowhit', G.t]) }
  },
  projWall(G, o, f) {
    if (f.x < 6 || f.x > C.W - 6) { f.dead = true; const x = Math.max(6, Math.min(C.W - 6, f.x)); C.burst(G, x, f.y, SHAFT, 6, 140); o.s.stuck.push({ x, y: f.y, ang: f.vx > 0 ? 0 : Math.PI, t: 0, wall: true }) }
  },
  update(G, o, n, dt) {
    const s = o.s, R = o.R, W = C.W, GY = C.GY;
    if (s.rainT > 0 && !G.over) {
      s.rainT -= dt; s.rainNext -= dt;
      if (s.rainNext <= 0) {
        s.rainNext = R.rainEvery;
        const x = Math.max(30, Math.min(W - 30, n.x + n.vx * 0.4 + (G.r() - .5) * 300));
        s.rain.push({ x, ty: C.floorY(G, x, n.y), t: 0, dur: 0.5, sx: (G.fr() - .5) * 160 });
      }
    }
    for (const a of s.rain) {
      a.t += dt;
      if (a.t >= a.dur && !a.done) {
        a.done = true; const fy = a.ty; C.burst(G, a.x, fy - 4, '#9aa3c7', 4, 90, 40); G.ev.push(['thud', G.t]);
        s.stuck.push({ x: a.x, y: fy - 4, ang: Math.atan2(GY + 76, -a.sx), t: 0 });
        if (!G.over && !n.hidden && Math.abs(n.x - a.x) < R.rainR && n.y > fy - 200 && n.y < fy + 30) C.hurt(G, n, R.rainDmg, Math.sign(n.x - a.x) || 1, 90, 0, '#6fdc6f', o);
      }
    }
    s.rain = s.rain.filter(a => !a.done);
    for (const v of s.volley) { v.t += dt; v.x += v.vx * dt; v.y += v.vy * dt }
    s.volley = s.volley.filter(v => v.t < 0.6);
    for (const a of s.stuck) a.t += dt;
    s.stuck = s.stuck.filter(a => a.t < 1.4);
  },
  canCharge(G, o) { return o.s.rainT <= 0 && o.st !== 'ultaim' },
  pose(P, o) {
    const st = o.st;
    if (st === 'idle' || st === 'recover') { P.af = [1.0, 0.5]; P.ab = [0.3, 0.6] }
    if (st === 'walk') { P.af = [1.0 + Math.sin(o.anim * 9) * 0.08, 0.5] }
    if (st === 'aim') {
      const q = sm(cl(1 - o.stT / (o.s.aimDur || 0.42)));
      P.af = [1.57, 0]; P.ab = [lerp(1.5, -1.45, q), lerp(0.05, 3.0, q)]; P.L = o.s.chg ? -0.08 : 0; P.lf = [0.45, 0.15]; P.lb = [-0.45, 0.15];
    }
    if (st === 'loose') { const q = sm(cl(1 - o.stT / 0.2)); P.af = [1.57, 0]; P.ab = [lerp(-1.95, 0.6, q), lerp(2.25, 0.6, q)]; P.L = -0.06; P.lf = [0.45, 0.15]; P.lb = [-0.45, 0.15] }
    if (st === 'ultaim') { const q = sm(cl(1 - (o.stT - 0.3) / 0.5)); P.af = [2.55, 0]; P.ab = o.stT > 0.3 ? [lerp(1.5, 0.15, q), lerp(0.05, 2.6, q)] : [-0.6, 2.3]; P.L = -0.18; P.head = -0.25; P.lf = [0.5, 0.15]; P.lb = [-0.5, 0.15] }
    if (st === 'air') { P.af = [1.4, 0.3] }
  },
  drawBody(c, o, k, layer) {
    if (layer !== 'back') return;
    const { neck, hip } = k, mx = (hip.x + neck.x) / 2 - 14, my = (hip.y + neck.y) / 2 - 6;
    c.save(); c.translate(mx, my); c.rotate(-0.35);
    for (const dx of [-5, 0, 5]) { c.beginPath(); c.moveTo(dx, -28); c.lineTo(dx, -40); c.strokeStyle = NAVY; c.lineWidth = 5; c.stroke(); c.fillStyle = FLETCH; c.fillRect(dx - 3, -46, 6, 9) }
    blob(c, () => { c.roundRect(-10, -30, 20, 52, 6) }, '#7a4a22', 4);
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k;
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    blob(c, () => { c.moveTo(-22, -4); c.quadraticCurveTo(-22, -30, 4, -30); c.quadraticCurveTo(26, -28, 30, -10); c.lineTo(-22, -4) }, HOOD);
    c.strokeStyle = FLETCH; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -26); c.quadraticCurveTo(-30, -50 + Math.sin(o.anim * 5) * 3, -40, -46); c.stroke();
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    const { af, ab, dir } = k, h = af[2], d = dir(af[3]), px = -d.y, py = d.x;
    const st = o.st, drawn = st === 'aim' || (st === 'ultaim' && o.stT > 0.3);
    const t1 = { x: h.x + px * 55, y: h.y + py * 55 }, t2 = { x: h.x - px * 55, y: h.y - py * 55 };
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(t1.x, t1.y); c.quadraticCurveTo(h.x + d.x * 40, h.y + d.y * 40, t2.x, t2.y); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = WOOD; c.lineWidth = 6; c.stroke();
    const hb = ab[2], sp = drawn ? hb : { x: h.x - d.x * 6, y: h.y - d.y * 6 };
    c.beginPath(); c.moveTo(t1.x, t1.y); c.lineTo(sp.x, sp.y); c.lineTo(t2.x, t2.y); c.strokeStyle = '#eeeeee'; c.lineWidth = 2.5; c.stroke();
    if (drawn) {
      const ang = Math.atan2(d.y, d.x), tip = { x: h.x + d.x * 28, y: h.y + d.y * 28 }, len = Math.hypot(tip.x - hb.x, tip.y - hb.y);
      const chg = st === 'aim' && o.s.chg;
      if (chg) { const r = 18 + Math.sin(o.anim * 30) * 3, g = c.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, r * 2); g.addColorStop(0, 'rgba(234,255,230,1)'); g.addColorStop(0.4, 'rgba(111,220,111,.8)'); g.addColorStop(1, 'rgba(63,156,63,0)'); c.fillStyle = g; c.beginPath(); c.arc(tip.x, tip.y, r * 2, 0, 6.28); c.fill() }
      arrow(c, tip.x, tip.y, ang, Math.max(20, len), chg);
    }
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (s.rainT > 0) { const k = Math.min(1, (o.R.rainDur - s.rainT) / 0.4, s.rainT / 0.4); c.fillStyle = `rgba(20,60,30,${0.32 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    for (const a of o.s.rain) { const k = a.t / a.dur; c.save(); c.globalAlpha = 0.3 + 0.5 * k; c.beginPath(); c.ellipse(a.x, a.ty || C.GY, 12 + 16 * k, 5, 0, 0, 6.28); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); c.restore() }
  },
  drawBehind(c, G, o) {
    for (const a of o.s.stuck) {
      c.save(); c.globalAlpha = a.t > 1.1 ? 1 - (a.t - 1.1) / 0.3 : 1;
      if (a.wall) arrow(c, a.x, a.y, a.ang, 46, false);
      else { const ang = a.ang; arrow(c, a.x + Math.cos(ang) * 8, a.y + Math.sin(ang) * 8, ang, 46, false) }
      c.restore();
    }
  },
  drawProj(c, G, o, f) {
    const ang = f.vx > 0 ? 0 : Math.PI;
    if (f.charged) { c.save(); c.globalAlpha = 0.45; c.strokeStyle = '#6fdc6f'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x - Math.sign(f.vx) * 120, f.y); c.lineTo(f.x, f.y); c.stroke(); c.restore() }
    arrow(c, f.x, f.y, ang, 56, f.charged);
  },
  drawFront(c, G, o) {
    for (const v of o.s.volley) { c.save(); c.globalAlpha = 1 - v.t / 0.6; arrow(c, v.x, v.y, Math.atan2(v.vy, v.vx), 46, false); c.restore() }
    for (const a of o.s.rain) {
      const k = a.t / a.dur, x0 = a.x + a.sx, y0 = -80, x = lerp(x0, a.x, k), y = lerp(y0, (a.ty || C.GY) - 4, k * k);
      const vx = a.x - x0, vy = ((a.ty || C.GY) - 4 - y0) * 2 * k + 1, ang = Math.atan2(vy, vx);
      arrow(c, x, y, ang, 46, false);
    }
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Arrow: ' + R.arrowDmg + ' dmg · longest range', 'Charged Arrow: ' + R.chgDmg + ' dmg + knockback', o.s.rainT > 0 ? 'ARROW RAIN! ' + R.rainDmg + ' dmg each' : 'Arrow Rain in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/core.js":function(module,exports,require,__dirname){const path = require('path');
const fs = require('fs');

const W = 1000, H = 820, GY = 740, GR = 2300, DT = 1 / 120;

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

const MODS = {};
let loaded = false;
function loadMods() {
  const dir = path.join(__dirname, 'fighters');
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.js')) continue;
    const m = require(path.join(dir, f));
    MODS[m.id] = m;
  }
}
function mod(id) {
  if (!loaded) { loaded = true; loadMods() }
  const m = MODS[id];
  if (!m) throw new Error('Lutador desconhecido: ' + id + ' (existem: ' + Object.keys(MODS).join(', ') + ')');
  return m;
}
function allMods() { mod(Object.keys(MODS)[0] || 'gun'); return MODS }

function rule(m, params) {
  const r = JSON.parse(JSON.stringify(m.RULE || {}));
  for (const [k, v] of Object.entries(m.RULE || {})) if (typeof v === 'function') r[k] = v;
  if (params) for (const k of Object.keys(params)) if (typeof r[k] !== 'function') r[k] = params[k];
  return r;
}

const ARENAS = {
  castle: { W: 1400, H: 1150, GY: 1060, spawn: [430, 970], plats: [{ x0: 455, x1: 945, y: 780 }], boxes: [{ x: 250, w: 120, h: 120, hp: 5 }, { x: 1150, w: 120, h: 120, hp: 5 }] }
};
ARENAS.castle2 = Object.assign({}, ARENAS.castle, { v: 2 });
ARENAS.castle3 = Object.assign({}, ARENAS.castle, { v: 3 });

function setArena(name) {
  const A = name ? ARENAS[name] : null;
  if (name && !A) throw new Error('Arena desconhecida: ' + name);
  E.W = A ? A.W : W; E.H = A ? A.H : H; E.GY = A ? A.GY : GY;
  return A;
}

function floorY(G, x, y) {
  let best = G.GY;
  if (!G.arena) return best;
  for (const p of G.plats) if (x >= p.x0 && x <= p.x1 && p.y >= y - 2 && p.y < best) best = p.y;
  for (const b of G.boxes) if (!b.dead && Math.abs(x - b.x) <= b.w / 2 && b.top >= y - 2 && b.top < best) best = b.top;
  return best;
}

function mk(cfg, x, face, side) {
  const m = mod(cfg.id), R = rule(m, cfg.params);
  const hp = R.hp || 200;
  return {
    id: cfg.id, mod: m, R, side, name: cfg.name || m.name, col: cfg.color || m.color, dark: cfg.dark || m.dark || m.color,
    ultName: cfg.ultName || m.ultName, dmgMul: cfg.dmgMul || 1, key: cfg.key, crown: !!cfg.crown, flag: cfg.flag || null,
    x, y: E.GY, vx: 0, vy: 0, face, hp, maxHp: hp, st: 'idle', stT: 0, anim: 0, cdA: 1, cdB: 0, cdC: 0, ult: 0, flash: 0, combo: 0,
    hitDone: false, fired: false, grounded: true, hidden: false, s: {}
  };
}

function makeGame(seed, cfgA, cfgB, arena) {
  const A = setArena(arena), sp = A ? A.spawn : [260, 740];
  const G = {
    p: mk(cfgA, sp[0], 1, 0), n: mk(cfgB, sp[1], -1, 1), t: 0, proj: [], parts: [], texts: [], fx: [], banners: [],
    shake: 0, over: false, win: null, ev: [], frz: 0, frzBy: null, r: rng(seed), fr: rng(seed * 31 + 7), W: E.W, H: E.H, GY: E.GY
  };
  if (A) { G.arena = arena; G.av = A.v || 1; G.plats = A.plats.map(p => ({ ...p })); G.boxes = A.boxes.map(b => ({ ...b, top: A.GY - b.h, maxHp: b.hp })) }
  G.p.foe = G.n; G.n.foe = G.p;
  for (const o of [G.p, G.n]) if (o.mod.init) o.mod.init(G, o, o.foe);
  return G;
}

function burst(G, x, y, col, n = 10, sp = 200, up = 0) {
  for (let i = 0; i < n; i++) { const a = G.fr() * 6.283, v = sp * (.3 + G.fr()); G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, t: .4 + G.fr() * .35, col, s: 3 + G.fr() * 4, g: 0 }) }
}
function pop(G, x, y, txt, col, size = 34) { G.texts.push({ x: x + (G.fr() - .5) * 20, y, txt, col, size, t: 1 }) }
const fmtDmg = a => Number.isInteger(a) ? String(a) : (Math.round(a * 10) / 10).toString();

function hurt(G, o, amt, dir, kbx, kby, col, src) {
  if (G.over || o.hidden) return 0;
  if (src && src !== o && src.dmgMul && src.dmgMul !== 1) amt = Math.max(1, Math.round(amt * src.dmgMul));
  if (o.mod.incoming) { amt = o.mod.incoming(G, o, amt, src, { dir, kbx, kby, col }); if (!(amt > 0)) return 0 }
  o.hp = Math.max(0, o.hp - amt); o.flash = .12; G.shake = Math.min(16, G.shake + amt * 1.1);
  pop(G, o.x, o.y - 185, '-' + fmtDmg(amt), '#fff', amt >= 7 ? 44 : 36); burst(G, o.x, o.y - 90, col || o.col, 12 + amt, 260);
  G.ev.push(['hit', G.t, amt]);
  if (o.st !== 'ult' && !(o.mod.superArmor && o.mod.superArmor(G, o))) { o.st = 'hurt'; o.stT = amt >= 7 ? 0.34 : 0.22; o.vx = dir * kbx; o.face = -dir; if (kby) { o.vy = -kby; o.grounded = false; o.y -= 1 } }
  if (src && src !== o && src.mod.onDealt) src.mod.onDealt(G, src, o, amt);
  if (o.hp <= 0) {
    G.over = true; G.win = o.foe; o.st = 'ko'; o.vx = dir * 520; o.vy = -620; o.grounded = false; o.y -= 1; G.ev.push(['ko', G.t]);
    burst(G, o.x, o.y - 90, o.col, 50, 420); G.shake = 24; G.koT = G.t;
  }
  return amt;
}

function jump(o, vx, vy = -980) { o.vy = vy; o.vx = vx; o.grounded = false; o.y -= 1; o.st = 'air' }

const DAMP = ['hurt', 'ko', 'idle', 'win', 'recover'];
function phys(G, o, dt) {
  if (G.arena) return physArena(G, o, dt);
  if (!o.grounded) o.vy += GR * dt; o.x += o.vx * dt; o.y += o.vy * dt;
  if (o.y >= GY) { o.y = GY; o.vy = 0; if (!o.grounded) { o.grounded = true; if (o.st === 'air') o.st = 'idle'; if (o.st !== 'ko') burst(G, o.x, GY, '#9aa3c7', 5, 90, 60) } }
  if (o.x < 40) { o.x = 40; o.vx = Math.max(0, o.vx) } if (o.x > W - 40) { o.x = W - 40; o.vx = Math.min(0, o.vx) }
  if (o.grounded && (DAMP.includes(o.st) || (o.mod.dampStates && o.mod.dampStates.includes(o.st)))) o.vx *= Math.pow(0.002, dt);
  o.flash -= dt; o.anim += dt;
}

function physArena(G, o, dt) {
  const px = o.x, py = o.y, GYa = G.GY, Wa = G.W;
  if (o.drop > 0) o.drop -= dt;
  if (o.grounded && floorY(G, o.x, o.y) > o.y + 2) { o.grounded = false; if (o.st === 'run' || o.st === 'idle') o.st = 'air' }
  if (!o.grounded) o.vy += GR * dt; o.x += o.vx * dt; o.y += o.vy * dt;
  let pushed = false;
  for (const b of G.boxes) {
    if (b.dead) continue; const hw = b.w / 2 + 16;
    if (o.y > b.top + 3 && Math.abs(o.x - b.x) < hw && !(G.av >= 2 && py <= b.top + 0.5)) { if (px <= b.x) { o.x = b.x - hw; if (o.grounded) o.vx = Math.min(0, o.vx) } else { o.x = b.x + hw; if (o.grounded) o.vx = Math.max(0, o.vx) } pushed = true }
  }
  o.pushT = pushed ? (o.pushT || 0) + dt : 0;
  if (!o.grounded && o.vy >= 0) {
    let land = o.y >= GYa ? GYa : null;
    if (!(o.drop > 0)) for (const p of G.plats) if (o.x >= p.x0 && o.x <= p.x1 && py <= p.y + 0.5 && o.y >= p.y && (land === null || p.y < land)) land = p.y;
    for (const b of G.boxes) if (!b.dead && Math.abs(o.x - b.x) <= b.w / 2 + 6 && py <= b.top + 0.5 && o.y >= b.top && (land === null || b.top < land)) land = b.top;
    if (land !== null) { o.y = land; o.vy = 0; o.grounded = true; if (o.st === 'air') o.st = 'idle'; if (o.st !== 'ko') burst(G, o.x, land, '#9aa3c7', 5, 90, 60) }
  } else if (o.grounded) o.vy = 0;
  if (o.y > GYa) { o.y = GYa; o.vy = 0 }
  if (o.x < 40) { o.x = 40; o.vx = Math.max(0, o.vx) } if (o.x > Wa - 40) { o.x = Wa - 40; o.vx = Math.min(0, o.vx) }
  if (o.grounded && (DAMP.includes(o.st) || (o.mod.dampStates && o.mod.dampStates.includes(o.st)))) o.vx *= Math.pow(0.002, dt);
  o.flash -= dt; o.anim += dt;
}

const FREE = ['idle', 'run', 'walk'];
function platOf(G, x, y) { for (const p of G.plats) if (Math.abs(p.y - y) < 3 && x >= p.x0 - 60 && x <= p.x1 + 60) return p; return null }
function nav(G, o, e, dt) {
  if (!o.grounded || o.hidden || (o.mod.noNav && o.mod.noNav(G, o))) { o.lowT = 0; return false }
  if (!FREE.includes(o.st) && !(o.pushT > 0.6 && !['hurt', 'ko', 'ult'].includes(o.st))) { o.lowT = 0; return false }
  const spd = o.mod.navSpd || 380;
  if (o.pushT > 0.1) {
    const b = G.boxes.find(b => !b.dead && Math.abs(o.x - b.x) < b.w / 2 + 30);
    if (b && G.av >= 2) {
      o.pushT = 0;
      if (G.t < (o.hopT || 0)) return false;
      o.hopT = G.t + 2.5;
      const d = Math.sign(b.x - o.x) || o.face; o.face = d; jump(o, (b.x - o.x) / 0.7, -980); G.ev.push(['jump', G.t]); return true;
    }
    if (b) { const d = Math.sign(b.x - o.x) || o.face; o.pushT = 0; o.face = d; jump(o, d * 300, -980); G.ev.push(['jump', G.t]); return true }
  }
  if (e.hidden || e.st === 'ko') return false;
  const fo = floorY(G, o.x, o.y), fe = floorY(G, e.x, e.y);
  if (fe < fo - 150) {
    o.lowT = 0;
    const p = platOf(G, e.x, fe) || G.plats.reduce((a, q) => Math.abs((q.x0 + q.x1) / 2 - e.x) < Math.abs((a.x0 + a.x1) / 2 - e.x) ? q : a);
    const a0 = p.x0 + 40, a1 = p.x1 - 40;
    if (o.x >= a0 && o.x <= a1) { const d = Math.sign(e.x - o.x) || o.face; o.face = d; jump(o, d * Math.min(260, Math.abs(e.x - o.x) * 1.2), -1280); G.ev.push(['jump', G.t]); return true }
    const tx = Math.max(a0, Math.min(a1, o.x)), d = Math.sign(tx - o.x) || 1; o.face = d; o.vx = d * spd; o.st = 'run'; return true;
  }
  if (fe > fo + 150) {
    o.lowT = (o.lowT || 0) + dt;
    if (o.lowT > 0.9 && platOf(G, o.x, o.y)) { o.lowT = 0; o.drop = 0.3; o.grounded = false; o.y += 2; o.vy = 60; o.st = 'air'; return true }
    return false;
  }
  o.lowT = 0;
  if (fo === G.GY && fe === G.GY && Math.abs(e.x - o.x) > 160 && G.r() < dt * 0.2) {
    const p = G.plats.find(q => o.x >= q.x0 + 40 && o.x <= q.x1 - 40);
    if (p) { const d = Math.sign(e.x - o.x) || o.face; o.face = d; jump(o, d * 120, -1280); G.ev.push(['jump', G.t]); return true }
  }
  return false;
}

function projBoxes(G, f) {
  if (f.hook || f.rocket) return false;
  for (const b of G.boxes) {
    if (b.dead || Math.abs(f.x - b.x) > b.w / 2 || f.y < b.top || f.y > G.GY) continue;
    f.dead = true; b.hp--; b.hit = 0.15; burst(G, f.x, f.y, '#c8925a', 8, 200); G.ev.push(['wood', G.t]);
    if (b.hp <= 0) { b.dead = true; burst(G, b.x, b.top + b.h / 2, '#c8925a', 40, 420, 160); burst(G, b.x, b.top + b.h / 2, '#7a4f2a', 20, 300, 120); G.shake = Math.min(16, G.shake + 6); G.ev.push(['crate', G.t]) }
    return true;
  }
  return false;
}

function frozen(G, o) { return G.frz > 0 && G.frzBy && G.frzBy !== o }

function step(G) {
  const dt = DT, p = G.p, n = G.n; G.t += dt;
  for (const o of [p, n]) { o.cdA -= dt; o.cdB -= dt; o.cdC -= dt }
  if (G.frz > 0) G.frz -= dt;
  if (!G.over) {
    for (const o of [p, n]) {
      if (frozen(G, o)) { if (o.st !== 'hurt' && o.st !== 'ko') { o.vx = 0; if (o.grounded && o.st !== 'air') o.st = 'idle' } }
      else if (!(G.arena && nav(G, o, o.foe, dt))) o.mod.ai(G, o, o.foe, dt);
    }
  } else for (const o of [p, n]) if (o === G.win && o.grounded && o.st !== 'ult') { if (o.st !== 'win') { o.st = 'win'; o.stT = 0; o.hidden = false } o.vx = 0 }
  for (const o of [p, n]) phys(G, o, dt);
  for (const f of G.proj) {
    const own = f.owner, tg = own.foe;
    f.x += f.vx * dt; f.t += dt;
    if (G.arena && projBoxes(G, f)) continue;
    if (own.mod.projTrail) own.mod.projTrail(G, own, f);
    const toward = Math.sign(f.vx) === Math.sign(tg.x - f.x), dist = Math.abs(tg.x - f.x);
    if (!G.over && toward && dist < (f.react || 0) && !f.checked && !(G.frz > 0)) { f.checked = true; if (tg.mod.react) tg.mod.react(G, tg, f) }
    if (f.parried && dist < 60) { f.dead = true; if (tg.mod.onParry) tg.mod.onParry(G, tg, f); continue }
    if (!G.over && !tg.hidden && dist < f.hitR && f.y > tg.y - (f.top || 160) && f.y < tg.y) {
      if (tg.mod.blockProj && tg.mod.blockProj(G, tg, f)) { f.dead = true; continue }
      f.dead = true; own.mod.projHit(G, own, tg, f); continue;
    }
    if (own.mod.projWall) own.mod.projWall(G, own, f);
    else if (f.x < 0 || f.x > W) f.dead = true;
  }
  G.proj = G.proj.filter(f => !f.dead);
  for (const o of [p, n]) if (o.mod.update) o.mod.update(G, o, o.foe, dt);
  if (!G.over) for (const o of [p, n]) {
    if (frozen(G, o)) continue;
    if (o.mod.canCharge && !o.mod.canCharge(G, o)) continue;
    o.ult = Math.min(1, o.ult + dt / (o.R.ultTime || 15));
  }
}

function fx(G, dt) {
  for (const q of G.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .95; q.vy = q.vy * .95 + 300 * dt * (q.line ? 0 : 1); q.t -= dt }
  G.parts = G.parts.filter(q => q.t > 0);
  for (const t of G.texts) { t.y -= 55 * dt; t.t -= dt } G.texts = G.texts.filter(t => t.t > 0);
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.dur);
  for (const b of G.banners) b.t += dt; G.banners = G.banners.filter(b => b.t < 1.6);
  G.shake *= Math.pow(.015, dt);
  if (G.arena) for (const b of G.boxes) if (b.hit > 0) b.hit -= dt;
}

function banner(G, o, txt) { G.banners.push({ side: o.side, txt: txt || (o.ultName.toUpperCase() + '!'), t: 0 }) }

function simulate(seed, a, b, maxT = 200, arena) {
  const G = makeGame(seed, a, b, arena);
  let lc = 0, lead = null;
  while (!G.over && G.t < maxT) {
    step(G); G.parts.length = 0; G.texts.length = 0; G.fx.length = 0; G.banners.length = 0;
    const l = G.p.hp > G.n.hp ? 'p' : 'n'; if (l !== lead) { lc++; lead = l }
  }
  return { seed, over: G.over, winner: G.win ? G.win.side : null, hp: G.win ? G.win.hp : 0, t: G.t, swaps: lc };
}

const E = module.exports = { W, H, GY, GR, DT, rng, MODS, mod, allMods, mk, makeGame, step, fx, burst, pop, hurt, jump, phys, banner, simulate, frozen, floorY, ARENAS, setArena };

},
"app/engines/stickvid/fighters/bomber.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const GRV = 2000, HAT = '#ffc531', BOMB = '#2b2f3f', SPARK = '#ffd84a', LIME = '#8fbf3f';

function lob(x0, y0, tx, vy, gy) { const h = (gy === undefined ? C.GY : gy) - 9 - y0, T = (-vy + Math.sqrt(Math.max(1, vy * vy + 2 * GRV * h))) / GRV; return { vx: (tx - x0) / T, T } }

function lead(o, e, R, ad) { const L = e.vx * (Math.sign(e.vx) === -o.face && Math.abs(e.vx) > 300 && e.grounded && e.st !== 'hurt' ? R.lead : 0.35); return Math.sign(L) === -o.face ? -o.face * Math.min(Math.abs(L), Math.max(0, ad - 60)) : L }

function px(n) { return Math.max(110, Math.min(C.W - 110, n.x)) }

function blast(G, o, x, y, R, dmg, big) {
  const R0 = o.R;
  const n = o.foe;
  G.fx.push({ k: 'ring', x, y, t: 0, dur: big ? .7 : .4, col: big ? '#fff3c4' : '#ffb347', R: R * 1.1 }); G.fx.push({ k: 'ring', x, y, t: 0, dur: big ? .5 : .3, col: '#ff5a1f', R: R * 0.7 });
  C.burst(G, x, y, '#ffcf4a', big ? 70 : 24, big ? 900 : 440, big ? 400 : 200); C.burst(G, x, y, '#6b6f80', big ? 40 : 12, big ? 500 : 240, 260);
  G.shake = Math.max(G.shake, big ? 30 : Math.min(16, G.shake + 6));
  if (G.over || !n || n.hidden || n.st === 'ko') return false;
  const dx = n.x - x, d = Math.hypot(dx, (n.y - 70) - y); if (d >= R) return false;
  const amt = big ? Math.round(lerp(dmg, dmg * 0.5, cl((d - R * 0.5) / (R * 0.5)))) : dmg;
  return C.hurt(G, n, amt, Math.sign(dx) || o.face, big ? 620 : R0.kbx, big ? 900 : R0.kby, '#ffb347', o) > 0;
}

module.exports = {
  id: 'bomber', name: 'Boomer', title: 'The Demolitionist', color: '#8fbf3f', dark: '#5c8424', ultName: 'Mega Bomb', bannerTxt: 'MEGA BOMB!', dodgeWord: 'bombs',
  powers: ['Lobs grenades that explode on a fuse', 'Plants land mines and kicks foes away', 'MEGA BOMB: 3... 2... 1... BOOM'],
  showcase: 'toss', showcaseT: 0.21, hatLift: 28,
  dampStates: ['toss', 'plant', 'kick', 'ultthrow'],
  RULE: { hp: 214, ultTime: 15, nadeDmg: 5.4, nadeCd: 0.85, nadeR: 118, fuse: 1.0, tossT: 0.32, mineDmg: 11, mineCd: 2.5, mineArm: 0.6, mineMax: 2, kickDmg: 5, kickCd: 1.2, megaDmg: 17, megaR: 240, megaFuse: 3.4, walkSpd: 250, runSpd: 380, hopCd: 2.5, lead: 0.8, farD: 600, kbx: 450, kby: 800 },
  init(G, o) { const s = o.s; s.nades = []; s.mines = []; s.mega = null; s.cloud = null; s.flashT = 0; s.tick = 0 },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'toss') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.2) {
        o.fired = true; const x0 = o.x + o.face * 30, y0 = o.y - 165, tx = cl(e.x + lead(o, e, R, ad) + (G.r() - .5) * 60, 30, W - 30), vy = -(620 + Math.min(ad, 700) * 0.45), fy = C.floorY(G, tx, e.y), L = lob(x0, y0, tx, vy, fy);
        s.nades.push({ x: x0, y: y0, vx: L.vx, vy, fuse: R.fuse, b: 0, rest: 0, rot: 0, ty: G.av >= 3 ? fy : 0 }); G.ev.push(['toss', G.t]);
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'plant') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.15) { o.fired = true; s.mines.push({ x: cl(o.x - o.face * 18, 40, W - 40), y: o.y, t: 0, armed: 0 }); G.ev.push(['mineset', G.t]); C.burst(G, o.x, o.y, '#9aa3c7', 6, 120, 60) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'kick') {
      o.vx = 0; o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.15) {
        o.hitDone = true; G.ev.push(['swing', G.t]);
        if (ad < 120 && dy < 150 && !e.hidden) { C.hurt(G, e, R.kickDmg, o.face, 820, 420, LIME, o); C.pop(G, px(e), e.y - 230, 'SHOVE!', LIME, 28) }
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'ultthrow') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.3) {
        o.fired = true; const x0 = o.x + o.face * 20, y0 = o.y - 200, tx = cl(e.x + e.vx * 0.5 + (G.r() - .5) * 80, 60, W - 60), vy = -1050, fy = C.floorY(G, tx, e.y), L = lob(x0, y0, tx, vy, fy);
        s.mega = { x: x0, y: y0, vx: L.vx, vy, fuse: R.megaFuse, land: 0, rot: 0, ty: G.av >= 3 ? fy : 0 }; s.tick = 4; G.ev.push(['megathrow', G.t]);
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (s.mega) {
      const side = Math.sign(o.x - s.mega.x) || -dir; let spot = s.mega.x + side * (R.megaR + 50); if (spot < 50 || spot > W - 50) spot = s.mega.x - side * (R.megaR + 50);
      spot = cl(spot, 50, W - 50); const go = spot - o.x;
      if (Math.abs(go) <= 20 && ad < 105 && dy < 140 && o.cdB <= 0 && o.grounded && !e.hidden) { o.st = 'kick'; o.stT = 0.24; o.hitDone = false; o.cdB = R.kickCd * 0.6; return }
      if (Math.abs(go) > 20) { o.st = 'flee'; o.vx = Math.sign(go) * R.runSpd; o.face = Math.sign(go) } else { o.st = 'idle'; o.vx = 0 }
      return;
    }
    if (o.ult >= 1) o.ultWait = (o.ultWait || 0) + dt; else o.ultWait = 0;
    if (o.ult >= 1 && o.grounded && !e.hidden && e.st !== 'ko' && (ad > 170 || o.ultWait > 2.5)) {
      o.ult = 0; o.ultWait = 0; o.st = 'ultthrow'; o.stT = 0.7; o.fired = false; o.vx = 0; C.banner(G, o, 'MEGA BOMB!'); G.ev.push(['ult_bomber', G.t]); return;
    }
    if (ad < 100 && dy < 140 && o.cdB <= 0 && o.grounded && !e.hidden) { o.st = 'kick'; o.stT = 0.24; o.hitDone = false; o.cdB = R.kickCd; return }
    const near = s.mines.some(m => Math.abs(m.x - o.x) < 90);
    if (ad < 380 && ad > 90 && o.cdC <= 0 && o.grounded && s.mines.length < R.mineMax && !near && Math.sign(e.vx) === -dir && G.r() < dt * 3) { o.st = 'plant'; o.stT = 0.4; o.fired = false; o.cdC = R.mineCd; o.vx = 0; return }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    s.hopT = (s.hopT || 0) - dt;
    if (ad < 150 && !wallBehind && s.hopT <= 0 && o.grounded && G.r() < dt * 5) { s.hopT = R.hopCd; C.jump(o, -dir * 560, -820); G.ev.push(['jump', G.t]); return }
    if (ad < 280 && wallBehind && G.r() < dt * 6 && o.grounded) { C.jump(o, dir * 620, -1060); G.ev.push(['jump', G.t]); return }
    if (ad < 320 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.walkSpd } else if (ad > R.farD) { o.st = 'walk'; o.vx = dir * R.walkSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && !e.hidden && o.grounded) { o.st = 'toss'; o.stT = R.tossT; o.fired = false; o.cdA = R.nadeCd + G.r() * 0.5; o.vx = 0 }
  },
  update(G, o, n, dt) {
    const s = o.s, R = o.R, W = C.W, GY = C.GY;
    if (s.flashT > 0) s.flashT -= dt;
    if (s.flashT > 0) s.flashT -= dt;
    if (s.cloud) { s.cloud.t += dt; if (s.cloud.t > 2.4) s.cloud = null }
    for (const g of s.nades) {
      g.fuse -= dt;
      if (!g.rest) {
        const py = g.y; g.vy += GRV * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.rot += g.vx * dt * 0.04;
        if (g.x < 20) { g.x = 20; g.vx = Math.abs(g.vx) * 0.6 } if (g.x > W - 20) { g.x = W - 20; g.vx = -Math.abs(g.vx) * 0.6 }
        const gy = g.vy > 0 ? C.floorY(G, g.x, Math.max(py + 9, g.ty || 0)) : GY;
        if (g.y >= gy - 9) { g.y = gy - 9; if (!g.b) { g.b = 1; g.vy = -Math.abs(g.vy) * 0.35; g.vx *= 0.3; C.burst(G, g.x, gy, '#9aa3c7', 4, 90, 50); G.ev.push(['clink', G.t]) } else { g.rest = 1; g.vy = 0 } }
      } else { g.x = cl(g.x + g.vx * dt, 20, W - 20); g.vx *= Math.pow(0.004, dt); g.rot += g.vx * dt * 0.04; if (G.arena && C.floorY(G, g.x, g.y + 9) > g.y + 11) { g.rest = 0; g.b = 1; g.vy = 0 } }
      if (g.fuse <= 0) { g.dead = true; G.ev.push(['nade', G.t]); if (blast(G, o, g.x, g.y, R.nadeR, R.nadeDmg, false)) C.pop(G, px(n), n.y - 235, 'BOOM!', '#ffb347', 30) }
    }
    s.nades = s.nades.filter(g => !g.dead);
    for (const m of s.mines) {
      m.t += dt; if (!m.armed && m.t >= R.mineArm) { m.armed = 1; G.ev.push(['beep', G.t]) }
      if (m.armed && !G.over && !n.hidden && n.st !== 'ko' && Math.abs(n.x - m.x) < 40 && n.y > m.y - 40 && n.y < m.y + 30) {
        m.dead = true; G.ev.push(['nade', G.t]); if (blast(G, o, m.x, m.y - 20, 95, R.mineDmg, false)) C.pop(G, px(n), n.y - 235, 'MINE!', '#ff3b30', 32);
      }
    }
    s.mines = s.mines.filter(m => !m.dead);
    const M = s.mega;
    if (M) {
      M.fuse -= dt;
      const tk = Math.ceil(M.fuse); if (tk < s.tick && tk >= 1 && tk <= 3) { s.tick = tk; G.ev.push(['tick', G.t]) }
      if (!M.land) {
        const py = M.y; M.vy += GRV * dt; M.x += M.vx * dt; M.y += M.vy * dt; M.rot += M.vx * dt * 0.01;
        if (M.x < 50) { M.x = 50; M.vx = 0 } if (M.x > W - 50) { M.x = W - 50; M.vx = 0 }
        const my = M.vy > 0 ? C.floorY(G, M.x, Math.max(py + 38, M.ty || 0)) : GY;
        if (M.y >= my - 38) { M.y = my - 38; M.gy = my; M.land = 1; M.vx = 0; M.vy = 0; C.burst(G, M.x, my, '#9aa3c7', 14, 200, 80); G.shake = Math.min(16, G.shake + 6); G.ev.push(['slam', G.t]) }
      }
      if (M.fuse <= 0) {
        s.mega = null; s.flashT = 0.45; s.cloud = { x: M.x, y: M.gy || GY, t: 0 }; G.ev.push(['megaboom', G.t]);
        if (blast(G, o, M.x, M.y, R.megaR, R.megaDmg, true)) C.pop(G, px(n), n.y - 260, 'KABOOM!', '#ffcf3f', 44);
      }
    }
  },
  superArmor(G, o) { return o.st === 'ultthrow' },
  canCharge(G, o) { return !o.s.mega && o.st !== 'ultthrow' },
  pose(P, o) {
    const st = o.st, t = o.anim || 0;
    if (st === 'idle') { P.af = [0.9, 1.3]; P.ab = [0.3, 0.6] }
    if (st === 'walk') { P.af = [0.9 + Math.sin(t * 9) * 0.15, 1.3] }
    if (st === 'toss') {
      const T = (o.R && o.R.tossT) || 0.32, w = cl((T - o.stT) / (T - 0.2));
      if (w < 1) { P.af = [lerp(0.9, 3.7, w), lerp(1.3, 0.9, w)]; P.L = lerp(0.05, -0.2, w); P.ab = [lerp(0.3, 1.5, w), 0.2] }
      else { const q = cl((0.2 - o.stT) / 0.1); P.af = [lerp(3.7, 1.6, q), lerp(0.9, 0, q)]; P.L = lerp(-0.2, 0.25, q); P.ab = [lerp(1.5, -0.5, q), 0.5] }
      P.lf = [0.55, 0.25]; P.lb = [-0.45, 0.2];
    }
    if (st === 'plant') { const k = cl(1 - o.stT / 0.4), q = Math.sin(k * Math.PI); P.L = 0.15 + 0.55 * q; P.bob = 16 * q; P.lf = [0.9 * q + 0.3, 1.6 * q + 0.2]; P.lb = [-0.2, 1.2 * q + 0.2]; P.af = [0.4, 0.3]; P.ab = [0.2, 0.5] }
    if (st === 'kick') { const k = cl(1 - o.stT / 0.24); if (k < 0.37) { P.lf = [lerp(0.25, -0.4, k / 0.45), 1.4]; P.L = 0.1 } else { P.lf = [1.75, 0.05]; P.L = -0.3 } P.lb = [-0.15, 0.15]; P.af = [-0.6, 0.6]; P.ab = [-0.9, 0.5] }
    if (st === 'ultthrow') { const k = cl(1 - o.stT / 0.7); if (k < 0.57) { P.af = [3.0, 0.35]; P.ab = [2.8, 0.45]; P.L = -0.15; P.bob = Math.sin(t * 30) * 2 } else { const q = cl((k - 0.57) / 0.2); P.af = [lerp(3.0, 1.5, q), 0]; P.ab = [lerp(2.8, 1.3, q), 0.1]; P.L = lerp(-0.15, 0.3, q) } P.lf = [0.5, 0.2]; P.lb = [-0.5, 0.2] }
    if (st === 'flee') {
      const ph = t * 15, s = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
      P.lf = [0.95 * s, 0.3 + 1.1 * Math.max(0, Math.sin(ph - 1.2))]; P.lb = [0.95 * s2, 0.3 + 1.1 * Math.max(0, Math.sin(ph + Math.PI - 1.2))]; P.L = 0.38; P.bob = -Math.abs(Math.cos(ph)) * 7;
      P.af = [2.7 + 0.3 * s, 0.4]; P.ab = [2.5 + 0.3 * s2, 0.4];
    }
    if (st === 'win') { P.af = [3.05, 0]; P.ab = [2.4, 0.4] }
  },
  drawHeadBack(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineWidth = 4; c.strokeStyle = NAVY;
    c.beginPath(); c.moveTo(-17, -2); c.lineTo(17, -2); c.stroke(); c.strokeStyle = '#3a3f52'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, -2); c.lineTo(18, -2); c.stroke(); c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = NAVY;
    c.beginPath(); c.arc(0, -8, 21, Math.PI, 0); c.closePath(); c.fillStyle = HAT; c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-27, -10, 54, 7, 3); c.fill(); c.stroke();
    c.fillStyle = '#e9a514'; c.fillRect(-3, -28, 6, 18); c.beginPath(); c.moveTo(-3, -28); c.lineTo(3, -28); c.stroke();
    for (const gx of [4, 15]) { c.beginPath(); c.arc(gx, -14 + (gx === 15 ? 1 : 0), 5.5, 0, 6.28); c.fillStyle = '#9fe6ff'; c.fill(); c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(gx - 2, -16, 1.6, 0, 6.28); c.fill() }
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    const { hip, sh } = k, a = { x: sh.x + 8, y: sh.y - 2 }, b = { x: hip.x - 10, y: hip.y + 4 };
    c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#7a5530'; c.lineWidth = 6; c.stroke();
    for (const q of [0.25, 0.5, 0.75]) { const x = lerp(a.x, b.x, q), y = lerp(a.y, b.y, q); c.beginPath(); c.arc(x + 4, y, 6.5, 0, 6.28); c.fillStyle = BOMB; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.stroke(); c.fillStyle = '#ff5a1f'; c.fillRect(x + 2, y - 10, 4, 4) }
  },
  drawAfterArm(c, o, k) {
    const st = o.st, t = o.anim || 0, h = k.af[2], h2 = k.ab[2];
    const hold = !(['toss', 'ultthrow'].includes(st) && o.fired) && !['plant', 'hurt', 'ko', 'flee', 'kick'].includes(st);
    if (st === 'ultthrow' && !o.fired) { megaBomb(c, (h.x + h2.x) / 2, (h.y + h2.y) / 2 - 30, 40, t, 0); return }
    if (hold) bomb(c, h.x, h.y - 6, 11, t, 0);
  },
  drawTint(c, G, o, AX, AY) {
    const M = o.s && o.s.mega; if (M) { const k = cl((o.R.megaFuse - M.fuse) / 0.4) * (0.6 + 0.4 * Math.abs(Math.sin(G.t * 6))); c.fillStyle = `rgba(255,60,40,${0.18 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    const s = o.s; if (!s) return;
    for (const m of s.mines || []) {
      c.save(); c.translate(m.x, m.y || C.GY); c.lineWidth = 4; c.strokeStyle = NAVY; c.lineJoin = 'round';
      c.beginPath(); c.ellipse(0, -2, 20, 7, 0, Math.PI, 0); c.lineTo(20, 2); c.lineTo(-20, 2); c.closePath(); c.fillStyle = '#4a5160'; c.fill(); c.stroke();
      c.fillStyle = '#7a8394'; c.fillRect(-6, -12, 12, 5);
      const on = m.armed && Math.sin(G.t * 12) > 0; c.beginPath(); c.arc(0, -14, 4, 0, 6.28); c.fillStyle = m.armed ? (on ? '#ff3b30' : '#7a1d18') : '#ffd84a'; c.fill();
      if (on) { c.globalAlpha = 0.35; c.beginPath(); c.arc(0, -14, 12, 0, 6.28); c.fill() } c.restore();
    }
    const M = s.mega;
    if (M && M.land) { const k = 0.4 + 0.35 * Math.abs(Math.sin(G.t * 8)); c.save(); c.globalAlpha = k; c.setLineDash([18, 12]); c.beginPath(); c.ellipse(M.x, M.gy || C.GY, o.R.megaR, 22, 0, 0, 6.28); c.strokeStyle = '#ff3b30'; c.lineWidth = 5; c.stroke(); c.restore() }
  },
  drawBehind(c, G, o) {
    const s = o.s; if (!s || !s.cloud) return;
    const k = s.cloud.t / 2.4, x = s.cloud.x, rise = 60 + 260 * Math.min(1, k * 2.2), a = 0.9 * Math.min(1, (1 - k) * 2.2), cr = 70 + 60 * Math.min(1, k * 2), FY = s.cloud.y || C.GY, cy = FY - rise; c.save(); c.globalAlpha = a;
    c.fillStyle = '#5b5560'; c.beginPath(); c.moveTo(x - 30 - 20 * k, FY); c.lineTo(x - 18, cy); c.lineTo(x + 18, cy); c.lineTo(x + 30 + 20 * k, FY); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(x, FY - 10, 110 + 60 * k, 26, 0, 0, 6.28); c.fill();
    for (const [dx, dy, r, col] of [[-0.7, 0.25, 0.6, '#5b5560'], [0.7, 0.25, 0.6, '#5b5560'], [0, 0, 1, '#6e6672'], [0, -0.3, 0.7, '#857c88']]) { c.fillStyle = col; c.beginPath(); c.arc(x + dx * cr, cy + dy * cr, r * cr, 0, 6.28); c.fill() }
    const hk = Math.max(0, 1 - k * 2.5); if (hk > 0) { const g = c.createRadialGradient(x, cy + 0.2 * cr, 0, x, cy + 0.2 * cr, cr * 1.1); g.addColorStop(0, `rgba(255,240,170,${hk})`); g.addColorStop(0.45, `rgba(255,122,47,${0.8 * hk})`); g.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, cy + 0.2 * cr, cr * 1.1, 0, 6.28); c.fill() }
    c.restore();
  },
  drawFront(c, G, o) {
    const s = o.s; if (!s) return; const t = G.t || 0;
    for (const g of s.nades || []) {
      bomb(c, g.x, g.y, 10, t, g.rot);
      if (Math.sin(t * (g.fuse < 0.5 ? 40 : 18)) > 0) { c.save(); c.globalAlpha = 0.7; c.beginPath(); c.arc(g.x, g.y, 15, 0, 6.28); c.strokeStyle = '#ff3b30'; c.lineWidth = 4; c.stroke(); c.restore() }
    }
    const M = s.mega;
    if (M) {
      megaBomb(c, M.x, M.y, 40, t, M.rot);
      const n = Math.max(1, Math.min(3, Math.ceil(M.fuse))), fr = Math.ceil(M.fuse) - M.fuse, sc = 1 + 0.5 * Math.max(0, 1 - fr * 5);
      c.save(); c.translate(M.x, M.y - 110); c.scale(sc, sc); c.font = '86px Bungee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = NAVY; c.strokeText(String(n), 0, 0); c.fillStyle = n === 1 ? '#ff3b30' : '#ffcf3f'; c.fillText(String(n), 0, 0); c.restore();
    }
    if (s.cloud) {
      const k = s.cloud.t / 2.4, x = s.cloud.x, rise = 60 + 260 * Math.min(1, k * 2.2), a = Math.min(1, (1 - k) * 2.2), FY = s.cloud.y || C.GY; c.save(); c.globalAlpha = a;
      c.fillStyle = '#5b5560'; c.beginPath(); c.moveTo(x - 30 - 20 * k, FY); c.lineTo(x - 18, FY - rise); c.lineTo(x + 18, FY - rise); c.lineTo(x + 30 + 20 * k, FY); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(x, FY - 10, 110 + 60 * k, 26, 0, 0, 6.28); c.fill();
      const cr = 70 + 60 * Math.min(1, k * 2);
      for (const [dx, dy, r, col] of [[0, 0, 1, '#6e6672'], [-0.7, 0.25, 0.6, '#5b5560'], [0.7, 0.25, 0.6, '#5b5560'], [0, -0.3, 0.7, '#857c88'], [0, 0.1, 0.55, k < 0.35 ? '#ff7a2f' : '#7a6f7c']]) { c.fillStyle = col; c.beginPath(); c.arc(x + dx * cr, C.GY - rise + dy * cr, r * cr, 0, 6.28); c.fill() }
      c.restore();
    }
    if (s.flashT > 0) { c.fillStyle = `rgba(255,255,245,${Math.min(1, s.flashT / 0.45) * 0.95})`; c.fillRect(-60, -60, 1120, 940) }
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime), M = o.s.mega;
    return ['Grenade: ' + R.nadeDmg + ' dmg blast', 'Land Mine: ' + R.mineDmg + ' dmg · Kick ' + R.kickDmg, M ? 'MEGA BOMB! ' + Math.max(1, Math.min(3, Math.ceil(M.fuse))) + '...' : 'Mega Bomb in ' + left.toFixed(1) + 's'];
  }
};

function fuse(c, x, y, len, t, rot) {
  const ex = x + Math.cos(rot - 1.2) * len, ey = y + Math.sin(rot - 1.2) * len;
  c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 + len * 0.3, (y + ey) / 2, ex, ey); c.strokeStyle = '#c9a26b'; c.lineWidth = Math.max(2.5, len * 0.18); c.stroke();
  const r = len * 0.35 + Math.sin(t * 40) * len * 0.1; const g = c.createRadialGradient(ex, ey, 0, ex, ey, r * 2.2); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(0.4, 'rgba(255,216,74,.95)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(ex, ey, r * 2.2, 0, 6.28); c.fill();
  c.strokeStyle = SPARK; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = i * 1.57 + t * 9; c.beginPath(); c.moveTo(ex + Math.cos(a) * r * 0.6, ey + Math.sin(a) * r * 0.6); c.lineTo(ex + Math.cos(a) * r * 1.6, ey + Math.sin(a) * r * 1.6); c.stroke() }
}

function bomb(c, x, y, r, t, rot) {
  c.save(); c.lineJoin = 'round';
  fuse(c, x + Math.cos(rot - 1.2) * r, y + Math.sin(rot - 1.2) * r, r * 1.1, t, rot);
  c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fillStyle = BOMB; c.fill(); c.lineWidth = 3.5; c.strokeStyle = NAVY; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, 6.28); c.fill(); c.restore();
}

function megaBomb(c, x, y, r, t, rot) {
  c.save(); c.lineJoin = 'round';
  const cx = x + Math.cos(rot - 1.4) * r, cy = y + Math.sin(rot - 1.4) * r;
  fuse(c, cx, cy - 6, r * 0.75, t, rot + 0.3);
  c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fillStyle = BOMB; c.fill(); c.lineWidth = 6; c.strokeStyle = NAVY; c.stroke();
  c.save(); c.translate(cx, cy); c.rotate(rot - 1.4 + Math.PI / 2); c.fillStyle = '#7a8394'; c.fillRect(-11, -8, 22, 12); c.lineWidth = 3; c.strokeRect(-11, -8, 22, 12); c.restore();
  c.fillStyle = '#ffcf3f'; c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + rot + 0.5; c.moveTo(x, y); c.arc(x, y, r * 0.55, a, a + 1.05); c.closePath() } c.fill();
  c.fillStyle = BOMB; c.beginPath(); c.arc(x, y, r * 0.14, 0, 6.28); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x - r * 0.4, y - r * 0.45, r * 0.18, 0, 6.28); c.fill(); c.restore();
}

},
"app/engines/stickvid/fighters/brawler.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ULT = ['rush', 'flurry', 'mega'];

function glove(c, h, r, col) {
  c.beginPath(); c.arc(h.x, h.y, r, 0, 6.28); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
  c.beginPath(); c.arc(h.x - r * 0.3, h.y - r * 0.3, r * 0.35, 0, 6.28); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
}

module.exports = {
  id: 'brawler', name: 'Knux', title: 'The Brawler', color: '#ff4d5e', dark: '#b52a38', ultName: 'Final Round', bannerTxt: 'FINAL ROUND!', dodgeWord: 'punches',
  dampStates: ['slip', 'upper'],
  RULE: {
    hp: 200, ultTime: 15, jab: [2, 3, 3, 5], punchCd: 0.55, upDmg: 8, upCd: 3.5, slipP: 0.55, meleeSlipP: 0.25, slipCd: 1.3,
    runSpd: 420, backSpd: 260, flurryHits: 11, flurryDmg: 1.2, megaDmg: 9
  },
  init(G, o) { o.s.ducks = []; o.s.counter = false; o.s.hits = 0; o.s.hitT = 0 },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    for (const k of o.s.ducks) if (G.t > k.until) { k.f.top = k.top; k.done = true }
    o.s.ducks = o.s.ducks.filter(k => !k.done);
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'slip') {
      o.stT -= dt;
      if (o.stT <= 0) {
        if (o.s.counter && ad < 170 && !e.hidden && o.cdB <= 0.6) { o.s.counter = false; o.face = dir; o.st = 'upper'; o.stT = 0.3; o.fired = false; o.cdB = R.upCd; o.vx = dir * 160; G.ev.push(['swing', G.t]) }
        else { o.s.counter = false; o.st = 'idle' }
      }
      return;
    }
    if (o.st === 'punch') {
      o.vx = o.face * 60; o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.07) {
        o.hitDone = true; const k = o.combo, last = k === 3;
        G.ev.push([last ? 'hook' : 'punch', G.t]);
        if (Math.abs(e.x - o.x) < 105 && dy < 140 && !e.hidden) {
          G.fx.push({ draw: true, side: o.side, kind: 'pow', x: e.x - o.face * 18, y: e.y - (last ? 105 : 115), big: last, t: 0, dur: .16 });
          C.hurt(G, e, R.jab[k], o.face, last ? 520 : 140, last ? 260 : 0, '#ff8a95', o);
        }
      }
      if (o.stT <= 0) { o.combo++; if (o.combo < 4 && Math.abs(e.x - o.x) < 120 && !G.over && !e.hidden) { o.st = 'punch'; o.stT = o.combo === 3 ? 0.2 : 0.13; o.hitDone = false } else { o.combo = 0; o.st = 'recover'; o.stT = 0.28; o.cdA = R.punchCd } }
      return;
    }
    if (o.st === 'upper') {
      o.stT -= dt;
      if (!o.fired && o.stT <= 0.15) {
        o.fired = true; G.ev.push(['upper', G.t]);
        if (Math.abs(e.x - o.x) < 125 && dy < 160 && !e.hidden) {
          G.fx.push({ draw: true, side: o.side, kind: 'pow', x: e.x - o.face * 10, y: e.y - 150, big: true, up: true, t: 0, dur: .22 });
          C.hurt(G, e, R.upDmg, o.face, 220, 980, '#ff8a95', o); C.pop(G, e.x, e.y - 250, 'UPPERCUT!', '#ff4d5e', 30);
        }
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.3 }
      return;
    }
    if (o.st === 'recover') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'rush') {
      o.stT -= dt; o.face = dir; o.vx = dir * 1150;
      if (G.fr() < 0.7) G.parts.push({ x: o.x, y: o.y - 80 + (G.fr() - .5) * 90, vx: -o.face * 60, vy: 0, t: .25, col: '#ff4d5e', s: 4, g: 0, line: 1 });
      if (ad < 88 && dy < 150) { o.vx = 0; o.st = 'flurry'; o.stT = 1.25; o.s.hitT = 0; o.s.hits = 0; G.frz = 1.95; G.frzBy = o; G.ev.push(['bell', G.t]) }
      else if (o.stT <= 0 || (o.x <= 41 && dir < 0) || (o.x >= W - 41 && dir > 0)) { o.st = 'recover'; o.stT = 0.3; o.vx = 0 }
      return;
    }
    if (o.st === 'flurry') {
      o.stT -= dt; o.face = dir; o.vx = ad > 92 ? dir * 320 : 0; o.s.hitT -= dt;
      if (o.s.hitT <= 0 && o.s.hits < R.flurryHits) {
        o.s.hitT = 1.15 / R.flurryHits; o.s.hits++;
        const hy = e.y - 95 - (o.s.hits % 3) * 22;
        G.fx.push({ draw: true, side: o.side, kind: 'pow', x: e.x - o.face * 22, y: hy, t: 0, dur: .12 });
        C.hurt(G, e, R.flurryDmg, o.face, 50, 0, '#ff8a95', o); G.ev.push(['punch', G.t]);
      }
      if (o.stT <= 0) { o.st = 'mega'; o.stT = 0.6; o.fired = false; G.ev.push(['charge', G.t]) }
      return;
    }
    if (o.st === 'mega') {
      o.stT -= dt; o.vx = 0;
      if (!o.fired && o.stT <= 0.2) {
        o.fired = true; G.frz = 0; G.frzBy = null; G.ev.push(['mega', G.t]); G.shake = Math.min(24, G.shake + 12);
        G.fx.push({ k: 'ring', x: e.x, y: e.y - 95, t: 0, dur: .45, col: '#ffcf3f', R: 190 });
        G.fx.push({ draw: true, side: o.side, kind: 'pow', x: e.x - o.face * 20, y: e.y - 100, big: true, mega: true, t: 0, dur: .3 });
        C.burst(G, e.x, e.y - 95, '#ffcf3f', 30, 560);
        if (Math.abs(e.x - o.x) < 150 && !e.hidden) { C.hurt(G, e, R.megaDmg, o.face, 900, 640, '#ffcf3f', o); C.pop(G, e.x, e.y - 260, 'MEGA PUNCH!', '#ffcf3f', 34) }
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.3 }
      return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && o.grounded && !e.hidden && e.st !== 'ko') {
      o.ult = 0; o.st = 'rush'; o.stT = Math.min(0.95, ad / 1150 + 0.15); C.banner(G, o, 'FINAL ROUND!'); G.ev.push(['ult_brawler', G.t]); return;
    }
    if (ad < 100 && dy < 140 && o.cdB <= 0 && G.r() < dt * 3) { o.st = 'upper'; o.stT = 0.3; o.fired = false; o.cdB = R.upCd; o.vx = 0; G.ev.push(['swing', G.t]); return }
    if (ad < 100 && dy < 140 && o.cdA <= 0) { o.st = 'punch'; o.stT = 0.13; o.hitDone = false; o.combo = 0; o.vx = 0; return }
    if (ad < 100) { o.st = 'idle'; o.vx = -dir * 60; return }
    o.st = 'run'; o.vx = dir * R.runSpd;
  },
  react(G, o, f) {
    const R = o.R;
    if (['idle', 'run', 'recover'].includes(o.st) && o.grounded && o.cdC <= 0) {
      if (G.r() < R.slipP) {
        o.cdC = R.slipCd; o.st = 'slip'; o.stT = 0.34; o.vx = 0; o.face = Math.sign(-f.vx) || o.face;
        o.s.ducks.push({ f, top: f.top, until: G.t + 0.42 }); f.top = 90;
        C.pop(G, o.x, o.y - 200, 'SLIP!', '#ffb3ba', 30); G.ev.push(['slip', G.t]);
        o.s.counter = Math.abs(o.foe.x - o.x) < 260;
      }
    }
  },
  incoming(G, o, amt, src, info) {
    const R = o.R;
    if (src && src !== o && !ULT.includes(o.st) && ['idle', 'run', 'recover'].includes(o.st) && o.grounded && o.cdC <= 0 && Math.abs(src.x - o.x) < 170 && G.r() < R.meleeSlipP) {
      o.cdC = R.slipCd; o.st = 'slip'; o.stT = 0.3; o.vx = -(info.dir || 0) * 120; o.s.counter = true;
      C.pop(G, o.x, o.y - 200, 'SLIP!', '#ffb3ba', 30); G.ev.push(['slip', G.t]);
      return 0;
    }
    return amt;
  },
  superArmor(G, o) { return ULT.includes(o.st) },
  canCharge(G, o) { return !ULT.includes(o.st) },
  pose(P, o) {
    const st = o.st, t = o.anim;
    const guard = () => { P.af = [0.9, 2.2]; P.ab = [0.7, 2.3] };
    if (st === 'idle') { guard(); P.bob = Math.sin(t * 8) * 4; P.lf = [0.4, 0.3]; P.lb = [-0.35, 0.3]; P.L = 0.12 }
    if (st === 'run') { const s = Math.sin(t * 14); P.af = [0.9 + 0.35 * s, 2.0]; P.ab = [0.7 - 0.35 * s, 2.1]; P.L = 0.32 }
    if (st === 'recover') { guard(); P.L = 0.1 }
    if (st === 'punch') {
      const k = o.combo, dur = k === 3 ? 0.2 : 0.13, q = cl(1 - o.stT / dur), ext = q < 0.55 ? q / 0.55 : 1 - (q - 0.55) / 0.45 * 0.5;
      P.L = 0.2 + ext * 0.1; P.lf = [0.6, 0.3]; P.lb = [-0.55, 0.3];
      if (k === 3) { P.af = [lerp(0.4, 1.75, ext), lerp(2.2, 0.15, ext)]; P.ab = [0.7, 2.3]; P.L = 0.15 + ext * 0.25 }
      else if (k % 2 === 0) { P.af = [lerp(0.9, 1.57, ext), lerp(2.2, 0, ext)]; P.ab = [0.7, 2.3] }
      else { P.ab = [lerp(0.7, 1.57, ext), lerp(2.3, 0, ext)]; P.af = [0.9, 2.2]; P.L = 0.28 }
    }
    if (st === 'slip') { P.L = 0.55; P.bob = 22; P.lf = [0.95, 1.7]; P.lb = [-0.55, 1.5]; P.af = [0.9, 2.4]; P.ab = [0.8, 2.4]; P.head = 0.2 }
    if (st === 'upper') {
      const q = cl(1 - o.stT / 0.3);
      if (q < 0.45) { P.L = 0.35; P.bob = 16; P.lf = [0.8, 1.4]; P.lb = [-0.5, 1.2]; P.af = [0.2, 2.5]; P.ab = [0.7, 2.3] }
      else { P.L = -0.22; P.bob = -6; P.lf = [0.35, 0.1]; P.lb = [-0.4, 0.2]; P.af = [2.95, 0.25]; P.ab = [0.7, 2.3] }
    }
    if (st === 'rush') { P.L = 0.7; P.lf = [1.1, 0.5]; P.lb = [-0.95, 0.5]; P.af = [1.35, 0.4]; P.ab = [1.1, 1.0]; P.bob = 6 }
    if (st === 'flurry') { const ph = Math.sin(t * 46) > 0; P.L = 0.25; P.lf = [0.65, 0.3]; P.lb = [-0.6, 0.3]; P.af = ph ? [1.57, 0.05] : [1.1, 1.7]; P.ab = ph ? [1.0, 1.9] : [1.6, 0.05]; P.bob = Math.sin(t * 46) * 2 }
    if (st === 'mega') {
      const q = cl(1 - o.stT / 0.6);
      if (q < 0.66) { P.L = -0.25; P.af = [-0.7, 1.2]; P.ab = [0.8, 2.2]; P.lf = [0.55, 0.3]; P.lb = [-0.45, 0.5]; P.bob = 6 }
      else { P.L = 0.5; P.af = [1.6, 0]; P.ab = [-0.9, 1.0]; P.lf = [0.9, 0.3]; P.lb = [-0.9, 0.2] }
    }
    if (st === 'win') { const j = Math.abs(Math.sin(o.stT * 5)); P.af = [3.05, 0.2]; P.ab = [3.0, 0.3]; P.bob = -j * 22 }
    if (st === 'air') { P.af = [1.4, 1.6]; P.ab = [1.2, 1.8] }
  },
  drawBody(c, o, k) { glove(c, k.ab[2], 14, '#d42a3a') },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.fillStyle = '#fff'; c.fillRect(-18, -12, 36, 7);
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; const w = Math.sin(o.anim * (o.st === 'run' || o.st === 'rush' ? 20 : 6)) * 4;
    c.beginPath(); c.moveTo(-16, -8); c.quadraticCurveTo(-28, -6 + w, -36, 2 + w); c.stroke(); c.restore();
  },
  drawAfterArm(c, o, k) { glove(c, k.af[2], 15, '#ff2a3d') },
  drawTint(c, G, o, AX, AY) {
    if (ULT.includes(o.st)) { const k = o.st === 'rush' ? 0.6 : 1; c.fillStyle = `rgba(255,40,60,${0.18 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    if (o.st === 'flurry' || o.st === 'mega') {
      const k = 0.5 + 0.5 * Math.sin(o.anim * 20); c.save(); c.globalAlpha = 0.25 + 0.2 * k; c.beginPath(); c.ellipse(o.x, C.floorY(G, o.x, o.y) + 4, 120, 18, 0, 0, 6.28); c.fillStyle = '#ff4d5e'; c.fill(); c.restore();
    }
  },
  drawFx(c, G, o, f, k) {
    if (f.kind !== 'pow') return;
    c.globalAlpha = 1 - k; c.translate(f.x, f.y); if (f.up) c.rotate(-0.6);
    const R = (f.mega ? 95 : f.big ? 62 : 40) * (0.6 + 0.6 * k), n = 10;
    c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283, r = i % 2 ? R * 0.45 : R; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.closePath();
    c.fillStyle = f.mega ? '#ffcf3f' : '#fff3c4'; c.shadowColor = f.mega ? '#ff8a00' : '#ff4d5e'; c.shadowBlur = 24; c.fill();
    c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Jab combo: ' + R.jab.join('-') + ' dmg', 'Uppercut ' + R.upDmg + ' · Slips attacks', ULT.includes(o.st) ? 'FINAL ROUND! ' + R.flurryHits + ' hits + ' + R.megaDmg : 'Final Round in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/druid.js":function(module,exports,require,__dirname){const C = require('../core');
const K = require('../kit');
const { NAVY, cl } = K;
const LEAF = '#7ee05a', BARK = '#6b4423', HOOD = '#2f5d27', FUR = '#7a5230', GLOW = '120,230,90';

module.exports = {
  id: 'druid', name: 'Thorne', title: 'The Druid', color: '#6abf4b', dark: '#3d7a2a', ultName: 'Wild Shape', bannerTxt: 'WILD SHAPE!', dodgeWord: 'thorns',
  credit: '@DũngNgô-e3w',
  powers: ['Thorn Shot: spinning thorns from long range', 'Entangling Roots grab and hold the enemy', 'WILD SHAPE: turns into a giant bear'],
  showcase: 'thorn', showcaseT: 0.1, hatLift: 56,
  dampStates: ['combo', 'thorn', 'roots', 'shift', 'bonk'],
  RULE: {
    hp: 200, ultTime: 15, thornDmg: 4, thornCd: 1.5, thornSpd: 760, rootDmg: 3, rootCd: 5, rootWarn: 0.55, rootHold: 0.55, rootR: 75,
    bonkDmg: 5, bonkCd: 1.6, walkSpd: 235, bearDur: 7, bearClaw: [6, 7], bearSpd: 1.3, bearTough: 0.8, bearRegen: 1
  },
  init(G, o) { o.s.bear = 0; o.s.roots = []; o.s.vines = [] },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y), bear = s.bear > 0;
    if (K.common(G, o, dt)) return;
    if (o.st === 'combo') { K.combo(G, o, e, dt, { dmg: R.bearClaw, dur: 0.22, hitAt: 0.09, range: 120, cd: 0.45, glow: '#ffe2b0', fx: 'cut' }, R.bearSpd); return }
    if (o.st === 'thorn') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.1) { o.fired = true; G.ev.push(['thorn', G.t]); K.proj(G, o, { spd: R.thornSpd, dmg: R.thornDmg, hitR: 24, react: 230, y: o.y - 112 }) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'roots') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.15) { o.fired = true; G.ev.push(['charge', G.t]); const x = cl(e.x + e.vx * 0.3, 50, C.W - 50); s.roots.push({ x, ty: C.floorY(G, x, e.y), t: 0 }) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'bonk') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.12) { o.fired = true; G.ev.push(['swing', G.t]); G.fx.push({ k: 'arc', x: o.x + o.face * 40, y: o.y - 100, f: o.face, t: 0, dur: .16, glow: LEAF }); if (K.inFront(o, e, 130, 140)) C.hurt(G, e, R.bonkDmg, o.face, 560, 320, LEAF, o) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'shift') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (!o.grounded) return;
    o.face = dir;
    if (o.ult >= 1 && !e.hidden && e.st !== 'ko') {
      o.ult = 0; s.bear = R.bearDur; o.st = 'shift'; o.stT = 0.6; o.vx = 0; C.banner(G, o, 'WILD SHAPE!'); G.ev.push(['ult_druid', G.t]);
      G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .55, col: LEAF, R: 220 }); C.burst(G, o.x, o.y - 90, LEAF, 30, 420); C.burst(G, o.x, o.y - 90, FUR, 20, 360); G.shake = Math.min(20, G.shake + 9); return;
    }
    if (e.hidden) { o.st = 'idle'; o.vx = 0; return }
    if (bear) {
      if (ad < 120 && dy < 140 && o.cdA <= 0) { K.startCombo(o, { dur: 0.22 }); return }
      if (ad < 100) { o.st = 'idle'; o.vx = 0; return }
      o.st = 'run'; o.vx = dir * R.walkSpd * R.bearSpd; return;
    }
    if (ad < 120 && dy < 140 && o.cdB <= 0) { o.st = 'bonk'; o.stT = 0.3; o.fired = false; o.cdB = R.bonkCd; return }
    if (ad > 160 && o.cdC <= 0 && G.r() < dt * 2) { o.st = 'roots'; o.stT = 0.4; o.fired = false; o.cdC = R.rootCd; return }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > C.W - 150;
    if (ad < 230 && wallBehind && G.r() < dt * 4) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 300 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.walkSpd } else if (ad > 600) { o.st = 'walk'; o.vx = dir * R.walkSpd * 0.85 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 140) { o.st = 'thorn'; o.stT = 0.32; o.fired = false; o.cdA = R.thornCd + G.r() * 0.4; o.vx = 0 }
  },
  update(G, o, e, dt) {
    const s = o.s, R = o.R;
    for (const r of s.roots) {
      r.t += dt;
      if (r.t >= R.rootWarn && !r.done) {
        r.done = true; s.vines.push({ x: r.x, y: r.ty, t: 0 }); C.burst(G, r.x, r.ty - 10, BARK, 16, 280, 140); G.ev.push(['roots', G.t]);
        if (!G.over && !e.hidden && Math.abs(e.x - r.x) < R.rootR && e.y > r.ty - 200 && e.y < r.ty + 30) {
          if (C.hurt(G, e, R.rootDmg, Math.sign(e.x - r.x) || 1, 0, 0, LEAF, o) > 0 && e.st === 'hurt') { e.stT = Math.max(e.stT, R.rootHold); e.vx = 0; C.pop(G, e.x, e.y - 240, 'ROOTED!', LEAF, 30) }
        }
      }
    }
    s.roots = s.roots.filter(r => !r.done);
    for (const v of s.vines) v.t += dt;
    s.vines = s.vines.filter(v => v.t < R.rootHold + 0.4);
    if (!(s.bear > 0)) return;
    if (G.over) { s.bear = 0; return }
    s.bear -= dt;
    if (o.hp > 0 && o.hp < o.maxHp) o.hp = Math.min(o.maxHp, o.hp + R.bearRegen * dt);
    if (!o.hidden && G.fr() < 0.4) G.parts.push({ x: o.x + (G.fr() - .5) * 70, y: o.y - 20 - G.fr() * 150, vx: (G.fr() - .5) * 40, vy: -60 - G.fr() * 60, t: .6, col: G.fr() < .5 ? LEAF : '#c8f5a8', s: 3 + G.fr() * 3, g: 0 });
    if (s.bear <= 0) { s.bear = 0; C.burst(G, o.x, o.y - 90, LEAF, 20, 300); C.pop(G, o.x, o.y - 215, 'BACK TO FORM', LEAF, 22) }
  },
  incoming(G, o, amt) { return o.s.bear > 0 ? Math.max(1, Math.round(amt * o.R.bearTough)) : amt },
  superArmor(G, o) { return o.s.bear > 0 || o.st === 'shift' },
  canCharge(G, o) { return !(o.s.bear > 0) && o.st !== 'shift' },
  pose(P, o) {
    const st = o.st, t = o.anim, bear = o.s && o.s.bear > 0;
    if (st === 'idle' || st === 'recover' || st === 'walk') { P.af = bear ? [0.9, 1.4] : [0.7, 1.1]; P.ab = bear ? [0.6, 1.5] : [0.25, 0.6]; P.L = bear ? 0.3 : 0.05; if (bear) P.bob = Math.sin(t * 8) * 3 }
    if (st === 'run') { P.af = [0.9, 1.4]; P.ab = [0.6, 1.5]; P.L = 0.5 }
    if (st === 'combo') { K.comboPose(P, o, 0.22, false, 2); P.L += 0.15 }
    if (st === 'thorn') { const k = cl(1 - o.stT / 0.32); P.af = k < 0.55 ? [2.5, 0.4] : [1.57, 0]; P.ab = [0.3, 0.7]; P.L = k < 0.55 ? -0.1 : 0.15; P.lf = [0.45, 0.2]; P.lb = [-0.4, 0.15] }
    if (st === 'roots') { P.af = [0.4, 0.2]; P.ab = [0.3, 0.3]; P.L = 0.25; P.bob = 10; P.lf = [0.6, 0.5]; P.lb = [-0.6, 0.5] }
    if (st === 'bonk') { const k = cl(1 - o.stT / 0.3); P.af = k < 0.45 ? [2.9, 0.2] : [1.1, 0]; P.L = k < 0.45 ? -0.1 : 0.25; P.ab = [-0.5, 0.8]; P.lf = [0.6, 0.3]; P.lb = [-0.5, 0.2] }
    if (st === 'shift') { const j = Math.sin(t * 50) * 0.05; P.af = [0.5 + j, 1.6]; P.ab = [-0.4 - j, 1.6]; P.L = 0.35; P.head = -0.4; P.bob = 10 }
    if (st === 'win') { P.af = [3.0, 0.1]; P.ab = [0.5, 0.8] }
  },
  drawBody(c, o, k, layer) {
    if (layer !== 'back' || (o.s && o.s.bear > 0)) return;
    const { neck, hip } = k; c.beginPath(); c.moveTo(neck.x - 6, neck.y + 8); c.lineTo(hip.x - 30, hip.y + 52); c.quadraticCurveTo(hip.x, hip.y + 62, hip.x + 26, hip.y + 50); c.closePath();
    c.fillStyle = HOOD; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
  },
  drawHeadFront(c, o, k) {
    const bear = o.s && o.s.bear > 0;
    K.head(c, k, () => {
      if (bear) {
        for (const sx of [-14, 12]) { c.beginPath(); c.arc(sx, -20, 9, 0, 6.28); c.fillStyle = FUR; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke() }
        c.beginPath(); c.arc(0, -2, 24, 0, 6.28); c.fillStyle = FUR; c.fill(); c.lineWidth = 5; c.stroke();
        c.beginPath(); c.ellipse(16, 6, 12, 9, 0, 0, 6.28); c.fillStyle = '#c9a27a'; c.fill(); c.lineWidth = 3; c.stroke();
        c.fillStyle = NAVY; c.beginPath(); c.arc(25, 3, 3.5, 0, 6.28); c.fill();
        return;
      }
      c.strokeStyle = NAVY; c.lineWidth = 7; c.lineCap = 'round';
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 8, -18); c.lineTo(sx * 16, -40); c.lineTo(sx * 26, -50); c.moveTo(sx * 16, -40); c.lineTo(sx * 10, -54); c.stroke() }
      c.strokeStyle = '#d9b98a'; c.lineWidth = 3.5;
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 8, -18); c.lineTo(sx * 16, -40); c.lineTo(sx * 26, -50); c.moveTo(sx * 16, -40); c.lineTo(sx * 10, -54); c.stroke() }
      K.shape(c, [[-24, 10], [-26, -10], [-14, -24], [0, -27], [14, -24], [24, -12], [22, 0], [14, -10], [0, -12], [-12, -8]], HOOD, 4);
      for (const [x, y, a] of [[-14, -22, -0.6], [-2, -26, 0], [10, -24, 0.6]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, -5, 4, 7, 0, 0, 6.28); c.fillStyle = LEAF; c.fill(); c.lineWidth = 2; c.strokeStyle = NAVY; c.stroke(); c.restore() }
    });
  },
  drawBeforeArm(c, o, k) {
    if (o.s && o.s.bear > 0) return;
    const { af, dir } = k, h = af[2], d = dir(af[3]);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x - d.x * 45, h.y - d.y * 45); c.lineTo(h.x + d.x * 62, h.y + d.y * 62); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = BARK; c.lineWidth = 5; c.stroke();
    const gx = h.x + d.x * 66, gy = h.y + d.y * 66;
    K.glowBall(c, gx, gy, o.st === 'thorn' ? 30 : 18, '#ffffff', `rgba(${GLOW},.9)`, `rgba(${GLOW},0)`);
    c.save(); c.translate(gx, gy); c.rotate(o.anim * 2); c.beginPath(); c.ellipse(0, 0, 6, 11, 0, 0, 6.28); c.fillStyle = LEAF; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.stroke(); c.restore();
  },
  drawAfterArm(c, o, k) {
    if (!(o.s && o.s.bear > 0)) return;
    for (const h of [k.af[2], k.ab[2]]) { K.fist(c, h, 10, FUR); c.strokeStyle = '#f4f1e8'; c.lineWidth = 3; c.lineCap = 'round'; for (const off of [-6, 0, 6]) { c.beginPath(); c.moveTo(h.x + 8, h.y + off); c.lineTo(h.x + 18, h.y + off - 3); c.stroke() } }
  },
  drawBehind(c, G, o) { if (o.s && o.s.bear > 0 && !o.hidden) K.aura(c, o, '120,200,80', 130, 0.35) },
  drawUnderShadows(c, G, o) {
    for (const r of o.s.roots) {
      const k = cl(r.t / o.R.rootWarn); c.save(); c.globalAlpha = 0.5 + 0.5 * k; c.beginPath(); c.ellipse(r.x, r.ty, o.R.rootR * (1.3 - 0.3 * k), 12, 0, 0, 6.28);
      c.setLineDash([10, 8]); c.strokeStyle = k > 0.75 ? '#ffcf3f' : LEAF; c.lineWidth = 4; c.stroke(); c.restore();
    }
  },
  drawFront(c, G, o) {
    for (const v of o.s.vines) {
      const up = cl(v.t / 0.15), down = cl((o.R.rootHold + 0.4 - v.t) / 0.3), h = 150 * Math.min(up, down);
      c.save(); c.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const bx = v.x + (i - 2) * 22, sway = Math.sin(v.t * 6 + i) * 10;
        c.beginPath(); c.moveTo(bx, v.y); c.quadraticCurveTo(bx + sway + (i - 2) * 10, v.y - h * 0.6, bx - (i - 2) * 6, v.y - h * (0.7 + 0.1 * (i % 2)));
        c.strokeStyle = NAVY; c.lineWidth = 12; c.stroke(); c.strokeStyle = BARK; c.lineWidth = 7; c.stroke();
        c.beginPath(); c.ellipse(bx - (i - 2) * 6, v.y - h * (0.7 + 0.1 * (i % 2)), 5, 8, 0.4, 0, 6.28); c.fillStyle = LEAF; c.fill();
      }
      c.restore();
    }
  },
  projTrail(G, o, f) { if (G.fr() < 0.5) G.parts.push({ x: f.x - Math.sign(f.vx) * 10, y: f.y + (G.fr() - .5) * 10, vx: -f.vx * 0.05, vy: 20, t: .4, col: G.fr() < .5 ? LEAF : '#c8f5a8', s: 2 + G.fr() * 3, g: 0 }) },
  projHit(G, o, tg, f) { C.burst(G, f.x, f.y, LEAF, 12, 240); G.ev.push(['thornhit', G.t]); C.hurt(G, tg, f.dmg, Math.sign(f.vx), 240, 0, LEAF, o) },
  projWall(G, o, f) { K.wall(G, f, LEAF) },
  drawProj(c, G, o, f) {
    c.save(); c.translate(f.x, f.y); c.rotate((f.t || 0) * 18);
    for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(5, -16); c.lineTo(-5, -16); c.closePath(); c.fillStyle = '#d9b98a'; c.fill(); c.lineWidth = 2; c.strokeStyle = NAVY; c.stroke() }
    c.beginPath(); c.arc(0, 0, 7, 0, 6.28); c.fillStyle = LEAF; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.stroke(); c.restore();
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Thorn Shot ' + R.thornDmg + ' · Staff ' + R.bonkDmg, 'Entangling Roots: ' + R.rootDmg + ' dmg + hold', o.s.bear > 0 ? 'WILD SHAPE! ' + o.s.bear.toFixed(1) + 's' : 'Wild Shape in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/kit.js":function(module,exports,require,__dirname){const C = require('./core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function glowBall(c, x, y, r, inner, mid, outer) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, outer);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fill();
}

function aura(c, o, rgb, r = 115, a = 0.35) {
  const R = r + Math.sin(o.anim * 12) * 8, cy = o.y - 90; c.save();
  const g = c.createRadialGradient(o.x, cy, 20, o.x, cy, R); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.6, `rgba(${rgb},${a * 0.5})`); g.addColorStop(0.85, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(o.x, cy, R, 0, 6.28); c.fill(); c.restore();
}

function common(G, o, dt) {
  if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return true }
  if (o.st === 'air') return true;
  if (o.st === 'recover') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return true }
  if (o.st === 'win' || o.st === 'ko') return true;
  return false;
}

function startCombo(o, sp) { o.st = 'combo'; o.combo = 0; o.stT = sp.dur; o.hitDone = false; o.vx = 0 }

function combo(G, o, e, dt, sp, mul = 1, bonus = 0) {
  o.vx = o.face * (sp.step || 50) * mul; o.stT -= dt * mul;
  if (!o.hitDone && o.stT <= sp.hitAt) {
    o.hitDone = true; const k = o.combo, last = k === sp.dmg.length - 1; G.ev.push([sp.ev || 'swing', G.t, k]);
    G.fx.push({ k: sp.fx || 'arc', x: o.x + o.face * 50, y: o.y - (last ? 85 : 105), f: o.face, t: 0, dur: .16, glow: sp.glow, big: last });
    if (Math.abs(e.x - o.x) < sp.range + 10 && Math.abs(e.y - o.y) < 150 && !e.hidden) C.hurt(G, e, sp.dmg[k] + bonus, o.face, last ? (sp.kbLast || 620) : 160, last ? (sp.kbyLast || 380) : 0, sp.glow, o);
  }
  if (o.stT <= 0) {
    o.combo++;
    if (o.combo < sp.dmg.length && Math.abs(e.x - o.x) < sp.range + 25 && !G.over && !e.hidden) { o.stT = sp.dur; o.hitDone = false }
    else { o.combo = 0; o.st = 'recover'; o.stT = sp.rec || 0.25; o.cdA = (sp.cd + G.r() * (sp.cdVar == null ? 0.3 : sp.cdVar)) / mul }
  }
}

function comboPose(P, o, dur, kickLast, n) {
  const k = cl(1 - o.stT / dur), hit = k > 0.45, last = o.combo === (n || 3) - 1;
  if (kickLast && last) { P.lf = hit ? [1.6, 0.05] : [0.9, 1.4]; P.lb = [-0.2, 0.1]; P.L = -0.25; P.af = [0.6, 0.6]; P.ab = [-0.5, 0.6]; P.bob = 0; return }
  const fr = o.combo % 2 === 0; P.af = fr ? (hit ? [1.57, 0] : [0.8, 1.7]) : [0.8, 1.7]; P.ab = fr ? [0.6, 1.5] : (hit ? [1.57, 0] : [0.6, 1.5]);
  P.L = hit ? 0.22 : 0.04; P.lf = [0.55, 0.3]; P.lb = [-0.5, 0.2];
}

function proj(G, o, p) { G.proj.push(Object.assign({ owner: o, x: o.x + o.face * 60, y: o.y - 115, vx: o.face * (p.spd || 900), checked: false, t: 0, react: 240, hitR: 30, parryCol: '#ffffff', parryN: 14 }, p)) }

function wall(G, f, col) { if (f.x < 0 || f.x > C.W) { f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, col, 10, 180) } }

function place(G, o, x, e) { o.x = cl(x, 60, C.W - 60); o.y = C.floorY(G, o.x, Math.min(e.y, C.GY) - 4); o.vy = 0; o.grounded = true; o.face = Math.sign(e.x - o.x) || o.face }

function inFront(o, e, range, dy = 160) { return !e.hidden && Math.sign(e.x - o.x) === o.face && Math.abs(e.x - o.x) < range && Math.abs(e.y - o.y) < dy }

function beam(c, f, k, rgb, core = '#ffffff', w = 70) {
  const len = 1300 * Math.min(1, k * 4), a = k < 0.7 ? 1 : (1 - k) / 0.3, x1 = f.x + f.f * len, ww = w * (0.8 + 0.2 * Math.sin(k * 60));
  c.globalAlpha = a; c.lineCap = 'round';
  for (const [lw, col] of [[ww * 1.6, `rgba(${rgb},.35)`], [ww, `rgba(${rgb},.9)`], [ww * 0.45, core]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(x1, f.y); c.stroke() }
  glowBall(c, f.x, f.y, ww * 1.2, core, `rgba(${rgb},.9)`, `rgba(${rgb},0)`);
}

function bolt(c, x, y0, y1, seed, k, rgb) {
  let rs = seed; const rr = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280 };
  const pts = [[x + (rr() - .5) * 50, y0]]; for (let y = y0 + 50; y < y1; y += 55) pts.push([x + (rr() - .5) * 60, y]); pts.push([x, y1]);
  const a = 1 - k; c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [w, col] of [[22, `rgba(${rgb},${.5 * a})`], [9, `rgba(${rgb},${a})`], [3.5, `rgba(255,255,255,${a})`]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke() }
}

function head(c, k, fn) { const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineJoin = 'round'; c.lineCap = 'round'; fn(); c.restore() }

function shape(c, pts, fill, lw = 4) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const [x, y] of pts.slice(1)) c.lineTo(x, y); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = NAVY; c.stroke() }

function cape(c, k, o, fill, len = 52) {
  const { sh, hip } = k, t = o.anim, sp = cl(Math.abs(o.vx || 0) / 400), air = o.grounded === false ? 1 : 0;
  const fl = 14 + sp * 40 + air * 30, wv = Math.sin(t * 9) * (6 + sp * 10), bx = hip.x - 22 - fl, by = hip.y + len - sp * 18 - air * 30;
  c.beginPath(); c.moveTo(sh.x + 8, sh.y - 4); c.quadraticCurveTo(sh.x - 30, sh.y + 20, bx - 14 + wv, by); c.quadraticCurveTo((bx + hip.x) / 2, by + 10, hip.x + 10, by - 6);
  c.quadraticCurveTo(hip.x + 10, (sh.y + hip.y) / 2, sh.x + 8, sh.y - 4); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
}

function fist(c, p, r, fill) { c.beginPath(); c.arc(p.x, p.y, r, 0, 6.28); c.fillStyle = fill; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke() }

function tint(c, AX, AY, rgb, a) { c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(AX, AY, 1000, 820) }

module.exports = { NAVY, lerp, cl, glowBall, aura, common, startCombo, combo, comboPose, proj, wall, place, inFront, beam, bolt, head, shape, cape, fist, tint };

},
"app/engines/stickvid/fighters/frost.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k;
const ICE = '#8fe3ff', PALE = '#e6f9ff';

function spike(c, x, y, w, h, fill) { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke() }

module.exports = {
  id: 'frost', name: 'Frostbite', title: 'The Ice Witch', color: '#8fe3ff', dark: '#4fa8c9', ultName: 'Blizzard', bannerTxt: 'BLIZZARD!', dodgeWord: 'ice',
  powers: ['Ice shards that slow enemies down', 'Frost Nova blasts away anyone close', 'BLIZZARD: freezes the enemy, then icicles fall'],
  showcase: 'cast', showcaseT: 0.06, hatLift: 45,
  RULE: { hp: 200, ultTime: 15, shardDmg: 6, shardCd: 1.28, shardSpd: 880, shardHome: 450, slowDur: 1.4, slowMul: 0.75, novaDmg: 6, novaCd: 2.0, novaR: 165, novaSk: 0.5, frzDur: 1.2, shatterDmg: 6, iceDmg: 6, iceDur: 3.0, iceEvery: 0.36, iceSpr: 280, mageSpd: 230 },
  init(G, o) { const s = o.s; s.slowT = 0; s.blizT = 0; s.iceT = 0; s.iceNext = 0; s.icicles = []; s.frzOn = false; s.flakes = 0 },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W, s = o.s;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'cast') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.1) { o.fired = true; G.proj.push({ owner: o, x: o.x + o.face * 46, y: o.y - 112, vx: o.face * R.shardSpd, checked: false, t: 0, react: 210, hitR: 24, parryCol: PALE, parryN: 16 }); G.ev.push(['shard', G.t]) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'nova') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.12) {
        o.fired = true; G.fx.push({ k: 'ring', x: o.x, y: o.y - 80, t: 0, dur: .45, col: ICE, R: R.novaR }); G.fx.push({ k: 'ring', x: o.x, y: o.y - 80, t: 0, dur: .3, col: '#ffffff', R: R.novaR * 0.7 });
        G.fx.push({ draw: 1, k: 'nova', side: o.side, x: o.x, y: o.y, t: 0, dur: .5 }); C.burst(G, o.x, o.y - 80, PALE, 30, 520); G.ev.push(['nova', G.t]);
        if (ad < R.novaR && Math.abs(e.y - o.y) < 140 && !e.hidden) { C.hurt(G, e, R.novaDmg, dir, 720, 480, ICE, o); s.slowT = Math.max(s.slowT, R.slowDur * 0.6); C.pop(G, e.x, e.y - 230, 'CHILLED!', ICE, 30) }
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'ultcast') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1) o.ultWait = (o.ultWait || 0) + dt; else o.ultWait = 0;
    if (o.ult >= 1 && !e.hidden && e.st !== 'ko' && ((e.grounded && ['idle', 'walk', 'run', 'recover', 'cast', 'shoot', 'reload'].includes(e.st)) || o.ultWait > 4)) {
      o.ult = 0; o.ultWait = 0; o.st = 'ultcast'; o.stT = 0.9; o.vx = 0;
      G.frz = R.frzDur; G.frzBy = o; s.frzOn = true; e.vx = 0; if (e.st === 'hurt' && e.grounded) e.st = 'idle';
      s.blizT = R.frzDur + R.iceDur + 0.6; s.iceT = R.iceDur; s.iceNext = R.frzDur + 0.25;
      C.banner(G, o, 'BLIZZARD!'); G.ev.push(['ult_frost', G.t]); C.burst(G, e.x, e.y - 90, PALE, 40, 380); return;
    }
    const near = ((e.s && Array.isArray(e.s.skels)) ? e.s.skels : []).some(k => !k.dead && Math.abs(k.x - o.x) < 100) && G.r() < dt * R.novaSk;
    if ((ad < 130 || near) && o.cdB <= 0 && o.grounded && !e.hidden) { if (near) o.face = Math.sign(e.s.skels.find(k => !k.dead && Math.abs(k.x - o.x) < 100).x - o.x) || o.face; o.st = 'nova'; o.stT = 0.32; o.fired = false; o.cdB = R.novaCd; G.ev.push(['charge', G.t]); return }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 330 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.mageSpd } else if (ad > 600) { o.st = 'walk'; o.vx = dir * R.mageSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 150 && !e.hidden) { o.st = 'cast'; o.stT = 0.34; o.fired = false; o.cdA = R.shardCd + G.r() * 0.5; o.vx = 0; G.ev.push(['charge', G.t]) }
  },
  projTrail(G, o, f) {
    const tg = o.foe, hm = o.R.shardHome || 0;
    if (hm && !tg.hidden && Math.sign(tg.x - f.x) === Math.sign(f.vx)) { const dy = (tg.y - 95) - f.y; f.y += Math.max(-hm * C.DT, Math.min(hm * C.DT, dy)) }
    if (G.fr() < 0.6) G.parts.push({ x: f.x - Math.sign(f.vx) * 14, y: f.y + (G.fr() - .5) * 12, vx: -f.vx * 0.1, vy: -20 - G.fr() * 30, t: .3, col: G.fr() < .5 ? PALE : ICE, s: 2 + G.fr() * 3, g: 0 })
  },
  projHit(G, o, tg, f) {
    G.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0, dur: .3, col: ICE, R: 60 }); C.burst(G, f.x, f.y, PALE, 14, 260);
    const a = C.hurt(G, tg, o.R.shardDmg, Math.sign(f.vx), 260, 0, ICE, o); G.ev.push(['shardhit', G.t]);
    if (a > 0) { if (!(o.s.slowT > 0)) C.pop(G, tg.x, tg.y - 235, 'SLOWED!', ICE, 28); o.s.slowT = o.R.slowDur }
  },
  projWall(G, o, f) { if (f.x < 0 || f.x > C.W) { f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, PALE, 10, 180) } },
  update(G, o, n, dt) {
    const s = o.s, R = o.R, W = C.W, GY = C.GY;
    if (s.slowT > 0) {
      s.slowT -= dt;
      if (!G.over && !n.hidden && n.st !== 'hurt' && n.st !== 'ko' && Math.abs(n.vx) < 420) n.x = Math.max(40, Math.min(W - 40, n.x - n.vx * dt * (1 - R.slowMul)));
      if (!n.hidden && G.fr() < dt * 18) G.parts.push({ x: n.x + (G.fr() - .5) * 50, y: n.y - 20 - G.fr() * 150, vx: 0, vy: -30, t: .5, col: G.fr() < .5 ? PALE : ICE, s: 2 + G.fr() * 3, g: 0 });
    }
    const myFrz = G.frz > 0 && G.frzBy === o;
    if (myFrz && n.st !== 'hurt' && n.st !== 'ko') n.vx = 0;
    if (s.frzOn && !myFrz) {
      s.frzOn = false;
      if (!G.over && !n.hidden) { C.burst(G, n.x, n.y - 100, PALE, 40, 460, 120); G.fx.push({ k: 'ring', x: n.x, y: n.y - 100, t: 0, dur: .4, col: '#ffffff', R: 120 }); G.ev.push(['shatter', G.t]); C.hurt(G, n, R.shatterDmg, Math.sign(n.x - o.x) || 1, 300, 300, ICE, o); C.pop(G, n.x, n.y - 250, 'SHATTER!', PALE, 32) }
    }
    if (s.blizT > 0) s.blizT -= dt;
    if (s.iceNext > 0 && !G.over) {
      s.iceNext -= dt;
      if (s.iceNext <= 0) {
        if (s.iceT > 0) { s.iceNext = R.iceEvery; s.iceT -= R.iceEvery; const tx = Math.max(50, Math.min(W - 50, n.x + (G.r() - .5) * R.iceSpr + n.vx * 0.3)); s.icicles.push({ tx, ty: C.floorY(G, tx, n.y), t: 0, dur: 0.6 }); G.ev.push(['icicle', G.t]) }
        else s.iceNext = 0;
      }
    }
    for (const m of s.icicles) {
      m.t += dt;
      if (m.t >= m.dur && !m.dead) {
        m.dead = true; const fy = m.ty; C.burst(G, m.tx, fy - 10, PALE, 18, 340, 160); G.fx.push({ k: 'ring', x: m.tx, y: fy - 10, t: 0, dur: .3, col: ICE, R: 80 }); G.shake = Math.min(16, G.shake + 3); G.ev.push(['icecrash', G.t]);
        if (!G.over && !n.hidden && Math.abs(n.x - m.tx) < 62 && n.y > fy - 200 && n.y < fy + 30) C.hurt(G, n, R.iceDmg, Math.sign(n.x - m.tx) || 1, 220, 260, ICE, o);
      }
    }
    s.icicles = s.icicles.filter(m => !m.dead);
  },
  canCharge(G, o) { return !(o.s.blizT > 0) && o.st !== 'ultcast' },
  pose(P, o) {
    const st = o.st;
    if (st === 'idle' || st === 'walk') { P.af = [0.55, 1.15] }
    if (st === 'nova') { const k = 1 - Math.max(0, o.stT) / 0.32; if (k < 0.6) { P.af = [0.2, 2.1]; P.ab = [0.3, 2.0]; P.bob = 10; P.glow = k / 0.6 } else { P.af = [2.1, 0]; P.ab = [-2.1, 0]; P.glow = 1; P.bob = -4 } }
    if (st === 'ultcast') { P.af = [2.9, 0.1]; P.ab = [2.7, 0.2]; P.glow = 1 }
  },
  drawHeadBack(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineWidth = 3; c.strokeStyle = NAVY;
    c.fillStyle = '#4fa8c9'; c.beginPath(); c.moveTo(-16, -6); c.lineTo(-30, 10); c.lineTo(-22, 4); c.lineTo(-30, 26); c.lineTo(-14, 12); c.closePath(); c.fill(); c.stroke();
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k, a = o.anim || 0; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineWidth = 3; c.strokeStyle = NAVY; c.lineJoin = 'round';
    c.fillStyle = '#5fb9d9'; c.beginPath(); c.ellipse(0, -14, 21, 7, 0, 0, 6.28); c.fill(); c.stroke();
    for (const [x, w, h] of [[-15, 5, 18], [15, 5, 18], [-8, 6, 28], [8, 6, 28], [0, 7, 40]]) spike(c, x, -16, w, h, x === 0 ? '#ffffff' : PALE);
    c.fillStyle = '#ffffff'; c.globalAlpha = 0.6 + 0.4 * Math.sin(a * 6); c.beginPath(); c.arc(0, -15, 4, 0, 6.28); c.fill(); c.restore();
  },
  drawAfterArm(c, o, k) {
    const { P, af, ab } = k, h = af[2], a = o.anim || 0;
    c.save(); c.lineCap = 'round'; c.strokeStyle = NAVY; c.lineWidth = 10; c.beginPath(); c.moveTo(h.x - 4, h.y + 34); c.lineTo(h.x + 4, h.y - 52); c.stroke(); c.strokeStyle = '#d7f4ff'; c.lineWidth = 5; c.stroke();
    c.translate(h.x + 5, h.y - 60); c.lineWidth = 3; c.strokeStyle = NAVY; c.fillStyle = ICE; c.beginPath(); c.moveTo(0, -24); c.lineTo(10, -4); c.lineTo(0, 10); c.lineTo(-10, -4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -18); c.lineTo(4, -4); c.lineTo(0, 2); c.closePath(); c.fill();
    const gl = (P.glow || 0) * 1 + 0.25; const r = 14 + gl * 16 + Math.sin(a * 20) * 2; const g = c.createRadialGradient(0, -4, 0, 0, -4, r * 2); g.addColorStop(0, 'rgba(255,255,255,' + Math.min(1, gl) + ')'); g.addColorStop(0.4, 'rgba(143,227,255,' + Math.min(0.85, gl * 0.8) + ')'); g.addColorStop(1, 'rgba(79,168,201,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -4, r * 2, 0, 6.28); c.fill();
    c.restore();
    if ((P.glow || 0) > 0 && (o.st === 'nova' || o.st === 'ultcast')) { const h2 = ab[2], g2 = c.createRadialGradient(h2.x, h2.y, 0, h2.x, h2.y, 34); g2.addColorStop(0, 'rgba(255,255,255,.95)'); g2.addColorStop(1, 'rgba(143,227,255,0)'); c.fillStyle = g2; c.beginPath(); c.arc(h2.x, h2.y, 34, 0, 6.28); c.fill() }
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (s && s.blizT > 0) { const tot = o.R.frzDur + o.R.iceDur + 0.6, k = Math.min(1, (tot - s.blizT) / 0.4, s.blizT / 0.5); c.fillStyle = `rgba(150,220,255,${0.3 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    for (const m of (o.s && o.s.icicles) || []) { const k = m.t / m.dur; c.save(); c.globalAlpha = 0.35 + 0.45 * k; c.beginPath(); c.ellipse(m.tx, C.GY, 20 + 40 * k, 7 + 6 * k, 0, 0, 6.28); c.strokeStyle = ICE; c.lineWidth = 4; c.stroke(); c.restore() }
  },
  drawProj(c, G, o, f) {
    const sg = Math.sign(f.vx) || 1; c.save(); c.translate(f.x, f.y); c.scale(sg, 1);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 38); g.addColorStop(0, 'rgba(230,249,255,.9)'); g.addColorStop(1, 'rgba(143,227,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 38, 0, 6.28); c.fill();
    c.lineWidth = 3; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.fillStyle = ICE; c.beginPath(); c.moveTo(28, 0); c.lineTo(-6, -10); c.lineTo(-30, 0); c.lineTo(-6, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(24, -1); c.lineTo(-6, -6); c.lineTo(-14, -1); c.closePath(); c.fill(); c.restore();
  },
  drawFx(c, G, o, f, k) {
    if (f.k !== 'nova') return; c.globalAlpha = 1 - k; c.strokeStyle = PALE; c.lineWidth = 4; c.fillStyle = 'rgba(200,240,255,.8)';
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r0 = 30 + 120 * k, r1 = r0 + 34; c.beginPath(); c.moveTo(f.x + Math.cos(a) * r1, f.y - 80 + Math.sin(a) * r1); c.lineTo(f.x + Math.cos(a + 0.12) * r0, f.y - 80 + Math.sin(a + 0.12) * r0); c.lineTo(f.x + Math.cos(a - 0.12) * r0, f.y - 80 + Math.sin(a - 0.12) * r0); c.closePath(); c.fill() }
  },
  drawFront(c, G, o, vt) {
    const s = o.s; if (!s) return; const n = o.foe, t = G.t || 0;
    if (s.blizT > 0) {
      const tot = o.R.frzDur + o.R.iceDur + 0.6, k = Math.min(1, (tot - s.blizT) / 0.4, s.blizT / 0.5); c.save(); c.globalAlpha = 0.85 * k; c.fillStyle = '#ffffff';
      for (let i = 0; i < (C.W > 1000 ? 150 : 90); i++) { const sx = (i * 137.5) % C.W, sp = 90 + (i * 53) % 110, y = ((i * 211) % C.H + t * sp) % C.H, x = (sx + Math.sin(t * 1.7 + i) * 22 - t * 60 + 2000) % C.W; c.beginPath(); c.arc(x, y, 1.5 + (i % 4), 0, 6.28); c.fill() }
      c.restore();
    }
    if (G.frz > 0 && G.frzBy === o && n && !n.hidden) {
      const fk = Math.min(1, (o.R.frzDur - G.frz) / 0.15, G.frz / 0.12 + 0.3), x0 = n.x - 58, y0 = n.y - 230, w = 116, h = 236; c.save(); c.globalAlpha = fk;
      const g = c.createLinearGradient(x0, y0, x0 + w, y0 + h); g.addColorStop(0, 'rgba(230,249,255,.6)'); g.addColorStop(0.5, 'rgba(143,227,255,.38)'); g.addColorStop(1, 'rgba(79,168,201,.55)');
      c.beginPath(); c.moveTo(x0 + 10, y0 + 12); c.lineTo(x0 + 40, y0 - 8); c.lineTo(x0 + w - 18, y0); c.lineTo(x0 + w, y0 + 30); c.lineTo(x0 + w - 4, y0 + h); c.lineTo(x0 + 4, y0 + h); c.lineTo(x0, y0 + 40); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#e6f9ff'; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 + 18, y0 + 30); c.lineTo(x0 + 18, y0 + 120); c.moveTo(x0 + 30, y0 + 22); c.lineTo(x0 + 30, y0 + 60); c.stroke();
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(x0 + w - 20, y0 + 50); c.lineTo(x0 + w - 44, y0 + 90); c.lineTo(x0 + w - 30, y0 + 130); c.stroke(); c.restore();
    }
    for (const m of s.icicles || []) {
      const k = m.t / m.dur, y = lerp(-140, (m.ty || C.GY) - 30, k * k); c.save(); c.translate(m.tx, y); c.lineWidth = 4; c.strokeStyle = NAVY; c.lineJoin = 'round';
      c.fillStyle = 'rgba(230,249,255,.35)'; c.fillRect(-6, -150, 12, 90);
      c.fillStyle = ICE; c.beginPath(); c.moveTo(-18, -70); c.lineTo(18, -70); c.lineTo(0, 30); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-10, -66); c.lineTo(-2, -66); c.lineTo(-1, 10); c.closePath(); c.fill(); c.restore();
    }
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Ice Shard: ' + R.shardDmg + ' dmg + slow', 'Frost Nova: ' + R.novaDmg + ' dmg up close', o.s.blizT > 0 ? 'BLIZZARD! ' + R.iceDmg + ' per icicle' : 'Blizzard in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/gun.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';

function fire(G, o, rico) {
  const R = o.R;
  G.proj.push({ owner: o, x: o.x + o.face * 58, y: o.y - 112, vx: o.face * R.shotSpd, checked: false, t: 0, dmg: rico ? R.ricoDmg : R.shotDmg, bounce: rico ? 1 : 0, rico, react: 290, hitR: 18, parryCol: '#ffe9a0', parryN: 14 });
  o.ammo--;
  G.fx.push({ k: 'flash', x: o.x + o.face * 62, y: o.y - 112, f: o.face, t: 0, dur: .08 }); G.ev.push([rico ? 'rico' : 'shot', G.t]);
}

function revolver(c, hh, ang, cc) {
  const dd = { x: Math.sin(ang), y: Math.cos(ang) };
  c.save(); c.translate(hh.x, hh.y); c.rotate(Math.atan2(dd.y, dd.x)); c.lineWidth = 4; c.strokeStyle = NAVY; c.fillStyle = cc; c.beginPath(); c.rect(-4, -9, 44, 12); c.fill(); c.stroke();
  c.fillStyle = '#6b3f1d'; c.beginPath(); c.rect(-9, -2, 14, 22); c.fill(); c.stroke(); c.restore();
}

module.exports = {
  id: 'gun', name: 'Dusty', title: 'The Gunslinger', color: '#f2c879', dark: '#b98c3e', ultName: 'High Noon', bannerTxt: 'HIGH NOON!', dodgeWord: 'bullets',
  RULE: { hp: 200, ultTime: 15, shotDmg: 2, shotCd: 0.33, shotSpd: 1400, ammo: 6, reload: 1.6, ricoDmg: 6, ricoCd: 5, kickDmg: 5, kickCd: 3.5, hnDmg: 5, mageSpd: 230 },
  init(G, o) { o.ammo = o.R.ammo },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'highnoon') {
      o.vx = 0; o.stT -= dt; o.face = Math.sign(e.x - o.x) || 1;
      if (o.stT <= 1.25 && !e.hidden && e.st !== 'ko' && o.hnShots < 6) {
        o.hnT -= dt;
        if (o.hnT <= 0) {
          o.hnT = 0.19; o.hnShots++; G.fx.push({ k: 'tracer', x1: o.x + o.face * 60, y1: o.y - 112, x2: e.x, y2: e.y - 95, t: 0, dur: .14 }); G.fx.push({ k: 'flash', x: o.x + o.face * 62, y: o.y - 112, f: o.face, t: 0, dur: .08 }); G.ev.push(['shot', G.t]);
          C.hurt(G, e, R.hnDmg, o.face, 120, 0, '#ffd54a', o);
        }
      }
      if (o.stT <= 0) { o.st = 'idle'; G.frz = 0; G.frzBy = null; o.ammo = 6 }
      return;
    }
    if (o.st === 'shoot') { o.vx = 0; o.stT -= dt; if (!o.fired && o.stT <= 0.12) { o.fired = true; fire(G, o, o.rico) } if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'reload') { const wb = dir > 0 ? o.x < 150 : o.x > W - 150; o.vx = (ad < 300 && !wb) ? -dir * R.mageSpd * 0.6 : 0; o.face = dir; o.rl -= dt; o.stT = o.rl; if (o.rl <= 0) { o.ammo = R.ammo; o.st = 'idle'; G.ev.push(['reloaded', G.t]) } return }
    if (o.st === 'kick') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.12) { o.fired = true; G.ev.push(['swing', G.t]); if (ad < 125 && Math.abs(e.y - o.y) < 140 && !e.hidden) { C.hurt(G, e, R.kickDmg, dir, 720, 450, '#f2c879', o); C.pop(G, e.x, e.y - 235, 'KICK!', '#f2c879', 30) } }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1) { o.ultWait = (o.ultWait || 0) + dt } else o.ultWait = 0;
    if (o.ult >= 1 && !e.hidden && e.st !== 'ko' && (ad > 260 || o.ultWait > 4)) {
      o.ult = 0; o.ultWait = 0; o.st = 'highnoon'; o.stT = 2.6; o.hnT = 0; o.hnShots = 0; G.frz = 2.6; G.frzBy = o; C.banner(G, o, 'HIGH NOON!'); G.ev.push(['ult_gun', G.t]); return;
    }
    if (ad < 120 && o.cdB <= 0 && o.grounded && !e.hidden) { o.st = 'kick'; o.stT = 0.3; o.fired = false; o.cdB = R.kickCd; return }
    if (o.ammo <= 0) { if (!(o.rl > 0)) { o.rl = R.reload; C.pop(G, o.x, o.y - 200, 'RELOAD', '#f2c879', 28); G.ev.push(['reload', G.t]) } o.st = 'reload'; o.stT = o.rl; return }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 340 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.mageSpd } else if (ad > 620) { o.st = 'walk'; o.vx = dir * R.mageSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 90 && !e.hidden) { o.rico = o.cdC <= 0; if (o.rico) { o.cdC = R.ricoCd } o.st = 'shoot'; o.stT = 0.22; o.fired = false; o.cdA = R.shotCd; o.vx = 0 }
  },
  canCharge(G, o) { return o.st !== 'highnoon' },
  projTrail(G, o, f) { if (f.rico && G.fr() < 0.8) G.parts.push({ x: f.x, y: f.y, vx: 0, vy: 0, t: .18, col: '#ffd54a', s: 3, g: 0 }) },
  projHit(G, o, tg, f) {
    C.burst(G, f.x, f.y, '#ffd54a', 8, 200); C.hurt(G, tg, f.dmg, Math.sign(f.vx), f.rico ? 300 : 110, 0, '#ffd54a', o);
    if (f.rico) C.pop(G, tg.x, tg.y - 235, 'RICOCHET!', '#ffd54a', 28); G.ev.push(['bhit', G.t]);
  },
  projWall(G, o, f) {
    const W = C.W;
    if (f.x < 8 || f.x > W - 8) {
      if (f.bounce > 0) { f.bounce--; f.vx = -f.vx; f.x = Math.max(8, Math.min(W - 8, f.x)); f.checked = false; C.burst(G, f.x, f.y, '#ffe9a0', 10, 220); G.ev.push(['ping', G.t]) }
      else { f.dead = true; C.burst(G, Math.max(0, Math.min(W, f.x)), f.y, '#ffe9a0', 6, 150) }
    }
  },
  pose(P, o) {
    const st = o.st;
    if (st === 'idle' || st === 'recover') { P.af = [0.95, 0.35]; P.ab = [0.55, 0.5] }
    if (st === 'walk') { P.af = [0.9, 0.4]; }
    if (st === 'shoot') { const rec = o.stT < 0.12 && o.stT > 0.04; P.af = rec ? [1.85, -0.2] : [1.57, 0]; P.ab = [0.5, 0.6]; P.L = rec ? -0.1 : 0.02; P.lf = [0.4, 0.15]; P.lb = [-0.4, 0.15] }
    if (st === 'reload') { P.af = [0.6, 1.5]; P.ab = [0.8, 1.3]; P.head = 0.25; P.L = 0.05 }
    if (st === 'kick') { const k = 1 - o.stT / 0.3; P.L = -0.25; P.af = [0.6, 0.6]; P.ab = [-0.6, 0.5]; P.lb = [-0.15, 0.1]; P.lf = k < 0.5 ? [0.9, 1.5] : [1.65, 0.05]; P.bob = 0 }
    if (st === 'highnoon') {
      const aim = o.stT > 1.25; P.af = [1.57, 0]; P.ab = aim ? [1.45, 0.35] : [1.52, 0.05]; P.L = 0; P.lf = [0.5, 0.12]; P.lb = [-0.5, 0.12]; P.head = 0.05; P.bob = 0;
      if (o.hnT > 0.12 && o.stT <= 1.25) { P.af = [1.75, -0.15] }
    }
    if (st === 'air') { P.af = [1.6, 0.2] }
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k;
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineWidth = 5; c.strokeStyle = NAVY; c.fillStyle = '#8a5a2b'; c.beginPath(); c.ellipse(0, -12, 36, 8, 0, 0, 6.28); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-16, -14); c.quadraticCurveTo(-18, -38, -6, -36); c.quadraticCurveTo(0, -30, 6, -36); c.quadraticCurveTo(18, -38, 16, -14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5a3418'; c.fillRect(-16, -20, 32, 5); c.restore();
  },
  drawBeforeArm(c, o, k) { revolver(c, k.ab[2], k.ab[3], '#7d88a3') },
  drawAfterArm(c, o, k) { revolver(c, k.af[2], k.af[3], '#aab4cc') },
  drawTint(c, G, o, AX, AY) {
    if (G.frz > 0 && G.frzBy === o) { const k = Math.min(1, (2.6 - G.frz) / 0.25, G.frz / 0.25); c.fillStyle = `rgba(255,190,80,${0.3 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawProj(c, G, o, f) {
    const L = f.rico ? 70 : 50; c.save(); c.lineCap = 'round'; c.strokeStyle = f.rico ? '#ffb020' : '#ffe9a0'; c.lineWidth = f.rico ? 7 : 5; c.shadowColor = '#ffd54a'; c.shadowBlur = 14;
    c.beginPath(); c.moveTo(f.x - Math.sign(f.vx) * L, f.y); c.lineTo(f.x, f.y); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, f.rico ? 6 : 4, 0, 6.28); c.fill(); c.restore();
  },
  drawFront(c, G, o) {
    const n = o.foe;
    if (G.frz > 0 && G.frzBy === o && o.st === 'highnoon' && !n.hidden) {
      const cx = n.x, cy = n.y - 95, lock = o.stT <= 1.25, R = lock ? 46 : 46 + (o.stT - 1.25) * 60; c.save(); c.strokeStyle = lock ? '#ff3b30' : '#ffffff'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, R, 0, 6.28); c.stroke();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.beginPath(); c.moveTo(cx + dx * (R - 14), cy + dy * (R - 14)); c.lineTo(cx + dx * (R + 16), cy + dy * (R + 16)); c.stroke() } c.restore();
    }
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Revolver: 6 shots · ' + R.shotDmg + ' dmg each', 'Ricochet Shot: ' + R.ricoDmg + ' dmg', o.st === 'highnoon' ? 'HIGH NOON! ' + R.hnDmg + ' dmg x6' : 'High Noon in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/knight.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const GUARD = ['idle', 'walk', 'recover', 'charge'];
const ATTACKS = ['slash', 'airslash', 'punch', 'upper', 'kick', 'burst', 'dash', 'flurry', 'charge'];
const UNBLOCKABLE = ['ult', 'highnoon', 'ultcast', 'flurry', 'mega', 'rush', 'fortress'];

function canGuard(G, o, fromDir) {
  return GUARD.includes(o.st) && o.grounded && !o.s.broken && fromDir === -o.face;
}

function spendGuard(G, o, cost, x, y) {
  const s = o.s, R = o.R;
  s.guard -= cost; s.lastBlock = G.t;
  if (G.t - s.blockPop > 0.35) { s.blockPop = G.t; C.pop(G, o.x, o.y - 200, 'BLOCK!', '#e6ecff', 30) }
  C.burst(G, x, y, '#e6ecff', 10, 260); G.ev.push(['block', G.t]);
  G.fx.push({ draw: true, side: o.side, kind: 'clang', x, y, t: 0, dur: .18 });
  if (s.guard <= 0) {
    s.guard = 0; s.broken = true; o.st = 'stagger'; o.stT = R.breakStun; o.vx = 0;
    C.pop(G, o.x, o.y - 240, 'GUARD BREAK!', '#ffcf3f', 34); C.burst(G, x, y, '#9aa6c2', 26, 420); G.ev.push(['shatter', G.t]); G.shake = Math.min(16, G.shake + 8);
  }
}

module.exports = {
  id: 'knight', name: 'Sir Bulwark', title: 'The Knight', color: '#c3cde3', dark: '#8590ab', ultName: 'Fortress', bannerTxt: 'FORTRESS!', dodgeWord: 'swords',
  eyeCol: '#9aa6c2', blade: true, dampStates: ['stagger', 'slash'],
  RULE: {
    hp: 200, ultTime: 16, slash: [4, 5], slashCd: 1.0, chargeDmg: 7, chargeCd: 3.8, chargeSpd: 950, walkSpd: 195,
    guardMax: 60, guardRegen: 7, guardDelay: 1.5, guardRecover: 36, projCost: 2.4, meleeCost: 1.5, breakStun: 1.5, guardP: 0.65, chip: 0.45, poise: 2.5,
    fortDur: 2.6, fortSpd: 650, fortDmg: 4, fortCd: 0.6
  },
  init(G, o) { const s = o.s; s.guard = o.R.guardMax; s.broken = false; s.lastBlock = -9; s.blockPop = -9; s.bashCd = 0; s.projPass = -1; s.projBlock = -1; s.blockedAt = -1; s.lastAmt = 0; s.hitDone = false; s.lastFoeSt = ''; s.holding = false; s.riposte = false },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    if (G.t - s.lastBlock > R.guardDelay && o.st !== 'fortress') { s.guard = Math.min(R.guardMax, s.guard + R.guardRegen * dt); if (s.broken && s.guard >= R.guardRecover) { s.broken = false; C.pop(G, o.x, o.y - 200, 'SHIELD UP!', '#e6ecff', 26) } }
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'stagger') { o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'slash') {
      o.vx = o.face * 30; o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.14) {
        o.hitDone = true; const k = o.combo; G.fx.push({ k: 'arc', x: o.x + o.face * 48, y: o.y - 95, f: o.face, t: 0, dur: .18, big: k === 1, glow: '#c3cde3' }); G.ev.push(['slash', G.t]);
        if (Math.abs(e.x - o.x) < 130 && dy < 150 && !e.hidden) C.hurt(G, e, R.slash[k], o.face, k === 1 ? 560 : 220, k === 1 ? 360 : 0, '#e6ecff', o);
      }
      if (o.stT <= 0) { o.combo++; if (o.combo < 2 && Math.abs(e.x - o.x) < 140 && !G.over && !e.hidden) { o.st = 'slash'; o.stT = 0.36; o.hitDone = false } else { o.combo = 0; o.st = 'recover'; o.stT = 0.35; o.cdA = R.slashCd } }
      return;
    }
    if (o.st === 'recover') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'charge') {
      o.stT -= dt; o.vx = o.face * R.chargeSpd;
      if (G.fr() < 0.6) G.parts.push({ x: o.x, y: o.y - 80 + (G.fr() - .5) * 90, vx: -o.face * 60, vy: 0, t: .25, col: '#c3cde3', s: 4, g: 0, line: 1 });
      if (!o.hitDone && Math.abs(e.x - o.x) < 70 && dy < 150 && !e.hidden) {
        o.hitDone = true; G.fx.push({ k: 'ring', x: e.x - o.face * 30, y: e.y - 95, t: 0, dur: .3, col: '#e6ecff', R: 90 }); G.ev.push(['slam', G.t]);
        C.hurt(G, e, R.chargeDmg, o.face, 720, 420, '#e6ecff', o); C.pop(G, e.x, e.y - 235, 'BASH!', '#e6ecff', 30);
        o.st = 'recover'; o.stT = 0.35; o.vx = o.face * 120; return;
      }
      if (o.stT <= 0 || (o.x <= 41 && o.face < 0) || (o.x >= W - 41 && o.face > 0)) { o.st = 'recover'; o.stT = 0.4; o.vx = o.face * 150 }
      return;
    }
    if (o.st === 'fortress') {
      o.stT -= dt; s.bashCd -= dt; o.face = dir; o.vx = dir * (ad > 40 ? R.fortSpd : 0);
      if (G.fr() < 0.8) G.parts.push({ x: o.x + (G.fr() - .5) * 60, y: o.y - 20 - G.fr() * 150, vx: 0, vy: -90, t: .4, col: G.fr() < .5 ? '#ffcf3f' : '#fff3c4', s: 4 + G.fr() * 3, g: 0 });
      if (s.bashCd <= 0 && ad < 80 && dy < 160 && !e.hidden) {
        s.bashCd = R.fortCd; G.fx.push({ k: 'ring', x: e.x, y: e.y - 95, t: 0, dur: .35, col: '#ffcf3f', R: 120 }); G.ev.push(['slam', G.t]); G.shake = Math.min(18, G.shake + 6);
        C.hurt(G, e, R.fortDmg, dir, 760, 480, '#ffcf3f', o);
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.4; o.vx = 0 }
      return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && o.grounded && !e.hidden && e.st !== 'ko') {
      o.ult = 0; o.st = 'fortress'; o.stT = R.fortDur; s.bashCd = 0; s.guard = R.guardMax; s.broken = false; C.banner(G, o, 'FORTRESS!'); G.ev.push(['ult_knight', G.t]); return;
    }
    if (e.st !== s.lastFoeSt) { if (ATTACKS.includes(e.st)) s.holding = G.r() < R.guardP; s.lastFoeSt = e.st }
    if (ad < 130 && ATTACKS.includes(e.st) && s.holding && !s.broken) { o.st = 'idle'; o.vx = 0; return }
    if (ad < 115 && dy < 140 && (o.cdA <= 0 || (s.riposte && o.cdA <= 0.5))) { s.riposte = false; o.st = 'slash'; o.stT = 0.36; o.hitDone = false; o.combo = 0; o.vx = 0; return }
    if (ad > 200 && ad < 560 && o.cdB <= 0 && G.r() < dt * 3) { o.st = 'charge'; o.stT = Math.min(0.7, (ad + 60) / R.chargeSpd); o.hitDone = false; o.cdB = R.chargeCd; G.ev.push(['dash', G.t]); return }
    if (ad < 115) { o.st = 'idle'; o.vx = 0; return }
    o.st = 'walk'; o.vx = dir * R.walkSpd;
  },
  blockProj(G, o, f) {
    if (o.st === 'fortress') { C.burst(G, f.x, f.y, '#ffcf3f', 10, 240); G.ev.push(['block', G.t]); return true }
    if (canGuard(G, o, Math.sign(f.vx))) { o.s.projBlock = G.t; o.s.projAt = [f.x, f.y]; return false }
    o.s.projPass = G.t;
    return false;
  },
  incoming(G, o, amt, src, info) {
    const s = o.s, R = o.R;
    s.lastAmt = amt;
    if (s.projBlock === G.t) { spendGuard(G, o, amt * R.projCost, s.projAt[0], s.projAt[1]); s.blockedAt = G.t; return amt * R.chip }
    if (o.st === 'fortress') {
      if (G.t - s.blockPop > 0.35) { s.blockPop = G.t; C.pop(G, o.x, o.y - 200, 'IMMUNE!', '#ffcf3f', 28) }
      return 0;
    }
    if (s.projPass === G.t || !src || src === o) return amt;
    if (Math.abs(src.x - o.x) > 260 || UNBLOCKABLE.includes(src.st)) return amt;
    if (canGuard(G, o, info.dir)) { spendGuard(G, o, amt * o.R.meleeCost, o.x + o.face * 40, o.y - 105); if (Math.abs(src.x - o.x) < 140 && G.r() < 0.5) s.riposte = true; return 0 }
    return amt;
  },
  superArmor(G, o) { return o.st === 'fortress' || o.s.blockedAt === G.t || (o.s.lastAmt <= o.R.poise && o.st !== 'stagger') },
  canCharge(G, o) { return o.st !== 'fortress' },
  pose(P, o) {
    const st = o.st, t = o.anim;
    if (st === 'idle' || st === 'recover') { P.ab = [1.25, 0.35]; P.af = [0.45, 0.6]; P.L = 0.06 }
    if (st === 'walk') { P.ab = [1.25, 0.35]; P.af = [0.5 + 0.15 * Math.sin(t * 9), 0.6]; P.L = 0.1 }
    if (st === 'slash') {
      const k = cl(1 - o.stT / 0.36), first = o.combo === 0;
      if (k < 0.45) { P.af = first ? [lerp(0.6, 2.9, k / 0.45), 0.2] : [lerp(0.6, -0.4, k / 0.45), 0.6]; P.L = -0.08 }
      else { const q = cl((k - 0.45) / 0.3); P.af = first ? [lerp(2.9, 0.4, q), 0] : [lerp(-0.4, 2.2, q), 0]; P.L = 0.26 }
      P.ab = [1.0, 0.9]; P.lf = [0.65, 0.3]; P.lb = [-0.55, 0.2];
    }
    if (st === 'charge' || st === 'fortress') { P.L = 0.45; P.ab = [1.57, 0.05]; P.af = [0.9, 1.0]; const s = Math.sin(t * 16); P.lf = [0.8 * s, 0.4 + 0.6 * Math.max(0, s)]; P.lb = [-0.8 * s, 0.4 + 0.6 * Math.max(0, -s)]; P.bob = -Math.abs(Math.cos(t * 16)) * 5 }
    if (st === 'stagger') { const w = Math.sin(t * 18) * 0.15; P.L = -0.35 + w; P.af = [2.4, 0.4]; P.ab = [2.2, 0.5]; P.lf = [0.45, 0.6]; P.lb = [-0.2, 0.4]; P.head = -0.25 }
    if (st === 'win') { P.af = [3.05, 0]; P.ab = [1.4, 0.3] }
  },
  drawHeadBack(c, o, k) {
    const { hd, P } = k, w = Math.sin(o.anim * (o.st === 'charge' || o.st === 'fortress' ? 20 : 5)) * 3;
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    c.beginPath(); c.moveTo(-6, -20); c.quadraticCurveTo(-30, -44 + w, -40, -24 + w); c.quadraticCurveTo(-24, -30, -6, -14); c.fillStyle = '#e8433f'; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    c.beginPath(); c.arc(0, 0, 21, Math.PI, 0); c.lineTo(21, 10); c.lineTo(-21, 10); c.closePath(); c.fillStyle = '#9aa6c2'; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = NAVY; c.fillRect(2, -3, 18, 5); c.restore();
  },
  drawBeforeArm(c, o, k) {
    const h = k.af[2], d = k.dir(k.af[3]), tip = { x: h.x + d.x * 75, y: h.y + d.y * 75 };
    c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x - d.x * 12, h.y - d.y * 12); c.lineTo(tip.x, tip.y); c.strokeStyle = NAVY; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#eef3ff'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.moveTo(h.x + d.y * 12, h.y - d.x * 12); c.lineTo(h.x - d.y * 12, h.y + d.x * 12); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#ffcf3f'; c.lineWidth = 7; c.stroke();
  },
  drawAfterArm(c, o, k) {
    const s = k.ab[2], broken = o.s && o.s.broken, glow = o.st === 'fortress';
    c.save(); c.translate(s.x + 8, s.y);
    if (glow) { const g = c.createRadialGradient(12, -4, 4, 12, -4, 70); g.addColorStop(0, 'rgba(255,230,140,.9)'); g.addColorStop(1, 'rgba(255,207,63,0)'); c.fillStyle = g; c.beginPath(); c.arc(12, -4, 70, 0, 6.28); c.fill() }
    if (broken) c.globalAlpha *= 0.45;
    c.beginPath(); c.moveTo(-6, -38); c.lineTo(30, -38); c.quadraticCurveTo(34, 10, 12, 30); c.quadraticCurveTo(-10, 10, -6, -38); c.fillStyle = glow ? '#ffcf3f' : '#3b5bdb'; c.fill(); c.lineWidth = 6; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = glow ? '#fff3c4' : '#ffcf3f'; c.fillRect(9, -34, 6, 56); c.fillRect(-2, -14, 30, 6);
    if (broken) { c.strokeStyle = NAVY; c.lineWidth = 3; c.beginPath(); c.moveTo(4, -36); c.lineTo(14, -12); c.lineTo(6, 4); c.lineTo(16, 22); c.stroke() }
    c.restore();
  },
  drawTint(c, G, o, AX, AY) {
    if (o.st === 'fortress') { const k = Math.min(1, (o.R.fortDur - o.stT) / 0.3, o.stT / 0.3); c.fillStyle = `rgba(255,207,63,${0.22 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawBehind(c, G, o) {
    if (o.st === 'fortress' && !o.hidden) {
      const r = 105 + Math.sin(o.anim * 10) * 6; c.save(); c.globalAlpha = 0.85; c.beginPath(); c.arc(o.x, o.y - 90, r, 0, 6.28);
      const g = c.createRadialGradient(o.x, o.y - 90, r * 0.4, o.x, o.y - 90, r); g.addColorStop(0, 'rgba(255,207,63,0)'); g.addColorStop(0.8, 'rgba(255,207,63,.25)'); g.addColorStop(1, 'rgba(255,240,180,.7)');
      c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,207,63,.9)'; c.stroke(); c.restore();
    }
  },
  drawFx(c, G, o, f, k) {
    if (f.kind !== 'clang') return;
    c.globalAlpha = 1 - k; c.translate(f.x, f.y); const R = 34 + 30 * k;
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.lineCap = 'round'; c.shadowColor = '#9ad1ff'; c.shadowBlur = 18;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke() }
  },
  panel(G, o) {
    const R = o.R, s = o.s, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Sword: ' + R.slash.join('-') + ' dmg · Charge ' + R.chargeDmg, s.broken ? 'Shield BROKEN · ' + Math.ceil(s.guard) + '/' + R.guardMax : 'Shield: ' + Math.ceil(s.guard) + '/' + R.guardMax + ' blocks front',
      o.st === 'fortress' ? 'FORTRESS! Invincible charge' : 'Fortress in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/mage.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ROBE = '#4b2e8a', GEM = '#e0ccff', ARC = '#b38cff';

function blob(c, fn, fill, lw = 5) { c.beginPath(); fn(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke() }

module.exports = {
  id: 'mage', name: 'Arcanis', title: 'The Mage', color: '#b38cff', dark: '#7550c9', ultName: 'Arcane Storm', bannerTxt: 'ARCANE STORM!', dodgeWord: 'orbs',
  dampStates: ['cast', 'bonk', 'blink', 'ultcast'],
  RULE: { hp: 200, ultTime: 15, orbDmg: 7, orbCd: 1.55, orbSpd: 600, bonkDmg: 5, bonkCd: 2.6, blinkCd: 4.5, blinkDmg: 4, stormDur: 3.6, stormEvery: 0.3, stormWarn: 0.5, stormDmg: 5, stormR: 70, mageSpd: 245 },
  init(G, o) { o.s.stormT = 0; o.s.stormNext = 0; o.s.bolts = []; o.s.bx = 0 },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { if (o.s.casting) { o.s.casting = false; o.cdA = Math.min(o.cdA, 0.2) } o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'cast') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.1) {
        o.fired = true; o.s.casting = false;
        G.proj.push({ owner: o, x: o.x + o.face * 62, y: o.y - 122, vx: o.face * R.orbSpd, checked: false, t: 0, react: 230, hitR: 28, parryCol: GEM, parryN: 16, ph: G.fr() * 6.28 });
        G.fx.push({ k: 'ring', x: o.x + o.face * 62, y: o.y - 122, t: 0, dur: .25, col: ARC, R: 46 }); G.ev.push(['orb', G.t]);
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'bonk') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.12) {
        o.fired = true; G.fx.push({ k: 'arc', x: o.x + o.face * 40, y: o.y - 100, f: o.face, t: 0, dur: .16, glow: ARC }); G.ev.push(['swing', G.t]);
        if (ad < 130 && Math.abs(e.y - o.y) < 140 && !e.hidden) { C.hurt(G, e, R.bonkDmg, dir, 640, 380, ARC, o); C.pop(G, e.x, e.y - 235, 'BONK!', GEM, 30) }
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'blink') {
      o.vx = 0; o.stT -= dt;
      if (o.hidden && o.stT <= 0.16) {
        o.hidden = false; o.x = o.s.bx; o.face = Math.sign(e.x - o.x) || 1;
        C.burst(G, o.x, o.y - 90, ARC, 22, 300); C.burst(G, o.x, o.y - 90, '#ffffff', 8, 200);
        G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .3, col: ARC, R: 90 });
      }
      if (o.stT <= 0) { o.hidden = false; o.st = 'idle' }
      return;
    }
    if (o.st === 'ultcast') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && !e.hidden && o.grounded) {
      o.ult = 0; o.s.stormT = R.stormDur; o.s.stormNext = 0.55; o.st = 'ultcast'; o.stT = 1.0; o.vx = 0;
      C.banner(G, o, 'ARCANE STORM!'); G.ev.push(['ult_mage', G.t]); return;
    }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 150 && o.cdB <= 0 && o.grounded && !e.hidden) {
      o.st = 'blink'; o.stT = 0.36; o.cdB = R.blinkCd; o.hidden = true; o.vx = 0;
      C.burst(G, o.x, o.y - 90, ARC, 22, 300); G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .3, col: ARC, R: 90 }); G.ev.push(['blink', G.t]);
      if (ad < 120 && Math.abs(e.y - o.y) < 140) { C.hurt(G, e, R.blinkDmg, dir, 420, 260, ARC, o); C.pop(G, e.x, e.y - 235, 'ZAP!', GEM, 30) }
      const far = e.x < W / 2 ? W - 120 : 120;
      o.s.bx = Math.max(70, Math.min(W - 70, far + (G.r() - .5) * 120));
      return;
    }
    if (ad < 115 && o.cdC <= 0 && o.grounded && !e.hidden) { o.st = 'bonk'; o.stT = 0.3; o.fired = false; o.cdC = R.bonkCd; return }
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 360 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.mageSpd } else if (ad > 640) { o.st = 'walk'; o.vx = dir * R.mageSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 150 && !e.hidden) { o.st = 'cast'; o.stT = 0.34; o.fired = false; o.s.casting = true; o.cdA = R.orbCd + G.r() * 0.5; o.vx = 0; G.ev.push(['charge', G.t]) }
  },
  projTrail(G, o, f) { if (G.fr() < 0.6) G.parts.push({ x: f.x - Math.sign(f.vx) * 12, y: f.y + Math.sin(f.t * 14 + f.ph) * 8 + (G.fr() - .5) * 14, vx: -f.vx * 0.1, vy: (G.fr() - .5) * 40, t: .35, col: G.fr() < .5 ? GEM : ARC, s: 3 + G.fr() * 3, g: 0 }) },
  projHit(G, o, tg, f) { G.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0, dur: .3, col: ARC, R: 70 }); C.burst(G, f.x, f.y, GEM, 14, 260); C.hurt(G, tg, o.R.orbDmg, Math.sign(f.vx), 260, 0, ARC, o); G.ev.push(['orbhit', G.t]) },
  projWall(G, o, f) { if (f.x < 0 || f.x > C.W) { f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, ARC, 12, 180) } },
  update(G, o, n, dt) {
    const s = o.s, R = o.R, W = C.W, GY = C.GY;
    if (s.stormT > 0 && !G.over) {
      s.stormT -= dt; s.stormNext -= dt;
      if (s.stormNext <= 0) {
        s.stormNext = R.stormEvery;
        const near = G.r() < 0.65, x = near ? n.x + n.vx * 0.3 + (G.r() - .5) * 170 : 60 + G.r() * (W - 120);
        const bx = Math.max(50, Math.min(W - 50, x)); s.bolts.push({ x: bx, ty: C.floorY(G, bx, n.y), t: 0, warn: R.stormWarn });
      }
    }
    for (const b of s.bolts) {
      b.t += dt;
      if (b.t >= b.warn && !b.done) {
        b.done = true; G.fx.push({ draw: true, side: o.side, k: 'bolt', x: b.x, ty: b.ty, t: 0, dur: .24, seed: G.fr() * 1000 });
        C.burst(G, b.x, b.ty - 8, GEM, 14, 300, 120); C.burst(G, b.x, b.ty - 8, '#ffffff', 6, 200, 80); G.shake = Math.min(16, G.shake + 3); G.ev.push(['zap', G.t]);
        if (!G.over && !n.hidden && Math.abs(n.x - b.x) < R.stormR && n.y > b.ty - 260 && n.y < b.ty + 30) C.hurt(G, n, R.stormDmg, Math.sign(n.x - b.x) || 1, 220, 260, ARC, o);
      }
    }
    s.bolts = s.bolts.filter(b => !b.done);
  },
  canCharge(G, o) { return o.s.stormT <= 0 && o.st !== 'ultcast' },
  pose(P, o) {
    const st = o.st;
    if (st === 'idle' || st === 'recover') { P.af = [0.7, 1.0]; P.ab = [0.2, 0.6] }
    if (st === 'walk') { P.af = [0.7 + Math.sin(o.anim * 9) * 0.1, 1.0] }
    if (st === 'cast') {
      const k = cl(1 - o.stT / 0.34); P.lf = [0.45, 0.2]; P.lb = [-0.4, 0.15]; P.ab = [0.3, 0.7];
      if (k < 0.6) { const q = k / 0.6; P.af = [lerp(0.7, 2.6, q), lerp(1.0, 0.3, q)]; P.L = lerp(0.05, -0.12, q) } else { const q = cl((k - 0.6) / 0.15); P.af = [lerp(2.6, 1.55, q), lerp(0.3, 0.02, q)]; P.L = 0.16 }
      P.glow = k < 0.6 ? k / 0.6 : 1;
    }
    if (st === 'bonk') { const k = cl(1 - o.stT / 0.3); P.af = k < 0.45 ? [lerp(0.7, 3.0, k / 0.45), 0.2] : [lerp(3.0, 1.1, cl((k - 0.45) / 0.2)), 0]; P.L = k < 0.45 ? -0.1 : 0.25; P.lf = [0.6, 0.3]; P.lb = [-0.5, 0.2]; P.ab = [-0.5, 0.8] }
    if (st === 'ultcast') { P.af = [2.9, 0.1]; P.ab = [2.7, 0.3]; P.L = -0.12; P.glow = 1; P.lf = [0.3, 0.1]; P.lb = [-0.3, 0.1]; P.bob = -6 + Math.sin(o.anim * 10) * 3 }
    if (st === 'blink') { P.af = [1.9, 0.2]; P.ab = [-1.9, 0.2]; P.glow = 1 }
    if (st === 'win') { P.af = [2.9, 0.1] }
  },
  drawBody(c, o, k, layer) {
    if (layer !== 'back') return;
    const { neck, hip } = k;
    blob(c, () => { c.moveTo(neck.x - 6, neck.y + 8); c.lineTo(hip.x - 28, hip.y + 50); c.quadraticCurveTo(hip.x, hip.y + 60, hip.x + 28, hip.y + 50); c.closePath() }, ROBE);
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k;
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    blob(c, () => { c.moveTo(-28, -8); c.lineTo(28, -8); c.lineTo(10, -60); c.quadraticCurveTo(-2, -74, -20, -60); c.closePath() }, ROBE);
    c.fillStyle = '#ffcf3f'; c.beginPath(); c.arc(2, -34, 5, 0, 6.28); c.fill();
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    const { af, P, dir } = k, h = af[2], d = dir(af[3]);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x - d.x * 45, h.y - d.y * 45); c.lineTo(h.x + d.x * 60, h.y + d.y * 60); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#b88a52'; c.lineWidth = 5; c.stroke();
    const gx = h.x + d.x * 64, gy = h.y + d.y * 64;
    if (P.glow > 0) {
      const r = 14 + P.glow * 16 + Math.sin(o.anim * 30) * 2, g = c.createRadialGradient(gx, gy, 0, gx, gy, r * 2.2);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(224,204,255,.95)'); g.addColorStop(1, 'rgba(179,140,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, r * 2.2, 0, 6.28); c.fill();
    }
    blob(c, () => c.arc(gx, gy, 12, 0, 6.28), GEM);
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (s.stormT > 0) { const k = Math.min(1, (o.R.stormDur - s.stormT) / 0.4, s.stormT / 0.4); c.fillStyle = `rgba(60,20,130,${0.38 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    for (const b of o.s.bolts) {
      const k = cl(b.t / b.warn); c.save();
      c.globalAlpha = 0.25 + 0.35 * k; const by = b.ty || C.GY, g = c.createLinearGradient(0, 0, 0, by); g.addColorStop(0, 'rgba(179,140,255,0)'); g.addColorStop(1, 'rgba(179,140,255,.45)'); c.fillStyle = g; c.fillRect(b.x - 26 * k, 0, 52 * k, by);
      c.globalAlpha = 0.5 + 0.5 * k; c.beginPath(); c.ellipse(b.x, by, o.R.stormR * (1.3 - 0.3 * k), 12, 0, 0, 6.28); c.setLineDash([10, 8]); c.lineDashOffset = -G.t * 40; c.strokeStyle = k > 0.75 ? '#ffcf3f' : GEM; c.lineWidth = 4; c.stroke();
      c.restore();
    }
  },
  drawProj(c, G, o, f) {
    const y = f.y + Math.sin(f.t * 14 + f.ph) * 6;
    const g = c.createRadialGradient(f.x, y, 0, f.x, y, 46); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(224,204,255,1)'); g.addColorStop(0.6, 'rgba(179,140,255,.7)'); g.addColorStop(1, 'rgba(117,80,201,0)');
    c.fillStyle = g; c.beginPath(); c.arc(f.x, y, 46, 0, 6.28); c.fill();
    c.save(); c.translate(f.x, y); c.rotate(f.t * 8); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 22, 0, 2.2); c.stroke(); c.beginPath(); c.arc(0, 0, 22, 3.14, 5.3); c.stroke(); c.restore();
  },
  drawFx(c, G, o, f, k) {
    if (f.k !== 'bolt') return;
    let rs = f.seed; const rr = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280 };
    const fy = f.ty || C.GY, pts = [[f.x + (rr() - .5) * 60, -30]]; for (let y = 40; y < fy; y += 60) pts.push([f.x + (rr() - .5) * 70, y]); pts.push([f.x, fy]);
    const a = 1 - k; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [w, col] of [[26, `rgba(117,80,201,${.55 * a})`], [11, `rgba(224,204,255,${a})`], [4, `rgba(255,255,255,${a})`]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke() }
    c.globalAlpha = a; c.beginPath(); c.ellipse(f.x, fy, 80 * (0.6 + k), 16, 0, 0, 6.28); c.strokeStyle = GEM; c.lineWidth = 6; c.stroke();
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Arcane Orb: ' + R.orbDmg + ' dmg · long range', 'Blink: teleports when cornered', o.s.stormT > 0 ? 'ARCANE STORM! ' + R.stormDmg + ' dmg bolts' : 'Arcane Storm in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/necro.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const TEAL = '#8ff0d0', GLOW = '#5dffd0', BONE = '#ece6d2', BONE_D = '#b8b09a', CLOAK = '#26313a';
const PASSIVE = ['idle', 'walk', 'run', 'air', 'hurt', 'ko', 'win', 'recover', 'reload', 'parry', 'cast', 'ultcast', 'shoot', 'highnoon', 'summon', 'aim', 'draw', 'nock', 'blink', 'teleport', 'block', 'guard'];

const SKMOD = {
  eyeCol: GLOW,
  pose(P, o) {
    if (o.st === 'rise') { const k = cl(o.stT); P.af = [lerp(2.9, 1.2, k), 0.3]; P.ab = [lerp(2.7, 0.6, k), 0.4]; P.L = lerp(-0.2, 0.1, k); P.lf = [0.3, 0.2]; P.lb = [-0.3, 0.2]; P.bob = 0 }
    if (o.st === 'skswing') { const k = cl(o.stT); if (k < 0.5) { P.af = [lerp(1.2, 2.9, k / 0.5), 0.3]; P.L = -0.08 } else { P.af = [lerp(2.9, 0.6, (k - 0.5) / 0.5), 0.1]; P.L = 0.25 } P.ab = [-0.5, 0.8]; P.lf = [0.6, 0.3]; P.lb = [-0.5, 0.2] }
    if (o.st === 'walk') { P.af = [1.3 + Math.sin(o.anim * 9) * 0.2, 0.5]; P.L = 0.18 }
  },
  drawHeadFront(c, o, k) {
    const { hd } = k; c.fillStyle = NAVY;
    c.beginPath(); c.arc(hd.x + 5, hd.y + 1, 5.5, 0, 6.28); c.arc(hd.x + 13, hd.y + 1, 5.5, 0, 6.28); c.fill();
    c.strokeStyle = NAVY; c.lineWidth = 2.5; c.beginPath(); c.moveTo(hd.x + 1, hd.y + 11); c.lineTo(hd.x + 15, hd.y + 11);
    for (const tx of [4, 8, 12]) { c.moveTo(hd.x + tx, hd.y + 8); c.lineTo(hd.x + tx, hd.y + 14) } c.stroke();
  },
  drawBeforeArm(c, o, k) {
    const { neck, hip } = k; c.strokeStyle = NAVY; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const q = 0.2 + i * 0.17, x = lerp(neck.x, hip.x, q), y = lerp(neck.y, hip.y, q); c.beginPath(); c.moveTo(x - 11, y + 3); c.quadraticCurveTo(x, y - 3, x + 11, y + 3); c.stroke() }
    const h = k.af[2], d = k.dir(k.af[3]), tip = { x: h.x + d.x * 46, y: h.y + d.y * 46 };
    c.beginPath(); c.moveTo(h.x - d.x * 8, h.y - d.y * 8); c.lineTo(tip.x, tip.y); c.strokeStyle = NAVY; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#d9cfae'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.arc(tip.x, tip.y, 8, 0, 6.28); c.fillStyle = '#d9cfae'; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
  }
};

function staff(c, k, glow) {
  const h = k.af[2], d = k.dir(k.af[3]);
  c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x - d.x * 45, h.y - d.y * 45); c.lineTo(h.x + d.x * 60, h.y + d.y * 60); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#b88a52'; c.lineWidth = 5; c.stroke();
  const gx = h.x + d.x * 64, gy = h.y + d.y * 64;
  if (glow > 0) { const r = 18 + glow * 22; const g = c.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, 'rgba(210,255,240,.95)'); g.addColorStop(0.45, 'rgba(93,255,208,.6)'); g.addColorStop(1, 'rgba(93,255,208,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, r, 0, 6.28); c.fill() }
  c.beginPath(); c.arc(gx, gy, 13, 0, 6.28); c.fillStyle = '#f2f2e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
  c.fillStyle = glow > 0 ? GLOW : NAVY; c.beginPath(); c.arc(gx - 4, gy - 2, 3, 0, 6.28); c.arc(gx + 4, gy - 2, 3, 0, 6.28); c.fill();
}

function spawnSkel(G, o, x, army, delay) {
  const W = C.W;
  o.s.skels.push({ x: Math.max(50, Math.min(W - 50, x)), face: Math.sign(o.foe.x - x) || 1, t: -(delay || 0), hp: army ? o.R.armyHp : o.R.skelHp, life: army ? o.R.armyLife : o.R.skelLife, cd: 0.4 + G.r() * 0.3, swing: 0, hitDone: false, army, inv: 0, anim: G.r() * 3, kb: 0, vx: 0 });
}

function killSkel(G, o, s, quiet) {
  s.dead = true; C.burst(G, s.x, C.GY - 70, BONE, 18, 260, 120); C.burst(G, s.x, C.GY - 70, TEAL, 8, 160, 80);
  if (!quiet) { G.fx.push({ draw: true, side: o.side, kind: 'crumble', x: s.x, t: 0, dur: .45 }); G.ev.push(['crumble', G.t]) }
}

function hitSkel(G, o, s, from, dir) {
  if (s.inv > 0 || s.t < 0.5) return;
  s.hp -= 1; s.inv = 0.3; s.kb = dir * 260; C.burst(G, s.x, C.GY - 90, BONE, 8, 200);
  if (s.hp <= 0) killSkel(G, o, s); else G.ev.push(['bone', G.t]);
}

module.exports = {
  id: 'necro', name: 'Hex', title: 'The Necromancer', color: TEAL, dark: '#4fae90', ultName: 'Army of the Dead', bannerTxt: 'ARMY OF THE DEAD!', dodgeWord: 'souls', eyeCol: '#d6fff3',
  dampStates: ['summon', 'swipe', 'ultcast', 'cast'],
  RULE: { hp: 200, ultTime: 16, boltDmg: 5, boltCd: 1.9, boltSpd: 560, drainHeal: 0.6, swipeDmg: 7, swipeCd: 3.2, summonCd: 6.5, maxSkels: 2, skelHp: 3, skelLife: 10, skelDmg: 3, skelCd: 1.15, skelSpd: 150, armyN: 5, armyHp: 2, armyLife: 6, armyDmg: 3, necroSpd: 240, blockSmall: 0.9, blockBig: 0 },
  init(G, o) { o.s.skels = []; o.s.army = 0 },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'cast') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.1) { o.fired = true; G.proj.push({ owner: o, x: o.x + o.face * 60, y: o.y - 118, vx: o.face * R.boltSpd, checked: false, t: 0, react: 200, hitR: 26, parryCol: TEAL, parryN: 16 }); G.ev.push(['drain', G.t]) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'summon') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.3) { o.fired = true; spawnSkel(G, o, o.x + o.face * 110, false, 0); G.ev.push(['rise', G.t]); G.shake = Math.min(16, G.shake + 4) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'swipe') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.14) {
        o.fired = true; G.fx.push({ k: 'arc', x: o.x + o.face * 50, y: o.y - 100, f: o.face, t: 0, dur: .18, big: true, glow: TEAL }); G.ev.push(['swing', G.t]);
        if (ad < 135 && Math.abs(e.y - o.y) < 150 && !e.hidden) { C.hurt(G, e, R.swipeDmg, dir, 640, 380, TEAL, o); C.pop(G, e.x, e.y - 235, 'SOUL REAP!', TEAL, 28) }
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'ultcast') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && !e.hidden) {
      o.ult = 0; o.st = 'ultcast'; o.stT = 1.2; o.vx = 0; o.s.army = R.armyLife + 1.2; C.banner(G, o, 'ARMY OF THE DEAD!'); G.ev.push(['ult_necro', G.t]);
      const offs = [-330, 330, -190, 190, -460, 460].slice(0, R.armyN);
      offs.forEach((dx, i) => spawnSkel(G, o, e.x + dx, true, 0.25 + i * 0.16));
      return;
    }
    if (ad < 120 && o.cdB <= 0 && o.grounded && !e.hidden) { o.st = 'swipe'; o.stT = 0.32; o.fired = false; o.cdB = R.swipeCd; return }
    const alive = o.s.skels.filter(s => !s.army).length;
    if (o.cdC <= 0 && alive < R.maxSkels && o.grounded && ad > 140) { o.st = 'summon'; o.stT = 0.6; o.fired = false; o.cdC = R.summonCd; o.vx = 0; G.ev.push(['summon', G.t]); return }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 320 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.necroSpd } else if (ad > 600) { o.st = 'walk'; o.vx = dir * R.necroSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 150 && !e.hidden) { o.st = 'cast'; o.stT = 0.34; o.fired = false; o.cdA = R.boltCd + G.r() * 0.4; o.vx = 0; G.ev.push(['charge', G.t]) }
  },
  projTrail(G, o, f) { if (G.fr() < 0.7) G.parts.push({ x: f.x - Math.sign(f.vx) * 12, y: f.y + (G.fr() - .5) * 18, vx: -f.vx * 0.12, vy: -30 - G.fr() * 50, t: .32, col: G.fr() < .5 ? TEAL : '#2f8f78', s: 4 + G.fr() * 4, g: 0 }) },
  projHit(G, o, tg, f) {
    G.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0, dur: .3, col: TEAL, R: 70 });
    const dealt = C.hurt(G, tg, o.R.boltDmg, Math.sign(f.vx), 260, 0, TEAL, o); G.ev.push(['drainhit', G.t]);
    if (dealt > 0 && o.hp > 0) {
      const heal = Math.min(o.maxHp - o.hp, dealt * o.R.drainHeal);
      G.fx.push({ draw: true, side: o.side, kind: 'drain', x1: tg.x, y1: tg.y - 100, t: 0, dur: .55 });
      if (heal > 0) { o.hp += heal; C.pop(G, o.x, o.y - 200, '+' + (Math.round(heal * 10) / 10), GLOW, 32) }
    }
  },
  projWall(G, o, f) { if (f.x < 0 || f.x > C.W) { f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, TEAL, 10, 180) } },
  update(G, o, foe, dt) {
    const R = o.R, W = C.W, GY = C.GY;
    if (o.s.army > 0) o.s.army -= dt;
    if (G.over && G.win !== o) { for (const s of o.s.skels) if (!s.dead && s.t >= 0) killSkel(G, o, s, true); o.s.skels = []; return }
    const attacking = !PASSIVE.includes(foe.st) && !foe.hidden;
    for (const s of o.s.skels) {
      s.t += dt; s.anim += dt; s.inv -= dt;
      if (s.t < 0) continue;
      if (s.t < dt * 1.5) { C.burst(G, s.x, GY, '#4a3b2a', 14, 220, 160); C.burst(G, s.x, GY - 10, TEAL, 8, 140, 120); if (s.army) G.ev.push(['rise', G.t]) }
      if (s.t < 0.5) continue;
      if (s.t > s.life + 0.5 || G.over) { if (!G.over || s.t > s.life + 0.5) { killSkel(G, o, s, true) } continue }
      s.x += s.kb * dt; s.kb *= Math.pow(0.004, dt); s.x = Math.max(30, Math.min(W - 30, s.x));
      const dx = foe.x - s.x, adx = Math.abs(dx);
      if (s.swing > 0) {
        s.swing -= dt; s.vx = 0;
        if (!s.hitDone && s.swing <= 0.16) { s.hitDone = true; G.ev.push(['bone', G.t]); if (adx < 85 && Math.abs(foe.y - GY) < 150 && !foe.hidden && !G.over) C.hurt(G, foe, s.army ? R.armyDmg : R.skelDmg, s.face, 220, 0, BONE, o) }
      } else {
        s.face = Math.sign(dx) || s.face; s.cd -= dt;
        if (adx < 75 && s.cd <= 0 && !foe.hidden) { s.swing = 0.36; s.hitDone = false; s.cd = R.skelCd }
        else if (adx > 55) { s.vx = s.face * R.skelSpd * (s.army ? 1.35 : 1); s.x += s.vx * dt } else s.vx = 0;
      }
      if (attacking && adx < 130 && Math.sign(s.x - foe.x) === foe.face && Math.abs(foe.y - GY) < 200) hitSkel(G, o, s, foe, foe.face);
      for (const f of G.proj) if (f.owner === foe && !f.dead && Math.abs(f.x - s.x) < 22 && f.y > GY - 160 && f.y < GY) { f.sk = f.sk || []; if (!f.sk.includes(s)) { f.sk.push(s); C.burst(G, f.x, f.y, BONE, 8, 180); hitSkel(G, o, s, foe, Math.sign(f.vx) || 1); if (G.r() < ((f.hitR || 20) > 22 ? R.blockBig : R.blockSmall)) { f.dead = true; C.pop(G, s.x, GY - 190, 'BLOCKED!', BONE, 26) } } }
    }
    G.proj = G.proj.filter(f => !f.dead);
    o.s.skels = o.s.skels.filter(s => !s.dead);
  },
  canCharge(G, o) { return o.st !== 'ultcast' && !(o.s.army > 0) },
  pose(P, o) {
    const st = o.st;
    if (st === 'idle' || st === 'recover') { P.af = [0.7, 1.0]; P.ab = [0.3, 0.8] }
    if (st === 'walk') { P.af = [0.6, 0.9]; P.L = 0.02 }
    if (st === 'summon') { const k = cl(1 - o.stT / 0.6); if (k < 0.5) { P.af = [lerp(0.7, 0.4, k / 0.5), 0.3]; P.ab = [lerp(0.3, 0.3, k), 0.3]; P.L = 0.15; P.bob = 6 } else { P.af = [2.6, 0.2]; P.ab = [2.4, 0.3]; P.L = -0.12; P.bob = -6 } P.lf = [0.45, 0.2]; P.lb = [-0.45, 0.2]; P.glow = k }
    if (st === 'swipe') { const k = cl(1 - o.stT / 0.32); if (k < 0.45) { P.af = [lerp(1.0, 2.9, k / 0.45), 0.2]; P.L = -0.08 } else { P.af = [lerp(2.9, 0.4, cl((k - 0.45) / 0.3)), 0]; P.L = 0.3 } P.ab = [-0.6, 0.8]; P.lf = [0.65, 0.3]; P.lb = [-0.55, 0.2] }
    if (st === 'ultcast') { const w = Math.sin(o.anim * 10) * 0.08; P.af = [2.85 + w, 0.1]; P.ab = [2.7 - w, 0.2]; P.L = -0.14; P.glow = 1; P.lf = [0.4, 0.1]; P.lb = [-0.4, 0.1]; P.bob = -4 }
    if (st === 'win') { P.af = [2.95, 0.05]; P.ab = [0.4, 1.0] }
  },
  drawBody(c, o, k, layer) {
    if (layer !== 'back') return;
    const { neck, hip } = k; c.beginPath(); c.moveTo(neck.x - 6, neck.y + 8); c.lineTo(hip.x - 28, hip.y + 50); c.quadraticCurveTo(hip.x, hip.y + 60, hip.x + 28, hip.y + 50); c.closePath();
    c.fillStyle = CLOAK; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    c.beginPath(); c.moveTo(-26, 14); c.quadraticCurveTo(-30, -34, 0, -30); c.quadraticCurveTo(30, -30, 26, 14); c.quadraticCurveTo(18, -6, 0, -8); c.quadraticCurveTo(-14, -8, -26, 14);
    c.fillStyle = CLOAK; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke(); c.restore();
  },
  drawBeforeArm(c, o, k) { staff(c, k, k.P.glow || 0) },
  drawTint(c, G, o, AX, AY) {
    if (o.s.army > 0) { const k = Math.min(1, (o.R.armyLife + 1.2 - o.s.army) / 0.4, o.s.army / 0.5); c.fillStyle = `rgba(10,60,50,${0.42 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o, vt) {
    for (const s of o.s.skels) {
      if (s.t < 0) continue;
      const k = s.t < 0.5 ? s.t / 0.5 : Math.max(0, 1 - (s.t - 0.5) / 0.4);
      if (k > 0) { c.save(); c.globalAlpha = 0.85 * k; const g = c.createRadialGradient(s.x, C.GY, 4, s.x, C.GY, 80); g.addColorStop(0, 'rgba(143,240,208,.9)'); g.addColorStop(1, 'rgba(143,240,208,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(s.x, C.GY, 80, 16, 0, 0, 6.28); c.fill();
        c.strokeStyle = NAVY; c.lineWidth = 4; c.beginPath(); c.moveTo(s.x - 50, C.GY); c.lineTo(s.x - 20, C.GY - 6); c.lineTo(s.x + 6, C.GY + 2); c.lineTo(s.x + 34, C.GY - 5); c.lineTo(s.x + 56, C.GY); c.stroke(); c.restore() }
      if (s.t >= 0.5) { c.beginPath(); c.ellipse(s.x, C.GY + 4, 28, 6, 0, 0, 6.28); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill() }
    }
  },
  drawBehind(c, G, o, vt, D) {
    for (const s of o.s.skels) {
      if (s.t < 0) continue;
      const rise = cl(s.t / 0.5), fading = s.t > s.life ? cl(1 - (s.t - s.life) / 0.5) : 1;
      const st = s.t < 0.5 ? 'rise' : s.swing > 0 ? 'skswing' : (Math.abs(s.vx) > 1 ? 'walk' : 'idle');
      const stT = st === 'rise' ? rise : st === 'skswing' ? 1 - s.swing / 0.36 : 0;
      const fo = { id: 'skeleton', mod: SKMOD, col: s.inv > 0.15 ? '#ffffff' : BONE, dark: BONE_D, x: s.x, y: C.GY + (1 - rise) * 150, face: s.face, st, stT, anim: s.anim, vx: s.vx, combo: 0, flash: 0 };
      c.save(); c.beginPath(); c.rect(-100, -400, C.W + 200, C.GY + 400); c.clip();
      D.drawStick(c, fo, G, { scale: s.army ? 0.92 : 0.86, sx: s.x, sy: C.GY + (1 - rise) * 150, alpha: fading });
      c.restore();
      if (s.army && s.t >= 0.5 && fading > 0) { c.save(); c.globalAlpha = 0.5 * fading; c.beginPath(); c.arc(s.x, C.GY - 150, 10 + Math.sin(vt * 8 + s.x) * 2, 0, 6.28); c.fillStyle = GLOW; c.fill(); c.restore() }
    }
  },
  drawProj(c, G, o, f, vt) {
    const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, 46); g.addColorStop(0, 'rgba(230,255,248,1)'); g.addColorStop(0.3, 'rgba(143,240,208,.95)'); g.addColorStop(0.65, 'rgba(47,143,120,.55)'); g.addColorStop(1, 'rgba(20,80,70,0)');
    c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, 46, 0, 6.28); c.fill();
    c.save(); c.translate(f.x, f.y); c.scale(Math.sign(f.vx) || 1, 1);
    c.beginPath(); c.arc(0, -2, 13, 0, 6.28); c.fillStyle = '#f2f2e6'; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
    c.fillStyle = NAVY; c.beginPath(); c.arc(1, -3, 3.5, 0, 6.28); c.arc(8, -3, 3.5, 0, 6.28); c.fill(); c.fillRect(-1, 7, 10, 4);
    c.restore();
  },
  drawFx(c, G, o, f, k) {
    if (f.kind === 'drain') {
      const x2 = o.x, y2 = o.y - 100, mx = (f.x1 + x2) / 2, my = Math.min(f.y1, y2) - 90;
      c.save(); c.globalAlpha = 1 - k; c.lineCap = 'round';
      for (const [w, col] of [[16, 'rgba(47,143,120,.6)'], [7, TEAL], [2.5, '#ffffff']]) { c.beginPath(); c.moveTo(f.x1, f.y1); c.quadraticCurveTo(mx, my, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke() }
      for (let i = 0; i < 6; i++) { const q = ((k * 1.6 + i / 6) % 1), u = 1 - q; const px = u * u * f.x1 + 2 * u * q * mx + q * q * x2, py = u * u * f.y1 + 2 * u * q * my + q * q * y2; c.beginPath(); c.arc(px, py, 7, 0, 6.28); c.fillStyle = '#d6fff3'; c.fill() }
      c.restore();
    }
    if (f.kind === 'crumble') {
      c.save(); c.globalAlpha = 1 - k; c.strokeStyle = BONE; c.lineWidth = 6; c.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, r = 20 + k * 70, x = f.x + Math.cos(a) * r, y = C.GY - 30 - Math.abs(Math.sin(a)) * r * 0.8 + k * k * 40; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y + 3); c.stroke() }
      c.restore();
    }
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime), alive = o.s.skels.filter(s => !s.army && s.t >= 0).length;
    return ['Drain Bolt: ' + R.boltDmg + ' dmg · heals ' + Math.round(R.drainHeal * 100) + '%', 'Skeletons: ' + alive + '/' + R.maxSkels + ' · ' + R.skelDmg + ' dmg per hit', o.s.army > 0 ? 'ARMY OF THE DEAD!' : 'Army of the Dead in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/ninja.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';

module.exports = {
  id: 'ninja', name: 'Kaze', title: 'The Ninja', color: '#3fd0ff', dark: '#1f8fb8', ultName: 'Shadow Clones', bannerTxt: 'SHADOW CLONES!', blade: true, eyeCol: '#fff',
  RULE: { hp: 200, ultTime: 14, slash: [3, 3, 6], dashDmg: 8, dashCd: 3.5, dodgeP: 0.5, parryP: 0.25, cloneDmg: 5, finalDmg: 8, ninjaSpd: 410 },
  init(G, o) { o.s.clones = [] },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W, GY = C.GY;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') { if (o.vy > 0 && ad < 110 && dy < 160 && o.cdB <= 0) { o.cdB = 1; o.st = 'airslash'; o.stT = 0.22; o.hitDone = false } return }
    if (o.st === 'airslash') {
      o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.12) {
        o.hitDone = true; G.fx.push({ k: 'arc', x: o.x + o.face * 40, y: o.y - 90, f: o.face, t: 0, dur: .16 }); G.ev.push(['slash', G.t]);
        if (Math.abs(e.x - o.x) < 120 && Math.abs(e.y - o.y) < 170) C.hurt(G, e, R.slash[2], o.face, 420, 300, undefined, o);
      }
      if (o.stT <= 0) o.st = o.grounded ? 'idle' : 'air'; return;
    }
    if (o.st === 'slash') {
      o.vx = o.face * 40; o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.12) {
        o.hitDone = true; const k = o.combo; G.fx.push({ k: 'arc', x: o.x + o.face * 45, y: o.y - 95, f: o.face, t: 0, dur: .16, big: k === 2 }); G.ev.push(['slash', G.t]);
        if (Math.abs(e.x - o.x) < 115 && dy < 140 && !e.hidden) C.hurt(G, e, R.slash[k], o.face, k === 2 ? 560 : 170, k === 2 ? 380 : 0, undefined, o);
      }
      if (o.stT <= 0) { o.combo++; if (o.combo < 3 && Math.abs(e.x - o.x) < 130 && !G.over) { o.st = 'slash'; o.stT = 0.26; o.hitDone = false } else { o.combo = 0; o.st = 'recover'; o.stT = 0.32 } }
      return;
    }
    if (o.st === 'recover' || o.st === 'parry') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'dash') {
      o.stT -= dt; o.vx = o.face * 1350; if (G.fr() < 0.6) G.parts.push({ x: o.x, y: o.y - 80 + (G.fr() - .5) * 90, vx: -o.face * 60, vy: 0, t: .25, col: '#3fd0ff', s: 4, g: 0, line: 1 });
      if (!o.hitDone && Math.abs(e.x - o.x) < 45 && dy < 150 && !e.hidden) { o.hitDone = true; G.fx.push({ k: 'cut', x: e.x, y: e.y - 95, f: o.face, t: 0, dur: .25 }); C.hurt(G, e, R.dashDmg, o.face, 380, 300, undefined, o); C.pop(G, e.x, e.y - 235, 'DASH!', '#3fd0ff', 30) }
      if (o.stT <= 0 || o.x <= 41 || o.x >= W - 41) { o.st = 'recover'; o.stT = 0.3; o.vx = o.face * 200 }
      return;
    }
    if (o.st === 'ult') {
      o.vx = 0; o.stT -= dt;
      if (o.hidden && o.stT <= 0.55) { o.hidden = false; const side = e.x > W / 2 ? 1 : -1; o.x = Math.max(60, Math.min(W - 60, e.x - side * 90)); o.y = C.floorY(G, o.x, e.y); o.face = Math.sign(e.x - o.x) || 1; C.burst(G, o.x, o.y - 80, '#1b1f33', 25, 260); G.ev.push(['poof', G.t]); o.fin = false }
      if (!o.hidden && !o.fin && o.stT <= 0.35) {
        o.fin = true; G.fx.push({ k: 'cut', x: e.x, y: e.y - 95, f: o.face, t: 0, dur: .35, big: true }); G.ev.push(['finisher', G.t]);
        if (Math.abs(e.x - o.x) < 160) C.hurt(G, e, R.finalDmg, o.face, 650, 450, undefined, o);
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.25 }
      return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && o.grounded) {
      o.ult = 0; o.st = 'ult'; o.stT = 2.5; o.hidden = true; C.burst(G, o.x, o.y - 80, '#1b1f33', 25, 260); G.ev.push(['ult_ninja', G.t]); C.banner(G, o, 'SHADOW CLONES!');
      [[-1, 0.35], [1, 0.8], [-1, 1.25]].forEach(([s, dl]) => { const sx = Math.max(-100, Math.min(W + 100, e.x + s * 380)); o.s.clones.push({ x: sx, y: C.floorY(G, e.x, e.y), dir: -s, t: -dl, hit: false }) });
      return;
    }
    if (ad < 100 && dy < 140) { o.st = 'slash'; o.stT = 0.26; o.hitDone = false; o.combo = 0; o.vx = 0; return }
    if (ad > 190 && ad < 470 && o.cdA <= 0 && G.r() < dt * 4) { o.st = 'dash'; o.stT = Math.min(0.45, (ad + 130) / 1350); o.hitDone = false; o.cdA = R.dashCd; G.ev.push(['dash', G.t]); return }
    o.st = 'run'; o.vx = dir * R.ninjaSpd;
  },
  react(G, n, f) {
    const R = n.R;
    if (['idle', 'run', 'recover'].includes(n.st) && n.grounded && n.cdC <= 0) {
      const r = G.r();
      if (r < R.dodgeP) { n.cdC = 1.6; C.jump(n, Math.sign(-f.vx) * 260, -1000); n.face = Math.sign(-f.vx); C.pop(G, n.x, n.y - 200, 'DODGE!', '#9ff3ff', 30); G.ev.push(['jump', G.t]) }
      else if (r < R.dodgeP + R.parryP) { n.cdC = 1.6; n.st = 'parry'; n.stT = 0.25; n.face = Math.sign(-f.vx); f.parried = true }
    }
  },
  onParry(G, n, f) {
    G.fx.push({ k: 'arc', x: n.x + n.face * 40, y: n.y - 100, f: n.face, t: 0, dur: .16 }); C.burst(G, f.x, f.y, f.parryCol || '#ffe9a0', f.parryN || 14, 300);
    C.pop(G, n.x, n.y - 200, 'PARRY!', '#fff3a0', 32); G.ev.push(['parry', G.t]);
  },
  update(G, o, p, dt) {
    const W = C.W, GY = C.GY;
    for (const c of o.s.clones) {
      c.t += dt; if (c.t < 0) continue;
      if (c.t < 0.18) { if (!c.spawned) { c.spawned = true; C.burst(G, Math.max(20, Math.min(W - 20, c.x)), c.y - 80, '#1b1f33', 14, 200); G.ev.push(['clone', G.t]) } continue }
      c.x += c.dir * 1500 * dt; if (G.fr() < 0.6) G.parts.push({ x: c.x, y: c.y - 80 + (G.fr() - .5) * 90, vx: -c.dir * 60, vy: 0, t: .25, col: '#8b5cf6', s: 4, g: 0, line: 1 });
      if (!c.hit && Math.abs(c.x - p.x) < 45 && Math.abs(p.y - c.y) < 170) { c.hit = true; G.fx.push({ k: 'cut', x: p.x, y: p.y - 95, f: c.dir, t: 0, dur: .25 }); C.hurt(G, p, o.R.cloneDmg, c.dir, 260, 260, '#8b5cf6', o) }
      if (c.t > 0.18 + 800 / 1500) c.dead = true;
    }
    o.s.clones = o.s.clones.filter(c => !c.dead);
  },
  canCharge(G, o) { return o.st !== 'ult' },
  drawHeadBack(c, o, k) {
    const { hd } = k, tl = Math.sin(o.anim * (o.st === 'run' || o.st === 'dash' ? 22 : 6)); c.strokeStyle = '#ff3b5c'; c.lineWidth = 6; c.lineCap = 'round';
    for (const q of [0, 1]) { c.beginPath(); c.moveTo(hd.x - 14, hd.y - 6); c.quadraticCurveTo(hd.x - 34, hd.y - 6 + tl * 6 + q * 8, hd.x - 52 - (o.st === 'run' || o.st === 'dash' ? 14 : 0), hd.y + 4 + tl * 10 + q * 10); c.stroke() }
  },
  drawHeadFront(c, o, k) { const { hd } = k; c.fillStyle = '#ff3b5c'; c.beginPath(); c.rect(hd.x - 18, hd.y - 9, 36, 8); c.fill() },
  drawBeforeArm(c, o, k) {
    const h = k.af[2], a = k.af[3], d = k.dir(a), tip = { x: h.x + d.x * 78, y: h.y + d.y * 78 }; c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x - d.x * 12, h.y - d.y * 12); c.lineTo(tip.x, tip.y); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#eef3ff'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.moveTo(h.x + d.y * 10, h.y - d.x * 10); c.lineTo(h.x - d.y * 10, h.y + d.x * 10); c.strokeStyle = '#ffcf3f'; c.lineWidth = 6; c.stroke();
  },
  drawTint(c, G, o, AX, AY) {
    if (o.st === 'ult') { const k = Math.min(1, (2.5 - o.stT) / 0.3, o.stT / 0.3); c.fillStyle = `rgba(40,10,80,${0.45 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawBehind(c, G, o, vt, D) {
    for (const cl_ of o.s.clones) {
      if (cl_.t < 0) continue;
      const fo = { id: o.id, mod: o.mod, col: o.col, dark: o.dark, x: cl_.x, y: cl_.y, face: cl_.dir, st: cl_.t < 0.18 ? 'idle' : 'dash', stT: 0, anim: vt, combo: 0 };
      D.drawStick(c, fo, G, { col: '#8b5cf6', dark: '#5b34b8', alpha: cl_.t < 0.18 ? cl_.t / 0.18 * 0.8 : 0.8 });
    }
  },
  panel(G, o, foe) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    const what = foe && foe.mod.dodgeWord ? foe.mod.dodgeWord : 'attacks';
    return ['Katana combo: ' + R.slash.join('-') + ' dmg', 'Dash ' + R.dashDmg + ' · Dodge/Parry ' + what, o.st === 'ult' ? 'SHADOW CLONES!' : 'Shadow Clones in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/pirate.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const SMOKE = '#c9cbd6', GOLDC = '#ffcf3f';

function smoke(G, o, x, y, n, sp) {
  for (let i = 0; i < n; i++) G.parts.push({ x: x + (G.fr() - .5) * 20, y: y + (G.fr() - .5) * 20, vx: o * (60 + G.fr() * sp) + (G.fr() - .5) * 80, vy: -120 - G.fr() * 140, t: .5 + G.fr() * .5, col: G.fr() < .5 ? SMOKE : '#9da1b3', s: 7 + G.fr() * 8, g: 0 });
}

function hookAlive(G, o) { return !!(G.proj && G.proj.some(f => f.owner === o && f.hook && !f.dead)) }

function cutlass(c, h, d) {
  const px = -d.y, py = d.x, tip = { x: h.x + d.x * 74 + px * 12, y: h.y + d.y * 74 + py * 12 }, mid = { x: h.x + d.x * 40 + px * 12, y: h.y + d.y * 40 + py * 12 };
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(h.x - d.x * 10, h.y - d.y * 10); c.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); c.strokeStyle = NAVY; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#e8eef8'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(h.x + d.x * 4, h.y + d.y * 4, 11, Math.atan2(py, px) - 1.4, Math.atan2(py, px) + 1.4); c.strokeStyle = NAVY; c.lineWidth = 9; c.stroke(); c.strokeStyle = GOLDC; c.lineWidth = 5; c.stroke();
}

function flintlock(c, h, a) {
  const d = { x: Math.sin(a), y: Math.cos(a) };
  c.save(); c.translate(h.x, h.y); c.rotate(Math.atan2(d.y, d.x)); c.lineWidth = 4; c.strokeStyle = NAVY; c.lineJoin = 'round';
  c.fillStyle = '#6b3f1d'; c.beginPath(); c.moveTo(-14, 16); c.quadraticCurveTo(-12, 0, 0, -6); c.lineTo(20, -6); c.lineTo(20, 2); c.lineTo(2, 4); c.quadraticCurveTo(-2, 10, -4, 18); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8b93a8'; c.beginPath(); c.rect(10, -9, 38, 8); c.fill(); c.stroke();
  c.fillStyle = GOLDC; c.beginPath(); c.rect(44, -10, 6, 10); c.fill(); c.stroke(); c.beginPath(); c.rect(2, -13, 6, 7); c.fill(); c.stroke();
  c.restore();
}

function anchor(c, x, y, f, s) {
  c.save(); c.translate(x, y); c.scale(f * s, s); c.rotate(-Math.PI / 2); c.lineCap = 'round'; c.lineJoin = 'round';
  const p = () => { c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 16); c.moveTo(-10, -8); c.lineTo(10, -8); c.moveTo(-16, 6); c.quadraticCurveTo(0, 26, 16, 6); c.moveTo(-16, 6); c.lineTo(-20, 0); c.moveTo(16, 6); c.lineTo(20, 0) };
  p(); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); p(); c.strokeStyle = '#aab3c8'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(0, -22, 5, 0, 6.28); c.strokeStyle = NAVY; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#aab3c8'; c.lineWidth = 3; c.stroke();
  c.restore();
}

function chain(c, x1, y1, x2, y2) {
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.floor(L / 13));
  c.save(); c.lineWidth = 3; c.strokeStyle = NAVY; c.fillStyle = '#8b93a8';
  for (let i = 0; i < n; i++) { const k = i / n, x = lerp(x1, x2, k), y = lerp(y1, y2, k) + Math.sin(k * Math.PI) * Math.min(18, L * 0.04); c.beginPath(); c.ellipse(x, y, 7, i % 2 ? 3 : 5, Math.atan2(y2 - y1, x2 - x1), 0, 6.28); c.fill(); c.stroke() }
  c.restore();
}

function ship(c, x, y, f) {
  c.save(); c.translate(x, y); c.scale(f, 1); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = NAVY;
  c.fillStyle = '#4a2c17'; c.beginPath(); c.moveTo(-190, -120); c.lineTo(150, -120); c.quadraticCurveTo(170, -40, 110, 0); c.lineTo(-170, 0); c.quadraticCurveTo(-200, -60, -190, -120); c.fill(); c.stroke();
  c.fillStyle = '#6b4226'; c.fillRect(-186, -112, 330, 14); c.fillStyle = GOLDC; c.fillRect(-186, -100, 334, 5);
  for (const px of [-110, -20, 70]) { c.fillStyle = '#1a1220'; c.beginPath(); c.arc(px, -62, 15, 0, 6.28); c.fill(); c.stroke(); c.fillStyle = '#30343f'; c.beginPath(); c.rect(px - 2, -70, 40, 16); c.fill(); c.stroke() }
  c.fillStyle = '#5a3418'; c.fillRect(-36, -380, 12, 262); c.strokeRect(-36, -380, 12, 262);
  c.fillStyle = '#ece3c8'; c.beginPath(); c.moveTo(-24, -360); c.quadraticCurveTo(80, -300, 70, -250); c.quadraticCurveTo(80, -190, -24, -150); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#16161e'; c.beginPath(); c.moveTo(-36, -380); c.lineTo(-36, -420); c.lineTo(28, -406); c.lineTo(10, -400); c.lineTo(28, -392); c.lineTo(-36, -392); c.fill(); c.stroke();
  c.fillStyle = NAVY; c.beginPath(); c.arc(26, -258, 22, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(26, -262, 12, 0, 6.28); c.fill(); c.fillRect(20, -254, 12, 8);
  c.fillStyle = NAVY; c.beginPath(); c.arc(21, -263, 3.5, 0, 6.28); c.arc(31, -263, 3.5, 0, 6.28); c.fill();
  c.restore();
}

module.exports = {
  id: 'pirate', name: 'Barnacle', title: 'The Pirate', color: '#4f8cff', dark: '#2d5fc4', ultName: 'Cannon Barrage', bannerTxt: 'CANNON BARRAGE!', dodgeWord: 'cannonballs', blade: true,
  powers: ['Cutlass combos and a flintlock pistol', 'Anchor Hook drags enemies in close', 'CANNON BARRAGE: the ship opens fire'],
  showcase: 'shoot', showcaseT: 0.22, hatLift: 40,
  RULE: { hp: 200, ultTime: 15, slash: [3, 3, 5], slashCd: 0.55, shotDmg: 7, shotCd: 1.5, shotSpd: 1150, hookDmg: 3, hookCd: 3.5, hookSpd: 1300, hookRange: 560, pullSpd: 1150, ballDmg: 4, barDur: 4, barEvery: 0.5, walkSpd: 300, windup: 0.24, windupR: 0.04, dodgeP: 0.45, parryP: 0.5 },
  init(G, o) { const s = o.s; s.barT = 0; s.barNext = 0; s.balls = []; s.pull = null; s.ret = null; s.shipSide = -1; s.shipK = 0; s.port = 0; s.dodgeCd = 0; s.parryCd = 0 },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'slash') {
      o.vx = o.face * 40; o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.12) {
        o.hitDone = true; const k = o.combo; G.fx.push({ k: 'arc', x: o.x + o.face * 45, y: o.y - 95, f: o.face, t: 0, dur: .16, big: k === 2, glow: '#4f8cff' }); G.ev.push(['slash', G.t]);
        if (Math.abs(e.x - o.x) < 120 && dy < 140 && !e.hidden) C.hurt(G, e, R.slash[k], o.face, k === 2 ? 560 : 170, k === 2 ? 380 : 0, '#cfe0ff', o);
      }
      if (o.stT <= 0) { o.combo++; if (o.combo < 3 && Math.abs(e.x - o.x) < 135 && !G.over && !e.hidden) { o.st = 'slash'; o.stT = 0.26; o.hitDone = false } else { o.combo = 0; o.st = 'recover'; o.stT = 0.32; o.cdA = R.slashCd } }
      return;
    }
    if (o.st === 'recover' || o.st === 'barrage') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'shoot') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.16) {
        o.fired = true; const mx = o.x + o.face * 78, my = o.y - 116;
        G.proj.push({ owner: o, x: mx, y: my, vx: o.face * R.shotSpd, checked: false, t: 0, react: 260, hitR: 24, parryCol: '#ffe9a0', parryN: 14 });
        G.fx.push({ k: 'flash', x: mx, y: my, f: o.face, t: 0, dur: .1 }); G.fx.push({ draw: true, side: o.side, kind: 'puff', x: mx + o.face * 14, y: my, f: o.face, t: 0, dur: .7 });
        smoke(G, o.face, mx + o.face * 10, my, 14, 140); o.vx = -o.face * 160; G.ev.push(['flintlock', G.t]);
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.18 } return;
    }
    if (o.st === 'hook') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 1.0) {
        o.fired = true; G.proj.push({ owner: o, hook: true, x0: o.x + o.face * 50, x: o.x + o.face * 50, y: o.y - 112, vx: o.face * R.hookSpd, checked: false, t: 0, react: 240, hitR: 30, parryCol: '#aab3c8', parryN: 12 });
        G.ev.push(['hookthrow', G.t]);
      }
      if (o.fired && !hookAlive(G, o) && !s.pull && o.st === 'hook' && o.stT < 1.0) { o.st = 'recover'; o.stT = 0.22 }
      if (o.stT <= 0) { s.pull = null; o.st = 'recover'; o.stT = 0.22 }
      return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1) o.ultWait = (o.ultWait || 0) + dt; else o.ultWait = 0;
    if (o.ult >= 1 && o.grounded && !e.hidden && e.st !== 'ko') {
      o.ult = 0; o.ultWait = 0; o.st = 'barrage'; o.stT = 0.8; o.vx = 0; s.shipSide = o.x < W / 2 ? -1 : 1; if (Math.abs(e.x - (s.shipSide < 0 ? 0 : W)) < 260) s.shipSide = -s.shipSide;
      s.barT = R.barDur; s.barNext = 0.55; s.port = 0; C.banner(G, o, 'CANNON BARRAGE!'); G.ev.push(['ult_pirate', G.t]); return;
    }
    const mob = e.s && Array.isArray(e.s.skels) && e.s.skels.some(k => !k.dead && k.t >= 0 && Math.abs(k.x - o.x) < 100 && Math.sign(k.x - o.x) === dir);
    if ((ad < 105 && dy < 140 || mob) && o.cdA <= 0) { o.st = 'slash'; o.stT = R.windup + G.r() * R.windupR; o.hitDone = false; o.combo = 0; o.vx = 0; return }
    if (ad > 200 && ad < R.hookRange - 20 && o.cdB <= 0 && o.grounded && !e.hidden && dy < 60 && G.r() < dt * 3) { o.st = 'hook'; o.stT = 1.25; o.fired = false; o.cdB = R.hookCd; o.vx = 0; return }
    if (ad > 230 && o.cdC <= 0 && o.grounded && !e.hidden && G.r() < dt * 4) { o.st = 'shoot'; o.stT = 0.4; o.fired = false; o.cdC = R.shotCd; o.vx = 0; return }
    if (ad < 105) { o.st = 'idle'; o.vx = 0; return }
    o.st = 'walk'; o.vx = dir * R.walkSpd;
  },
  react(G, o, f) {
    const s = o.s;
    if (['idle', 'walk', 'recover'].includes(o.st) && o.grounded && G.t > s.dodgeCd && G.r() < o.R.dodgeP) { s.dodgeCd = G.t + 1.6; C.jump(o, Math.sign(-f.vx) * 240, -980); o.face = Math.sign(-f.vx); C.pop(G, o.x, o.y - 200, 'DODGE!', '#9fc2ff', 30); G.ev.push(['jump', G.t]) }
  },
  incoming(G, o, amt, src, info) {
    if (!src || src === o || G.frzBy === src || amt > 4 || Math.abs(src.x - o.x) > 160 || !o.grounded || !['idle', 'walk', 'recover'].includes(o.st) || info.dir !== -o.face) return amt;
    if (G.t < o.s.parryCd || G.r() >= o.R.parryP) return amt;
    o.s.parryCd = G.t + 0.35;
    G.fx.push({ k: 'arc', x: o.x + o.face * 40, y: o.y - 100, f: o.face, t: 0, dur: .16, glow: '#4f8cff' }); C.burst(G, o.x + o.face * 45, o.y - 105, '#e8eef8', 12, 260);
    C.pop(G, o.x, o.y - 200, 'PARRY!', '#fff3a0', 30); G.ev.push(['parry', G.t]); o.st = 'recover'; o.stT = 0.15; o.vx = -o.face * 120;
    return 0;
  },
  projTrail(G, o, f) {
    if (f.hook) { if (Math.abs(f.x - f.x0) > o.R.hookRange) { f.dead = true; o.s.ret = { x: f.x, y: f.y, t: 0 } } return }
    if (G.fr() < 0.5) G.parts.push({ x: f.x - Math.sign(f.vx) * 8, y: f.y, vx: 0, vy: -20, t: .25, col: SMOKE, s: 3 + G.fr() * 3, g: 0 });
  },
  projHit(G, o, tg, f) {
    const R = o.R;
    if (f.hook) {
      const pd = Math.sign(o.x - tg.x) || -o.face; C.burst(G, f.x, f.y, '#aab3c8', 10, 220); G.ev.push(['hookhit', G.t]);
      C.hurt(G, tg, R.hookDmg, pd, R.pullSpd, 0, '#aab3c8', o);
      if (tg.st === 'hurt' && o.st === 'hook' && !G.over) { o.s.pull = { t: 0 }; C.pop(G, tg.x, tg.y - 235, 'HOOKED!', '#aab3c8', 30) } else o.s.ret = { x: f.x, y: f.y, t: 0 };
      return;
    }
    C.burst(G, f.x, f.y, '#ffd54a', 10, 220); C.hurt(G, tg, R.shotDmg, Math.sign(f.vx), 330, 120, '#ffd54a', o); G.ev.push(['bhit', G.t]);
  },
  projWall(G, o, f) {
    if (f.x < 8 || f.x > C.W - 8) { f.dead = true; if (f.hook) o.s.ret = { x: f.x, y: f.y, t: 0 }; else C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, SMOKE, 8, 150) }
  },
  update(G, o, e, dt) {
    const s = o.s, R = o.R, W = C.W, GY = C.GY;
    if (s.ret) { s.ret.t += dt; if (s.ret.t > 0.18) s.ret = null }
    if (s.pull) {
      s.pull.t += dt; const dd = o.x - e.x;
      if (o.st !== 'hook' || e.st !== 'hurt' || G.over || e.hidden || Math.abs(dd) < 100 || s.pull.t > 0.6) {
        if (e.st === 'hurt') { e.vx *= 0.15; e.stT = Math.max(e.stT, 0.2) }
        s.pull = null;
        if (o.st === 'hook' && !G.over) { if (Math.abs(dd) < 140) { o.face = Math.sign(-dd) || o.face; o.st = 'slash'; o.stT = 0.26; o.hitDone = false; o.combo = 0; o.cdA = 0 } else { o.st = 'recover'; o.stT = 0.2 } }
      } else { e.vx = Math.sign(dd) * R.pullSpd; e.stT = Math.max(e.stT, 0.12); if (G.fr() < 0.5) G.parts.push({ x: e.x, y: e.y - 80 + (G.fr() - .5) * 80, vx: -Math.sign(dd) * 60, vy: 0, t: .2, col: '#aab3c8', s: 4, g: 0, line: 1 }) }
    }
    s.shipK = s.barT > 0 ? Math.min(1, s.shipK + dt * 3) : Math.max(0, s.shipK - dt * 2);
    if (s.barT > 0 && !G.over) {
      s.barT -= dt; s.barNext -= dt;
      if (s.barNext <= 0 && s.barT > 0.6) {
        s.barNext = R.barEvery; const ports = [-110, -20, 70], px = ports[s.port++ % 3] + 38, sx = s.shipSide < 0 ? 70 : W - 70;
        const x0 = sx - s.shipSide * px, y0 = GY - 62 - 20, tx = Math.max(50, Math.min(W - 50, e.x + (G.r() - .5) * 230 + e.vx * 0.35));
        s.balls.push({ x0, y0, tx, ty: C.floorY(G, tx, e.y), t: 0, dur: 0.95 }); G.fx.push({ k: 'flash', x: x0, y: y0, f: -s.shipSide, t: 0, dur: .12 }); smoke(G, -s.shipSide, x0, y0, 8, 120); G.ev.push(['cannon', G.t]);
      }
    } else if (G.over) s.barT = 0;
    for (const b of s.balls) {
      b.t += dt;
      if (b.t >= b.dur && !b.dead) {
        b.dead = true; const fy = b.ty; G.fx.push({ k: 'ring', x: b.tx, y: fy - 10, t: 0, dur: .4, col: '#ffb347', R: 110 }); C.burst(G, b.tx, fy - 10, '#ff8a3f', 22, 420, 200); smoke(G, 0, b.tx, fy - 30, 8, 0);
        G.shake = Math.min(16, G.shake + 5); G.ev.push(['boom', G.t]);
        const dx = e.x - b.tx, dyy = (e.y - 80) - (fy - 40); if (!G.over && !e.hidden && Math.hypot(dx, dyy) < 105) C.hurt(G, e, R.ballDmg, Math.sign(dx) || 1, 300, 380, '#ff9a3f', o);
      }
    }
    s.balls = s.balls.filter(b => !b.dead);
  },
  canCharge(G, o) { return !(o.s.barT > 0) && o.st !== 'barrage' },
  pose(P, o) {
    const st = o.st, t = o.anim;
    if (st === 'idle' || st === 'recover') { P.af = [0.75, 1.0]; P.ab = [0.35, 0.5] }
    if (st === 'walk') { P.af = [0.6 + 0.15 * Math.sin(t * 9), 1.0]; P.ab = [0.3 * Math.sin(t * 9 + 3), 0.5] }
    if (st === 'shoot') { const rec = o.stT <= 0.16 && o.stT > 0.06; P.ab = rec ? [1.95, -0.3] : [1.57, 0]; P.af = [-0.25, 0.5]; P.L = rec ? -0.12 : 0.02; P.lf = [0.45, 0.15]; P.lb = [-0.45, 0.15]; P.bob = 0 }
    if (st === 'hook') {
      const k = cl((1.25 - o.stT) / 0.25); P.af = [0.6, 1.4]; P.lf = [0.5, 0.2]; P.lb = [-0.45, 0.2];
      if (k < 1) { P.ab = [lerp(2.7, 1.5, k * k), lerp(0.6, 0, k)]; P.L = lerp(-0.15, 0.2, k) } else { P.ab = o.s && o.s.pull ? [1.2, 0.5] : [1.5, 0.05]; P.L = o.s && o.s.pull ? -0.18 : 0.15 }
    }
    if (st === 'barrage') { P.af = [2.5, -0.1]; P.ab = [0.5, 0.6]; P.L = -0.1; P.lf = [0.45, 0.2]; P.lb = [-0.45, 0.2]; P.head = -0.1 }
    if (st === 'win') { P.af = [3.05, 0]; P.ab = [1.4, 0.3] }
  },
  drawHeadBack(c, o, k) {
    const { hd, P } = k, w = Math.sin(o.anim * (o.st === 'walk' ? 14 : 5));
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.strokeStyle = '#e8433f'; c.lineWidth = 6; c.lineCap = 'round';
    for (const q of [0, 1]) { c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-26, -2 + w * 3 + q * 6, -34, 8 + w * 5 + q * 8); c.stroke() }
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineJoin = 'round';
    c.fillStyle = '#e8433f'; c.fillRect(-18, -13, 36, 7);
    c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(-34, -30, -16, -28); c.quadraticCurveTo(0, -48, 16, -28); c.quadraticCurveTo(36, -30, 36, -8); c.quadraticCurveTo(0, -20, -34, -8); c.closePath();
    c.fillStyle = '#17171f'; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
    c.beginPath(); c.moveTo(-31, -10); c.quadraticCurveTo(0, -21, 33, -10); c.strokeStyle = GOLDC; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -22); c.lineTo(10, -30); c.moveTo(-6, -30); c.lineTo(10, -22); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(2, -31, 5.5, 0, 6.28); c.fill(); c.fillStyle = '#17171f'; c.beginPath(); c.arc(0, -31, 1.4, 0, 6.28); c.arc(4, -31, 1.4, 0, 6.28); c.fill();
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    const { hd } = k;
    c.strokeStyle = NAVY; c.lineWidth = 2.5; c.beginPath(); c.moveTo(hd.x - 15, hd.y - 9); c.lineTo(hd.x + 17, hd.y + 6); c.stroke();
    c.fillStyle = NAVY; c.beginPath(); c.ellipse(hd.x + 13, hd.y + 3, 6.5, 6, 0, 0, 6.28); c.fill();
    flintlock(c, k.ab[2], k.ab[3]);
    cutlass(c, k.af[2], k.dir(k.af[3]));
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (s && s.barT > 0) { const k = Math.min(1, (o.R.barDur - s.barT) / 0.4, s.barT / 0.4); c.fillStyle = `rgba(255,140,60,${0.2 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawBehind(c, G, o) {
    const s = o.s; if (!s || !(s.shipK > 0)) return;
    const k = 1 - Math.pow(1 - s.shipK, 3), sx = s.shipSide < 0 ? lerp(-260, 70, k) : lerp(C.W + 260, C.W - 70, k), bob = Math.sin((o.anim || 0) * 3) * 4;
    ship(c, sx, C.GY + 16 + bob, -s.shipSide);
  },
  drawUnderShadows(c, G, o) {
    for (const b of (o.s && o.s.balls) || []) { const k = b.t / b.dur; c.save(); c.globalAlpha = 0.35 + 0.4 * k; c.beginPath(); c.ellipse(b.tx, b.ty || C.GY, 30 + 55 * k, 10 + 8 * k, 0, 0, 6.28); c.strokeStyle = '#ff3b30'; c.lineWidth = 4; c.stroke(); c.restore() }
  },
  drawProj(c, G, o, f) {
    if (f.hook) {
      const hx = o.x + o.face * 50, hy = o.y - 118; chain(c, hx, hy, f.x, f.y); anchor(c, f.x, f.y, Math.sign(f.vx), 1.1); return;
    }
    c.save(); c.fillStyle = '#2a2d38'; c.strokeStyle = '#ffe9a0'; c.lineWidth = 3; c.shadowColor = '#ffd54a'; c.shadowBlur = 12; c.beginPath(); c.arc(f.x, f.y, 7, 0, 6.28); c.fill(); c.stroke(); c.restore();
  },
  drawFront(c, G, o) {
    const s = o.s; if (!s) return;
    const hx = o.x + o.face * 50, hy = o.y - 118;
    if (s.pull && o.foe) { const e = o.foe; chain(c, hx, hy, e.x - o.face * 6, e.y - 112); anchor(c, e.x - o.face * 6, e.y - 112, -o.face, 1.1) }
    if (s.ret) { const q = cl(s.ret.t / 0.18), x = lerp(s.ret.x, hx, q), y = lerp(s.ret.y, hy, q); chain(c, hx, hy, x, y); anchor(c, x, y, o.face, 1.1) }
    for (const b of s.balls || []) {
      const k = b.t / b.dur, x = lerp(b.x0, b.tx, k), y = lerp(b.y0, (b.ty || C.GY) - 20, k) - 280 * 4 * k * (1 - k);
      c.save(); c.globalAlpha = 0.35; c.fillStyle = SMOKE; for (let i = 1; i < 5; i++) { const kk = Math.max(0, k - i * 0.035), xx = lerp(b.x0, b.tx, kk), yy = lerp(b.y0, (b.ty || C.GY) - 20, kk) - 280 * 4 * kk * (1 - kk); c.beginPath(); c.arc(xx, yy, 16 - i * 2.5, 0, 6.28); c.fill() } c.restore();
      c.beginPath(); c.arc(x, y, 17, 0, 6.28); c.fillStyle = '#23252e'; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke(); c.fillStyle = '#6b7080'; c.beginPath(); c.arc(x - 5, y - 5, 5, 0, 6.28); c.fill();
    }
  },
  drawFx(c, G, o, f, k) {
    if (f.kind !== 'puff') return;
    c.globalAlpha = (1 - k) * 0.85; c.fillStyle = '#d8dae3'; c.strokeStyle = 'rgba(11,16,40,.5)'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) { const r = (14 + i * 4) * (0.6 + k * 1.2), x = f.x + f.f * (i * 14 + k * 40 * (i + 1) * 0.4), y = f.y - k * 30 - Math.sin(i * 2.1) * 10; c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fill(); c.stroke() }
  },
  panel(G, o) {
    const R = o.R, s = o.s, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Cutlass: ' + R.slash.join('-') + ' · Flintlock ' + R.shotDmg, s.pull ? 'HOOKED! Reeling them in!' : 'Anchor Hook: ' + (o.cdB > 0 ? 'ready in ' + o.cdB.toFixed(1) + 's' : 'READY'),
      s.barT > 0 ? 'CANNON BARRAGE! ' + R.ballDmg + ' each' : 'Cannon Barrage in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/pyro.js":function(module,exports,require,__dirname){const C = require('../core');
const lerp = (a, b, k) => a + (b - a) * k;

module.exports = {
  id: 'pyro', name: 'Pyro', title: 'The Fire Mage', color: '#ff7a2f', dark: '#c4521b', ultName: 'Meteor Rain', bannerTxt: 'METEOR RAIN!', dodgeWord: 'fire',
  RULE: { hp: 200, ultTime: 15, fbDmg: 7, fbCd: 1.6, fbSpd: 650, burstDmg: 7, burstCd: 3.5, meteorDmg: 6, meteorDur: 4, meteorEvery: 0.32, mageSpd: 265 },
  init(G, o) { o.s.meteorT = 0; o.s.meteorNext = 0; o.s.meteors = [] },
  ai(G, o, e, dt) {
    const R = o.R, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'cast') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.1) { o.fired = true; G.proj.push({ owner: o, x: o.x + o.face * 42, y: o.y - 112, vx: o.face * R.fbSpd, checked: false, t: 0, react: 200, hitR: 26, parryCol: '#ffcf4a', parryN: 18 }); G.ev.push(['fireball', G.t]) }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'burst') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.12) {
        o.fired = true; G.fx.push({ k: 'ring', x: o.x, y: o.y - 80, t: 0, dur: .4, col: '#ffb347', R: 160 }); C.burst(G, o.x, o.y - 80, '#ffb347', 30, 520); G.ev.push(['burst', G.t]);
        if (ad < 165 && Math.abs(e.y - o.y) < 140 && !e.hidden) { C.hurt(G, e, R.burstDmg, dir, 700, 520, '#ffb347', o); C.pop(G, e.x, e.y - 230, 'BURN!', '#ffb347', 30) }
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'ultcast') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && !e.hidden) { o.ult = 0; o.s.meteorT = R.meteorDur; o.s.meteorNext = 0.5; o.st = 'ultcast'; o.stT = 0.9; o.vx = 0; C.banner(G, o, 'METEOR RAIN!'); G.ev.push(['ult_pyro', G.t]); return }
    if (ad < 125 && o.cdB <= 0 && o.grounded && !e.hidden) { o.st = 'burst'; o.stT = 0.32; o.fired = false; o.cdB = R.burstCd; G.ev.push(['charge', G.t]); return }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1020); G.ev.push(['jump', G.t]); return }
    if (ad < 340 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.mageSpd } else if (ad > 620) { o.st = 'walk'; o.vx = dir * R.mageSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (o.cdA <= 0 && ad > 150 && !e.hidden) { o.st = 'cast'; o.stT = 0.34; o.fired = false; o.cdA = R.fbCd + G.r() * 0.5; o.vx = 0; G.ev.push(['charge', G.t]) }
  },
  projTrail(G, o, f) { if (G.fr() < 0.7) G.parts.push({ x: f.x - Math.sign(f.vx) * 10, y: f.y + (G.fr() - .5) * 16, vx: -f.vx * 0.15, vy: -40 - G.fr() * 60, t: .3, col: G.fr() < .5 ? '#ffcf4a' : '#ff5a1f', s: 4 + G.fr() * 4, g: 0 }) },
  projHit(G, o, tg, f) { G.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0, dur: .3, col: '#ff7a2f', R: 70 }); C.hurt(G, tg, o.R.fbDmg, Math.sign(f.vx), 320, 0, '#ff9a3f', o); G.ev.push(['fbhit', G.t]) },
  projWall(G, o, f) { if (f.x < 0 || f.x > C.W) { f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, '#ff7a2f', 10, 180) } },
  update(G, o, n, dt) {
    const s = o.s, R = o.R, W = C.W, GY = C.GY;
    if (s.meteorT > 0 && !G.over) {
      s.meteorT -= dt; s.meteorNext -= dt;
      if (s.meteorNext <= 0) { s.meteorNext = R.meteorEvery; const tx = Math.max(60, Math.min(W - 60, n.x + (G.r() - .5) * 230 + n.vx * 0.35)); s.meteors.push({ tx, ty: C.floorY(G, tx, n.y), t: 0, dur: 0.8 }); G.ev.push(['meteor', G.t]) }
    }
    for (const m of s.meteors) {
      m.t += dt;
      if (m.t >= m.dur && !m.dead) {
        m.dead = true; const fy = m.ty; G.fx.push({ k: 'ring', x: m.tx, y: fy - 10, t: 0, dur: .4, col: '#ff5a1f', R: 110 }); C.burst(G, m.tx, fy - 10, '#ff7a2f', 26, 420, 200); G.shake = Math.min(16, G.shake + 5); G.ev.push(['boom', G.t]);
        const dx = n.x - m.tx, dyy = (n.y - 80) - (fy - 40); if (!G.over && !n.hidden && Math.hypot(dx, dyy) < 105) C.hurt(G, n, R.meteorDmg, Math.sign(dx) || 1, 300, 380, '#ff9a3f', o);
      }
    }
    s.meteors = s.meteors.filter(m => !m.dead);
  },
  canCharge(G, o) { return o.s.meteorT <= 0 && o.st !== 'ultcast' },
  drawHeadBack(c, o, k) {
    const { hd, P } = k, f = o.anim * 12; c.save(); c.translate(hd.x, hd.y - 12); c.rotate(P.L * 0.5);
    for (const [cc, s] of [['#ff5a1f', 1], ['#ffcf4a', 0.62]]) {
      c.beginPath(); c.moveTo(-15 * s, 4);
      c.quadraticCurveTo(-20 * s, -18 * s, -8 * s, -30 * s - Math.sin(f) * 4); c.quadraticCurveTo(-4 * s, -18 * s, 0, -24 * s); c.quadraticCurveTo(4 * s, -40 * s - Math.sin(f + 1) * 6, 10 * s, -22 * s); c.quadraticCurveTo(14 * s, -28 * s - Math.sin(f + 2) * 4, 18 * s, -14 * s); c.quadraticCurveTo(20 * s, 0, 15 * s, 4); c.closePath(); c.fillStyle = cc; c.fill();
    }
    c.restore();
  },
  drawAfterArm(c, o, k) {
    const { P, af, ab } = k;
    if (P.glow > 0) {
      const h = af[2]; const r = 10 + P.glow * 16 + Math.sin(o.anim * 30) * 2; const g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * 2.2); g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(0.35, 'rgba(255,200,60,.95)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, r * 2.2, 0, 6.28); c.fill();
      if (o.st === 'ultcast' || o.st === 'burst') { const h2 = ab[2]; c.beginPath(); c.arc(h2.x, h2.y, r * 2, 0, 6.28); c.fillStyle = g; c.fill() }
    }
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (s.meteorT > 0) { const k = Math.min(1, (o.R.meteorDur - s.meteorT) / 0.4, s.meteorT / 0.4); c.fillStyle = `rgba(255,80,20,${0.25 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    for (const m of o.s.meteors) { const k = m.t / m.dur; c.save(); c.globalAlpha = 0.35 + 0.4 * k; c.beginPath(); c.ellipse(m.tx, m.ty || C.GY, 30 + 60 * k, 10 + 8 * k, 0, 0, 6.28); c.strokeStyle = '#ff3b30'; c.lineWidth = 4; c.stroke(); c.restore() }
  },
  drawProj(c, G, o, f) {
    const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, 44); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(0.3, 'rgba(255,200,60,1)'); g.addColorStop(0.6, 'rgba(255,100,20,.7)'); g.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, 44, 0, 6.28); c.fill();
  },
  drawFront(c, G, o) {
    for (const m of o.s.meteors) {
      const k = m.t / m.dur, x = lerp(m.tx - 320, m.tx, k), y = lerp(-120, (m.ty || C.GY) - 20, k);
      for (let i = 1; i < 6; i++) { c.globalAlpha = 0.5 - i * 0.08; c.beginPath(); c.arc(x - i * 22 * 0.39, y - i * 22, 26 - i * 3, 0, 6.28); c.fillStyle = i < 3 ? '#ffcf4a' : '#ff5a1f'; c.fill() } c.globalAlpha = 1;
      c.beginPath(); c.arc(x, y, 24, 0, 6.28); c.fillStyle = '#5b3626'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#ff7a2f'; c.stroke();
    }
  },
  panel(G, o) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Fireball: ' + R.fbDmg + ' dmg', 'Flame Burst: ' + R.burstDmg + ' dmg up close', o.s.meteorT > 0 ? 'METEOR RAIN! ' + R.meteorDmg + ' each' : 'Meteor Rain in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/robot.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const CYAN = '#4af2ff', LCYAN = '#bffaff', BLUE = '#1fa6ff', STEEL = '#aeb8cc', DSTEEL = '#6c7690', FLAME = '#ff9a2f';

function blob(c, fn, fill, lw = 5) { c.beginPath(); fn(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke() }
function bolt(c, x, y, r = 2.6) { c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fillStyle = NAVY; c.fill() }
function glow(c, x, y, r, a, inner = 'rgba(255,255,255,1)', mid = 'rgba(74,242,255,.9)') {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, 'rgba(31,166,255,0)');
  c.save(); c.globalAlpha *= a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fill(); c.restore();
}
function fist(c, x, y, f, fill) {
  c.save(); c.translate(x, y); c.scale(f, 1);
  blob(c, () => c.roundRect(-11, -11, 22, 22, 4), fill, 4); c.fillStyle = NAVY; c.fillRect(4, -7, 3, 14); c.restore();
}
function megaPhase(o) {
  const R = o.R || {}, tot = (R.megaCharge || 0.8) + (R.megaFire || 1.5) + 0.35, el = tot - (o.stT || 0);
  return { el, charge: el < (R.megaCharge || 0.8), firing: el >= (R.megaCharge || 0.8) && el < (R.megaCharge || 0.8) + (R.megaFire || 1.5), tot };
}

function fireLaser(G, o, big) {
  const R = o.R, s = o.s;
  G.proj.push({ owner: o, laser: true, big, dmg: R.laserDmg, x: o.x + o.face * 30, y: o.y - 150, vx: o.face * R.laserSpd, checked: false, t: 0, react: 260, hitR: big ? 26 : 18, top: 175, parryCol: LCYAN, parryN: 10 });
  s.heat = Math.min(1.2, s.heat + R.heatPer); s.eyeT = 0.08;
  G.fx.push({ k: 'ring', x: o.x + o.face * 24, y: o.y - 150, t: 0, dur: .12, col: CYAN, R: 22 }); G.ev.push(['laser', G.t]);
}

module.exports = {
  id: 'robot', name: 'Unit-X', title: 'The Robot', color: '#f2c230', dark: '#b38a12', ultName: 'Mega Laser', bannerTxt: 'MEGA LASER!', dodgeWord: 'lasers',
  eyeCol: CYAN, dampStates: ['shoot', 'rocket', 'reload', 'mega'],
  powers: ['Rapid laser bursts from range', 'Rocket Punch launches his fist', 'MEGA LASER: a giant beam across the arena'],
  showcase: 'rocket', showcaseT: 0.1, hatLift: 46,
  RULE: {
    hp: 200, ultTime: 15, laserDmg: 2, laserSpd: 1500, laserN: 4, laserGap: 0.11, laserCd: 1.6, heatPer: 0.12, heatCool: 0.1, ventT: 1.2,
    rocketDmg: 9, rocketSpd: 1050, rocketCd: 2.5, jetCd: 2.5, robotSpd: 215,
    megaCharge: 0.8, megaFire: 1.5, megaEvery: 0.25, megaDmg: 4, megaH: 46, poise: 2, dodgeP: 0.45, dodgeCd: 2
  },
  init(G, o) { const s = o.s; s.heat = 0; s.burst = 0; s.shotT = 0; s.fistOut = false; s.ret = null; s.retT = 0; s.jetT = 0; s.eyeT = 0; s.tick = 0; s.beam = 0; s.by = 0; s.bf = 1; s.bx = 0; s.ultWait = 0; s.fx = 0; s.fy = 0; s.lastAmt = 0; s.dodgeCd = 0 },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'shoot') {
      o.vx = 0; s.shotT -= dt;
      if (s.burst > 0 && s.shotT <= 0) { fireLaser(G, o, s.burst === 1); s.burst--; s.shotT = R.laserGap; if (s.burst === 0) o.stT = 0.2 }
      if (s.burst <= 0) {
        o.stT -= dt;
        if (o.stT <= 0) {
          if (s.heat >= 1) { o.st = 'reload'; o.stT = R.ventT; C.pop(G, o.x, o.y - 210, 'OVERHEAT!', '#ff8a3a', 28); G.ev.push(['vent', G.t]) } else o.st = 'idle';
        }
      }
      return;
    }
    if (o.st === 'reload') {
      const wb = dir > 0 ? o.x < 150 : o.x > W - 150; o.vx = (ad < 280 && !wb) ? -dir * R.robotSpd * 0.5 : 0; o.face = dir;
      o.stT -= dt; s.heat = Math.max(0, s.heat - dt / R.ventT * 1.2);
      if (G.fr() < 0.5) G.parts.push({ x: o.x - o.face * 22 + (G.fr() - .5) * 20, y: o.y - 140, vx: (G.fr() - .5) * 40, vy: -120 - G.fr() * 80, t: .5, col: G.fr() < .5 ? '#e8ecf6' : '#aab3c8', s: 5 + G.fr() * 4, g: 0 });
      if (o.stT <= 0) { o.st = 'idle'; s.heat = 0; G.ev.push(['reloaded', G.t]) }
      return;
    }
    if (o.st === 'rocket') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.16) {
        o.fired = true; s.fistOut = true; s.ret = null; s.fx = o.x + o.face * 60; s.fy = o.y - 112;
        G.proj.push({ owner: o, rocket: true, x: o.x + o.face * 60, y: o.y - 112, vx: o.face * R.rocketSpd, checked: false, t: 0, react: 240, hitR: 30, top: 170, parryCol: STEEL, parryN: 16 });
        C.burst(G, o.x + o.face * 50, o.y - 112, FLAME, 10, 220); G.ev.push(['rocket', G.t]);
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'mega') {
      o.vx = 0; const ph = megaPhase(o); o.stT -= dt;
      if (ph.charge) { G.shake = Math.min(8, G.shake + dt * 10) }
      else if (ph.firing) {
        s.beam = 1; s.by = o.y - 108; s.bx = o.x + o.face * 34; s.bf = o.face; G.shake = Math.max(G.shake, 9);
        s.tick -= dt;
        if (s.tick <= 0) {
          s.tick = R.megaEvery;
          const ahead = (e.x - o.x) * o.face > -20, inY = e.y > s.by - R.megaH + 6;
          if (!e.hidden && ahead && inY) { C.hurt(G, e, R.megaDmg, o.face, 150, 0, CYAN, o); C.burst(G, e.x - o.face * 10, s.by, LCYAN, 6, 260) }
        }
      }
      if (o.stT <= 0) { o.st = 'idle'; s.beam = Math.min(s.beam, 1) }
      return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1) s.ultWait += dt; else s.ultWait = 0;
    if (o.ult >= 1 && o.grounded && !e.hidden && e.st !== 'ko' && (e.y > C.floorY(G, e.x, e.y) - 40 || s.ultWait > 3)) {
      o.ult = 0; s.ultWait = 0; o.st = 'mega'; o.stT = R.megaCharge + R.megaFire + 0.35; s.tick = 0; s.burst = 0;
      C.banner(G, o, 'MEGA LASER!'); G.ev.push(['ult_robot', G.t]); return;
    }
    const wallBehind = dir > 0 ? o.x < 150 : o.x > W - 150;
    if (ad < 150 && o.cdB <= 0 && o.grounded && !e.hidden) {
      o.cdB = R.jetCd; s.jetT = 0.6;
      if (wallBehind) C.jump(o, dir * 560, -1150); else C.jump(o, -dir * 560, -950);
      C.burst(G, o.x, o.y - 10, FLAME, 16, 260); G.ev.push(['jet', G.t]); return;
    }
    if (s.burst > 0 && o.grounded && !e.hidden) { o.st = 'shoot'; s.shotT = 0.1; o.stT = 0.2; o.vx = 0; return }
    if (ad < 130 && o.cdC <= 0 && !s.fistOut && o.grounded && !e.hidden) { o.st = 'rocket'; o.stT = 0.32; o.fired = false; o.cdC = R.rocketCd; return }
    if (ad < 230 && wallBehind && G.r() < dt * 4 && o.grounded) { C.jump(o, dir * 500, -1050); s.jetT = 0.5; G.ev.push(['jet', G.t]); return }
    if (ad < 330 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.robotSpd } else if (ad > 600) { o.st = 'walk'; o.vx = dir * R.robotSpd * 0.8 } else { o.st = 'idle'; o.vx = 0 }
    if (ad > 200 && ad < 560 && o.cdC <= 0 && !s.fistOut && !e.hidden && G.r() < dt * 1.5) { o.st = 'rocket'; o.stT = 0.4; o.fired = false; o.cdC = R.rocketCd; o.vx = 0; return }
    if (o.cdA <= 0 && ad > 140 && !e.hidden) { o.st = 'shoot'; s.burst = R.laserN - (G.r() < 0.4 ? 1 : 0); s.shotT = 0.14; o.stT = 0.2; o.cdA = R.laserCd + G.r() * 0.4; o.vx = 0; G.ev.push(['charge', G.t]) }
  },
  react(G, o, f) {
    const s = o.s;
    if (['idle', 'walk'].includes(o.st) && o.grounded && G.t > s.dodgeCd) {
      s.dodgeCd = G.t + o.R.dodgeCd;
      if (G.r() < o.R.dodgeP) { C.jump(o, Math.sign(f.vx) * 120, -1000); s.jetT = 0.5; C.burst(G, o.x, o.y - 10, FLAME, 12, 220); C.pop(G, o.x, o.y - 200, 'HOVER!', '#f2c230', 28); G.ev.push(['jet', G.t]) }
    }
  },
  incoming(G, o, amt) { o.s.lastAmt = amt; return amt },
  superArmor(G, o) { return o.st === 'mega' || (o.s.lastAmt <= o.R.poise && o.st !== 'reload') },
  canCharge(G, o) { return o.st !== 'mega' },
  projTrail(G, o, f) {
    if (f.rocket) { o.s.fx = f.x; o.s.fy = f.y; if (G.fr() < 0.9) G.parts.push({ x: f.x - Math.sign(f.vx) * 18, y: f.y + (G.fr() - .5) * 8, vx: -f.vx * 0.2, vy: (G.fr() - .5) * 60, t: .25, col: G.fr() < .5 ? '#ffd84a' : FLAME, s: 4 + G.fr() * 4, g: 0 }) }
  },
  projHit(G, o, tg, f) {
    const dir = Math.sign(f.vx);
    if (f.rocket) {
      G.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0, dur: .3, col: '#ffd84a', R: 90 }); C.burst(G, f.x, f.y, FLAME, 16, 320);
      if (C.hurt(G, tg, o.R.rocketDmg, dir, 780, 430, '#ffd84a', o) > 3) C.pop(G, tg.x, tg.y - 235, 'ROCKET PUNCH!', '#f2c230', 28); G.ev.push(['slam', G.t]);
      o.s.ret = { x: f.x, y: f.y }; o.s.retT = 0;
    } else { C.burst(G, f.x, f.y, LCYAN, 7, 200); C.hurt(G, tg, f.dmg, dir, f.big ? 160 : 90, 0, CYAN, o); G.ev.push(['lhit', G.t]) }
  },
  projWall(G, o, f) {
    if (f.x < 0 || f.x > C.W) {
      f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, f.rocket ? FLAME : CYAN, f.rocket ? 12 : 5, 180);
      if (f.rocket) { o.s.ret = { x: Math.max(10, Math.min(C.W - 10, f.x)), y: f.y }; o.s.retT = 0; G.ev.push(['clank', G.t]) }
    }
  },
  update(G, o, n, dt) {
    const s = o.s, R = o.R;
    if (o.st !== 'reload' && o.st !== 'shoot') s.heat = Math.max(0, s.heat - R.heatCool * dt);
    s.eyeT -= dt;
    if (o.st !== 'mega' || !megaPhase(o).firing) s.beam = Math.max(0, s.beam - dt / 0.3);
    if (s.jetT > 0) s.jetT -= dt;
    if (!o.grounded && (s.jetT > 0 || o.st === 'air') && o.st !== 'ko' && o.st !== 'hurt' && G.fr() < 0.9) {
      for (const sx of [-26, -14]) G.parts.push({ x: o.x + o.face * sx, y: o.y - 92, vx: (G.fr() - .5) * 50, vy: 260 + G.fr() * 120, t: .22, col: G.fr() < .5 ? '#ffd84a' : FLAME, s: 4 + G.fr() * 4, g: 0 });
    }
    if (o.st === 'mega' && megaPhase(o).charge && G.fr() < 0.8) {
      const a = G.fr() * 6.283, r = 90 + G.fr() * 60, cx = o.x + o.face * 18, cy = o.y - 112;
      G.parts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, t: .22, col: G.fr() < .5 ? LCYAN : CYAN, s: 3 + G.fr() * 3, g: 0 });
    }
    if (s.beam > 0 && o.st === 'mega' && G.fr() < 0.8) {
      const end = s.bf > 0 ? C.W : 0, x = lerp(s.bx, end, G.fr());
      G.parts.push({ x, y: s.by + (G.fr() - .5) * 70, vx: s.bf * (300 + G.fr() * 400), vy: (G.fr() - .5) * 80, t: .25, col: G.fr() < .5 ? '#ffffff' : LCYAN, s: 3 + G.fr() * 3, g: 0 });
    }
    if (s.fistOut) {
      if (!s.ret && !(G.proj || []).some(f => f.owner === o && f.rocket)) { s.ret = { x: s.fx, y: s.fy }; s.retT = 0 }
      if (s.ret) {
        s.retT += dt; const hx = o.x + o.face * 50, hy = o.y - 112, dx = hx - s.ret.x, dy = hy - s.ret.y, L = Math.hypot(dx, dy), v = 1300 * dt;
        if (L <= v + 4 || s.retT > 1.5) { s.ret = null; s.fistOut = false; if (!G.over) G.ev.push(['clank', G.t]) } else { s.ret.x += dx / L * v; s.ret.y += dy / L * v }
      }
    }
  },
  pose(P, o) {
    const st = o.st, s = o.s || {};
    P.bob *= 0.5;
    if (st === 'idle' || st === 'recover') { P.af = [0.7, 1.4]; P.ab = [0.4, 1.2] }
    if (st === 'walk') { P.af = [0.7 + Math.sin(o.anim * 9) * 0.1, 1.4]; P.ab = [0.4, 1.2] }
    if (st === 'shoot') { P.af = [0.8, 1.5]; P.ab = [0.4, 1.3]; P.L = 0.08; P.lf = [0.4, 0.15]; P.lb = [-0.4, 0.15]; P.head = s.eyeT > 0 ? -0.12 : 0.04 }
    if (st === 'rocket') {
      const dur = 0.32, k = cl(1 - (o.stT || 0) / dur); P.lf = [0.55, 0.2]; P.lb = [-0.55, 0.2]; P.ab = [0.4, 1.3];
      if (k < 0.5) { P.af = [lerp(0.7, -0.5, k / 0.5), 1.7]; P.L = -0.1 } else { P.af = [1.57, 0]; P.L = 0.22 }
    }
    if (st === 'reload') { P.af = [0.3, 0.2]; P.ab = [0.15, 0.2]; P.head = 0.35; P.L = 0.14; P.bob = 3 }
    if (st === 'mega') {
      const ph = megaPhase(o); P.lf = [0.6, 0.25]; P.lb = [-0.6, 0.25];
      if (ph.charge) { P.af = [1.3, 1.9]; P.ab = [1.1, 1.9]; P.L = -0.06; P.bob = 4 + Math.sin(o.anim * 40) * 1.5; P.glow = ph.el / 0.8 }
      else { P.af = [2.3, 0.3]; P.ab = [0.9, 0.5]; P.L = -0.2; P.bob = 5 + Math.sin(o.anim * 60) * 2; P.glow = 1 }
    }
    if (st === 'air') { P.lf = [0.35, 0.5]; P.lb = [-0.15, 0.4]; P.af = [1.3, 0.6]; P.ab = [0.9, 0.6]; P.L = 0.05 }
  },
  drawBody(c, o, k, layer) {
    if (layer !== 'back') return;
    const { neck, hip, P } = k, s = o.s || {};
    c.save(); c.translate((neck.x + hip.x) / 2, (neck.y + hip.y) / 2); c.rotate(P.L);
    const fl = o.st === 'air';
    if (fl) for (const x of [-31, -19]) { const h = 58 + Math.sin((o.anim || 0) * 50 + x) * 12; blob(c, () => { c.moveTo(x - 8, 20); c.quadraticCurveTo(x - 4, 20 + h * 0.6, x, 20 + h); c.quadraticCurveTo(x + 4, 20 + h * 0.6, x + 8, 20) }, '#ff9a2f', 3); c.beginPath(); c.moveTo(x - 4, 20); c.quadraticCurveTo(x, 20 + h * 0.7, x + 4, 20); c.fillStyle = '#fff3b0'; c.fill() }
    blob(c, () => c.roundRect(-38, -24, 26, 46, 6), DSTEEL, 4);
    c.strokeStyle = NAVY; c.lineWidth = 3; c.beginPath(); c.moveTo(-25, -22); c.lineTo(-25, 20); c.stroke();
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P, col } = k, s = o.s || {};
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -22); c.lineTo(-6, -38); c.strokeStyle = NAVY; c.lineWidth = 7; c.stroke(); c.strokeStyle = STEEL; c.lineWidth = 3; c.stroke();
    const blink = Math.sin((o.anim || 0) * 6) > 0;
    blob(c, () => c.arc(-6, -41, 5.5, 0, 6.28), blink ? '#ff4a3a' : '#9b2a22', 3.5);
    blob(c, () => c.roundRect(-22, -23, 44, 42, 7), col);
    blob(c, () => c.roundRect(-4, -9, 27, 20, 4), NAVY, 3);
    const ey = o.st === 'mega' ? 1 : s.eyeT > 0 ? 0.9 : 0.45;
    glow(c, 10, 1, 16 + ey * 18, ey);
    c.fillStyle = CYAN; c.fillRect(0, -5, 19, 12);
    bolt(c, -16, -16); bolt(c, -16, 13); bolt(c, 16, 15);
    blob(c, () => c.roundRect(-27, -8, 7, 16, 3), STEEL, 3);
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    const { neck, hip, P, ab } = k, s = o.s || {};
    fist(c, ab[2].x, ab[2].y, 1, DSTEEL);
    c.save(); c.translate((neck.x + hip.x) / 2, (neck.y + hip.y) / 2 - 4); c.rotate(P.L);
    blob(c, () => c.roundRect(-16, -24, 32, 42, 6), STEEL, 4);
    bolt(c, -10, -18); bolt(c, 10, -18); bolt(c, -10, 12); bolt(c, 10, 12);
    const g = Math.max(P.glow || 0, 0.3), r = 7 + g * 4;
    if (o.st === 'mega') glow(c, 4, -3, 24 + g * 40, 0.9);
    blob(c, () => c.arc(4, -3, r, 0, 6.28), o.st === 'mega' ? '#ffffff' : CYAN, 3);
    c.restore();
  },
  drawAfterArm(c, o, k) {
    const { af } = k, s = o.s || {}, h = af[2];
    if (s.fistOut) { blob(c, () => c.arc(h.x, h.y, 7, 0, 6.28), DSTEEL, 3); return }
    fist(c, h.x, h.y, 1, STEEL);
  },
  drawTint(c, G, o, AX, AY) {
    if (o.st === 'mega') { const ph = megaPhase(o), k = Math.min(1, ph.el / 0.3, (o.stT || 0) / 0.3); c.fillStyle = `rgba(4,6,24,${0.5 * k})`; c.fillRect(AX, AY, 1000, 820) }
  },
  drawFront(c, G, o) {
    const s = o.s || {};
    if (s.ret) { c.save(); c.translate(s.ret.x, s.ret.y); const f = (o.x - s.ret.x) >= 0 ? -1 : 1; glow(c, 0, 0, 22, 0.5, 'rgba(255,240,180,1)', 'rgba(255,154,47,.7)'); fist(c, 0, 0, f, STEEL); c.restore() }
    if (o.st === 'mega' && !o.hidden) {
      const ph = megaPhase(o);
      if (ph.charge) {
        const k = cl(ph.el / 0.8), cx = o.x + o.face * 18, cy = o.y - 112;
        glow(c, cx, cy, 30 + 70 * k, 0.6 + 0.4 * k);
        c.save(); c.strokeStyle = LCYAN; c.lineWidth = 4; c.globalAlpha = 0.8;
        for (let i = 0; i < 3; i++) { const q = ((k * 3 + i / 3) % 1); c.beginPath(); c.arc(cx, cy, 140 * (1 - q) + 10, 0, 6.28); c.stroke() } c.restore();
      }
    }
    if (s.beam > 0) {
      const a = s.beam, x0 = s.bx, x1 = s.bf > 0 ? C.W + 20 : -20, y = s.by, t = G.t || 0, H = (o.R && o.R.megaH) || 46, w = 1 + Math.sin(t * 70) * 0.08;
      c.save(); c.globalAlpha = a; const xa = Math.min(x0, x1), xw = Math.abs(x1 - x0);
      const g = c.createLinearGradient(0, y - H * 1.6, 0, y + H * 1.6); g.addColorStop(0, 'rgba(31,166,255,0)'); g.addColorStop(0.3, 'rgba(31,166,255,.55)'); g.addColorStop(0.5, 'rgba(74,242,255,.9)'); g.addColorStop(0.7, 'rgba(31,166,255,.55)'); g.addColorStop(1, 'rgba(31,166,255,0)');
      c.fillStyle = g; c.fillRect(xa, y - H * 1.6 * w, xw, H * 3.2 * w);
      c.fillStyle = LCYAN; c.fillRect(xa, y - H * 0.55 * w, xw, H * 1.1 * w);
      c.fillStyle = '#ffffff'; c.fillRect(xa, y - H * 0.25 * w, xw, H * 0.5 * w);
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
      for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 0; x <= xw; x += 40) { const yy = y + Math.sin(x * 0.02 - t * 30 + i * 1.6) * H * 0.75; x ? c.lineTo(xa + x, yy) : c.moveTo(xa + x, yy) } c.stroke() }
      glow(c, x0, y, 90 * w, 1); glow(c, x0, y, 50, 1, 'rgba(255,255,255,1)', 'rgba(255,255,255,.9)');
      c.restore();
    }
  },
  drawProj(c, G, o, f) {
    const d = Math.sign(f.vx) || 1;
    if (f.rocket) {
      c.save(); c.translate(f.x, f.y); c.scale(d, 1);
      const fl = 30 + Math.sin(f.t * 60) * 6; blob(c, () => { c.moveTo(-10, -8); c.quadraticCurveTo(-10 - fl, 0, -10, 8) }, FLAME, 3);
      c.beginPath(); c.moveTo(-10, -4); c.quadraticCurveTo(-10 - fl * 0.55, 0, -10, 4); c.fillStyle = '#fff3b0'; c.fill();
      fist(c, 0, 0, 1, STEEL); c.restore(); return;
    }
    c.save(); c.lineCap = 'round'; c.shadowColor = CYAN; c.shadowBlur = 16;
    c.strokeStyle = BLUE; c.lineWidth = 9; c.beginPath(); c.moveTo(f.x - d * 54, f.y); c.lineTo(f.x, f.y); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x - d * 48, f.y); c.lineTo(f.x, f.y); c.stroke(); c.restore();
  },
  panel(G, o) {
    const R = o.R, s = o.s, left = Math.max(0, (1 - o.ult) * R.ultTime);
    const heat = o.st === 'reload' ? 'Lasers OVERHEATED · cooling' : 'Laser bursts: ' + R.laserDmg + ' dmg · heat ' + Math.round(Math.min(1, s.heat) * 100) + '%';
    return [heat, 'Rocket Punch: ' + R.rocketDmg + ' dmg + knockback', o.st === 'mega' ? 'MEGA LASER! ' + R.megaDmg + ' dmg per tick' : 'Mega Laser in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/valkyrie.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028', GOLD = '#ffcf3f', HAIR = '#ffd76a', STEEL = '#e8ecf8', SHAFT = '#8a5a2b', PINK = '#ff9ad5';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const dirv = a => ({ x: Math.sin(a), y: Math.cos(a) });

function spear(c, h, a, fwd, back, ghost) {
  const d = dirv(a), px = -d.y, py = d.x, b = { x: h.x - d.x * back, y: h.y - d.y * back }, e = { x: h.x + d.x * fwd, y: h.y + d.y * fwd }, tp = { x: e.x + d.x * 32, y: e.y + d.y * 32 };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (ghost) { c.shadowColor = GOLD; c.shadowBlur = 24 }
  c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(e.x, e.y); c.strokeStyle = NAVY; c.lineWidth = 11; c.stroke(); c.strokeStyle = ghost ? '#fff3c4' : SHAFT; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.moveTo(tp.x, tp.y); c.lineTo(e.x + px * 9 + d.x * 8, e.y + py * 9 + d.y * 8); c.lineTo(e.x, e.y); c.lineTo(e.x - px * 9 + d.x * 8, e.y - py * 9 + d.y * 8); c.closePath();
  c.fillStyle = GOLD; c.fill(); c.lineWidth = 3; c.strokeStyle = NAVY; c.stroke();
  c.beginPath(); c.moveTo(e.x + px * 7, e.y + py * 7); c.lineTo(e.x - px * 7, e.y - py * 7); c.strokeStyle = PINK; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(b.x, b.y, 4.5, 0, 6.28); c.fillStyle = GOLD; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.stroke();
  c.restore();
}

function wing(c, x, y, s, al, flap, far) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= al; c.shadowColor = GOLD; c.shadowBlur = 30;
  for (let i = 0; i < 6; i++) {
    const th = -0.35 + i * 0.32 + flap, L = 120 - Math.abs(i - 3.2) * 14;
    c.save(); c.rotate(th); c.beginPath(); c.ellipse(-L / 2, 0, L / 2, 13, 0, 0, 6.28);
    c.fillStyle = far ? 'rgba(255,226,150,.75)' : 'rgba(255,248,220,.92)'; c.fill(); c.lineWidth = 3; c.strokeStyle = GOLD; c.stroke(); c.restore();
  }
  c.restore();
}

function headWing(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(4, 2); c.quadraticCurveTo(-4, -24, -26, -30); c.quadraticCurveTo(-20, -22, -24, -18); c.quadraticCurveTo(-16, -14, -20, -8); c.quadraticCurveTo(-12, -6, -12, 2); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = NAVY; c.stroke(); c.restore();
}

const DASH = ['charge', 'rush'];

function endUlt(o) { o.hidden = false; o.s.uph = null; o.s.mark = null }

module.exports = {
  id: 'valkyrie', name: 'Valka', title: 'The Valkyrie', color: '#ff9ad5', dark: '#c95f9e', ultName: 'Sky Lance', bannerTxt: 'SKY LANCE!', dodgeWord: 'spears', eyeCol: NAVY,
  powers: ['Longest melee reach with her spear', 'Pole Vault + a javelin that returns', 'SKY LANCE: dives from the sky like a meteor'],
  showcase: 'thrust', showcaseT: 0.1, hatLift: 24,
  dampStates: ['land'],
  RULE: {
    hp: 200, ultTime: 12, thrust: [3, 5], reach: 170, kb2: 350, kby2: 150, stabCd: 0.4, keep: 135, tipR: 95, shaftDmg: 3, thrustCd: 0.9, walkSpd: 230, javDmg: 7, javSpd: 950, javCd: 4, leapP: 2, stabP: 1.2, aggT: 3, aggSpd: 1.6, vaultDashP: 0.85, javLife: 0.7,
    airDmg: 8, vaultVx: 470, vaultVy: 1150, vaultCd: 2.0, dodgeP: 0.5, dodgeCd: 1.2, vaultRef: 1300, twirlP: 0.3, twirlCd: 1.0, poise: 6.5, diveDmg: 15, ringDmg: 5, coreR: 85, ringR: 240, markDur: 1.0, markSpd: 560, diveSpd: 3400
  },
  init(G, o) { const s = o.s; s.out = false; s.jav = null; s.ret = null; s.vaultT = 0; s.airDone = false; s.uph = null; s.uT = 0; s.ultT = 0; s.mark = null; s.flashT = 0; s.wing = 0 },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, W = C.W, GY = C.GY;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') {
      if (!s.airDone && !s.out && o.vy > 0 && ad < 150 && e.y - o.y > -40 && dy < 230) { s.airDone = true; o.st = 'airthrust'; o.stT = 0.24; o.hitDone = false; o.face = dir }
      return;
    }
    if (o.st === 'airthrust') {
      o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.12) {
        o.hitDone = true; G.ev.push(['val_thrust', G.t]); G.fx.push({ k: 'cut', x: o.x + o.face * 50, y: o.y - 40, f: o.face, t: 0, dur: .2, glow: PINK });
        if (Math.abs(e.x - o.x) < 150 && Math.abs(e.y - o.y) < 200 && !e.hidden) { const ab = e.y - o.y > 50; C.hurt(G, e, R.airDmg, ab ? (e.face || 1) : o.face, ab ? 120 : 380, 260, PINK, o) }
      }
      if (o.stT <= 0) o.st = o.grounded ? 'idle' : 'air'; return;
    }
    if (o.st === 'thrust') {
      o.stT -= dt; const k = 1 - o.stT / 0.28; o.vx = o.face * (k < 0.45 ? -20 : 40);
      if (!o.hitDone && o.stT <= 0.13) {
        o.hitDone = true; const c2 = o.combo; G.ev.push(['val_thrust', G.t]);
        G.fx.push({ draw: true, side: o.side, kind: 'poke', x: o.x + o.face * 120, y: o.y - (c2 ? 128 : 112), f: o.face, t: 0, dur: .16 });
        if (Math.abs(e.x - o.x) < R.reach && dy < 150 && !e.hidden) { if (!C.hurt(G, e, Math.abs(e.x - o.x) < R.tipR ? R.shaftDmg : R.thrust[c2], o.face, c2 ? R.kb2 : 170, c2 ? R.kby2 : 0, PINK, o) && !G.over) s.blk = (s.blk || 0) + 1; else s.blk = 0 }
      }
      if (o.stT <= 0) { o.combo++; if (o.combo < 2 && Math.abs(e.x - o.x) < R.reach + 10 && !G.over && !e.hidden) { o.st = 'thrust'; o.stT = 0.28; o.hitDone = false } else { o.combo = 0; o.st = 'recover'; o.stT = 0.3; o.cdA = R.thrustCd } }
      return;
    }
    if (o.st === 'throw') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.14) {
        o.fired = true; s.out = true; const f = { owner: o, x: o.x + o.face * 40, y: o.y - 118, vx: o.face * R.javSpd, checked: false, t: 0, react: 230, hitR: 34, parryCol: GOLD, parryN: 16, jav: true };
        s.jav = f; G.proj.push(f); G.ev.push(['val_throw', G.t]);
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'twirl') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'recover') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'ult') {
      s.ultT += dt;
      if (s.uph === 'crouch') {
        o.vx = 0; s.uT -= dt;
        if (s.uT <= 0) { s.uph = 'rise'; o.vy = -2600; o.grounded = false; o.y -= 1; G.ev.push(['val_leap', G.t]); C.burst(G, o.x, o.y, GOLD, 24, 320, 120); G.fx.push({ k: 'ring', x: o.x, y: o.y - 10, t: 0, dur: .35, col: GOLD, R: 110 }) }
      } else if (s.uph === 'rise') {
        o.vx = 0; o.vy = -2600; if (G.fr() < 0.8) G.parts.push({ x: o.x + (G.fr() - .5) * 40, y: o.y - 40 + G.fr() * 80, vx: 0, vy: 120, t: .35, col: G.fr() < .5 ? GOLD : '#fff3c4', s: 4 + G.fr() * 3, g: 0 });
        if (o.y < -160) { s.uph = 'mark'; s.uT = R.markDur; o.hidden = true; s.mark = { x: Math.max(60, Math.min(W - 60, e.x)) }; s.mark.ty = C.floorY(G, s.mark.x, e.y) }
      } else if (s.uph === 'mark') {
        o.vx = 0; o.vy = 0; o.y = -300; o.grounded = false; s.uT -= dt;
        if (s.uT > 0.25) { const tx = Math.max(60, Math.min(W - 60, e.x)), dx = tx - s.mark.x; s.mark.x += Math.sign(dx) * Math.min(Math.abs(dx), R.markSpd * dt); s.mark.ty = C.floorY(G, s.mark.x, e.y) }
        if (s.uT <= 0) { s.uph = 'dive'; o.hidden = false; o.x = s.mark.x; o.y = -160; o.vy = R.diveSpd; o.face = (e.x - o.x) >= 0 ? 1 : -1; G.ev.push(['val_dive', G.t]) }
      } else if (s.uph === 'dive') {
        o.vx = 0; o.vy = R.diveSpd; o.x = s.mark.x; o.drop = o.y < s.mark.ty - 40 ? 0.05 : 0;
        for (let i = 0; i < 2; i++) if (G.fr() < 0.9) G.parts.push({ x: o.x + (G.fr() - .5) * 50, y: o.y - 60 - G.fr() * 120, vx: (G.fr() - .5) * 80, vy: -200, t: .4, col: G.fr() < .5 ? GOLD : '#fff8dc', s: 5 + G.fr() * 4, g: 0 });
        if (o.grounded) {
          s.uph = 'land'; s.uT = 0.5; s.flashT = 0.4; G.shake = 26; G.ev.push(['val_impact', G.t]); const fy = o.y;
          G.fx.push({ k: 'ring', x: o.x, y: fy - 20, t: 0, dur: .55, col: GOLD, R: R.ringR }); G.fx.push({ k: 'ring', x: o.x, y: fy - 20, t: 0, dur: .4, col: '#ffffff', R: R.coreR + 30 });
          G.fx.push({ draw: true, side: o.side, kind: 'crater', x: o.x, y: fy, t: 0, dur: 1.1 });
          C.burst(G, o.x, fy - 20, GOLD, 50, 620, 260); C.burst(G, o.x, fy - 20, '#ffffff', 20, 420, 200);
          const dx = Math.abs(e.x - o.x), sd = Math.sign(e.x - o.x) || o.face;
          if (!G.over && !e.hidden && e.y > fy - 260 && e.y < fy + 30) {
            if (dx < R.coreR) { C.hurt(G, e, R.diveDmg, sd, 640, 700, GOLD, o); C.pop(G, e.x, e.y - 250, 'SKY LANCE!', GOLD, 34) }
            else if (dx < R.ringR) C.hurt(G, e, R.ringDmg, sd, 520, 420, GOLD, o);
          }
        }
      } else if (s.uph === 'land') {
        o.vx = 0; s.uT -= dt; if (s.uT <= 0) { endUlt(o); o.st = 'recover'; o.stT = 0.15 }
      } else { endUlt(o); o.st = o.grounded ? 'idle' : 'air' }
      if (s.ultT > 4.5 && o.st === 'ult') { endUlt(o); o.st = o.grounded ? 'idle' : 'air' }
      return;
    }
    if (o.st === 'win' || o.st === 'ko') return;
    if (o.grounded) s.airDone = false;
    o.face = dir;
    if (o.ult >= 1 && o.grounded && !s.out && !e.hidden && e.st !== 'ko') {
      o.ult = 0; o.st = 'ult'; s.uph = 'crouch'; s.uT = 0.4; s.ultT = 0; o.vx = 0; o.hitDone = false; s.mark = null;
      C.banner(G, o, 'SKY LANCE!'); G.ev.push(['ult_valkyrie', G.t]); C.burst(G, o.x, o.y - 110, GOLD, 30, 300); return;
    }
    const wallBehind = dir > 0 ? o.x < 170 : o.x > W - 170;
    if (G.proj) for (const f of G.proj) if (f.owner === e) s.zone = G.t;
    const agg = G.t - (s.zone || -9) < R.aggT;
    if (e.st !== s.foeSt) { s.foeSt = e.st; s.rush = DASH.includes(e.st) && G.r() < R.vaultDashP }
    if (s.rush && DASH.includes(e.st) && !s.out && o.grounded && ad < 450 && Math.sign(e.vx) === -dir) {
      s.rush = false; o.cdC = R.vaultCd; C.jump(o, dir * (ad < 300 ? 200 : R.vaultVx), -R.vaultVy * (ad < 300 ? 1.3 : 1.2)); s.vaultT = 0.32; C.pop(G, o.x, o.y - 200, 'VAULT!', '#ffd1ec', 28); G.ev.push(['val_vault', G.t]); return;
    }
    if (!s.out && o.grounded && o.cdC <= 0 && ((wallBehind && ad < 140) || (ad < 80 && G.r() < dt * 1.5) || (ad > 340 && ad < 620 && G.r() < dt * (agg ? R.leapP * 2 : R.leapP)))) {
      o.cdC = R.vaultCd; C.jump(o, dir * R.vaultVx, -R.vaultVy); s.vaultT = 0.32; C.pop(G, o.x, o.y - 200, 'VAULT!', '#ffd1ec', 28); G.ev.push(['val_vault', G.t]); return;
    }
    if (!s.out && o.grounded && o.cdC <= 0 && ad > 90 && ad < 230 && !e.hidden && (s.blk > 0 || G.r() < dt * R.stabP)) {
      o.cdC = s.blk > 0 ? R.stabCd : R.vaultCd; s.blk = 0; C.jump(o, dir * ad * 1.05, -R.vaultVy); s.vaultT = 0.32; G.ev.push(['val_vault', G.t]); return;
    }
    if (!s.out && ad < R.reach - 5 && dy < 150 && o.cdA <= 0 && !e.hidden && !(s.blk > 0 && o.cdC > 0 && !wallBehind)) { o.st = 'thrust'; o.stT = 0.28; o.hitDone = false; o.combo = 0; return }
    if (!s.out && ad > 300 && o.cdB <= 0 && !e.hidden && G.r() < dt * 4) { o.st = 'throw'; o.stT = 0.34; o.fired = false; o.cdB = (agg ? R.javCd * 0.6 : R.javCd) + G.r() * 0.5; o.vx = 0; G.ev.push(['swing', G.t]); return }
    if (s.out) { if (ad < 260 && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.walkSpd } else { o.st = 'idle'; o.vx = 0 } return }
    if (ad > R.reach - 20) { const rn = ad > 320 || agg; o.st = rn ? 'run' : 'walk'; o.vx = dir * R.walkSpd * (agg ? R.aggSpd : rn ? 1.3 : 1) }
    else if (ad < (agg ? 100 : R.keep) && !wallBehind) { o.st = 'walk'; o.vx = -dir * R.walkSpd * 0.9 }
    else { o.st = 'idle'; o.vx = 0 }
  },
  react(G, n, f) {
    const R = n.R, s = n.s;
    if (n.st === 'twirl') { f.parried = true; n.stT = Math.max(n.stT, 0.42); n.face = Math.sign(-f.vx) || 1; return }
    if (['idle', 'walk', 'run', 'recover'].includes(n.st) && n.grounded && n.cdC <= 0 && !s.out && Math.abs(n.foe.x - n.x) < 480 && G.r() < R.dodgeP * Math.min(1, Math.abs(f.vx) / R.vaultRef)) {
      n.cdC = R.dodgeCd; const dd = Math.sign(-f.vx) || 1; C.jump(n, dd * R.vaultVx, -R.vaultVy); n.face = dd; s.vaultT = 0.32;
      C.pop(G, n.x, n.y - 200, 'VAULT!', '#ffd1ec', 28); G.ev.push(['val_vault', G.t]); return;
    }
    if (['idle', 'walk', 'run', 'recover'].includes(n.st) && n.grounded && G.t >= (s.twCd || 0) && !s.out && G.r() < R.twirlP) { s.twCd = G.t + R.twirlCd; n.st = 'twirl'; n.stT = 0.42; n.vx = 0; n.face = Math.sign(-f.vx) || 1; f.parried = true }
  },
  onParry(G, n, f) {
    C.burst(G, f.x, f.y, f.parryCol || GOLD, f.parryN || 14, 300); C.pop(G, n.x, n.y - 200, 'DEFLECT!', '#ffe9a0', 30); G.ev.push(['val_twirl', G.t]);
    G.fx.push({ draw: true, side: n.side, kind: 'twirl', x: n.x + n.face * 30, y: n.y - 110, f: n.face, t: 0, dur: .25 });
  },
  projTrail(G, o, f) { if (G.fr() < 0.6) G.parts.push({ x: f.x - Math.sign(f.vx) * 30, y: f.y + (G.fr() - .5) * 10, vx: -f.vx * 0.1, vy: 0, t: .25, col: G.fr() < .5 ? GOLD : PINK, s: 3 + G.fr() * 3, g: 0 }) },
  projHit(G, o, tg, f) { C.hurt(G, tg, o.R.javDmg, Math.sign(f.vx), 320, 120, GOLD, o); G.ev.push(['val_javhit', G.t]) },
  projWall(G, o, f) { if (f.x < 20 || f.x > C.W - 20 || f.t > o.R.javLife) f.dead = true },
  update(G, o, e, dt) {
    const s = o.s;
    if (!s) return;
    s.vaultT = Math.max(0, (s.vaultT || 0) - dt); s.flashT = Math.max(0, (s.flashT || 0) - dt);
    s.wing = o.st === 'ult' ? Math.min(1, (s.wing || 0) + dt * 4) : Math.max(0, (s.wing || 0) - dt * 3);
    if (G.over && o.st === 'ult') { endUlt(o); o.st = o.grounded ? 'idle' : 'air' }
    if (o.st !== 'ult' && (o.hidden || s.uph)) endUlt(o);
    if (o.st === 'ult' && o.hidden) { o.y = -300; o.vy = 0; o.vx = 0; o.grounded = false }
    if (s.jav && !(G.proj || []).includes(s.jav)) { s.ret = { x: s.jav.x, y: s.jav.y, v: 300 }; s.jav = null }
    if (s.ret) {
      const hx = o.x + o.face * 30, hy = o.y - 110, dx = hx - s.ret.x, dy = hy - s.ret.y, L = Math.hypot(dx, dy); s.ret.v = Math.min(2200, s.ret.v + 3500 * dt);
      if (L < 30 || L < s.ret.v * dt) { s.ret = null; s.out = false; C.burst(G, hx, hy, GOLD, 8, 160); G.ev.push(['val_catch', G.t]) }
      else { s.ret.x += dx / L * s.ret.v * dt; s.ret.y += dy / L * s.ret.v * dt; s.ret.a = Math.atan2(dx, dy) }
    }
  },
  incoming(G, o, amt, src) { if (o.s) o.s.lastAmt = src && src !== o && Math.abs(src.x - o.x) < 200 ? 99 : amt; return amt },
  superArmor(G, o) { return !!o.s && o.s.lastAmt <= o.R.poise && o.grounded && o.st !== 'hurt' },
  canCharge(G, o) { return o.st !== 'ult' },
  pose(P, o) {
    const st = o.st, s = o.s || {}, t = o.anim || 0;
    if (st === 'idle' || st === 'recover') { P.af = [0.7, 1.4]; P.ab = [1.0, 0.9] }
    if (st === 'walk' || st === 'run') { P.af = [0.7 + 0.1 * Math.sin(t * 9), 1.4]; P.ab = [1.0, 0.9] }
    if (st === 'twirl') { P.af = [1.4, 0.2]; P.ab = [0.9, 0.9]; P.L = -0.05; P.lf = [0.45, 0.2]; P.lb = [-0.45, 0.15] }
    if (st === 'thrust') {
      const k = cl(1 - (o.stT || 0) / 0.28), up = o.combo === 1;
      if (k < 0.45) { P.af = [0.35, 1.22 + (up ? 0.2 : 0)]; P.ab = [0.6, 1.1]; P.L = -0.06 }
      else { P.af = [up ? 1.75 : 1.57, 0]; P.ab = [1.3, 0.4]; P.L = 0.3 }
      P.lf = [0.8, 0.2]; P.lb = [-0.7, 0.1];
    }
    if (st === 'airthrust') { const k = cl(1 - (o.stT || 0) / 0.24); P.af = k < 0.5 ? [2.6, 0.2] : [0.55, 0]; P.ab = [1.2, 0.6]; P.lf = [0.9, 1.4]; P.lb = [0.1, 1.2]; P.L = 0.15 }
    if (st === 'throw') { const k = cl(1 - (o.stT || 0) / 0.34); if (k < 0.55) { P.af = [3.0, -1.2]; P.ab = [1.3, 0.2]; P.L = -0.15 } else { P.af = [1.7, 0]; P.ab = [-0.6, 0.6]; P.L = 0.25 } P.lf = [0.6, 0.2]; P.lb = [-0.6, 0.15] }
    if (st === 'air') { if (s.vaultT > 0) { P.L = 0.55; P.af = [0.25, -0.55]; P.ab = [0.35, -0.5]; P.lf = [1.7, 0.5]; P.lb = [1.4, 0.8] } else { P.af = [1.0, 1.0]; P.ab = [1.6, 0.4] } }
    if (st === 'ult') {
      if (s.uph === 'crouch') { P.af = [3.0, 0.05]; P.ab = [2.8, 0.2]; P.lf = [0.7, 1.4]; P.lb = [-0.3, 1.3]; P.bob = 14; P.L = 0.05; P.glow = 1 }
      else if (s.uph === 'rise' || s.uph === 'mark') { P.af = [3.05, 0]; P.ab = [2.9, 0.1]; P.lf = [0.15, 0.1]; P.lb = [-0.1, 0.2]; P.L = 0 }
      else if (s.uph === 'dive') { P.af = [0.25, -0.25]; P.ab = [0.4, -0.3]; P.lf = [0.9, 1.6]; P.lb = [0.5, 1.7]; P.L = 0.1; P.bob = -10 }
      else { P.af = [0.45, -0.45]; P.ab = [0.55, -0.4]; P.lf = [0.9, 1.3]; P.lb = [-0.5, 1.2]; P.bob = 16; P.L = 0.35 }
    }
    if (st === 'win') { P.af = [3.05, 0]; P.ab = [1.0, 0.9] }
  },
  drawBody(c, o, k, layer) {
    const s = o.s || {};
    if (layer !== 'back' || o.st !== 'ult' || !(s.wing > 0)) return;
    const { sh } = k, fl = Math.sin((o.anim || 0) * (s.uph === 'dive' ? 4 : 11)) * 0.12 + (s.uph === 'dive' ? 0.5 : 0);
    wing(c, sh.x - 4, sh.y + 4, 1.05, s.wing * 0.85, fl + 0.12, true); wing(c, sh.x - 10, sh.y + 10, 1, s.wing, fl, false);
  },
  drawHeadBack(c, o, k) {
    const { hd, P } = k, t = o.anim || 0, sw = Math.sin(t * (o.st === 'walk' || o.st === 'air' ? 10 : 4)) * 4 + (o.st === 'thrust' ? -6 : 0);
    c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineWidth = 3; c.strokeStyle = NAVY;
    for (let i = 6; i >= 0; i--) { const q = i / 6, x = -15 - i * 3.2 - sw * q * q * 2, y = 4 + i * 9.5; c.beginPath(); c.ellipse(x, y, 7 - i * 0.45, 6.5, 0.3, 0, 6.28); c.fillStyle = i % 2 ? '#f2c14e' : HAIR; c.fill(); c.stroke() }
    const ex = -15 - 7 * 3.2 - sw * 2, ey = 4 + 7 * 9.5; c.beginPath(); c.moveTo(ex, ey - 4); c.lineTo(ex - 5, ey + 10); c.lineTo(ex + 5, ey + 10); c.closePath(); c.fillStyle = HAIR; c.fill(); c.stroke();
    c.fillStyle = PINK; c.fillRect(ex - 5, ey - 6, 10, 4);
    headWing(c, -2, -12, 0.85, '#d9deef');
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineJoin = 'round';
    c.beginPath(); c.arc(0, -1, 21, Math.PI, 0); c.lineTo(21, -1); c.closePath(); c.fillStyle = STEEL; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
    c.fillStyle = GOLD; c.fillRect(-21, -6, 42, 6); c.lineWidth = 2.5; c.strokeRect(-21, -6, 42, 6);
    c.beginPath(); c.moveTo(0, -21); c.lineTo(0, -7); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(-18, -2); c.quadraticCurveTo(-22, 10, -16, 14); c.lineTo(-12, 0); c.closePath(); c.fillStyle = HAIR; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.stroke();
    headWing(c, -6, -8, 1.2, '#ffffff');
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    const s = o.s || {}; if (s.out) return;
    const h = k.af[2], a = k.af[3], st = o.st;
    const fwd = st === 'thrust' || st === 'airthrust' ? 100 : st === 'ult' && (s.uph === 'dive' || s.uph === 'land') ? 95 : 82;
    if (st === 'twirl') { spear(c, h, (o.anim || 0) * 26, 78, 78, true); return }
    spear(c, h, a, fwd, 62, st === 'ult');
  },
  drawAfterArm(c, o, k) {
    const { P, af } = k;
    if (P.glow > 0 && o.st === 'ult') { const h = af[2], r = 26 + Math.sin((o.anim || 0) * 30) * 3, g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * 2); g.addColorStop(0, 'rgba(255,255,230,.95)'); g.addColorStop(0.4, 'rgba(255,207,63,.7)'); g.addColorStop(1, 'rgba(255,207,63,0)'); c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, r * 2, 0, 6.28); c.fill() }
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (s && o.st === 'ult' && s.uph && s.uph !== 'crouch') { c.fillStyle = 'rgba(255,190,70,.16)'; c.fillRect(AX, AY, 1000, 820) }
  },
  drawUnderShadows(c, G, o) {
    const s = o.s; if (!s || !s.mark || o.st !== 'ult') return;
    const x = s.mark.x, GY = s.mark.ty || C.GY, t = G.t || 0, lock = s.uph === 'dive' || (s.uph === 'mark' && s.uT <= 0.25), pul = 1 + Math.sin(t * 18) * 0.08;
    c.save();
    const bw = lock ? 70 : 40, g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, 'rgba(255,230,140,0)'); g.addColorStop(1, lock ? 'rgba(255,230,140,.45)' : 'rgba(255,230,140,.2)'); c.fillStyle = g; c.fillRect(x - bw / 2, 0, bw, GY);
    c.lineWidth = 5; c.strokeStyle = lock ? '#ffffff' : GOLD; c.shadowColor = GOLD; c.shadowBlur = 18;
    c.beginPath(); c.ellipse(x, GY, 80 * pul, 18 * pul, 0, 0, 6.28); c.stroke(); c.beginPath(); c.ellipse(x, GY, 40 * pul, 9 * pul, 0, 0, 6.28); c.stroke();
    c.beginPath(); c.moveTo(x - 100, GY); c.lineTo(x - 55, GY); c.moveTo(x + 55, GY); c.lineTo(x + 100, GY); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(x, GY - 34); c.lineTo(x - 14, GY - 58); c.lineTo(x + 14, GY - 58); c.closePath(); c.fill();
    c.restore();
  },
  drawBehind(c, G, o) {
    const s = o.s; if (!s || o.st !== 'ult' || s.uph !== 'dive') return;
    c.save(); const g = c.createLinearGradient(0, o.y - 520, 0, o.y - 60); g.addColorStop(0, 'rgba(255,207,63,0)'); g.addColorStop(1, 'rgba(255,240,190,.85)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(o.x - 16, o.y - 520); c.lineTo(o.x + 16, o.y - 520); c.lineTo(o.x + 48, o.y - 60); c.lineTo(o.x - 48, o.y - 60); c.closePath(); c.fill();
    const r = c.createRadialGradient(o.x, o.y - 90, 0, o.x, o.y - 90, 120); r.addColorStop(0, 'rgba(255,250,220,.8)'); r.addColorStop(1, 'rgba(255,207,63,0)'); c.fillStyle = r; c.beginPath(); c.arc(o.x, o.y - 90, 120, 0, 6.28); c.fill();
    c.restore();
  },
  drawProj(c, G, o, f) {
    const sg = Math.sign(f.vx) || 1; c.save(); c.translate(f.x, f.y); c.scale(sg, 1);
    const g = c.createRadialGradient(20, 0, 0, 20, 0, 60); g.addColorStop(0, 'rgba(255,240,190,.7)'); g.addColorStop(1, 'rgba(255,154,213,0)'); c.fillStyle = g; c.beginPath(); c.arc(20, 0, 60, 0, 6.28); c.fill();
    spear(c, { x: 0, y: 0 }, Math.PI / 2, 40, 90, true); c.restore();
  },
  drawFront(c, G, o) {
    const s = o.s; if (!s) return;
    if (s.ret) { c.save(); c.globalAlpha = 0.9; spear(c, { x: s.ret.x, y: s.ret.y }, (s.ret.a || 0) + Math.PI, 40, 90, true); c.restore() }
    if (s.flashT > 0) { c.save(); c.fillStyle = `rgba(255,232,150,${Math.min(1, s.flashT / 0.4) * 0.65})`; c.fillRect(-60, -60, 1120, 940); c.restore() }
  },
  drawFx(c, G, o, f, k) {
    if (f.kind === 'poke') {
      c.globalAlpha = 1 - k; c.translate(f.x, f.y); c.scale(f.f, 1); c.shadowColor = PINK; c.shadowBlur = 25; c.fillStyle = '#ffffff';
      const L = 80 + 40 * k; c.beginPath(); c.moveTo(-L * 0.6, -7 * (1 - k)); c.lineTo(L * 0.6 + 26, 0); c.lineTo(-L * 0.6, 7 * (1 - k)); c.closePath(); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(L * 0.6 + 20, 0, 12 + 22 * k, -1.2, 1.2); c.stroke();
    }
    if (f.kind === 'twirl') { c.globalAlpha = 1 - k; c.translate(f.x, f.y); c.strokeStyle = '#fff3c4'; c.shadowColor = GOLD; c.shadowBlur = 20; c.lineWidth = 8 * (1 - k) + 2; c.beginPath(); c.arc(0, 0, 70 + 30 * k, 0, 6.28); c.stroke() }
    if (f.kind === 'crater') {
      c.globalAlpha = 1 - k; c.translate(f.x, f.y); c.fillStyle = 'rgba(255,220,120,.9)'; c.shadowColor = GOLD; c.shadowBlur = 30;
      for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI, L = 90 + (i % 3) * 40; c.beginPath(); c.moveTo(Math.cos(a - 0.08) * 20, Math.sin(a - 0.08) * 20 * 0.6); c.lineTo(Math.cos(a) * L * (0.6 + 0.6 * Math.min(1, k * 4)), Math.sin(a) * L * (0.6 + 0.6 * Math.min(1, k * 4))); c.lineTo(Math.cos(a + 0.08) * 20, Math.sin(a + 0.08) * 20 * 0.6); c.closePath(); c.fill() }
    }
  },
  panel(G, o, foe) {
    const R = o.R || module.exports.RULE, left = Math.max(0, (1 - (o.ult || 0)) * R.ultTime), what = foe && foe.mod.dodgeWord ? foe.mod.dodgeWord : 'attacks';
    return ['Spear Thrust: ' + R.thrust.join('-') + ' dmg, long reach', 'Javelin ' + R.javDmg + ' · Vault over ' + what, o.st === 'ult' ? 'SKY LANCE! ' + R.diveDmg + ' dmg dive' : 'Sky Lance in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/vampire.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const RED = '#d0344e', BLOOD = '#ff2a3a', CAPE = '#15101c', LINING = '#8e1a30', SKIN = '#efdde3', HAIR = '#120d18';
const CLAW = 0.17;
const ease = k => 1 - Math.pow(1 - cl(k), 3);

function heal(G, o, amt) {
  if (G.over || o.hp <= 0 || !(amt > 0)) return 0;
  const h = Math.min(o.maxHp - o.hp, amt);
  if (h > 0) { o.hp += h; o.s.hAcc = (o.s.hAcc || 0) + h; if (o.s.hAcc >= 2) { C.pop(G, o.x, o.y - 205, '+' + Math.round(o.s.hAcc), BLOOD, 30); o.s.hAcc = 0 } }
  return h;
}

function batTarget(G, o, e) {
  const W = C.W, dir = Math.sign(e.x - o.x) || 1;
  let tx = e.x + dir * 105;
  if (tx < 60 || tx > W - 60) tx = e.x - dir * 105;
  return Math.max(60, Math.min(W - 60, tx));
}

function toBats(G, o, e, tx) {
  o.st = 'bats'; o.hidden = true; o.vx = 0; o.s.bx0 = o.x; o.s.bx1 = tx; o.s.bdur = 0.42 + Math.abs(tx - o.x) / 1600; o.stT = o.s.bdur;
  C.burst(G, o.x, o.y - 90, CAPE, 22, 280); C.burst(G, o.x, o.y - 90, BLOOD, 8, 200); G.ev.push(['bats', G.t]);
}

function bat(c, x, y, s, fl) {
  c.save(); c.translate(x, y); c.scale(s, s); const w = Math.sin(fl) * 10;
  c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(-12, -14 - w, -26, -6 - w); c.lineTo(-20, -2 - w * 0.4); c.lineTo(-16, 4 - w * 0.2); c.lineTo(-8, 2); c.lineTo(0, 6);
  c.lineTo(8, 2); c.lineTo(16, 4 - w * 0.2); c.lineTo(20, -2 - w * 0.4); c.lineTo(26, -6 - w); c.quadraticCurveTo(12, -14 - w, 0, -2); c.closePath();
  c.fillStyle = CAPE; c.fill(); c.lineWidth = 2.5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.ellipse(0, 0, 5, 7, 0, 0, 6.28); c.fill(); c.beginPath(); c.moveTo(-4, -5); c.lineTo(-3, -10); c.lineTo(-1, -6); c.moveTo(4, -5); c.lineTo(3, -10); c.lineTo(1, -6); c.fill();
  c.fillStyle = BLOOD; c.beginPath(); c.arc(-2, -1, 1.4, 0, 6.28); c.arc(2, -1, 1.4, 0, 6.28); c.fill(); c.restore();
}

function stream(c, x1, y1, x2, y2, t, n) {
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 70;
  c.lineCap = 'round';
  for (let j = 0; j < n; j++) {
    const off = Math.sin(t * 5 + j * 2.1) * 30 + (j - (n - 1) / 2) * 26;
    for (const [w, col] of [[13, 'rgba(142,26,48,.5)'], [5, BLOOD], [1.8, '#ffd0d6']]) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my + off, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke() }
    for (let i = 0; i < 5; i++) { const q = (t * 1.3 + i / 5 + j * 0.13) % 1, u = 1 - q; const px = u * u * x1 + 2 * u * q * mx + q * q * x2, py = u * u * y1 + 2 * u * q * (my + off) + q * q * y2; c.beginPath(); c.arc(px, py, 5.5, 0, 6.28); c.fillStyle = '#ff6a78'; c.fill() }
  }
}

module.exports = {
  id: 'vampire', name: 'Count Vex', title: 'The Vampire', color: RED, dark: '#8e1a30', ultName: 'Blood Moon', bannerTxt: 'BLOOD MOON!', dodgeWord: 'blood', eyeCol: BLOOD,
  powers: ['Claws and a bite that steals life', 'Turns into a bat swarm to dodge and flank', 'BLOOD MOON: drains the enemy dry'],
  showcase: 'claw', showcaseT: 0.065, hatLift: 21,
  dampStates: ['reform'],
  RULE: { hp: 200, ultTime: 15, claw: [2, 4], clawCd: 0.5, clawReach: 108, clawSteal: 0.35, dodgeP: 0.25, armorP: 0.4, biteDmg: 7, biteHeal: 0.5, biteCd: 3.5, reformDmg: 7, batP: 0.35, batK: 0, batCd: 1.0, flankCd: 4, runSpd: 340, moonDur: 4.5, moonEvery: 0.45, moonDmg: 3.5, moonHeal: 0.3, moonFlinch: 1 },
  init(G, o) { const s = o.s; s.biteCd = 1.5; s.moonT = 0; s.moonNext = 0; s.bx0 = o.x; s.bx1 = o.x; s.bdur = 0.5 },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y);
    s.biteCd -= dt;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'bats') {
      o.stT -= dt; o.vx = 0; const k = 1 - Math.max(0, o.stT) / s.bdur; o.x = lerp(s.bx0, s.bx1, ease(k));
      if (o.stT <= 0) {
        o.hidden = false; o.x = s.bx1; o.face = Math.sign(e.x - o.x) || 1; C.burst(G, o.x, o.y - 90, CAPE, 18, 240); C.burst(G, o.x, o.y - 90, BLOOD, 8, 200);
        if (Math.abs(e.x - o.x) < 170 && !e.hidden) { o.st = 'reform'; o.stT = 0.26; o.fired = false } else o.st = 'idle';
      }
      return;
    }
    if (o.st === 'reform') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.2) {
        o.fired = true; G.fx.push({ draw: true, side: o.side, kind: 'claw', x: o.x + o.face * 55, y: o.y - 100, f: o.face, big: true, t: 0, dur: .22 }); G.ev.push(['claw', G.t]);
        if (Math.abs(e.x - o.x) < 140 && dy < 150 && !e.hidden) { C.hurt(G, e, R.reformDmg, o.face, 560, 340, BLOOD, o); C.pop(G, e.x, e.y - 235, 'AMBUSH!', BLOOD, 30) }
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.3; o.cdA = R.clawCd * 0.5 }
      return;
    }
    if (o.st === 'claw') {
      o.vx = o.face * 50; o.stT -= dt;
      if (!o.hitDone && o.stT <= 0.1) {
        o.hitDone = true; const k = o.combo; G.fx.push({ draw: true, side: o.side, kind: 'claw', x: o.x + o.face * 50, y: o.y - 100, f: o.face, up: k === 1, t: 0, dur: .18 }); G.ev.push(['claw', G.t]);
        if (Math.abs(e.x - o.x) < 112 && dy < 140 && !e.hidden) heal(G, o, C.hurt(G, e, R.claw[k], o.face, k === 1 ? 460 : 150, k === 1 ? 260 : 0, BLOOD, o) * R.clawSteal);
      }
      if (o.stT <= 0) { o.combo++; if (o.combo < 2 && Math.abs(e.x - o.x) < 125 && !G.over && !e.hidden) { o.st = 'claw'; o.stT = CLAW; o.hitDone = false } else { o.combo = 0; o.st = 'recover'; o.stT = 0.3; o.cdA = R.clawCd } }
      return;
    }
    if (o.st === 'bite') {
      o.stT -= dt; o.vx = o.stT > 0.22 ? o.face * 620 : 0;
      if (!o.fired && o.stT <= 0.2) {
        o.fired = true; G.ev.push(['bite', G.t]);
        if (Math.abs(e.x - o.x) < 105 && dy < 150 && !e.hidden) {
          const a = C.hurt(G, e, R.biteDmg, o.face, 200, 0, BLOOD, o);
          if (a > 0) { C.pop(G, e.x, e.y - 235, 'BITE!', BLOOD, 30); G.fx.push({ draw: true, side: o.side, kind: 'drain', x1: e.x, y1: e.y - 110, t: 0, dur: .6 }); C.burst(G, e.x, e.y - 125, BLOOD, 14, 220); heal(G, o, a * R.biteHeal) }
        }
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.3 }
      return;
    }
    if (o.st === 'ult') {
      o.vx = 0; o.stT -= dt; o.face = dir;
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.3 }
      return;
    }
    if (o.st === 'recover') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko') return;
    o.face = dir;
    if (o.ult >= 1 && o.grounded && !e.hidden && e.st !== 'ko') {
      o.ult = 0; o.st = 'ult'; o.stT = R.moonDur; o.vx = 0; s.moonT = R.moonDur; s.moonNext = 0.6;
      C.banner(G, o, 'BLOOD MOON!'); G.ev.push(['ult_vampire', G.t]); C.burst(G, o.x, o.y - 100, BLOOD, 30, 340); return;
    }
    if (ad < 190 && ad > 70 && s.biteCd <= 0 && dy < 120 && !e.hidden && G.r() < dt * 3) { o.st = 'bite'; o.stT = 0.4; o.fired = false; s.biteCd = R.biteCd + G.r(); G.ev.push(['dash', G.t]); return }
    if (ad < R.clawReach && dy < 140 && o.cdA <= 0 && !e.hidden) { o.st = 'claw'; o.stT = CLAW; o.hitDone = false; o.combo = 0; o.vx = 0; return }
    if (ad > 380 && o.cdB <= 0 && !e.hidden && G.r() < dt * 2) { o.cdB = R.flankCd; toBats(G, o, e, batTarget(G, o, e)); return }
    if (ad < 95) { o.st = 'idle'; o.vx = 0; return }
    o.st = 'run'; o.vx = dir * R.runSpd;
  },
  react(G, o, f) {
    const R = o.R;
    if (['idle', 'run', 'walk', 'recover'].includes(o.st) && o.grounded && !o.hidden && o.cdC <= 0 && !G.over) {
      o.cdC = R.batCd;
      if (G.r() < R.batP * cl(Math.pow(900 / (Math.abs(f.vx) || 900), R.batK), 0.4, 1.5)) { toBats(G, o, o.foe, batTarget(G, o, o.foe)); C.pop(G, o.x, o.y - 200, 'BATS!', '#ff8a95', 30) }
    }
  },
  incoming(G, o, amt, src) {
    const R = o.R;
    if (src && src !== o && !G.over && ['idle', 'run', 'recover', 'hurt'].includes(o.st) && o.grounded && o.cdC <= 0 && Math.abs(src.x - o.x) < 180 && G.r() < R.dodgeP) {
      o.cdC = R.batCd; toBats(G, o, src, batTarget(G, o, src)); C.pop(G, o.x, o.y - 200, 'BATS!', '#ff8a95', 30); return 0;
    }
    return amt;
  },
  update(G, o, e, dt) {
    const s = o.s, R = o.R;
    if (o.hidden && (o.st !== 'bats' || G.over)) o.hidden = false;
    if (s.moonT > 0) {
      s.moonT -= dt;
      if (o.st !== 'ult' || G.over) s.moonT = 0;
      else {
        s.moonNext -= dt;
        if (o.s.moonNext <= 0) {
          s.moonNext = R.moonEvery;
          if (!e.hidden && e.st !== 'ko') {
            const was = [e.st, e.stT, e.vx, e.face], a = C.hurt(G, e, R.moonDmg, Math.sign(e.x - o.x) || 1, 30, 0, BLOOD, o); G.ev.push(['suck', G.t]);
            if (!R.moonFlinch && e.st === 'hurt' && was[0] !== 'hurt' && !G.over) [e.st, e.stT, e.vx, e.face] = was;
            if (a > 0) heal(G, o, a * R.moonHeal);
          }
        }
        if (!e.hidden && G.fr() < dt * 30) { const ex = e.x, ey = e.y - 100 - G.fr() * 60; G.parts.push({ x: ex, y: ey, vx: (o.x - ex) * 1.6, vy: (o.y - 150 - ey) * 1.6 - 120, t: .5, col: G.fr() < .5 ? BLOOD : LINING, s: 3 + G.fr() * 3, g: 0 }) }
      }
    }
  },
  superArmor(G, o) { return (o.st === 'claw' || o.st === 'bite') && G.r() < o.R.armorP },
  canCharge(G, o) { return o.st !== 'ult' },
  pose(P, o) {
    const st = o.st, t = o.anim || 0;
    if (st === 'idle' || st === 'recover') { P.af = [0.7, 1.3]; P.ab = [0.5, 1.2]; P.L = 0.08 }
    if (st === 'run') { P.af = [1.3, 0.9]; P.ab = [1.1, 0.8]; P.L = 0.42 }
    if (st === 'claw') {
      const k = cl(1 - (o.stT || 0) / CLAW), second = o.combo === 1;
      if (second) { P.ab = k < 0.45 ? [lerp(0.8, -0.3, k / 0.45), 0.9] : [lerp(-0.3, 2.4, cl((k - 0.45) / 0.35)), 0.2]; P.af = [0.9, 1.6] }
      else { P.af = k < 0.45 ? [lerp(1.0, 2.8, k / 0.45), 0.3] : [lerp(2.8, 0.6, cl((k - 0.45) / 0.35)), 0.1]; P.ab = [0.6, 1.4] }
      P.L = k < 0.45 ? -0.04 : 0.3; P.lf = [0.65, 0.3]; P.lb = [-0.55, 0.2];
    }
    if (st === 'reform') { const k = cl(1 - (o.stT || 0) / 0.26); P.af = k < 0.25 ? [2.9, 0.2] : [lerp(2.9, 0.3, cl((k - 0.25) / 0.3)), 0]; P.ab = [-0.8, 0.6]; P.L = 0.32; P.lf = [0.75, 0.35]; P.lb = [-0.6, 0.2] }
    if (st === 'bite') { const k = cl(1 - (o.stT || 0) / 0.4); P.L = k < 0.45 ? 0.6 : 0.4; P.head = 0.35; P.af = [1.7, 0.8]; P.ab = [1.5, 0.9]; P.lf = [1.0, 0.5]; P.lb = [-0.9, 0.4]; P.bob = 6 }
    if (st === 'ult') { const w = Math.sin(t * 3); P.af = [2.35 + w * 0.08, 0.25]; P.ab = [2.0 - w * 0.08, 0.3]; P.L = -0.1; P.lf = [0.15, 0.35]; P.lb = [-0.1, 0.45]; P.bob = -28 + w * 6; P.head = -0.1 }
    if (st === 'win') { P.af = [2.2, 0.2]; P.ab = [1.9, 0.3]; P.L = -0.05 }
  },
  drawBody(c, o, k, layer) {
    if (layer !== 'back') return;
    const { neck, hip, hd } = k, t = o.anim || 0, mv = o.st === 'run' || o.st === 'bite' || o.st === 'ult' ? 1 : 0.35, fl = Math.sin(t * (mv > 0.5 ? 12 : 3)) * 6 * mv, tr = mv > 0.5 ? 24 : 6;
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = NAVY;
    c.beginPath(); c.moveTo(neck.x + 10, neck.y + 6); c.lineTo(hd.x + 20, hd.y + 4); c.lineTo(hd.x + 27, hd.y - 14); c.quadraticCurveTo(hd.x, hd.y + 10, hd.x - 30, hd.y - 18); c.lineTo(hd.x - 26, hd.y + 6); c.lineTo(neck.x - 16, neck.y + 8); c.closePath(); c.fillStyle = CAPE; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(neck.x + 4, neck.y + 2); c.lineTo(hd.x + 20, hd.y - 8); c.quadraticCurveTo(hd.x, hd.y + 12, hd.x - 24, hd.y - 12); c.lineTo(neck.x - 10, neck.y + 4); c.closePath(); c.fillStyle = LINING; c.fill();
    c.beginPath(); c.moveTo(neck.x + 6, neck.y + 6); c.quadraticCurveTo(hip.x - 6, hip.y, hip.x + 6, hip.y + 48);
    c.lineTo(hip.x - 6 - tr * 0.3, hip.y + 58 + fl * 0.5); c.lineTo(hip.x - 18 - tr * 0.6, hip.y + 46 - fl); c.lineTo(hip.x - 30 - tr, hip.y + 60 + fl); c.lineTo(hip.x - 42 - tr * 1.2, hip.y + 42 - fl * 0.6);
    c.quadraticCurveTo(neck.x - 40 - tr * 0.5, hip.y - 20, neck.x - 14, neck.y + 6); c.closePath(); c.fillStyle = CAPE; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(hip.x - 2, hip.y + 40); c.quadraticCurveTo(neck.x - 18, hip.y - 10, neck.x - 6, neck.y + 12); c.strokeStyle = LINING; c.lineWidth = 3; c.stroke();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head);
    c.beginPath(); c.arc(0, 0, 15.5, 0, 6.28); c.fillStyle = SKIN; c.fill();
    c.beginPath(); c.moveTo(-20, 6); c.arc(0, 0, 20.5, Math.PI - 0.3, -0.2); c.lineTo(18, -10); c.quadraticCurveTo(12, -11, 9, -3); c.quadraticCurveTo(6, -11, -1, -11); c.quadraticCurveTo(-8, -9, -13, 2); c.closePath();
    c.fillStyle = HAIR; c.fill(); c.lineWidth = 3.5; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(-2, -2, 15, -2.6, -1.6); c.stroke();
    if (o.st !== 'ko') { c.fillStyle = '#ffffff'; c.strokeStyle = NAVY; c.lineWidth = 1.2; for (const fx of [7, 13]) { c.beginPath(); c.moveTo(fx - 2, 9); c.lineTo(fx + 2, 9); c.lineTo(fx, 14.5); c.closePath(); c.fill(); c.stroke() } c.beginPath(); c.moveTo(4, 9); c.lineTo(16, 9); c.stroke() }
    c.restore();
  },
  drawAfterArm(c, o, k) {
    c.lineCap = 'round';
    for (const ar of [k.af, k.ab]) { const h = ar[2], d = k.dir(ar[3]); for (const sp of [-0.5, 0, 0.5]) { const dd = k.dir(ar[3] + sp); for (const [w, cc] of [[6, NAVY], [3, '#f4f4f8']]) { c.beginPath(); c.moveTo(h.x + d.x * 5, h.y + d.y * 5); c.lineTo(h.x + dd.x * 19, h.y + dd.y * 19); c.strokeStyle = cc; c.lineWidth = w; c.stroke() } } }
    if (o.st === 'ult') { const h = k.af[2], g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, 30); g.addColorStop(0, 'rgba(255,120,130,.9)'); g.addColorStop(1, 'rgba(255,42,58,0)'); c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, 30, 0, 6.28); c.fill() }
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (!s || !(s.moonT > 0)) return;
    const D = o.R.moonDur, k = Math.min(1, (D - s.moonT) / 0.5, s.moonT / 0.5), t = G.t || 0;
    c.save(); c.fillStyle = `rgba(22,0,10,${0.62 * k})`; c.fillRect(AX, AY, 1000, 820);
    const mx = AX + 800, my = AY + 150 + (1 - k) * 60, r = 140;
    c.globalAlpha = k; const g = c.createRadialGradient(mx, my, r * 0.8, mx, my, r * 2.4); g.addColorStop(0, 'rgba(255,40,60,.55)'); g.addColorStop(1, 'rgba(255,40,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, r * 2.4, 0, 6.28); c.fill();
    const g2 = c.createRadialGradient(mx - 30, my - 30, 10, mx, my, r); g2.addColorStop(0, '#ff8a8a'); g2.addColorStop(0.6, '#e0283c'); g2.addColorStop(1, '#8e1a30'); c.fillStyle = g2; c.beginPath(); c.arc(mx, my, r, 0, 6.28); c.fill();
    c.fillStyle = 'rgba(110,10,30,.45)'; for (const [cx, cy, cr] of [[-40, -30, 22], [35, 20, 30], [-20, 50, 14], [55, -45, 12]]) { c.beginPath(); c.arc(mx + cx, my + cy, cr, 0, 6.28); c.fill() }
    c.fillStyle = CAPE; for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * 1.05, bx = mx - 120 + Math.cos(a) * (r + 60 + i * 18), by = my + 40 + Math.sin(a * 1.3) * 70; bat(c, bx, by, 0.7, t * 14 + i) }
    c.restore();
  },
  drawFront(c, G, o, vt) {
    const s = o.s; if (!s) return; const t = G.t || 0;
    if (o.st === 'bats' && o.hidden) {
      const dur = s.bdur || 0.5, k = 1 - Math.max(0, o.stT) / dur, x = o.x, arc = Math.sin(Math.PI * k) * 110;
      for (let i = 0; i < 11; i++) { const ph = i * 2.39, sp = 1 - Math.sin(Math.PI * k) * 0.3, bx = x + Math.cos(t * 7 + ph) * (26 + (i % 4) * 13) * sp, by = o.y - 95 - arc + Math.sin(t * 9 + ph * 1.7) * (22 + (i % 3) * 14); bat(c, bx, by, 0.85 + (i % 3) * 0.15, t * 30 + ph) }
    }
    if (o.st === 'ult' && s.moonT > 0 && o.foe && !o.foe.hidden) {
      const e = o.foe, k = Math.min(1, (o.R.moonDur - s.moonT) / 0.4, s.moonT / 0.3); c.save(); c.globalAlpha = 0.85 * k;
      stream(c, e.x, e.y - 110, o.x + o.face * 10, o.y - 150, t, 3); c.restore();
    }
  },
  drawFx(c, G, o, f, k) {
    if (f.kind === 'claw') {
      c.globalAlpha = 1 - k; c.translate(f.x, f.y); c.scale(f.f, f.up ? -1 : 1); c.lineCap = 'round'; const R = (f.big ? 80 : 62) * (0.6 + 0.4 * ease(k * 3));
      c.shadowColor = BLOOD; c.shadowBlur = 20;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(-24, i * 16 - 6, R, -1.1, 0.9); c.strokeStyle = '#ffffff'; c.lineWidth = (f.big ? 9 : 7) * (1 - k); c.stroke(); c.strokeStyle = BLOOD; c.lineWidth = (f.big ? 5 : 3.5) * (1 - k); c.stroke() }
    }
    if (f.kind === 'drain') {
      const x2 = o.x, y2 = o.y - 120; c.globalAlpha = 1 - k; stream(c, f.x1, f.y1, x2, y2, (G.t || 0), 1);
    }
  },
  panel(G, o, foe) {
    const R = o.R, left = Math.max(0, (1 - o.ult) * R.ultTime), what = foe && foe.mod.dodgeWord ? foe.mod.dodgeWord : 'attacks';
    return ['Claws ' + R.claw.join('-') + ' · Bite ' + R.biteDmg + ' heals', 'Bat Swarm dodges ' + what, o.st === 'ult' ? 'BLOOD MOON! Draining life' : 'Blood Moon in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/fighters/viking.js":function(module,exports,require,__dirname){const C = require('../core');
const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const BEARD = '#d4521c', BEARD_D = '#9c3612', IRON = '#9aa3b5', STEEL = '#e8edf7', WOOD = '#8a5a2b', HORN = '#f3e7c9', RAGE = '#ff2a2a';

function axe(c, x, y, a, sc, glow) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(sc, sc); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -62); c.strokeStyle = NAVY; c.lineWidth = 12; c.stroke(); c.strokeStyle = WOOD; c.lineWidth = 6; c.stroke();
  if (glow) { c.shadowColor = RAGE; c.shadowBlur = 22 }
  c.beginPath(); c.moveTo(-2, -64); c.lineTo(14, -70); c.quadraticCurveTo(34, -60, 30, -38); c.quadraticCurveTo(22, -46, 14, -44); c.lineTo(-2, -46); c.closePath();
  c.fillStyle = glow ? '#ffd2c8' : STEEL; c.fill(); c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
  c.beginPath(); c.moveTo(-2, -64); c.lineTo(-12, -60); c.lineTo(-12, -50); c.lineTo(-2, -46); c.fillStyle = IRON; c.fill(); c.stroke();
  c.restore();
}

function swingDur(o) { return (o.combo === 1 ? 0.44 : 0.4) / (o.s && o.s.rage > 0 ? o.R.bersAtk : 1) }

module.exports = {
  id: 'viking', name: 'Ragnar', title: 'The Viking', color: '#e08a2e', dark: '#a85f18', ultName: 'Berserk', bannerTxt: 'BERSERK!', dodgeWord: 'axes',
  powers: ['Heavy axe combos up close', 'Throwing axes and a ground-shaking Leap Slam', 'BERSERK: faster, stronger, heals on every hit'],
  showcase: 'axe', showcaseT: 0.12, hatLift: 32,
  dampStates: ['axe', 'slam', 'roar', 'throw'],
  RULE: {
    hp: 200, ultTime: 14, axe: [6, 7], axeCd: 0.5, axeVar: 0.1, axeR: 125, hitLeft: 0.16, throwDmg: 5, throwCd: 1.7, throwSpd: 620, leapDmg: 7, leapCd: 3.6, leapR: 140,
    walkSpd: 240, bersDur: 6, bersSpd: 1.45, bersAtk: 1.5, bersDmg: 1, lifesteal: 0.3, poise: 1.5, swingPoise: 2, tough: 0.8, deflectP: 0.2, hopP: 0.22
  },
  init(G, o) { o.s.rage = 0; o.s.rageFx = 0; o.s.lastAmt = 0 },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, W = C.W;
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || 1, dy = Math.abs(e.y - o.y), rg = s.rage > 0, sp = rg ? R.bersSpd : 1, at = rg ? R.bersAtk : 1;
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0 && o.grounded) o.st = 'idle'; return }
    if (o.st === 'air') return;
    if (o.st === 'parry') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'roar') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'axe') {
      o.vx = o.face * 40 * sp; o.stT -= dt;
      if (!o.hitDone && o.stT <= R.hitLeft / at) {
        o.hitDone = true; const k = o.combo; G.ev.push(['chop', G.t]);
        G.fx.push({ k: 'arc', x: o.x + o.face * 50, y: o.y - (k ? 110 : 90), f: o.face, t: 0, dur: .2, big: true, glow: rg ? RAGE : '#ffb347' });
        if (Math.abs(e.x - o.x) < R.axeR && dy < 150 && !e.hidden) C.hurt(G, e, R.axe[k] + (rg ? R.bersDmg : 0), o.face, k ? 600 : 220, k ? 380 : 0, rg ? '#ff6b6b' : '#ffc27a', o);
      }
      if (o.stT <= 0) {
        o.combo++;
        if (o.combo < 2 && Math.abs(e.x - o.x) < R.axeR + 15 && !G.over && !e.hidden) { o.st = 'axe'; o.stT = swingDur(o); o.hitDone = false }
        else { o.combo = 0; o.st = 'recover'; o.stT = 0.32 / at; o.cdA = (R.axeCd + G.r() * R.axeVar) / at }
      }
      return;
    }
    if (o.st === 'throw') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.12 / at) {
        o.fired = true; G.ev.push(['axethrow', G.t]);
        G.proj.push({ owner: o, x: o.x + o.face * 40, y: o.y - 115, vx: o.face * R.throwSpd, checked: false, t: 0, react: 200, hitR: 30, parryCol: STEEL, parryN: 14, axe: true, rage: rg });
      }
      if (o.stT <= 0) o.st = 'idle'; return;
    }
    if (o.st === 'leap') {
      if (o.grounded) {
        o.st = 'slam'; o.stT = 0.32; o.vx = 0; G.ev.push(['slam', G.t]); G.shake = Math.min(20, G.shake + 9);
        G.fx.push({ k: 'ring', x: o.x + o.face * 30, y: o.y - 6, t: 0, dur: .4, col: rg ? RAGE : '#ffb347', R: R.leapR + 20 });
        G.fx.push({ draw: true, side: o.side, kind: 'quake', x: o.x + o.face * 30, y: o.y, t: 0, dur: .45, rage: rg });
        C.burst(G, o.x + o.face * 30, o.y - 4, '#c9a27a', 22, 380, 200);
        if (!e.hidden && Math.abs(e.x - o.x) < R.leapR && e.y > o.y - 130 && e.y < o.y + 30) { C.hurt(G, e, R.leapDmg + (rg ? R.bersDmg : 0), dir, 640, 520, '#ffb347', o); C.pop(G, e.x, e.y - 235, 'SLAM!', '#ffb347', 30) }
      }
      return;
    }
    if (o.st === 'slam' || o.st === 'recover') { o.vx *= 0.8; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko') return;
    if (!o.grounded) return;
    o.face = dir;
    if (o.ult >= 1 && !e.hidden && e.st !== 'ko') {
      o.ult = 0; s.rage = R.bersDur; o.st = 'roar'; o.stT = 0.55; o.vx = 0; C.banner(G, o, 'BERSERK!'); G.ev.push(['ult_viking', G.t]);
      G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .5, col: RAGE, R: 200 }); C.burst(G, o.x, o.y - 90, RAGE, 30, 460); G.shake = Math.min(20, G.shake + 8); return;
    }
    if (e.hidden) { o.st = 'idle'; o.vx = 0; return }
    if (ad < R.axeR - 10 && dy < 140 && o.cdA <= 0) { o.st = 'axe'; o.combo = 0; o.stT = swingDur(o); o.hitDone = false; o.vx = 0; return }
    if (ad > 230 && ad < 620 && o.cdB <= 0 && G.r() < dt * 2.5) {
      const vx = cl(d / 0.8, -760, 760); o.vy = -900; o.vx = vx; o.grounded = false; o.y -= 1; o.st = 'leap'; o.cdB = R.leapCd / at; G.ev.push(['jump', G.t]); return;
    }
    if (ad > 260 && o.cdC <= 0 && G.r() < dt * 2) { o.st = 'throw'; o.stT = 0.36 / at; o.fired = false; o.cdC = R.throwCd / at; o.vx = 0; return }
    if (ad < R.axeR - 25) { o.st = 'idle'; o.vx = 0; return }
    o.st = 'walk'; o.vx = dir * R.walkSpd * sp;
  },
  react(G, o, f) {
    const R = o.R;
    if (!['idle', 'walk', 'recover'].includes(o.st) || !o.grounded || G.t < (o.s.reactT || 0)) return;
    o.s.reactT = G.t + 0.9;
    const r = G.r(), dir = Math.sign(-f.vx) || o.face;
    if (r < R.deflectP) { o.st = 'parry'; o.stT = 0.28; o.face = dir; f.parried = true }
    else if (r < R.deflectP + R.hopP && o.cdB <= 1.5) { o.face = dir; o.vy = -900; o.vx = dir * cl(Math.abs(o.foe.x - o.x) / 0.8, 200, 760); o.grounded = false; o.y -= 1; o.st = 'leap'; o.cdB = R.leapCd; G.ev.push(['jump', G.t]) }
  },
  onParry(G, o, f) {
    G.fx.push({ k: 'arc', x: o.x + o.face * 40, y: o.y - 105, f: o.face, t: 0, dur: .16, glow: '#ffb347' }); C.burst(G, f.x, f.y, f.parryCol || '#ffe9a0', f.parryN || 14, 300);
    C.pop(G, o.x, o.y - 200, 'DEFLECT!', '#ffd9a8', 30); G.ev.push(['parry', G.t]);
  },
  projTrail(G, o, f) { if (G.fr() < 0.5) G.parts.push({ x: f.x, y: f.y, vx: -f.vx * 0.1, vy: 0, t: .2, col: f.rage ? RAGE : '#ffd9a8', s: 3, g: 0 }) },
  projHit(G, o, tg, f) {
    C.burst(G, f.x, f.y, STEEL, 12, 260); G.ev.push(['axehit', G.t]);
    C.hurt(G, tg, o.R.throwDmg + (f.rage ? o.R.bersDmg : 0), Math.sign(f.vx), 300, 120, '#ffc27a', o);
  },
  projWall(G, o, f) { if (f.x < 0 || f.x > C.W) { f.dead = true; C.burst(G, Math.max(0, Math.min(C.W, f.x)), f.y, STEEL, 8, 160) } },
  update(G, o, e, dt) {
    const s = o.s; if (!(s.rage > 0)) return;
    if (G.over) { s.rage = 0; return }
    s.rage -= dt; s.rageFx -= dt;
    if (!o.hidden && G.fr() < 0.8) G.parts.push({ x: o.x + (G.fr() - .5) * 70, y: o.y - 10 - G.fr() * 160, vx: (G.fr() - .5) * 40, vy: -120 - G.fr() * 80, t: .45, col: G.fr() < .6 ? RAGE : '#ffb347', s: 3 + G.fr() * 4, g: 0 });
    if (s.rageFx <= 0) { s.rageFx = 1.1; C.pop(G, o.x, o.y - 215, 'RAGE!', RAGE, 28) }
    if (s.rage <= 0) { s.rage = 0; C.pop(G, o.x, o.y - 215, 'CALM...', '#ffd9a8', 24) }
  },
  onDealt(G, o, tg, amt) {
    if (!(o.s.rage > 0) || G.over) return;
    const heal = Math.min(o.maxHp - o.hp, amt * o.R.lifesteal);
    if (heal > 0) { o.hp += heal; C.pop(G, o.x, o.y - 195, '+' + (Math.round(heal * 10) / 10), '#6dff8a', 30); C.burst(G, o.x, o.y - 100, '#6dff8a', 8, 160) }
  },
  incoming(G, o, amt) { o.s.lastAmt = amt; return Math.max(1, Math.round(amt * o.R.tough)) },
  superArmor(G, o) { const s = o.s, R = o.R; return s.rage > 0 || o.st === 'roar' || s.lastAmt <= R.poise || (['axe', 'throw', 'slam'].includes(o.st) && s.lastAmt <= R.swingPoise) },
  canCharge(G, o) { return !(o.s.rage > 0) && o.st !== 'roar' },
  pose(P, o) {
    const st = o.st, t = o.anim, rg = o.s && o.s.rage > 0;
    if (st === 'idle' || st === 'recover') { P.af = [0.45, 1.9]; P.ab = [0.3, 0.8]; P.L = 0.12; P.lf = [0.35, 0.25]; P.lb = [-0.3, 0.2]; if (rg) { P.bob = Math.sin(t * 14) * 3; P.L = 0.2 } }
    if (st === 'walk') { P.af = [0.5 + 0.15 * Math.sin(t * 9), 1.8]; P.L = rg ? 0.3 : 0.14 }
    if (st === 'axe') {
      const dur = swingDur(o), k = cl(1 - o.stT / dur), first = (o.combo || 0) === 0;
      if (k < 0.5) { P.af = first ? [lerp(0.6, 3.1, k / 0.5), lerp(1.2, 0.3, k / 0.5)] : [lerp(0.6, -0.6, k / 0.5), 0.5]; P.L = -0.15; P.lf = [0.5, 0.3]; P.lb = [-0.45, 0.2] }
      else { const q = cl((k - 0.5) / 0.25); P.af = first ? [lerp(3.1, 0.6, q), lerp(0.3, 0, q)] : [lerp(-0.6, 2.4, q), 0]; P.L = 0.32; P.lf = [0.75, 0.3]; P.lb = [-0.65, 0.2]; P.bob = 6 }
      P.ab = [0.9, 1.2];
    }
    if (st === 'throw') { const k = cl(1 - o.stT / 0.36); if (k < 0.6) { P.af = [lerp(1.0, 3.6, k / 0.6), 0.4]; P.L = -0.15 } else { P.af = [1.5, 0]; P.L = 0.25 } P.ab = [1.2, 0.5]; P.lf = [0.55, 0.3]; P.lb = [-0.5, 0.2] }
    if (st === 'leap') { P.af = [3.0, 0.3]; P.ab = [2.6, 0.4]; P.L = -0.1; P.lf = [0.9, 1.6]; P.lb = [-0.2, 1.2]; P.bob = 0 }
    if (st === 'slam') { P.af = [0.7, 0]; P.ab = [-0.6, 0.8]; P.L = 0.5; P.bob = 16; P.lf = [0.9, 1.5]; P.lb = [-0.6, 1.4] }
    if (st === 'roar') { const j = Math.sin(t * 40) * 0.05; P.af = [2.4 + j, 0.4]; P.ab = [-2.4 - j, -0.4]; P.L = -0.2; P.head = -0.25; P.lf = [0.55, 0.2]; P.lb = [-0.55, 0.2]; P.bob = 4 }
    if (st === 'parry') { P.af = [1.3, 1.6]; P.ab = [0.6, 1.4]; P.L = -0.05; P.lf = [0.45, 0.3]; P.lb = [-0.45, 0.2] }
    if (st === 'win') { P.af = [3.05, 0.1]; P.ab = [2.7, 0.3] }
  },
  drawHeadBack(c, o, k) {
    const { hd, P } = k; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineJoin = 'round';
    for (const [x0, y0, x1, y1] of [[-4, 8, -12, 34], [-10, 6, -20, 28]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 - 8, (y0 + y1) / 2, x1, y1); c.strokeStyle = NAVY; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); c.strokeStyle = BEARD_D; c.lineWidth = 5; c.stroke() }
    c.restore();
  },
  drawHeadFront(c, o, k) {
    const { hd, P } = k, rg = o.s && o.s.rage > 0; c.save(); c.translate(hd.x, hd.y); c.rotate(P.L + P.head); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(sx * 15, -13); c.quadraticCurveTo(sx * 36, -16, sx * 38, -44); c.quadraticCurveTo(sx * 28, -26, sx * 11, -23); c.closePath();
      c.fillStyle = HORN; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
    }
    c.beginPath(); c.arc(0, -7, 21, Math.PI, 0); c.lineTo(21, -6); c.lineTo(-21, -6); c.closePath(); c.fillStyle = IRON; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
    c.fillStyle = '#c99a3c'; c.lineWidth = 3; c.fillRect(-22, -11, 44, 6); c.strokeRect(-22, -11, 44, 6); c.fillRect(7, -26, 5, 16);
    c.beginPath(); c.moveTo(-6, 6); c.quadraticCurveTo(8, 10, 23, 5); c.quadraticCurveTo(28, 28, 16, 44); c.lineTo(11, 34); c.lineTo(5, 47); c.quadraticCurveTo(-8, 30, -6, 6); c.closePath();
    c.fillStyle = rg ? '#ff4a1c' : BEARD; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
    for (const bx of [7, 16]) { c.beginPath(); c.moveTo(bx, 38); c.lineTo(bx + 1, 56); c.strokeStyle = NAVY; c.lineWidth = 8; c.stroke(); c.strokeStyle = rg ? '#ff4a1c' : BEARD; c.lineWidth = 4; c.stroke(); c.fillStyle = '#c99a3c'; c.fillRect(bx - 3, 48, 7, 4) }
    c.beginPath(); c.moveTo(3, 11); c.quadraticCurveTo(11, 7, 20, 11); c.strokeStyle = BEARD_D; c.lineWidth = 3; c.stroke();
    if (rg) { c.fillStyle = RAGE; c.beginPath(); c.ellipse(5, 2, 3.5, 5, 0, 0, 6.28); c.ellipse(13, 2, 3.5, 5, 0, 0, 6.28); c.fill() }
    c.restore();
  },
  drawBeforeArm(c, o, k) {
    if (o.st === 'throw' && o.fired) return;
    const h = k.af[2]; axe(c, h.x, h.y, Math.PI - k.af[3], 1, o.s && o.s.rage > 0);
  },
  drawBehind(c, G, o) {
    if (!(o.s && o.s.rage > 0) || o.hidden) return;
    const r = 110 + Math.sin(o.anim * 12) * 8, cy = o.y - 90; c.save();
    const g = c.createRadialGradient(o.x, cy, 20, o.x, cy, r); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(0.6, 'rgba(255,40,30,.18)'); g.addColorStop(0.85, 'rgba(255,30,30,.35)'); g.addColorStop(1, 'rgba(255,30,30,0)');
    c.fillStyle = g; c.beginPath(); c.arc(o.x, cy, r, 0, 6.28); c.fill(); c.restore();
  },
  drawTint(c, G, o, AX, AY) {
    const s = o.s; if (!(s && s.rage > 0)) return; const k = Math.min(1, (o.R.bersDur - s.rage) / 0.3, s.rage / 0.4);
    c.fillStyle = `rgba(220,20,20,${0.22 * k})`; c.fillRect(AX, AY, 1000, 820);
  },
  drawProj(c, G, o, f) { c.save(); c.translate(f.x, f.y); c.rotate((f.t || 0) * 22 * Math.sign(f.vx || 1)); axe(c, 0, 20, 0, 0.8, f.rage); c.restore() },
  drawFx(c, G, o, f, k) {
    if (f.kind !== 'quake') return;
    c.globalAlpha = 1 - k; c.translate(f.x, f.y || C.GY); c.strokeStyle = f.rage ? RAGE : '#ffcf8a'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = -Math.PI + (i + 0.5) / 7 * Math.PI, L = 50 + 70 * k; c.beginPath(); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 10); c.lineTo(Math.cos(a) * L, Math.sin(a) * L * 0.8); c.stroke() }
  },
  panel(G, o) {
    const R = o.R, s = o.s, left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Axe combo: ' + R.axe.join('-') + ' dmg', 'Throw Axe ' + R.throwDmg + ' · Leap Slam ' + R.leapDmg, s.rage > 0 ? 'BERSERK! ' + s.rage.toFixed(1) + 's' : 'Berserk in ' + left.toFixed(1) + 's'];
  }
};

},
"app/engines/stickvid/bosses/magma.js":function(module,exports,require,__dirname){const C = require('../core');
const K = require('../kit');
const { NAVY, lerp, cl } = K;
const STONE = '#6d5a52', STONE_D = '#4a3b35', LAVA = '#ff6a1a', GLOW = '#ffb347', HOT = '#fff1b8';

function heroes(G) { return (G.team || [G.p]).filter(h => !h.dead && !h.hidden) }
function mul(o) { return o.s.enr ? o.R.enrSpd : 1 }

function club(c, x, y, a, sc, hot) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(sc, sc); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -60); c.strokeStyle = NAVY; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#7a5230'; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.moveTo(-17, -52); c.quadraticCurveTo(-24, -96, -12, -128); c.quadraticCurveTo(2, -142, 16, -126); c.quadraticCurveTo(26, -96, 17, -52); c.closePath();
  c.fillStyle = STONE; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
  if (hot) { c.shadowColor = LAVA; c.shadowBlur = 16 }
  c.strokeStyle = hot ? GLOW : LAVA; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-8, -62); c.lineTo(2, -80); c.lineTo(-4, -96); c.lineTo(6, -114); c.moveTo(2, -80); c.lineTo(12, -88); c.stroke();
  c.shadowBlur = 0; c.fillStyle = STONE_D;
  for (const [sx, sy] of [[-19, -78], [19, -92], [-16, -110], [14, -64]]) { c.beginPath(); c.moveTo(sx, sy - 7); c.lineTo(sx + Math.sign(sx) * 11, sy); c.lineTo(sx, sy + 7); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = NAVY; c.stroke() }
  c.restore();
}

function rockAt(c, x, y, r, rot, hot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, rr = r * (0.8 + 0.25 * ((i * 37) % 5) / 4); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } c.closePath();
  c.fillStyle = STONE_D; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
  c.strokeStyle = hot ? HOT : LAVA; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.1); c.lineTo(0, r * 0.2); c.lineTo(r * 0.45, -r * 0.3); c.stroke();
  c.restore();
}

function hitIn(G, o, test, dmg, kbx, kby, col, word) {
  let n = 0;
  for (const h of heroes(G)) if (test(h)) { C.hurt(G, h, dmg, Math.sign(h.x - o.x) || o.face, kbx, kby, col, o); n++; if (word) C.pop(G, h.x, h.y - 240, word, col, 28) }
  return n;
}

function startSweep(o) { o.st = 'sweep'; o.stT = o.R.sweepT / mul(o); o.hitDone = false; o.vx = 0 }
function startSlam(o) { o.st = 'slam'; o.stT = o.R.slamT / mul(o); o.hitDone = false; o.vx = 0 }
function startThrow(o) { o.st = 'throw'; o.stT = o.R.throwT / mul(o); o.fired = false; o.vx = 0 }

function throwRock(G, o, tg, delay) {
  const R = o.R, T = R.rockFly, x = o.x - o.face * 20, y = o.y - 300, tx = tg.x + tg.vx * T * 0.4, ty = tg.y - 10;
  o.s.rocks.push({ x, y, vx: (tx - x) / T, vy: (ty - y - 0.5 * R.rockG * T * T) / T, t: -(delay || 0), rot: 0, hot: !!o.s.enr });
}

function erupt(G, o) {
  const R = o.R, s = o.s, hs = heroes(G);
  for (let i = 0; i < R.metN; i++) {
    const aim = hs.length && i % 2 === 0 ? hs[(i / 2 | 0) % hs.length] : null;
    const x = cl(aim ? aim.x + (G.r() - 0.5) * 90 : 80 + G.r() * (C.W - 160), 60, C.W - 60);
    s.mets.push({ x, t: -(0.35 + i * R.metGap), warn: R.metWarn, done: false });
  }
}

function portrait(c, x, y, R, t, k) {
  const bob = -Math.abs(Math.sin(t * 11)) * R * 0.08, tilt = Math.sin(t * 5.5) * 0.05, open = 0.45 + 0.55 * Math.abs(Math.sin(t * 11)), lw = R * 0.2;
  const limb = (pts, col, w) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = NAVY; c.lineWidth = w + R * 0.11; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke() };
  const hx = x, hy = y + bob, sy = hy + R * 1.35;
  club(c, x + R * 1.35, sy + R * 1.2, 0.5, R / 58, true);
  limb([[x, sy], [x - R * 1.0, sy + R * 0.9], [x - R * 0.35, sy + R * 1.6]], STONE_D, lw);
  limb([[x, hy + R * 0.9], [x, sy + R * 2.6]], STONE, lw * 1.15);
  limb([[x, sy], [x + R * 1.05, sy + R * 0.55], [x + R * 1.3, sy + R * 1.15]], STONE, lw);
  for (const sx of [-1, 1]) {
    const px = x + sx * R * 0.55, py = sy - R * 0.05; c.beginPath(); c.moveTo(px - R * 0.42, py + R * 0.2); c.quadraticCurveTo(px - R * 0.4, py - R * 0.38, px, py - R * 0.38); c.quadraticCurveTo(px + R * 0.42, py - R * 0.36, px + R * 0.42, py + R * 0.22); c.closePath();
    c.fillStyle = STONE_D; c.fill(); c.lineWidth = R * 0.07; c.strokeStyle = NAVY; c.stroke();
    c.strokeStyle = GLOW; c.lineWidth = R * 0.04; c.beginPath(); c.moveTo(px - R * 0.18, py - R * 0.18); c.lineTo(px, py - R * 0.02); c.lineTo(px + R * 0.2, py - R * 0.2); c.stroke();
  }
  c.save(); c.translate(hx, hy); c.rotate(tilt);
  c.fillStyle = STONE_D; c.strokeStyle = NAVY; c.lineWidth = R * 0.07; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-R * 0.92, -R * 0.42); [[-0.92, -1.15], [-0.62, -0.88], [-0.36, -1.42], [0, -0.98], [0.36, -1.42], [0.62, -0.88], [0.92, -1.15], [0.92, -0.42]].forEach(([a, b]) => c.lineTo(a * R, b * R)); c.quadraticCurveTo(0, -R * 0.72, -R * 0.92, -R * 0.42); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = HOT; for (const px of [-0.62, 0, 0.62]) { c.save(); c.shadowColor = LAVA; c.shadowBlur = R * 0.3; c.beginPath(); c.arc(px * R, -R * 0.78, R * 0.08, 0, 6.28); c.fill(); c.restore() }
  c.beginPath(); c.arc(0, 0, R, 0, 6.283); const hg = c.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); hg.addColorStop(0, '#8a7468'); hg.addColorStop(1, STONE); c.fillStyle = hg; c.fill(); c.lineWidth = R * 0.08; c.strokeStyle = NAVY; c.stroke();
  c.save(); c.shadowColor = LAVA; c.shadowBlur = R * 0.15; c.strokeStyle = LAVA; c.lineWidth = R * 0.035; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-R * 0.75, R * 0.1); c.lineTo(-R * 0.6, R * 0.25); c.lineTo(-R * 0.72, R * 0.42); c.moveTo(R * 0.15, -R * 0.85); c.lineTo(R * 0.05, -R * 0.65); c.lineTo(R * 0.18, -R * 0.5); c.moveTo(R * 0.7, R * 0.2); c.lineTo(R * 0.58, R * 0.38); c.stroke(); c.restore();
  for (const sx of [-1, 1]) {
    c.save(); c.translate(sx * R * 0.38, -R * 0.12); c.scale(-sx, 1);
    c.shadowColor = LAVA; c.shadowBlur = R * (0.35 + 0.15 * Math.sin(t * 9));
    c.beginPath(); c.moveTo(-R * 0.24, -R * 0.12); c.lineTo(R * 0.2, R * 0.05); c.lineTo(-R * 0.16, R * 0.1); c.closePath(); c.fillStyle = LAVA; c.fill();
    c.beginPath(); c.arc(-R * 0.02, R * 0.04, R * 0.055, 0, 6.28); c.fillStyle = HOT; c.fill(); c.restore();
    c.save(); c.translate(sx * R * 0.38, -R * 0.12); c.scale(-sx, 1); c.lineCap = 'round'; c.strokeStyle = NAVY; c.lineWidth = R * 0.14;
    c.beginPath(); c.moveTo(-R * 0.3, -R * 0.3); c.lineTo(R * 0.26, -R * 0.06); c.stroke(); c.restore();
  }
  const mw = R * 0.62, my = R * 0.3, md = R * (0.25 + 0.3 * open);
  c.beginPath(); c.moveTo(-mw, my - R * 0.08); c.quadraticCurveTo(0, my + R * 0.08, mw, my - R * 0.08); c.quadraticCurveTo(mw * 0.8, my + md, 0, my + md); c.quadraticCurveTo(-mw * 0.8, my + md, -mw, my - R * 0.08); c.closePath();
  const mg = c.createLinearGradient(0, my, 0, my + md); mg.addColorStop(0, '#1a0604'); mg.addColorStop(1, '#ff4a10'); c.fillStyle = mg; c.fill(); c.lineWidth = R * 0.07; c.strokeStyle = NAVY; c.stroke();
  c.save(); c.clip(); c.fillStyle = '#f3ead8'; c.strokeStyle = NAVY; c.lineWidth = R * 0.025;
  for (let i = 0; i < 7; i++) { const tx = -mw * 0.85 + i * (mw * 1.7 / 6), ty = my - R * 0.06 + Math.pow(Math.abs(tx) / mw, 2) * -R * 0.06 + R * 0.04; c.beginPath(); c.moveTo(tx - R * 0.07, ty - R * 0.04); c.lineTo(tx + R * 0.07, ty - R * 0.04); c.lineTo(tx, ty + R * 0.12); c.closePath(); c.fill(); c.stroke() }
  c.restore();
  c.restore();
}

module.exports = {
  id: 'magma', name: 'Magma King', title: 'The Boss', color: STONE, dark: STONE_D, ultName: 'Eruption', bannerCol: '#e8501a', bannerTxt: 'ERUPTION!', eyeCol: LAVA, emoji: '🌋',
  powers: ['Club Sweep hits everyone in front', 'Ground Slam shockwaves + Lava Rocks', 'ERUPTION: meteor rain on the whole arena'],
  dampStates: ['sweep', 'slam', 'throw', 'roar', 'erupt', 'recover'],
  RULE: {
    hp: 200, ultTime: 17, walkSpd: 150, sweepDmg: 7, sweepR: 215, sweepBack: 70, sweepT: 0.62, sweepHit: 0.2, sweepCd: 1.3,
    slamDmg: 7, slamR: 150, slamT: 0.78, slamHit: 0.24, slamCd: 4.6, waveDmg: 5, waveSpd: 520, waveLife: 1.5,
    throwT: 0.62, throwCd: 3.4, rockDmg: 6, rockR: 85, rockG: 1500, rockFly: 0.95, farD: 360,
    enrAt: 0.5, enrSpd: 1.3, metN: 9, metGap: 0.28, metWarn: 0.75, metDmg: 8, metR: 80
  },
  init(G, o) { o.s = { waves: [], rocks: [], mets: [], enr: false } },
  superArmor() { return true },
  ai(G, o, e, dt) {
    const R = o.R, s = o.s, m = mul(o);
    if (o.st === 'hurt') { o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'win' || o.st === 'ko' || o.st === 'air') return;
    if (o.st === 'roar' || o.st === 'erupt' || o.st === 'recover') { o.vx = 0; o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return }
    if (o.st === 'sweep') {
      o.vx = 0; o.stT -= dt;
      if (!o.hitDone && o.stT <= R.sweepHit / m) {
        o.hitDone = true; G.ev.push(['bsweep', G.t]); G.shake = Math.min(16, G.shake + 5);
        G.fx.push({ k: 'arc', x: o.x + o.face * 110, y: o.y - 150, f: o.face, t: 0, dur: .22, big: true, glow: LAVA });
        G.fx.push({ k: 'arc', x: o.x + o.face * 150, y: o.y - 120, f: o.face, t: 0, dur: .22, big: true, glow: GLOW });
        hitIn(G, o, h => { const dx = (h.x - o.x) * o.face; return dx > -R.sweepBack && dx < R.sweepR && Math.abs(h.y - o.y) < 230 }, R.sweepDmg, 640, 380, GLOW);
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.4 / m; o.cdA = R.sweepCd / m }
      return;
    }
    if (o.st === 'slam') {
      o.vx = 0; o.stT -= dt;
      if (!o.hitDone && o.stT <= R.slamHit / m) {
        o.hitDone = true; G.ev.push(['bslam', G.t]); G.shake = Math.min(24, G.shake + 12);
        const x = o.x + o.face * 120;
        G.fx.push({ k: 'ring', x, y: C.GY - 8, t: 0, dur: .45, col: LAVA, R: R.slamR + 40 });
        C.burst(G, x, C.GY - 6, '#a08070', 26, 420, 260); C.burst(G, x, C.GY - 6, LAVA, 14, 300, 200);
        hitIn(G, o, h => Math.abs(h.x - x) < R.slamR && h.y > C.GY - 160, R.slamDmg, 520, 620, LAVA, 'SLAM!');
        for (const d of [-1, 1]) s.waves.push({ x: x + d * 30, d, t: 0, hit: [], hot: s.enr });
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.45 / m; o.cdB = R.slamCd / m }
      return;
    }
    if (o.st === 'throw') {
      o.vx = 0; o.stT -= dt;
      if (!o.fired && o.stT <= 0.2 / m) {
        o.fired = true; G.ev.push(['bthrow', G.t]);
        const hs = heroes(G).sort((a, b) => Math.abs(b.x - o.x) - Math.abs(a.x - o.x));
        if (hs[0]) throwRock(G, o, hs[0], 0);
        if (s.enr && hs[1]) throwRock(G, o, hs[1], 0.25);
      }
      if (o.stT <= 0) { o.st = 'recover'; o.stT = 0.3 / m; o.cdC = R.throwCd / m }
      return;
    }
    if (!o.grounded) return;
    if (!s.enr && o.hp <= o.maxHp * R.enrAt) {
      s.enr = true; o.st = 'roar'; o.stT = 1.0; o.vx = 0; C.banner(G, o, 'ENRAGED!'); G.ev.push(['enrage', G.t]);
      G.fx.push({ k: 'ring', x: o.x, y: o.y - 150, t: 0, dur: .6, col: LAVA, R: 320 }); C.burst(G, o.x, o.y - 150, LAVA, 40, 520); G.shake = Math.min(24, G.shake + 12); return;
    }
    const hs = heroes(G); if (!hs.length || !e || e.dead) { o.st = 'idle'; o.vx = 0; return }
    const d = e.x - o.x, ad = Math.abs(d), dir = Math.sign(d) || o.face; o.face = dir;
    if (o.ult >= 1) {
      o.ult = 0; o.st = 'erupt'; o.stT = 1.2; o.vx = 0; C.banner(G, o, 'ERUPTION!'); G.ev.push(['ult_magma', G.t]);
      G.fx.push({ k: 'ring', x: o.x, y: o.y - 150, t: 0, dur: .6, col: LAVA, R: 260 }); G.shake = Math.min(24, G.shake + 10); erupt(G, o); return;
    }
    const near = hs.filter(h => Math.abs(h.x - o.x) < 260).length, far = Math.max(...hs.map(h => Math.abs(h.x - o.x)));
    if (o.cdB <= 0 && (near >= 2 || G.r() < dt * 0.6) && ad < 320) { startSlam(o); return }
    if (ad < R.sweepR - 25 && o.cdA <= 0) { startSweep(o); return }
    if (far > R.farD && o.cdC <= 0 && G.r() < dt * 3) { startThrow(o); return }
    if (ad > R.sweepR - 50) { o.st = 'walk'; o.vx = dir * R.walkSpd * m } else { o.st = 'idle'; o.vx = 0 }
  },
  update(G, o, e, dt) {
    const R = o.R, s = o.s;
    for (const w of s.waves) {
      w.t += dt; w.x += w.d * R.waveSpd * (w.hot ? 1.2 : 1) * dt;
      if (G.fr() < 0.7) G.parts.push({ x: w.x, y: C.GY - 4, vx: (G.fr() - .5) * 80, vy: -120 - G.fr() * 200, t: .35, col: w.hot ? LAVA : '#a08070', s: 3 + G.fr() * 4, g: 0 });
      if (!G.over) for (const h of heroes(G)) if (!w.hit.includes(h) && h.grounded && Math.abs(h.x - w.x) < 34) { w.hit.push(h); C.hurt(G, h, R.waveDmg + (w.hot ? 1 : 0), w.d, 260, 520, w.hot ? LAVA : '#d8b8a0', o); G.ev.push(['wavehit', G.t]) }
      if (w.t > R.waveLife || w.x < -40 || w.x > C.W + 40) w.dead = true;
    }
    s.waves = s.waves.filter(w => !w.dead);
    for (const r of s.rocks) {
      r.t += dt; if (r.t < 0) { r.x = o.x - o.face * 20; r.y = o.y - 300; continue }
      r.vy += R.rockG * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += dt * 8;
      if (G.fr() < 0.8) G.parts.push({ x: r.x, y: r.y, vx: 0, vy: 0, t: .3, col: G.fr() < .5 ? LAVA : GLOW, s: 3 + G.fr() * 4, g: 0 });
      const direct = heroes(G).find(h => Math.abs(h.x - r.x) < 34 && r.y > h.y - 200 && r.y < h.y);
      if (r.y >= C.GY - 6 || direct) {
        r.dead = true; G.ev.push(['rockhit', G.t]); G.shake = Math.min(16, G.shake + 5);
        C.burst(G, r.x, Math.min(r.y, C.GY - 6), LAVA, 22, 360, 180); C.burst(G, r.x, Math.min(r.y, C.GY - 6), '#8a7468', 14, 300, 160);
        G.fx.push({ k: 'ring', x: r.x, y: Math.min(r.y, C.GY - 6), t: 0, dur: .3, col: GLOW, R: R.rockR + 20 });
        if (!G.over) hitIn(G, o, h => Math.abs(h.x - r.x) < R.rockR && Math.abs(h.y - 100 - Math.min(r.y, C.GY)) < 170, R.rockDmg, 300, 380, LAVA);
      }
    }
    s.rocks = s.rocks.filter(r => !r.dead);
    for (const mt of s.mets) {
      mt.t += dt;
      if (!mt.done && mt.t >= mt.warn) {
        mt.done = true; G.ev.push(['meteor_b', G.t]); G.shake = Math.min(22, G.shake + 7);
        C.burst(G, mt.x, C.GY - 6, LAVA, 26, 420, 260); C.burst(G, mt.x, C.GY - 6, HOT, 10, 260, 200);
        G.fx.push({ k: 'ring', x: mt.x, y: C.GY - 8, t: 0, dur: .35, col: LAVA, R: R.metR + 30 });
        if (!G.over) hitIn(G, o, h => Math.abs(h.x - mt.x) < R.metR, R.metDmg, 300, 600, LAVA);
      }
      if (mt.t > mt.warn + 0.4) mt.dead = true;
    }
    s.mets = s.mets.filter(m => !m.dead);
    if (s.enr && !o.hidden && G.fr() < 0.5) G.parts.push({ x: o.x + (G.fr() - .5) * 90, y: o.y - G.fr() * 280, vx: (G.fr() - .5) * 30, vy: -100 - G.fr() * 80, t: .5, col: G.fr() < .6 ? LAVA : GLOW, s: 3 + G.fr() * 3, g: 0 });
  },
  drawPortrait(c, x, y, R, t, k) { portrait(c, x, y, R, t, k) },
  laughCol: LAVA,
  canCharge(G, o) { return o.st !== 'erupt' && !o.s.mets.length },
  pose(P, o) {
    const st = o.st, m = mul(o);
    if (st === 'idle' || st === 'recover') { P.af = [0.55, 1.5]; P.ab = [0.35, 0.7]; P.L = 0.14; P.lf = [0.42, 0.25]; P.lb = [-0.38, 0.2]; P.bob = Math.sin(o.anim * 3) * 3 }
    if (st === 'walk') { P.af = [0.6 + 0.12 * Math.sin(o.anim * 7), 1.5]; P.L = 0.16 }
    if (st === 'sweep') {
      const k = cl(1 - o.stT / (o.R.sweepT / m)), hit = 1 - o.R.sweepHit / o.R.sweepT;
      if (k < hit) { const q = k / hit; P.af = [lerp(0.6, -1.5, q), lerp(1.4, 0.4, q)]; P.L = lerp(0.1, -0.2, q); P.lf = [0.5, 0.3]; P.lb = [-0.5, 0.2] }
      else { const q = cl((k - hit) / 0.2); P.af = [lerp(-1.5, 2.0, q), 0]; P.L = 0.35; P.lf = [0.75, 0.3]; P.lb = [-0.6, 0.2]; P.bob = 6 }
      P.ab = [-0.6, 0.8];
    }
    if (st === 'slam') {
      const k = cl(1 - o.stT / (o.R.slamT / m)), hit = 1 - o.R.slamHit / o.R.slamT;
      if (k < hit) { const q = k / hit; P.af = [lerp(0.6, 3.1, q), 0.2]; P.ab = [lerp(0.4, 2.9, q), 0.3]; P.L = lerp(0.1, -0.2, q); P.bob = -6 * q; P.lf = [0.4, 0.2]; P.lb = [-0.4, 0.2] }
      else { P.af = [1.0, 0]; P.ab = [0.9, 0.1]; P.L = 0.55; P.bob = 16; P.lf = [0.9, 1.3]; P.lb = [-0.7, 1.2] }
    }
    if (st === 'throw') { const k = cl(1 - o.stT / (o.R.throwT / m)); if (k < 0.68) { P.ab = [lerp(0.4, 3.5, k / 0.68), 0.3]; P.L = -0.18 } else { P.ab = [1.9, 0]; P.L = 0.3 } P.af = [0.5, 1.4]; P.lf = [0.55, 0.3]; P.lb = [-0.5, 0.2] }
    if (st === 'roar') { const j = Math.sin(o.anim * 40) * 0.05; P.af = [2.3 + j, 0.5]; P.ab = [-2.3 - j, -0.5]; P.L = -0.2; P.head = -0.3; P.lf = [0.55, 0.2]; P.lb = [-0.55, 0.2]; P.bob = 4 }
    if (st === 'erupt') { P.af = [3.0, 0.1]; P.ab = [2.8, 0.2]; P.L = -0.15; P.head = -0.25; P.lf = [0.4, 0.15]; P.lb = [-0.4, 0.15]; P.glow = 1 }
  },
  drawHeadFront(c, o, k) {
    K.head(c, k, () => {
      c.fillStyle = STONE_D; c.strokeStyle = NAVY; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-20, -8); [[-22, -30], [-12, -18], [-6, -38], [2, -20], [10, -40], [14, -19], [24, -32], [21, -8]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = o.s && o.s.enr ? HOT : LAVA; for (const x of [-6, 10]) { c.beginPath(); c.arc(x, -26, 3.5, 0, 6.28); c.fill() }
      c.strokeStyle = o.s && o.s.enr ? GLOW : LAVA; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-14, 4); c.lineTo(-8, 10); c.lineTo(-12, 16); c.stroke();
      c.strokeStyle = NAVY; c.lineWidth = 3.5; c.beginPath(); c.moveTo(1, -5); c.lineTo(9, -2); c.moveTo(17, -5); c.lineTo(10, -2); c.stroke();
    });
  },
  drawBeforeArm(c, o, k) { const h = k.af[2]; club(c, h.x, h.y, Math.PI - k.af[3], 1, o.s && o.s.enr) },
  drawAfterArm(c, o, k) {
    const { sh } = k, px = sh.x - 4, py = sh.y + 10; c.beginPath(); c.moveTo(px - 15, py + 6); c.quadraticCurveTo(px - 13, py - 13, px + 2, py - 13); c.quadraticCurveTo(px + 16, py - 9, px + 15, py + 7); c.closePath();
    c.fillStyle = STONE_D; c.fill(); c.lineWidth = 4; c.strokeStyle = NAVY; c.stroke();
    c.strokeStyle = o.s && o.s.enr ? GLOW : LAVA; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px - 6, py - 6); c.lineTo(px, py); c.lineTo(px + 7, py - 5); c.stroke();
    if (o.st === 'throw' && !o.fired) { const hb = k.ab[2]; rockAt(c, hb.x, hb.y - 6, 22, 0, o.s && o.s.enr) }
  },
  drawBehind(c, G, o) {
    if (!(o.s && o.s.enr) || o.hidden) return;
    const r = 210 + Math.sin(o.anim * 10) * 12, cy = o.y - 140; const g = c.createRadialGradient(o.x, cy, 30, o.x, cy, r);
    g.addColorStop(0, 'rgba(255,106,26,0)'); g.addColorStop(0.65, 'rgba(255,106,26,.22)'); g.addColorStop(1, 'rgba(255,106,26,0)'); c.fillStyle = g; c.beginPath(); c.arc(o.x, cy, r, 0, 6.28); c.fill();
  },
  drawTint(c, G, o, AX, AY) { const s = o.s; if (!s) return; const a = (s.enr ? 0.08 : 0) + (s.mets.length ? 0.12 : 0); if (a) K.tint(c, AX, AY, '255,90,20', a) },
  drawFront(c, G, o, vt) {
    const s = o.s, R = o.R;
    for (const w of s.waves) {
      const a = cl(1 - w.t / R.waveLife + 0.3); c.save(); c.globalAlpha = a; c.translate(w.x, C.GY);
      for (let i = 0; i < 4; i++) { const x = -w.d * i * 14, h = 46 - i * 9; c.beginPath(); c.moveTo(x - 12, 0); c.lineTo(x - 2, -h); c.lineTo(x + 10, 0); c.closePath(); c.fillStyle = i === 0 ? (w.hot ? HOT : '#d8c0b0') : (w.hot ? LAVA : '#8a7468'); c.fill(); c.lineWidth = 3; c.strokeStyle = NAVY; c.stroke() }
      c.restore();
    }
    for (const r of s.rocks) if (r.t >= 0) { c.save(); c.shadowColor = LAVA; c.shadowBlur = 20; rockAt(c, r.x, r.y, 24, r.rot, r.hot); c.restore() }
    for (const mt of s.mets) {
      if (mt.t < 0) continue;
      if (!mt.done) {
        const k = cl(mt.t / mt.warn), pul = 0.5 + 0.5 * Math.sin(vt * 30);
        c.save(); c.globalAlpha = 0.35 + 0.4 * k * pul; c.beginPath(); c.ellipse(mt.x, C.GY + 2, R.metR, 14, 0, 0, 6.28); c.fillStyle = 'rgba(255,59,40,.5)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ff3b28'; c.stroke(); c.restore();
        const y = lerp(-140, C.GY - 20, k * k), x = mt.x + (1 - k) * 160;
        c.save(); c.strokeStyle = 'rgba(255,170,70,.55)'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 70, y - 110); c.lineTo(x, y); c.stroke(); c.shadowColor = LAVA; c.shadowBlur = 26; rockAt(c, x, y, 30, vt * 6, true); c.restore();
      }
    }
  },
  panel(G, o) {
    const R = o.R, s = o.s, dm = v => Math.round(v * (o.dmgMul || 1)), left = Math.max(0, (1 - o.ult) * R.ultTime);
    return ['Club Sweep ' + dm(R.sweepDmg) + ' · Ground Slam ' + dm(R.slamDmg),
      s.enr ? 'ENRAGED: faster, throws 2 rocks' : 'Lava Rock ' + dm(R.rockDmg) + ' · enrages at 50%',
      s.mets.length || o.st === 'erupt' ? 'ERUPTION!' : 'Eruption in ' + left.toFixed(1) + 's'];
  }
};

},
"game/src/play/archer.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

function aim(G, o, chg) {
  const R = o.R; o.s.chg = chg; if (chg) o.cdC = R.chgCd;
  o.st = 'aim'; o.stT = chg ? R.chgAim : R.aimT; o.s.aimDur = o.stT; o.s.aiming = true; o.cdA = R.shotCd + G.r() * 0.3; o.vx = 0; G.ev.push([chg ? 'chgdraw' : 'draw', G.t]);
}

module.exports = {
  id: 'archer',
  spd: 'archerSpd',
  J: { name: 'Arrow', cd: o => Math.max(0, o.cdA) / o.R.shotCd, hold: true, go(G, o) { if (o.cdA > 0) return false; aim(G, o, false); return true } },
  K: { name: 'Charged Arrow', cd: o => Math.max(0, o.cdC, o.cdA) / o.R.chgCd, go(G, o) { if (o.cdC > 0 || o.cdA > 0) return false; aim(G, o, true); return true } },
  L: { name: 'Hop', cd: o => Math.max(0, o.cdB) / o.R.hopCd, go(G, o, e) {
    if (o.cdB > 0 || !o.grounded) return false;
    const dir = Math.sign(e.x - o.x) || 1, wallBehind = dir > 0 ? o.x < 150 : o.x > C.W - 150;
    o.cdB = o.R.hopCd;
    if (wallBehind) C.jump(o, dir * 560, -1080); else C.jump(o, -dir * 430, -900);
    C.pop(G, o.x, o.y - 200, 'HOP!', '#b6ffb0', 28); G.ev.push(['jump', G.t]); return true;
  } },
  U(G, o, e) {
    const R = o.R; if (e.hidden || !o.grounded) return false;
    o.ult = 0; o.st = 'ultaim'; o.stT = 0.8; o.fired = false; o.vx = 0; o.s.rainT = R.rainDur; o.s.rainNext = 0.75;
    C.banner(G, o, 'ARROW RAIN!'); G.ev.push(['ult_archer', G.t]); return true;
  }
};

},
"game/src/play/bomber.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

module.exports = {
  id: 'bomber',
  spd: 'walkSpd',
  J: { name: 'Grenade', cd: o => Math.max(0, o.cdA) / o.R.nadeCd, hold: true, go(G, o) {
    if (o.cdA > 0 || !o.grounded) return false;
    o.st = 'toss'; o.stT = o.R.tossT; o.fired = false; o.cdA = o.R.nadeCd + G.r() * 0.5; o.vx = 0; return true;
  } },
  K: { name: 'Land Mine', cd: o => o.s.mines.length >= o.R.mineMax ? 1 : Math.max(0, o.cdC) / o.R.mineCd, go(G, o) {
    if (o.cdC > 0 || !o.grounded || o.s.mines.length >= o.R.mineMax || o.s.mines.some(m => Math.abs(m.x - o.x) < 90)) return false;
    o.st = 'plant'; o.stT = 0.4; o.fired = false; o.cdC = o.R.mineCd; o.vx = 0; return true;
  } },
  L: { name: 'Kick', cd: o => Math.max(0, o.cdB) / o.R.kickCd, go(G, o) {
    if (o.cdB > 0 || !o.grounded) return false;
    o.st = 'kick'; o.stT = 0.24; o.hitDone = false; o.cdB = o.R.kickCd; return true;
  } },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    o.ult = 0; o.ultWait = 0; o.st = 'ultthrow'; o.stT = 0.7; o.fired = false; o.vx = 0; C.banner(G, o, 'MEGA BOMB!'); G.ev.push(['ult_bomber', G.t]); return true;
  },
  info: o => 'Mines ' + (o.R.mineMax - o.s.mines.length) + '/' + o.R.mineMax
};

},
"game/src/play/brawler.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

function unduck(G, o) {
  for (const k of o.s.ducks) if (G.t > k.until) { k.f.top = k.top; k.done = true }
  o.s.ducks = o.s.ducks.filter(k => !k.done);
}

module.exports = {
  id: 'brawler', spd: 'runSpd', run: true,
  J: { name: 'Jab Combo', cd: o => Math.max(0, o.cdA) / o.R.punchCd, go(G, o) {
    if (o.cdA > 0) return false;
    o.st = 'punch'; o.stT = 0.13; o.hitDone = false; o.combo = 0; o.vx = 0; return true;
  } },
  K: { name: 'Uppercut', cd: o => Math.max(0, o.cdB) / o.R.upCd, go(G, o) {
    if (o.cdB > 0) return false;
    o.st = 'upper'; o.stT = 0.3; o.fired = false; o.cdB = o.R.upCd; o.vx = 0; G.ev.push(['swing', G.t]); return true;
  } },
  L: { name: 'Slip', cd: o => Math.max(0, o.cdC) / o.R.slipCd, go(G, o, e) {
    if (o.cdC > 0 || !o.grounded) return false;
    o.cdC = o.R.slipCd; o.st = 'slip'; o.stT = 0.34; o.vx = 0;
    C.pop(G, o.x, o.y - 200, 'SLIP!', '#ffb3ba', 30); G.ev.push(['slip', G.t]);
    o.s.counter = Math.abs(e.x - o.x) < 260; return true;
  } },
  tick(G, o) {
    if (o.st !== 'slip') return;
    for (const f of G.proj) if (f.owner !== o && !o.s.ducks.some(k => k.f === f) && Math.abs(f.x - o.x) < (f.react || 240) && Math.sign(o.x - f.x) === Math.sign(f.vx)) { o.s.ducks.push({ f, top: f.top, until: G.t + 0.42 }); f.top = 90 }
  },
  free(G, o) { unduck(G, o) },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    o.ult = 0; o.st = 'rush'; o.stT = Math.min(0.95, Math.abs(e.x - o.x) / 1150 + 0.15); C.banner(G, o, 'FINAL ROUND!'); G.ev.push(['ult_brawler', G.t]); return true;
  }
};

},
"game/src/play/druid.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');
const K = require('../../../app/engines/stickvid/kit');
const LEAF = '#7ee05a', FUR = '#7a5230';
const bear = o => o.s.bear > 0;

module.exports = {
  id: 'druid',
  spd: 'walkSpd',
  J: { name: 'Thorns / Claws', cd: o => Math.max(0, o.cdA) / (bear(o) ? 0.45 / o.R.bearSpd : o.R.thornCd), hold: true, go(G, o) {
    if (o.cdA > 0 || !o.grounded) return false;
    if (bear(o)) { K.startCombo(o, { dur: 0.22 }); return true }
    o.st = 'thorn'; o.stT = 0.32; o.fired = false; o.cdA = o.R.thornCd + G.r() * 0.4; o.vx = 0; return true;
  } },
  K: { name: 'Roots', cd: o => bear(o) ? 1 : Math.max(0, o.cdC) / o.R.rootCd, go(G, o) {
    if (o.cdC > 0 || !o.grounded || bear(o)) return false;
    o.st = 'roots'; o.stT = 0.4; o.fired = false; o.cdC = o.R.rootCd; return true;
  } },
  L: { name: 'Staff Bonk', cd: o => bear(o) ? 1 : Math.max(0, o.cdB) / o.R.bonkCd, go(G, o) {
    if (o.cdB > 0 || !o.grounded || bear(o)) return false;
    o.st = 'bonk'; o.stT = 0.3; o.fired = false; o.cdB = o.R.bonkCd; return true;
  } },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    const R = o.R;
    o.ult = 0; o.s.bear = R.bearDur; o.st = 'shift'; o.stT = 0.6; o.vx = 0; C.banner(G, o, 'WILD SHAPE!'); G.ev.push(['ult_druid', G.t]);
    G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .55, col: LEAF, R: 220 }); C.burst(G, o.x, o.y - 90, LEAF, 30, 420); C.burst(G, o.x, o.y - 90, FUR, 20, 360); G.shake = Math.min(20, G.shake + 9); return true;
  },
  mul: o => bear(o) ? o.R.bearSpd : 1,
  info: o => bear(o) ? 'Bear ' + o.s.bear.toFixed(1) + 's' : ''
};

},
"game/src/play/frost.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');
const PALE = '#e6f9ff';

module.exports = {
  id: 'frost',
  spd: 'mageSpd',
  J: { name: 'Ice Shard', cd: o => Math.max(0, o.cdA) / o.R.shardCd, hold: true, go(G, o) {
    if (o.cdA > 0) return false;
    o.st = 'cast'; o.stT = 0.34; o.fired = false; o.cdA = o.R.shardCd + G.r() * 0.5; o.vx = 0; G.ev.push(['charge', G.t]); return true;
  } },
  K: { name: 'Frost Nova', cd: o => Math.max(0, o.cdB) / o.R.novaCd, go(G, o) {
    if (o.cdB > 0 || !o.grounded) return false;
    o.st = 'nova'; o.stT = 0.32; o.fired = false; o.cdB = o.R.novaCd; G.ev.push(['charge', G.t]); return true;
  } },
  U(G, o, e) {
    if (e.hidden || e.st === 'ko') return false;
    const R = o.R, s = o.s;
    o.ult = 0; o.ultWait = 0; o.st = 'ultcast'; o.stT = 0.9; o.vx = 0;
    G.frz = R.frzDur; G.frzBy = o; s.frzOn = true; e.vx = 0; if (e.st === 'hurt' && e.grounded) e.st = 'idle';
    s.blizT = R.frzDur + R.iceDur + 0.6; s.iceT = R.iceDur; s.iceNext = R.frzDur + 0.25;
    C.banner(G, o, 'BLIZZARD!'); G.ev.push(['ult_frost', G.t]); C.burst(G, e.x, e.y - 90, PALE, 40, 380); return true;
  }
};

},
"game/src/play/knight.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

module.exports = {
  id: 'knight', spd: 'walkSpd',
  J: { name: 'Sword', cd: o => o.s.riposte ? Math.max(0, o.cdA - 0.5) / o.R.slashCd : Math.max(0, o.cdA) / o.R.slashCd, go(G, o) {
    const s = o.s;
    if (!(o.cdA <= 0 || (s.riposte && o.cdA <= 0.5))) return false;
    s.riposte = false; o.st = 'slash'; o.stT = 0.36; o.hitDone = false; o.combo = 0; o.vx = 0; return true;
  } },
  K: { name: 'Shield Charge', cd: o => Math.max(0, o.cdB) / o.R.chargeCd, go(G, o, e) {
    if (o.cdB > 0) return false;
    o.st = 'charge'; o.stT = Math.min(0.7, (Math.abs(e.x - o.x) + 60) / o.R.chargeSpd); o.hitDone = false; o.cdB = o.R.chargeCd; G.ev.push(['dash', G.t]); return true;
  } },
  free(G, o, dt) {
    const R = o.R, s = o.s;
    if (G.t - s.lastBlock > R.guardDelay && o.st !== 'fortress') { s.guard = Math.min(R.guardMax, s.guard + R.guardRegen * dt); if (s.broken && s.guard >= R.guardRecover) { s.broken = false; C.pop(G, o.x, o.y - 200, 'SHIELD UP!', '#e6ecff', 26) } }
  },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    const R = o.R, s = o.s;
    o.ult = 0; o.st = 'fortress'; o.stT = R.fortDur; s.bashCd = 0; s.guard = R.guardMax; s.broken = false; C.banner(G, o, 'FORTRESS!'); G.ev.push(['ult_knight', G.t]); return true;
  },
  info: o => o.s.broken ? 'Shield BROKEN' : 'Shield ' + Math.ceil(o.s.guard) + '/' + o.R.guardMax
};

},
"game/src/play/mage.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');
const ARC = '#b38cff', GEM = '#e0ccff';

module.exports = {
  id: 'mage', spd: 'mageSpd',
  J: { name: 'Arcane Orb', cd: o => Math.min(1, Math.max(0, o.cdA) / o.R.orbCd), hold: true, go(G, o) {
    if (o.cdA > 0) return false;
    o.st = 'cast'; o.stT = 0.34; o.fired = false; o.s.casting = true; o.cdA = o.R.orbCd + G.r() * 0.5; o.vx = 0; G.ev.push(['charge', G.t]); return true;
  } },
  K: { name: 'Blink', cd: o => Math.max(0, o.cdB) / o.R.blinkCd, go(G, o, e) {
    if (o.cdB > 0 || !o.grounded || e.hidden) return false;
    const R = o.R, W = C.W, ad = Math.abs(e.x - o.x), dir = Math.sign(e.x - o.x) || 1;
    o.st = 'blink'; o.stT = 0.36; o.cdB = R.blinkCd; o.hidden = true; o.vx = 0;
    C.burst(G, o.x, o.y - 90, ARC, 22, 300); G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .3, col: ARC, R: 90 }); G.ev.push(['blink', G.t]);
    if (ad < 120 && Math.abs(e.y - o.y) < 140) { C.hurt(G, e, R.blinkDmg, dir, 420, 260, ARC, o); C.pop(G, e.x, e.y - 235, 'ZAP!', GEM, 30) }
    const far = e.x < W / 2 ? W - 120 : 120;
    o.s.bx = Math.max(70, Math.min(W - 70, far + (G.r() - .5) * 120));
    return true;
  } },
  L: { name: 'Staff Bonk', cd: o => Math.max(0, o.cdC) / o.R.bonkCd, go(G, o) {
    if (o.cdC > 0 || !o.grounded) return false;
    o.st = 'bonk'; o.stT = 0.3; o.fired = false; o.cdC = o.R.bonkCd; return true;
  } },
  U(G, o, e) {
    if (e.hidden || !o.grounded) return false;
    const R = o.R;
    o.ult = 0; o.s.stormT = R.stormDur; o.s.stormNext = 0.55; o.st = 'ultcast'; o.stT = 1.0; o.vx = 0;
    C.banner(G, o, 'ARCANE STORM!'); G.ev.push(['ult_mage', G.t]); return true;
  }
};

},
"game/src/play/necro.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

function spawnSkel(G, o, x, army, delay) {
  const W = C.W;
  o.s.skels.push({ x: Math.max(50, Math.min(W - 50, x)), face: Math.sign(o.foe.x - x) || 1, t: -(delay || 0), hp: army ? o.R.armyHp : o.R.skelHp, life: army ? o.R.armyLife : o.R.skelLife, cd: 0.4 + G.r() * 0.3, swing: 0, hitDone: false, army, inv: 0, anim: G.r() * 3, kb: 0, vx: 0 });
}

module.exports = {
  id: 'necro',
  spd: 'necroSpd',
  J: { name: 'Drain Bolt', cd: o => Math.max(0, o.cdA) / o.R.boltCd, hold: true, go(G, o) {
    if (o.cdA > 0) return false;
    o.st = 'cast'; o.stT = 0.34; o.fired = false; o.cdA = o.R.boltCd + G.r() * 0.4; o.vx = 0; G.ev.push(['charge', G.t]); return true;
  } },
  K: { name: 'Soul Reap', cd: o => Math.max(0, o.cdB) / o.R.swipeCd, go(G, o) {
    if (o.cdB > 0 || !o.grounded) return false;
    o.st = 'swipe'; o.stT = 0.32; o.fired = false; o.cdB = o.R.swipeCd; return true;
  } },
  L: { name: 'Raise Dead', cd: o => o.s.skels.filter(s => !s.army).length >= o.R.maxSkels ? 1 : Math.max(0, o.cdC) / o.R.summonCd, go(G, o) {
    if (o.cdC > 0 || !o.grounded || o.s.skels.filter(s => !s.army).length >= o.R.maxSkels) return false;
    o.st = 'summon'; o.stT = 0.6; o.fired = false; o.cdC = o.R.summonCd; o.vx = 0; G.ev.push(['summon', G.t]); return true;
  } },
  U(G, o, e) {
    if (e.hidden) return false;
    const R = o.R;
    o.ult = 0; o.st = 'ultcast'; o.stT = 1.2; o.vx = 0; o.s.army = R.armyLife + 1.2; C.banner(G, o, 'ARMY OF THE DEAD!'); G.ev.push(['ult_necro', G.t]);
    const offs = [-330, 330, -190, 190, -460, 460].slice(0, R.armyN);
    offs.forEach((dx, i) => spawnSkel(G, o, e.x + dx, true, 0.25 + i * 0.16));
    return true;
  },
  info: o => 'Skeletons ' + o.s.skels.filter(s => !s.army && s.t >= 0).length + '/' + o.R.maxSkels
};

},
"game/src/play/pirate.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

module.exports = {
  id: 'pirate',
  spd: 'walkSpd',
  J: { name: 'Cutlass', cd: o => Math.max(0, o.cdA) / o.R.slashCd, go(G, o) {
    if (o.cdA > 0) return false;
    o.st = 'slash'; o.stT = o.R.windup + G.r() * o.R.windupR; o.hitDone = false; o.combo = 0; o.vx = 0; return true;
  } },
  K: { name: 'Flintlock', cd: o => Math.max(0, o.cdC) / o.R.shotCd, hold: true, go(G, o) {
    if (o.cdC > 0 || !o.grounded) return false;
    o.st = 'shoot'; o.stT = 0.4; o.fired = false; o.cdC = o.R.shotCd; o.vx = 0; return true;
  } },
  L: { name: 'Anchor Hook', cd: o => Math.max(0, o.cdB) / o.R.hookCd, go(G, o) {
    if (o.cdB > 0 || !o.grounded) return false;
    o.st = 'hook'; o.stT = 1.25; o.fired = false; o.cdB = o.R.hookCd; o.vx = 0; return true;
  } },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    const R = o.R, s = o.s, W = C.W;
    o.ult = 0; o.ultWait = 0; o.st = 'barrage'; o.stT = 0.8; o.vx = 0; s.shipSide = o.x < W / 2 ? -1 : 1; if (Math.abs(e.x - (s.shipSide < 0 ? 0 : W)) < 260) s.shipSide = -s.shipSide;
    s.barT = R.barDur; s.barNext = 0.55; s.port = 0; C.banner(G, o, 'CANNON BARRAGE!'); G.ev.push(['ult_pirate', G.t]); return true;
  }
};

},
"game/src/play/robot.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

module.exports = {
  id: 'robot', spd: 'robotSpd',
  J: { name: 'Laser Burst', cd: o => o.s.burst > 0 ? 0 : Math.min(1, Math.max(0, o.cdA) / o.R.laserCd), hold: true, go(G, o) {
    const R = o.R, s = o.s;
    if (s.burst > 0 && o.grounded) { o.st = 'shoot'; s.shotT = 0.1; o.stT = 0.2; o.vx = 0; return true }
    if (o.cdA > 0) return false;
    o.st = 'shoot'; s.burst = R.laserN - (G.r() < 0.4 ? 1 : 0); s.shotT = 0.14; o.stT = 0.2; o.cdA = R.laserCd + G.r() * 0.4; o.vx = 0; G.ev.push(['charge', G.t]); return true;
  } },
  K: { name: 'Rocket Punch', cd: o => o.s.fistOut ? 1 : Math.max(0, o.cdC) / o.R.rocketCd, go(G, o) {
    if (o.cdC > 0 || o.s.fistOut || !o.grounded) return false;
    o.st = 'rocket'; o.stT = 0.32; o.fired = false; o.cdC = o.R.rocketCd; o.vx = 0; return true;
  } },
  L: { name: 'Jet Hop', cd: o => Math.max(0, o.cdB) / o.R.jetCd, go(G, o, e) {
    if (o.cdB > 0 || !o.grounded) return false;
    const dir = Math.sign(e.x - o.x) || 1, wallBehind = dir > 0 ? o.x < 150 : o.x > C.W - 150;
    o.cdB = o.R.jetCd; o.s.jetT = 0.6;
    if (wallBehind) C.jump(o, dir * 560, -1150); else C.jump(o, -dir * 560, -950);
    C.burst(G, o.x, o.y - 10, '#ff9a2f', 16, 260); G.ev.push(['jet', G.t]); return true;
  } },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    const R = o.R, s = o.s;
    o.ult = 0; s.ultWait = 0; o.st = 'mega'; o.stT = R.megaCharge + R.megaFire + 0.35; s.tick = 0; s.burst = 0;
    C.banner(G, o, 'MEGA LASER!'); G.ev.push(['ult_robot', G.t]); return true;
  },
  info: o => o.st === 'reload' ? 'OVERHEAT' : 'Heat ' + Math.round(Math.min(1, o.s.heat) * 100) + '%'
};

},
"game/src/play/valkyrie.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');

module.exports = {
  id: 'valkyrie',
  spd: 'walkSpd',
  J: { name: 'Spear Thrust', cd: o => o.s.out ? 1 : Math.max(0, o.cdA) / o.R.thrustCd, go(G, o) {
    if (o.cdA > 0 || o.s.out) return false;
    o.st = 'thrust'; o.stT = 0.28; o.hitDone = false; o.combo = 0; return true;
  } },
  airJ(G, o, e) {
    const s = o.s; if (s.airDone || s.out) return false;
    s.airDone = true; o.st = 'airthrust'; o.stT = 0.24; o.hitDone = false; o.face = Math.sign(e.x - o.x) || o.face; return true;
  },
  K: { name: 'Javelin', cd: o => o.s.out ? 1 : Math.max(0, o.cdB) / o.R.javCd, go(G, o) {
    if (o.cdB > 0 || o.s.out) return false;
    o.st = 'throw'; o.stT = 0.34; o.fired = false; o.cdB = o.R.javCd + G.r() * 0.5; o.vx = 0; G.ev.push(['swing', G.t]); return true;
  } },
  L: { name: 'Pole Vault', cd: o => Math.max(0, o.cdC) / o.R.vaultCd, go(G, o) {
    const R = o.R, s = o.s; if (o.cdC > 0 || s.out || !o.grounded) return false;
    const dd = Math.sign(o.vx) || o.face;
    o.cdC = R.vaultCd; C.jump(o, dd * R.vaultVx, -R.vaultVy); s.vaultT = 0.32; C.pop(G, o.x, o.y - 200, 'VAULT!', '#ffd1ec', 28); G.ev.push(['val_vault', G.t]); return true;
  } },
  free(G, o) { if (o.grounded) o.s.airDone = false },
  U(G, o, e) {
    const s = o.s; if (!o.grounded || s.out || e.hidden || e.st === 'ko') return false;
    o.ult = 0; o.st = 'ult'; s.uph = 'crouch'; s.uT = 0.4; s.ultT = 0; o.vx = 0; o.hitDone = false; s.mark = null;
    C.banner(G, o, 'SKY LANCE!'); G.ev.push(['ult_valkyrie', G.t]); C.burst(G, o.x, o.y - 110, '#ffcf3f', 30, 300); return true;
  },
  info: o => o.s.out ? 'Javelin out' : ''
};

},
"game/src/play/vampire.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');
const CAPE = '#15101c', BLOOD = '#ff2a3a';

function batTarget(G, o, e) {
  const W = C.W, dir = Math.sign(e.x - o.x) || 1;
  let tx = e.x + dir * 105;
  if (tx < 60 || tx > W - 60) tx = e.x - dir * 105;
  return Math.max(60, Math.min(W - 60, tx));
}

function toBats(G, o, e, tx) {
  o.st = 'bats'; o.hidden = true; o.vx = 0; o.s.bx0 = o.x; o.s.bx1 = tx; o.s.bdur = 0.42 + Math.abs(tx - o.x) / 1600; o.stT = o.s.bdur;
  C.burst(G, o.x, o.y - 90, CAPE, 22, 280); C.burst(G, o.x, o.y - 90, BLOOD, 8, 200); G.ev.push(['bats', G.t]);
}

module.exports = {
  id: 'vampire',
  spd: 'runSpd', run: true,
  J: { name: 'Claws', cd: o => Math.max(0, o.cdA) / o.R.clawCd, go(G, o) {
    if (o.cdA > 0) return false;
    o.st = 'claw'; o.stT = 0.17; o.hitDone = false; o.combo = 0; o.vx = 0; return true;
  } },
  K: { name: 'Bite', cd: o => Math.max(0, o.s.biteCd) / o.R.biteCd, go(G, o) {
    if (o.s.biteCd > 0) return false;
    o.st = 'bite'; o.stT = 0.4; o.fired = false; o.s.biteCd = o.R.biteCd + G.r(); G.ev.push(['dash', G.t]); return true;
  } },
  L: { name: 'Bat Swarm', cd: o => Math.max(0, o.cdB) / o.R.flankCd, go(G, o, e) {
    if (o.cdB > 0 || e.hidden) return false;
    o.cdB = o.R.flankCd; toBats(G, o, e, batTarget(G, o, e)); return true;
  } },
  free(G, o, dt) { o.s.biteCd -= dt },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    const R = o.R, s = o.s;
    o.ult = 0; o.st = 'ult'; o.stT = R.moonDur; o.vx = 0; s.moonT = R.moonDur; s.moonNext = 0.6;
    C.banner(G, o, 'BLOOD MOON!'); G.ev.push(['ult_vampire', G.t]); C.burst(G, o.x, o.y - 100, BLOOD, 30, 340); return true;
  }
};

},
"game/src/play/viking.js":function(module,exports,require,__dirname){const C = require('../../../app/engines/stickvid/core');
const RAGE = '#ff2a2a';
const at = o => o.s.rage > 0 ? o.R.bersAtk : 1;

module.exports = {
  id: 'viking',
  spd: 'walkSpd',
  J: { name: 'Axe Combo', cd: o => Math.max(0, o.cdA) / o.R.axeCd, go(G, o) {
    if (o.cdA > 0 || !o.grounded) return false;
    o.st = 'axe'; o.combo = 0; o.stT = 0.4 / at(o); o.hitDone = false; o.vx = 0; return true;
  } },
  K: { name: 'Throw Axe', cd: o => Math.max(0, o.cdC) / (o.R.throwCd / at(o)), go(G, o) {
    if (o.cdC > 0 || !o.grounded) return false;
    o.st = 'throw'; o.stT = 0.36 / at(o); o.fired = false; o.cdC = o.R.throwCd / at(o); o.vx = 0; return true;
  } },
  L: { name: 'Leap Slam', cd: o => Math.max(0, o.cdB) / (o.R.leapCd / at(o)), go(G, o, e) {
    if (o.cdB > 0 || !o.grounded) return false;
    const vx = Math.max(-760, Math.min(760, (e.x - o.x) / 0.8)); o.vy = -900; o.vx = vx; o.grounded = false; o.y -= 1; o.st = 'leap'; o.cdB = o.R.leapCd / at(o); G.ev.push(['jump', G.t]); return true;
  } },
  U(G, o, e) {
    if (!o.grounded || e.hidden || e.st === 'ko') return false;
    const R = o.R;
    o.ult = 0; o.s.rage = R.bersDur; o.st = 'roar'; o.stT = 0.55; o.vx = 0; C.banner(G, o, 'BERSERK!'); G.ev.push(['ult_viking', G.t]);
    G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .5, col: RAGE, R: 200 }); C.burst(G, o.x, o.y - 90, RAGE, 30, 460); G.shake = Math.min(20, G.shake + 8); return true;
  },
  mul: o => o.s.rage > 0 ? o.R.bersSpd : 1
};

},
"game/src/main.js":function(module,exports,require,__dirname){const C = require('../../app/engines/stickvid/core');
const D = require('../../app/engines/stickvid/draw');
const { trophy } = require('../../app/engines/stickvid/roster');
const { PLAY, attach } = require('./control');
const { view, VW, VH, GOLD, INK } = require('./view');
const S = require('./audio');
const NET = require('./net');
const B = require('../../app/engines/stickvid/boss');

const cv = document.getElementById('game'), c = cv.getContext('2d'), V = view(c);
const menu = document.getElementById('menu');

const KEYS = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'W', ArrowUp: 'W', KeyJ: 'J', KeyZ: 'J', KeyK: 'K', KeyX: 'K', KeyL: 'L', KeyC: 'L', Space: 'U', KeyI: 'U' };
const KEYS1 = { KeyA: 'left', KeyD: 'right', KeyW: 'W', KeyJ: 'J', KeyZ: 'J', KeyK: 'K', KeyX: 'K', KeyL: 'L', KeyC: 'L', Space: 'U', KeyI: 'U' };
const KEYS2 = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'W', Numpad1: 'J', Numpad2: 'K', Numpad3: 'L', Numpad0: 'U' };
const now = () => performance.now() / 1000;
function mkInp() {
  const down = {}, buf = {};
  return {
    down, buf,
    axis: () => (down.right ? 1 : 0) - (down.left ? 1 : 0),
    held: k => !!down[k],
    take(k) { if (buf[k] && now() - buf[k] < 0.25) { buf[k] = 0; return true } return false },
    clear() { for (const k in buf) buf[k] = 0 }
  };
}
const inp = mkInp(), inp2 = mkInp();
const twoKeys = () => sel.duo || (sel.boss && sel.ally === 'p2');
const maps = () => twoKeys() ? [[KEYS1, inp], [KEYS2, inp2]] : [[KEYS, inp]];

const DIFF = { easy: { me: 1.25, cpu: 0.75, label: 'Easy' }, normal: { me: 1, cpu: 1, label: 'Normal' }, hard: { me: 0.9, cpu: 1.3, label: 'Hard' } };
const BOSS_DIFF = { easy: 1, normal: 1.3, hard: 1.7 };
const sel = { me: 'ninja', foe: 'random', diff: 'normal', duo: false, cup: false, boss: false, ally: 'cpu', ocoop: false, step: 'mode' };
const ROUNDS = ['Quarterfinal', 'Semifinal', 'Final'], ROUNDS_PL = ['Quarterfinals', 'Semifinals', 'Final'];
let G = null, P = null, P2 = null, mode = 'menu', vt = 0, acc = 0, last = 0, evI = 0, intro = 0, endT = 0, endPlayed = false, foeId = null;

let T = null;
let LS = null, netInps = null;
const stepG = () => G.bossMode ? B.step(G) : C.step(G);
const alt = (a, b) => a === b ? { color: '#e0607e', dark: '#a83a55' } : {};

function startBoss() {
  const ids = Object.keys(C.allMods()), mate = sel.foe === 'random' ? ids.filter(i => i !== sel.me)[Math.floor(Math.random() * (ids.length - 1))] : sel.foe;
  G = B.makeBoss((Math.random() * 1e9) >>> 0, [{ id: sel.me }, Object.assign({ id: mate }, alt(sel.me, mate))], { id: 'magma' }, { diff: BOSS_DIFF[sel.diff] });
  G.coop = true; G.duo = sel.ally === 'p2'; G.me = G.team[0];
  P = attach(G, G.team[0], inp);
  P2 = G.duo ? attach(G, G.team[1], inp2) : null;
  evI = 0; acc = 0; intro = 0; endT = 0; endPlayed = false; mode = 'fight'; inp.clear(); inp2.clear();
  menu.classList.add('hide');
  S.init(); S.play('tick');
}

function startOnline(m) {
  const b = Object.assign({ id: m.b }, alt(m.a, m.b));
  if (m.kind === 'boss') { G = B.makeBoss(m.seed >>> 0, [{ id: m.a }, b], { id: 'magma' }, { diff: BOSS_DIFF[m.diff] || BOSS_DIFF.normal }); G.coop = true }
  else G = C.makeGame(m.seed >>> 0, { id: m.a }, b);
  const H = G.coop ? G.team : [G.p, G.n];
  G.online = true; G.me = NET.N.host ? H[0] : H[1]; G.rematch = false;
  netInps = [NET.mkNetInp(), NET.mkNetInp()];
  const PA = attach(G, H[0], netInps[0]), PB = attach(G, H[1], netInps[1]);
  P = NET.N.host ? PA : PB; P2 = null; foeId = NET.N.host ? m.b : m.a;
  LS = NET.lockstep();
  evI = 0; acc = 0; intro = 0; endT = 0; endPlayed = false; mode = 'fight'; inp.clear();
  menu.classList.add('hide');
  S.init(); S.play('tick');
}
function hostStart() {
  if (!NET.N.host || !NET.online() || !NET.N.peerPick) return;
  const m = { t: 'start', seed: (Math.random() * 1e9) >>> 0, a: sel.me, b: NET.N.peerPick, kind: sel.ocoop ? 'boss' : 'duel', diff: sel.diff };
  NET.send(m); startOnline(m);
}
function onlineTick() {
  const L = LS, k = L.tick;
  while (L.sampled < k + NET.DELAY) NET.sample(L, inp);
  if (!L.loc[k] || !L.rem[k]) return false;
  const mine = L.loc[k], theirs = L.rem[k], [a, b] = NET.N.host ? [mine, theirs] : [theirs, mine];
  netInps[0].apply(k, a[0], a[1]); netInps[1].apply(k, b[0], b[1]);
  stepG();
  delete L.loc[k - 300]; delete L.rem[k - 300];
  L.tick++;
  if (L.tick % 120 === 0) {
    const h = NET.hashOf(G), q = L.hashes[L.tick];
    if (q !== undefined && q !== h) L.desync = true;
    L.hashes[L.tick] = h; NET.send({ t: 'hash', k: L.tick, h });
  }
  return true;
}
NET.N.onMsg = m => {
  if (!m || !m.t) return;
  if (m.t === 'pick') { NET.N.peerPick = m.id; if (mode === 'menu') buildMenu() }
  else if (m.t === 'omode') { sel.ocoop = !!m.coop; sel.diff = m.diff || sel.diff; if (mode === 'menu') buildMenu() }
  else if (m.t === 'start') { if (!NET.N.host) startOnline(m) }
  else if (m.t === 'in') { if (LS && m.l) NET.receive(LS, m) }
  else if (m.t === 'hash') { if (LS) { const q = LS.hashes[m.k]; if (q !== undefined && q !== m.h) LS.desync = true; else if (q === undefined) LS.hashes[m.k] = m.h } }
  else if (m.t === 'rematch') { if (G && G.online) G.rematch = true; if (NET.N.host && mode === 'end') hostStart() }
  else if (m.t === 'full') { NET.N.err = 'That room is already full.'; NET.reset(); NET.N.status = 'error'; NET.N.err = 'That room is already full.'; buildMenu() }
};
NET.N.onChange = () => {
  if (NET.online() && sel.online && sel.step === 'lobby') { sel.step = 'me'; NET.send({ t: 'pick', id: sel.me }); if (NET.N.host) NET.send({ t: 'omode', coop: sel.ocoop, diff: sel.diff }) }
  if (NET.N.status === 'lost' && G && G.online && mode !== 'menu') { mode = 'menu'; sel.step = 'lobby'; menu.classList.remove('hide') }
  if (mode === 'menu') buildMenu();
};

function startFight(forced) {
  const ids = Object.keys(C.allMods());
  foeId = forced || (sel.foe === 'random' ? ids.filter(i => i !== sel.me)[Math.floor(Math.random() * (ids.length - 1))] : sel.foe);
  const d = sel.duo && !forced ? DIFF.normal : DIFF[sel.diff], up = forced ? 1 + 0.1 * T.r : 1;
  G = C.makeGame((Math.random() * 1e9) >>> 0, { id: sel.me, dmgMul: d.me }, { id: foeId, dmgMul: d.cpu * up, color: foeId === sel.me ? '#e0607e' : undefined, dark: foeId === sel.me ? '#a83a55' : undefined });
  G.duo = sel.duo && !forced; G.cup = !!forced;
  P = attach(G, G.p, inp);
  P2 = G.duo ? attach(G, G.n, inp2) : null;
  evI = 0; acc = 0; intro = 0; endT = 0; endPlayed = false; mode = 'fight'; inp.clear(); inp2.clear();
  menu.classList.add('hide');
  S.init(); S.play('tick');
}

function toMenu() { mode = 'menu'; T = null; sel.step = 'ready'; menu.classList.remove('hide'); buildMenu() }

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function pair(r, m) { return r === 0 ? [T.slots[2 * m], T.slots[2 * m + 1]] : [T.rounds[r - 1][2 * m], T.rounds[r - 1][2 * m + 1]] }
function myMatch() { if (T.lost !== null || T.r > 2) return -1; for (let m = 0; m < 4 >> T.r; m++) if (pair(T.r, m).includes(T.me)) return m; return -1 }
function simRound(r) {
  for (let m = 0; m < 4 >> r; m++) if (!T.rounds[r][m]) {
    const [a, b] = pair(r, m), s = C.simulate((Math.random() * 1e9) >>> 0, { id: a }, { id: b });
    T.rounds[r][m] = s.winner === null ? (Math.random() < 0.5 ? a : b) : s.winner === 0 ? a : b;
  }
}
function startCup() {
  const ids = shuffle(Object.keys(C.allMods()).filter(i => i !== sel.me)).slice(0, 7);
  T = { me: sel.me, slots: shuffle([sel.me, ...ids]), rounds: [[], [], []], r: 0, lost: null };
  showCup();
}
function cupFight() { const [a, b] = pair(T.r, myMatch()); startFight(a === T.me ? b : a) }
function cupResult() {
  const r = T.r, won = G.win === G.p;
  T.rounds[r][myMatch()] = won ? T.me : foeId;
  if (!won) T.lost = r;
  simRound(r); T.r++;
  if (!won) while (T.r < 3) { simRound(T.r); T.r++ }
  showCup();
}

let celebRaf = 0;
function celebration(id) {
  const W = 900, H = 600, dpr = window.devicePixelRatio || 1, cv2 = document.createElement('canvas');
  cv2.className = 'celeb'; cv2.width = W * dpr; cv2.height = H * dpr;
  const x = cv2.getContext('2d'); x.scale(dpr, dpr);
  const o = C.mk({ id }, 0, 1, 0), mods = C.allMods(), col = mods[id].color;
  const cols = ['#ffcf3f', '#ff5c8a', '#4fd1ff', '#7dff8a', '#ffffff', '#b38cff'], conf = [];
  for (let i = 0; i < 110; i++) conf.push([Math.random() * W, 120 + Math.random() * 140, Math.random() * 6.28, cols[i % cols.length], 8 + Math.random() * 7, 4 + Math.random() * 4, 2 + Math.random() * 5, Math.random() * 700]);
  const ease = v => { v = Math.max(0, Math.min(1, v)); return 1 - Math.pow(1 - v, 3) }, lerp = (a, b, k) => a + (b - a) * k, t0 = performance.now();
  const GG = { t: 0, r: () => 0.5, fr: () => 0.5, proj: [], fx: [], parts: [] };
  cancelAnimationFrame(celebRaf);
  const frame = () => {
    if (!cv2.isConnected && performance.now() - t0 > 500) return;
    const d = (performance.now() - t0) / 1000, lift = ease((d - 0.35) / 0.5), hop = d > 1.1 ? -Math.abs(Math.sin((d - 1.1) * 4.5)) * 12 : 0, gy = H - 40;
    GG.t = d; o.anim = d;
    x.clearRect(0, 0, W, H);
    const sp = x.createRadialGradient(W / 2, gy - 260, 10, W / 2, gy - 260, 300); sp.addColorStop(0, 'rgba(255,207,63,.4)'); sp.addColorStop(1, 'rgba(255,207,63,0)'); x.fillStyle = sp; x.fillRect(0, 0, W, H);
    const rg = x.createRadialGradient(0, 0, 20, 0, 0, 290); rg.addColorStop(0, 'rgba(255,207,63,.16)'); rg.addColorStop(1, 'rgba(255,207,63,0)');
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + d * 0.25; x.save(); x.translate(W / 2, gy - 330); x.rotate(a); x.fillStyle = rg; x.beginPath(); x.moveTo(0, 0); x.lineTo(300, -34); x.lineTo(300, 34); x.closePath(); x.fill(); x.restore() }
    x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.ellipse(W / 2, gy + 6, 150, 20, 0, 0, 6.28); x.fill();
    D.drawStick(x, o, GG, { sx: W / 2, sy: gy + hop, scale: 1.45, bare: true,
      pose: P => { P.L = 0; P.bob = 0; P.head = -0.25 * lift; P.lf = [0.3, 0.1]; P.lb = [-0.3, 0.1]; P.af = [lerp(0.4, 2.98, lift), lerp(0.9, 0.16, lift)]; P.ab = [lerp(-0.3, -2.98, lift), lerp(0.6, -0.16, lift)] },
      after: (cc, K) => { const hx = (K.af[2].x + K.ab[2].x) / 2, hy = (K.af[2].y + K.ab[2].y) / 2, s = 0.5;
        if (lift > 0.9) { const g = cc.createRadialGradient(hx, hy - 50, 5, hx, hy - 50, 120); g.addColorStop(0, 'rgba(255,240,180,.7)'); g.addColorStop(1, 'rgba(255,240,180,0)'); cc.fillStyle = g; cc.fillRect(hx - 130, hy - 180, 260, 260) }
        trophy(cc, hx, hy - 52 * s, s) } });
    const t = d;
    for (const [x0, vy, ph, cl, cw, ch, rs, off] of conf) { let y = -40 - off * 0.5 + vy * t; if (y < -30) continue; y = ((y + 40) % (H + 40)) - 40; const xx = x0 + Math.sin(t * 2 + ph) * 30; x.save(); x.translate(xx, y); x.rotate(ph + t * rs); x.scale(Math.cos(t * rs * 1.3 + ph), 1); x.fillStyle = cl; x.fillRect(-cw / 2, -ch / 2, cw, ch); x.restore() }
    celebRaf = requestAnimationFrame(frame);
  };
  frame();
  const box = el('div', 'celebbox');
  box.style.setProperty('--c', col);
  box.appendChild(el('div', 'cname', mods[id].name));
  box.appendChild(el('div', 'ctitle', 'IS THE CHAMPION!'));
  box.appendChild(cv2);
  return box;
}

function showCup() {
  mode = 'cup'; menu.classList.remove('hide');
  const mods = C.allMods();
  menu.innerHTML = '';
  const won = T.rounds[2][0] === T.me;
  if (won) menu.appendChild(celebration(T.me));
  else { const h = document.createElement('div'); h.className = 'title'; h.innerHTML = '<span>STICK DUEL</span><b>TOURNAMENT</b>'; menu.appendChild(h) }
  const box = document.createElement('div'); box.className = 'cup';
  const row = (id, win) => {
    const f = document.createElement('div'); f.className = 'f' + (win === undefined ? '' : win ? ' w' : ' l');
    if (id) { f.appendChild(portrait(id, 40)); f.style.setProperty('--c', mods[id].color) } else { const q = document.createElement('div'); q.className = 'q'; q.textContent = '?'; f.appendChild(q) }
    const n = document.createElement('span'); n.textContent = id ? mods[id].name : 'TBD'; f.appendChild(n);
    if (id === T.me) { const y = document.createElement('b'); y.className = 'you'; y.textContent = 'YOU'; f.appendChild(y) }
    return f;
  };
  for (let r = 0; r < 3; r++) {
    const col = document.createElement('div'); col.className = 'col';
    col.innerHTML = '<h3>' + ROUNDS_PL[r] + '</h3>';
    const ms = document.createElement('div'); ms.className = 'ms';
    for (let m = 0; m < 4 >> r; m++) {
      const [a, b] = pair(r, m), w = T.rounds[r][m];
      const d = document.createElement('div'); d.className = 'm' + ((a === T.me || b === T.me) && r === T.r && T.lost === null ? ' mine' : '');
      d.appendChild(row(a, w ? w === a : undefined)); d.appendChild(row(b, w ? w === b : undefined));
      ms.appendChild(d);
    }
    col.appendChild(ms); box.appendChild(col);
  }
  const champ = T.rounds[2][0], cc = document.createElement('div'); cc.className = 'col';
  cc.innerHTML = '<h3>Champion</h3>';
  const cb = document.createElement('div'); cb.className = 'ms';
  const ck = document.createElement('div'); ck.className = 'champ';
  if (champ) { ck.appendChild(portrait(champ, 120)); ck.style.setProperty('--c', mods[champ].color) } else { const q = document.createElement('div'); q.className = 'q big'; q.textContent = '?'; ck.appendChild(q) }
  const cn = document.createElement('div'); cn.className = 'nm'; cn.textContent = champ ? mods[champ].name : '🏆'; ck.appendChild(cn);
  cb.appendChild(ck); cc.appendChild(cb); box.appendChild(cc);
  menu.appendChild(box);
  const st = document.createElement('div'); st.className = 'status';
  const bot = document.createElement('div'); bot.className = 'cupbar';
  const btn = (txt, cls, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = txt; b.onclick = fn; return b };
  const m = myMatch();
  if (m >= 0) {
    const [a, b] = pair(T.r, m), foe = a === T.me ? b : a;
    st.innerHTML = 'Next: <b>' + ROUNDS[T.r] + '</b> vs <b style="color:' + mods[foe].color + '">' + mods[foe].name + '</b>';
    bot.appendChild(btn('Quit', 'ghost', toMenu)); bot.appendChild(btn('FIGHT!', 'go', cupFight));
  } else {
    st.innerHTML = champ === T.me ? '<b class="gold">YOU ARE THE CHAMPION!</b>' : 'Eliminated in the ' + ROUNDS_PL[T.lost] + ' · <b>' + mods[champ].name + '</b> won the tournament';
    bot.appendChild(btn('Menu', 'ghost', toMenu)); bot.appendChild(btn('Play again', 'go', startCup));
  }
  menu.appendChild(st); menu.appendChild(bot);
  if (champ === T.me) S.play('win');
}

addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  for (const [map, I] of maps()) { const k = map[e.code]; if (k) { e.preventDefault(); if (!I.down[k]) { I.buf[k] = now(); if (LS && G && G.online && !e.repeat) LS.presses[k] = true } I.down[k] = true } }
  if (G && G.online && (mode === 'fight' || mode === 'end')) {
    S.init();
    if (mode === 'end' && (e.code === 'KeyR' || e.code === 'Enter')) { if (NET.N.host) hostStart(); else { NET.send({ t: 'rematch' }); G.rematch = true } }
    if (mode === 'end' && e.code === 'KeyM') { mode = 'menu'; LS = null; sel.step = NET.online() ? 'ready' : 'lobby'; menu.classList.remove('hide'); buildMenu() }
    return;
  }
  if (mode === 'fight' || mode === 'pause' || mode === 'end') S.init();
  if (e.code === 'Escape' && mode === 'fight') { mode = 'pause'; return }
  if (e.code === 'Escape' && mode === 'pause') { mode = 'fight'; last = 0; return }
  if ((mode === 'pause' || mode === 'end') && e.code === 'KeyM') return toMenu();
  if (mode === 'end' && G.cup && (e.code === 'KeyR' || e.code === 'Enter')) return cupResult();
  if (mode === 'cup' && e.code === 'Enter') return myMatch() >= 0 ? cupFight() : startCup();
  if (mode === 'end' && G.coop && (e.code === 'KeyR' || e.code === 'Enter')) return startBoss();
  if (mode === 'end' && (e.code === 'KeyR' || e.code === 'Enter')) { sel.foe = sel.foe === 'random' ? 'random' : foeId; return startFight() }
  if (mode === 'menu' && e.code === 'Enter' && sel.step === 'ready') return sel.online ? hostStart() : sel.boss ? startBoss() : sel.cup ? startCup() : startFight();
  if (mode === 'menu' && (e.code === 'Escape' || e.code === 'Backspace') && sel.step !== 'mode') return goStep(-1);
});
addEventListener('keyup', e => { for (const [map, I] of [[KEYS, inp], [KEYS1, inp], [KEYS2, inp2]]) { const k = map[e.code]; if (k) I.down[k] = false } });
addEventListener('blur', () => { for (const I of [inp, inp2]) for (const k in I.down) I.down[k] = false; if (mode === 'fight' && !(G && G.online)) mode = 'pause' });

function portrait(id, size, flip) {
  const pc = document.createElement('canvas'), dpr = window.devicePixelRatio || 1;
  pc.width = size * dpr; pc.height = size * dpr; pc.style.width = pc.style.height = size + 'px';
  const x = pc.getContext('2d'); x.scale(dpr, dpr);
  try {
    const o = C.mk({ id }, 0, flip ? -1 : 1, 0); o.anim = 0.3;
    D.drawStick(x, o, { t: 0, r: () => 0.5, fr: () => 0.5, proj: [], fx: [], parts: [] }, { sx: size / 2, sy: size * 0.93, scale: size / 280 });
  } catch (e) { }
  return pc;
}

const MODES = [['1p', '1 Player', 'Fight the CPU'], ['2p', '2 Players', 'Same keyboard, P1 vs P2'], ['online', 'Online', 'Play with a friend · room code'], ['boss', 'Boss Battle', 'Team up vs the Magma King'], ['cup', 'Tournament', '8 fighters · win 3 fights in a row']];
const HELP = {
  '1p': [['Move', 'A / D'], ['Jump', 'W'], ['Attack', 'J'], ['Skills', 'K / L'], ['Ultimate', 'SPACE'], ['Pause', 'ESC']],
  '2p': [['P1 move', 'A / D · W'], ['P1 attack', 'J · K · L · SPACE'], ['P2 move', '← / → · ↑'], ['P2 attack', 'Num 1 · 2 · 3 · 0'], ['Pause', 'ESC']]
};
HELP.cup = HELP['1p']; HELP.boss = HELP['1p']; HELP.online = HELP['1p'].filter(h => h[0] !== 'Pause');
const modeKey = () => sel.online ? 'online' : sel.boss ? 'boss' : sel.cup ? 'cup' : sel.duo ? '2p' : '1p';
const steps = () => sel.online ? ['mode', 'lobby', 'me', 'ready'] : sel.cup ? ['mode', 'me', 'ready'] : ['mode', 'me', 'foe', 'ready'];
function goStep(d) { const st = steps(), i = st.indexOf(sel.step); sel.step = st[Math.max(0, Math.min(st.length - 1, i + d))]; buildMenu() }
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }

function buildMenu() {
  const mods = C.allMods(), ids = Object.keys(mods).sort((a, b) => mods[a].name.localeCompare(mods[b].name));
  if (!sel.step) sel.step = 'mode';
  if (sel.duo && sel.foe !== 'random' && !PLAY[sel.foe]) sel.foe = 'random';
  menu.innerHTML = '';
  const wrap = el('div', 'wrap'); menu.appendChild(wrap);
  wrap.appendChild(el('div', 'title' + (sel.step === 'mode' ? '' : ' small'), '<span>3AM DEATH BATTLES</span><b>STICK DUEL</b>'));
  const mk = MODES.find(m => m[0] === modeKey());
  if (sel.step !== 'mode') {
    const st = steps().slice(1), nav = el('div', 'steps');
    const back = el('button', 'back', '← Back'); back.onclick = () => goStep(-1); nav.appendChild(back);
    const crumbs = el('div', 'crumbs');
    crumbs.appendChild(el('span', 'mode', mk[1]));
    const lbl = { lobby: 'Room', me: sel.duo ? 'Player 1' : 'Your fighter', foe: sel.duo ? 'Player 2' : sel.boss ? 'Partner' : 'Opponent', ready: 'Ready' };
    st.forEach((k, i) => { const c = el('span', k === sel.step ? 'on' : st.indexOf(sel.step) > i ? 'done' : '', (i + 1) + '. ' + lbl[k]); if (st.indexOf(sel.step) > i) { c.onclick = () => { sel.step = k; buildMenu() } } crumbs.appendChild(c) });
    nav.appendChild(crumbs); wrap.appendChild(nav);
  }
  if (sel.step === 'mode') {
    wrap.appendChild(el('h2', 'ask', 'Choose a game mode'));
    const g = el('div', 'modes');
    for (const [k, name, sub] of MODES) {
      const b = el('button', 'modecard' + (k === modeKey() ? ' on' : ''));
      const art = el('div', 'art');
      if (k === 'cup') art.appendChild(el('div', 'cupico', '🏆'));
      else if (k === 'online') art.appendChild(el('div', 'cupico', '🌐'));
      else if (k === 'boss') art.appendChild(bossPortrait(130));
      else for (const [id, fl] of k === '1p' ? [['ninja', false]] : [['ninja', false], ['pyro', true]]) if (mods[id]) art.appendChild(portrait(id, 120, fl));
      b.appendChild(art); b.appendChild(el('b', '', name)); b.appendChild(el('span', '', sub));
      b.onclick = () => { sel.duo = k === '2p'; sel.cup = k === 'cup'; sel.online = k === 'online'; sel.boss = k === 'boss'; if (!sel.online) NET.reset(); sel.step = sel.online ? (NET.online() ? 'me' : 'lobby') : 'me'; buildMenu() };
      g.appendChild(b);
    }
    wrap.appendChild(g);
    return;
  }
  const pick = (key, list, ask) => {
    wrap.appendChild(el('h2', 'ask', ask));
    const g = el('div', 'grid');
    for (const id of list) {
      const b = el('button', 'card' + (sel[key] === id ? ' on' : ''));
      if (id === 'random') b.appendChild(el('div', 'rnd', '?'));
      else { b.appendChild(portrait(id, 96, key === 'foe')); b.style.setProperty('--c', mods[id].color) }
      b.appendChild(el('div', 'nm', id === 'random' ? 'Random' : mods[id].name));
      b.appendChild(el('div', 'tt', id === 'random' ? 'Surprise me' : (mods[id].title || '')));
      b.onclick = () => { sel[key] = id; if (sel.online && key === 'me') NET.send({ t: 'pick', id }); goStep(1) };
      g.appendChild(b);
    }
    wrap.appendChild(g);
  };
  if (sel.step === 'lobby') return lobby(wrap);
  if (sel.step === 'me') return pick('me', ids.filter(i => PLAY[i]), sel.duo ? 'Player 1 · choose your fighter' : 'Choose your fighter');
  if (sel.step === 'foe') return pick('foe', ['random', ...ids.filter(i => !sel.duo || PLAY[i])], sel.duo ? 'Player 2 · choose your fighter' : sel.boss ? 'Choose your partner' : 'Choose your opponent');
  const vs = el('div', 'vs');
  const side = (id, tag, flip, keyset) => {
    const d = el('div', 'side');
    d.appendChild(el('div', 'tag', tag));
    const pc = el('div', 'pc');
    if (id === 'random' || !id) pc.appendChild(el('div', 'rnd big', '?')); else { pc.appendChild(portrait(id, 190, flip)); d.style.setProperty('--c', mods[id].color) }
    d.appendChild(pc);
    d.appendChild(el('div', 'nm', id === 'random' ? 'Random' : id ? mods[id].name : '7 rivals'));
    const P = id && id !== 'random' ? PLAY[id] : null;
    if (P) {
      const ks = keyset || ['', '', '', ''], ul = el('ul', 'pw');
      [['J', P.J], ['K', P.K], ['L', P.L]].forEach(([k, m], i) => { if (m && m.name) ul.appendChild(el('li', '', (ks[i] ? '<kbd>' + ks[i] + '</kbd>' : '') + m.name)) });
      ul.appendChild(el('li', 'ult', (ks[3] ? '<kbd>' + ks[3] + '</kbd>' : '') + (mods[id].ultName || 'Ultimate')));
      d.appendChild(ul);
    } else if (id) d.appendChild(el('div', 'tt', id === 'random' ? 'A random fighter' : (mods[id].title || '')));
    return d;
  };
  const coop = sel.boss || (sel.online && sel.ocoop), p2keys = sel.duo || (sel.boss && sel.ally === 'p2');
  const meTag = sel.duo || (sel.boss && sel.ally === 'p2') ? 'Player 1' : 'You';
  if (sel.online && NET.N.host) {
    const tg = el('div', 'diff modepick'); tg.appendChild(el('span', 'lbl', 'Mode'));
    for (const [k, lb] of [[false, 'Duel'], [true, 'Co-op vs Boss']]) { const bt = el('button', sel.ocoop === k ? 'on' : '', lb); bt.onclick = () => { sel.ocoop = k; NET.send({ t: 'omode', coop: k, diff: sel.diff }); buildMenu() }; tg.appendChild(bt) }
    wrap.appendChild(tg);
  } else if (sel.online) wrap.appendChild(el('div', 'modenote', 'Mode: <b>' + (sel.ocoop ? 'Co-op vs the Magma King' : 'Duel') + '</b> · Player 1 decides'));
  if (coop) {
    const team = el('div', 'teamcol');
    team.appendChild(side(sel.me, meTag, false, ['J', 'K', 'L', 'SPACE']));
    if (sel.online) team.appendChild(side(NET.N.peerPick, NET.online() ? (NET.N.peerPick ? 'Friend' : 'Friend is choosing…') : 'Friend left', false, null));
    else team.appendChild(side(sel.foe, sel.ally === 'p2' ? 'Player 2' : 'CPU ally', false, sel.ally === 'p2' ? ['1', '2', '3', '0'] : null));
    vs.classList.add('coop'); vs.appendChild(team);
    vs.appendChild(el('div', 'vsx', 'VS'));
    const bm = B.BOSSES.magma, bd = el('div', 'side boss');
    bd.style.setProperty('--c', bm.bannerCol || '#e8501a');
    bd.appendChild(el('div', 'tag', 'BOSS'));
    const pc = el('div', 'pc'); pc.appendChild(bossPortrait(220)); bd.appendChild(pc);
    bd.appendChild(el('div', 'nm', bm.name));
    const ul = el('ul', 'pw'); for (const t of bm.powers || []) ul.appendChild(el('li', '', t)); bd.appendChild(ul);
    vs.appendChild(bd);
  } else {
    vs.appendChild(side(sel.me, meTag, false, ['J', 'K', 'L', 'SPACE']));
    vs.appendChild(el('div', 'vsx', 'VS'));
    if (sel.online) vs.appendChild(side(NET.N.peerPick, NET.online() ? (NET.N.peerPick ? 'Friend' : 'Friend is choosing…') : 'Friend left', true, null));
    else vs.appendChild(side(sel.cup ? null : sel.foe, sel.duo ? 'Player 2' : sel.cup ? 'Random bracket' : 'CPU', true, sel.duo ? ['1', '2', '3', '0'] : null));
  }
  wrap.appendChild(vs);
  const bar = el('div', 'bar'), left = el('div', 'barl');
  if (sel.online) left.appendChild(el('div', 'roomtag', 'Room <b>' + NET.N.code + '</b> · ' + (NET.N.host ? 'you are Player 1' : 'you are Player 2')));
  if (sel.boss) {
    const pa = el('div', 'diff'); pa.appendChild(el('span', 'lbl', 'Partner'));
    for (const [k, lb] of [['cpu', 'CPU'], ['p2', 'Player 2']]) { const bt = el('button', sel.ally === k ? 'on' : '', lb); bt.onclick = () => { sel.ally = k; buildMenu() }; pa.appendChild(bt) }
    left.appendChild(pa);
  }
  if ((!sel.duo && !sel.online) || (sel.online && NET.N.host && sel.ocoop)) {
    const dd = el('div', 'diff'); dd.appendChild(el('span', 'lbl', 'Difficulty'));
    for (const [k, d] of Object.entries(DIFF)) { const bt = el('button', sel.diff === k ? 'on' : '', d.label); bt.onclick = () => { sel.diff = k; if (sel.online) NET.send({ t: 'omode', coop: sel.ocoop, diff: k }); buildMenu() }; dd.appendChild(bt) }
    left.appendChild(dd);
  }
  bar.appendChild(left);
  const go = el('button', 'go', sel.cup ? 'START!' : 'FIGHT!'); go.onclick = () => sel.online ? hostStart() : sel.boss ? startBoss() : sel.cup ? startCup() : startFight();
  if (sel.online && (!NET.N.host || !NET.N.peerPick || !NET.online())) { go.disabled = true; go.textContent = !NET.online() ? 'OFFLINE' : NET.N.host ? 'WAITING…' : 'HOST STARTS'; go.classList.add('wait') }
  bar.appendChild(go); wrap.appendChild(bar);
  const keys = el('div', 'keys');
  for (const [what, k] of HELP[p2keys ? '2p' : modeKey()]) keys.appendChild(el('div', 'key', '<b>' + k + '</b><span>' + what + '</span>'));
  wrap.appendChild(keys);
  wrap.appendChild(el('div', 'hint', sel.online ? (NET.N.host ? 'You start the fight when your friend has chosen · ENTER' : 'Waiting for your friend (Player 1) to start the fight') : 'Press ENTER to start'));
}

function bossPortrait(size) {
  const pc = document.createElement('canvas'), dpr = window.devicePixelRatio || 1;
  pc.width = size * dpr; pc.height = size * dpr; pc.style.width = pc.style.height = size + 'px';
  const x = pc.getContext('2d'); x.scale(dpr, dpr);
  try { B.BOSSES.magma.drawPortrait(x, size / 2, size * 0.56, size * 0.36, 0, 1) } catch (e) { }
  return pc;
}

function lobby(wrap) {
  const N = NET.N;
  wrap.appendChild(el('h2', 'ask', 'Play online with a friend'));
  const box = el('div', 'lobby');
  if (N.status === 'opening' || N.status === 'waiting') {
    const c = el('div', 'lcard wide');
    c.appendChild(el('div', 'lt', 'Your room code'));
    c.appendChild(el('div', 'code', N.status === 'waiting' ? N.code : '····'));
    c.appendChild(el('div', 'ls', N.status === 'waiting' ? 'Send this code to your friend. The game starts as soon as they join.' : 'Opening the room…'));
    if (N.status === 'waiting' && navigator.clipboard) { const cp = el('button', 'ghost', 'Copy code'); cp.onclick = () => { navigator.clipboard.writeText(N.code).then(() => { cp.textContent = 'Copied!' }, () => { }) }; c.appendChild(cp) }
    c.appendChild(el('div', 'dots', '<i></i><i></i><i></i>'));
    const cancel = el('button', 'back', 'Cancel'); cancel.onclick = () => { NET.reset(); buildMenu() }; c.appendChild(cancel);
    box.appendChild(c);
  } else if (N.status === 'joining') {
    const c = el('div', 'lcard wide');
    c.appendChild(el('div', 'lt', 'Joining room'));
    c.appendChild(el('div', 'code', N.code));
    c.appendChild(el('div', 'dots', '<i></i><i></i><i></i>'));
    const cancel = el('button', 'back', 'Cancel'); cancel.onclick = () => { NET.reset(); buildMenu() }; c.appendChild(cancel);
    box.appendChild(c);
  } else {
    const a = el('div', 'lcard');
    a.appendChild(el('div', 'lt', 'Create a room'));
    a.appendChild(el('div', 'ls', 'You get a 4-letter code to send to your friend. You will be Player 1.'));
    const cb = el('button', 'go', 'CREATE'); cb.onclick = () => NET.create(); a.appendChild(cb);
    const b = el('div', 'lcard');
    b.appendChild(el('div', 'lt', 'Join a room'));
    b.appendChild(el('div', 'ls', 'Type the code your friend sent you. You will be Player 2.'));
    const row = el('div', 'jrow');
    const inpC = el('input', 'codein'); inpC.maxLength = 4; inpC.placeholder = 'CODE'; inpC.autocomplete = 'off'; inpC.spellcheck = false;
    inpC.oninput = () => { inpC.value = inpC.value.toUpperCase().replace(/[^A-Z0-9]/g, '') };
    const jb = el('button', 'go', 'JOIN'); jb.onclick = () => NET.join(inpC.value);
    inpC.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') NET.join(inpC.value) };
    row.appendChild(inpC); row.appendChild(jb); b.appendChild(row);
    box.appendChild(a); box.appendChild(b);
    if (N.err) wrap.appendChild(el('div', 'lerr', N.err));
  }
  wrap.appendChild(box);
  wrap.appendChild(el('div', 'hint', 'Works best with both players on Chrome or Edge. No account needed.'));
}

function resize() {
  const dpr = window.devicePixelRatio || 1, k = Math.min(innerWidth / VW, innerHeight / VH);
  cv.style.width = Math.floor(VW * k) + 'px'; cv.style.height = Math.floor(VH * k) + 'px';
  cv.width = Math.floor(VW * k * dpr); cv.height = Math.floor(VH * k * dpr);
  c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
}
addEventListener('resize', resize);

function overlay() {
  if (mode === 'pause') return (center) => center([['PAUSED', 330, 90, GOLD], ['ESC resume · M menu', 440, 40, INK, 'NunitoX']]);
  if (intro < 1.6) return (center) => {
    if (intro < 1.0) { const s = G.coop ? G.team.map(h => h.name.toUpperCase()).join(' & ') + '  VS  ' + G.boss.name.toUpperCase() : G.p.name.toUpperCase() + '  VS  ' + G.n.name.toUpperCase(); center([[s, 330, 64, INK], [G.coop ? (G.online ? 'CO-OP · ROOM ' + NET.N.code : 'BOSS BATTLE · ' + DIFF[sel.diff].label.toUpperCase()) : G.online ? 'ONLINE · ROOM ' + NET.N.code : G.duo ? 'PLAYER 1 VS PLAYER 2' : G.cup ? ROUNDS[T.r].toUpperCase() + ' · ' + DIFF[sel.diff].label.toUpperCase() : DIFF[sel.diff].label.toUpperCase(), 420, 34, GOLD, 'NunitoX']]) }
    else center([['FIGHT!', 360, 130, GOLD]], 1 - Math.max(0, intro - 1.3) / 0.3);
  };
  if (G.online && !G.over && LS && LS.stall > 0.8) return (center) => center([['WAITING FOR FRIEND…', 380, 60, GOLD], ['connection is slow', 450, 34, INK, 'NunitoX']]);
  if (G.coop && G.over && G.t - G.koT > 1.4) {
    const won = G.teamWon, nx = G.online ? (!NET.online() ? 'Your friend left · M menu' : G.rematch ? (NET.N.host ? 'Friend wants a rematch! R rematch · M menu' : 'Waiting for host… · M menu') : NET.N.host ? 'R rematch · M menu' : 'R ask for a rematch · M menu') : 'R rematch · M menu';
    const sub = won ? 'The ' + G.boss.name + ' has fallen!' : 'The ' + G.boss.name + ' wins with ' + Math.ceil(G.boss.hp) + ' HP left';
    return (center) => center([[won ? 'VICTORY!' : 'DEFEATED', 300, 120, won ? GOLD : '#f43f5e'], [sub, 410, 40, INK, 'NunitoX'], [nx, 490, 38, INK, 'NunitoX']]);
  }
  if (G.online && G.over && G.t - G.koT > 1.4) {
    const won = G.win === G.me, nx = !NET.online() ? 'Your friend left · M menu' : G.rematch ? (NET.N.host ? 'Friend wants a rematch! R rematch · M menu' : 'Waiting for host… · M menu') : NET.N.host ? 'R rematch · M menu' : 'R ask for a rematch · M menu';
    return (center) => center([[won ? 'YOU WIN!' : 'YOU LOSE', 300, 120, won ? GOLD : '#f43f5e'], [G.win.name + ' wins with ' + Math.ceil(G.win.hp) + ' HP left', 410, 40, INK, 'NunitoX'], [nx, 490, 38, INK, 'NunitoX']].concat(LS && LS.desync ? [['(the two screens got out of sync)', 560, 26, '#f43f5e', 'NunitoX']] : []));
  }
  if (G.over && G.t - G.koT > 1.4) {
    const won = G.win === G.p;
    if (G.duo) { const w = G.win === G.p ? 'P1' : 'P2'; return (center) => center([[w + ' WINS!', 300, 120, w === 'P1' ? '#4ade80' : '#38bdf8'], [G.win.name + ' wins with ' + Math.ceil(G.win.hp) + ' HP left', 410, 40, INK, 'NunitoX'], ['R rematch · M menu', 490, 38, INK, 'NunitoX']]) }
    const nx = G.cup ? (won ? (T.r === 2 ? 'ENTER claim the trophy' : 'ENTER next round') : 'ENTER see the bracket') : 'R rematch · M menu';
    return (center) => center([[won ? 'YOU WIN!' : 'YOU LOSE', 300, 120, won ? GOLD : '#f43f5e'], [won ? G.p.name + ' defeated ' + G.n.name + '!' : G.n.name + ' wins with ' + Math.ceil(G.n.hp) + ' HP left', 410, 40, INK, 'NunitoX'], [nx, 490, 38, INK, 'NunitoX']]);
  }
  return null;
}

function loop(ts) {
  requestAnimationFrame(loop);
  const t = ts / 1000, dt = last ? Math.min(G && G.online ? 0.1 : 0.05, t - last) : 0; last = t;
  if (mode === 'menu' || mode === 'cup') return;
  vt += dt;
  if (mode === 'fight' || mode === 'end') {
    if (intro < 1.6) { const was = intro; intro += dt; if (was < 1.0 && intro >= 1.0) S.play('fight'); inp.clear(); inp2.clear() }
    else {
      const slow = G.over && G.t - G.koT < 1.0 ? 0.3 : 1;
      acc += dt * slow * (G.online && !G.over && LS ? NET.pace(LS) : 1);
      if (G.online) {
        let stalled = false;
        while (acc >= C.DT) {
          if (G.over) { stepG(); acc -= C.DT; continue }
          if (!onlineTick()) { stalled = true; break }
          acc -= C.DT;
        }
        if (!G.over) NET.sendFast(NET.packet(LS));
        if (stalled) { LS.stall += dt; acc = Math.min(acc, C.DT * 2) } else LS.stall = 0;
      } else
      while (acc >= C.DT) { stepG(); acc -= C.DT }
      C.fx(G, dt * slow);
      for (; evI < G.ev.length; evI++) S.play(G.ev[evI][0], G.ev[evI][2]);
      if (G.over && !endPlayed && G.t - G.koT > 1.4) { endPlayed = true; mode = 'end'; S.play(G.coop ? (G.teamWon ? 'win' : 'lose') : G.online ? (G.win === G.me ? 'win' : 'lose') : G.duo || G.win === G.p ? 'win' : 'lose') }
    }
  }
  V.frame(G, P, vt, overlay(), P2);
}

function boot() { resize(); buildMenu(); requestAnimationFrame(loop) }
Promise.all([document.fonts.load('40px Bungee'), document.fonts.load('40px NunitoX')]).then(boot, boot);

},
"app/engines/stickvid/draw.js":function(module,exports,require,__dirname){const NAVY = '#0b1028';
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const dir = a => ({ x: Math.sin(a), y: Math.cos(a) });

function pose(o, G) {
  const t = o.anim, st = o.st, m = o.mod || {}, bl = !!m.blade;
  let P = { L: 0.05, bob: Math.sin(t * 4) * 2, lf: [0.25, 0.25], lb: [-0.2, 0.2], af: bl ? [0.9, 1.2] : [0.5, 0.9], ab: bl ? [0.3, 1.4] : [0.2, 0.6], head: 0, glow: 0, both: 0 };
  if (st === 'walk' || st === 'run') {
    const run = st === 'run', fw = Math.sign(o.vx) === o.face ? 1 : -1, ph = t * (run ? 14 : 9) * fw, A = run ? 0.95 : 0.5, s = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
    P.lf = [A * s, 0.3 + (run ? 1.1 : 0.5) * Math.max(0, Math.sin(ph - 1.2))]; P.lb = [A * s2, 0.3 + (run ? 1.1 : 0.5) * Math.max(0, Math.sin(ph + Math.PI - 1.2))]; P.L = run ? 0.38 : 0.08; P.bob = -Math.abs(Math.cos(ph)) * (run ? 7 : 4);
    if (bl && run) { P.af = [-0.7, 0.5]; P.ab = [0.8 * s, 1.2] } else { P.af = [0.4 * s2 + 0.3, 0.8]; P.ab = [0.4 * s, 0.6] }
  }
  if (st === 'air') { P.lf = [0.8, 1.5]; P.lb = [-0.1, 1.1]; P.af = bl ? [1.4, 0.6] : [2.2, 0.3]; P.ab = [2.0, 0.4]; P.L = 0.12; P.bob = 0 }
  if (st === 'cast') { const k = cl(1 - o.stT / 0.34); P.lf = [0.45, 0.2]; P.lb = [-0.4, 0.15]; if (k < 0.7) { P.af = [lerp(0.2, -0.9, k / 0.7), 1.2]; P.L = -0.12 } else { P.af = [1.57, 0]; P.L = 0.18 } P.ab = [0.2, 0.7]; P.glow = k < 0.7 ? k / 0.7 : 1 }
  if (st === 'burst') { const k = cl(1 - o.stT / 0.32); if (k < 0.6) { P.af = [0.3, 2.2]; P.ab = [0.4, 2.0]; P.lf = [0.5, 1.0]; P.lb = [-0.4, 0.9]; P.bob = 12; P.glow = k / 0.6 } else { P.af = [1.9, 0]; P.ab = [-1.9, 0]; P.lf = [0.5, 0.2]; P.lb = [-0.5, 0.2]; P.L = -0.05; P.bob = -4 } }
  if (st === 'ultcast') { P.af = [2.95, 0.1]; P.ab = [2.75, 0.2]; P.L = -0.12; P.glow = 1; P.lf = [0.35, 0.1]; P.lb = [-0.35, 0.1] }
  if (st === 'slash' || st === 'airslash') {
    const dur = st === 'slash' ? 0.26 : 0.22, k = cl(1 - o.stT / dur), up = o.combo === 1; const kw = 0.45;
    if (k < kw) { P.af = up ? [lerp(0.9, 0.1, k / kw), 0.1] : [lerp(1.0, 2.9, k / kw), 0.2]; P.L = -0.05 } else { const q = cl((k - kw) / 0.25); P.af = up ? [lerp(0.1, 2.7, q), 0] : [lerp(2.9, 0.5, q), 0]; P.L = 0.28 }
    P.ab = [-0.6, 0.8]; P.lf = [0.65, 0.3]; P.lb = [-0.55, 0.2]; if (st === 'airslash') { P.lf = [0.8, 1.4]; P.lb = [-0.1, 1.0] }
  }
  if (st === 'dash') { P.L = 0.75; P.lf = [1.1, 0.5]; P.lb = [-0.95, 0.5]; P.af = [1.5, 0]; P.ab = [-1.3, 0.3]; P.bob = 6 }
  if (st === 'recover') { P.L = 0.15; P.lf = [0.5, 0.4]; P.lb = [-0.45, 0.3] }
  if (st === 'parry') { P.af = [2.1, -0.4]; P.ab = [0.2, 1.2]; P.L = -0.08; P.lf = [0.45, 0.3]; P.lb = [-0.45, 0.2] }
  if (st === 'hurt' || st === 'ko') { P.L = -0.42; P.af = [2.3, 0.5]; P.ab = [2.7, 0.3]; P.lf = [0.45, 0.7]; P.lb = [-0.05, 0.4]; P.head = -0.3; P.bob = 0 }
  if (st === 'win') { const j = Math.abs(Math.sin(o.stT * 5)); P.af = [3.05, 0]; P.ab = [bl ? 0.3 : 2.6, bl ? 1.3 : 0.3]; P.bob = -j * 22; P.lf = [0.3, 0.5 * j]; P.lb = [-0.25, 0.5 * j]; P.L = -0.05 }
  if (st === 'ult') P.af = [1.5, 0];
  if (m.pose) m.pose(P, o, G);
  return P;
}

const LIFT = { knight: 22, mage: 62, gun: 36, pyro: 30 };
function crownLift(id, m) { return (m && m.hatLift) || LIFT[id] || 17 }
function crownAt(c, x, y, k, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k, k);
  c.beginPath(); c.moveTo(-26, 0); c.lineTo(-30, -30); c.lineTo(-13, -14); c.lineTo(0, -38); c.lineTo(13, -14); c.lineTo(30, -30); c.lineTo(26, 0); c.closePath();
  c.fillStyle = '#ffcf3f'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
  c.fillStyle = '#ff3b5c'; for (const px of [-14, 0, 14]) { c.beginPath(); c.arc(px, -6, 3.5, 0, 6.28); c.fill() }
  c.restore();
}
function crownOnHead(c, hd, a, lift) { crownAt(c, hd.x + Math.sin(a) * lift, hd.y - Math.cos(a) * lift, 0.85, a) }

function drawStick(c, o, G, opt = {}) {
  const m = o.mod || {}, P = pose(o, G); if (opt.pose) opt.pose(P, o); const col = opt.col || o.col || m.color, dark = opt.dark || o.dark || m.dark || col;
  c.save(); c.translate(opt.sx ?? o.x, opt.sy ?? o.y); if (opt.scale) c.scale(opt.scale, opt.scale); c.scale(o.face, 1);
  if (o.st === 'ko' && opt.koRot != null) { c.translate(0, -8 * opt.koRot); c.rotate(-opt.koRot * Math.PI / 2) }
  if (opt.alpha != null) c.globalAlpha = opt.alpha;
  const hip = { x: 0, y: -70 + P.bob };
  const neck = { x: hip.x + Math.sin(P.L) * 60, y: hip.y - Math.cos(P.L) * 60 }, sh = { x: neck.x - Math.sin(P.L) * 6, y: neck.y + Math.cos(P.L) * 6 };
  const hd = { x: neck.x + Math.sin(P.L + P.head) * 22, y: neck.y - Math.cos(P.L + P.head) * 22 };
  const limb = (o0, [a, b], len) => { const d1 = dir(a), k = { x: o0.x + d1.x * len, y: o0.y + d1.y * len }, d2 = dir(a - b), e = { x: k.x + d2.x * len, y: k.y + d2.y * len }; return [o0, k, e] };
  const arm = (o0, [u, e]) => { const d1 = dir(u), k = { x: o0.x + d1.x * 31, y: o0.y + d1.y * 31 }, d2 = dir(u + e), h = { x: k.x + d2.x * 30, y: k.y + d2.y * 30 }; return [o0, k, h, u + e] };
  const line = (pts, cc, w) => {
    c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < 3; i++) c.lineTo(pts[i].x, pts[i].y); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = NAVY; c.lineWidth = w + 7; c.stroke(); c.strokeStyle = cc; c.lineWidth = w; c.stroke();
  };
  const lb = limb(hip, P.lb, 37), lf = limb(hip, P.lf, 37), ab = arm(sh, P.ab), af = arm(sh, P.af);
  const K = { P, hip, neck, sh, hd, lb, lf, ab, af, dir, col, dark, NAVY, opt };
  if (o.flag || opt.flag) flagCape(c, sh, hip, o.anim || 0, o.flag || opt.flag, o.vx, o.grounded === false);
  if (m.drawBody) m.drawBody(c, o, K, 'back');
  line(ab, dark, 10); line(lb, dark, 11);
  line([hip, { x: (hip.x + neck.x) / 2, y: (hip.y + neck.y) / 2 }, neck], col, 12);
  line(lf, col, 11);
  if (m.drawHeadBack) m.drawHeadBack(c, o, K);
  c.beginPath(); c.arc(hd.x, hd.y, 18, 0, 6.283); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke();
  if (m.drawHeadFront) m.drawHeadFront(c, o, K);
  c.fillStyle = o.st === 'ko' ? NAVY : '#fff';
  if (o.st === 'ko' || o.st === 'hurt') { c.strokeStyle = NAVY; c.lineWidth = 3; for (const ex of [3, 11]) { c.beginPath(); c.moveTo(hd.x + ex - 3, hd.y - 1); c.lineTo(hd.x + ex + 3, hd.y + 5); c.moveTo(hd.x + ex + 3, hd.y - 1); c.lineTo(hd.x + ex - 3, hd.y + 5); c.stroke() } }
  else { c.beginPath(); c.ellipse(hd.x + 5, hd.y + 2, 3, 5, 0, 0, 6.28); c.ellipse(hd.x + 13, hd.y + 2, 3, 5, 0, 0, 6.28); c.fillStyle = m.eyeCol || NAVY; c.fill() }
  if (m.drawBeforeArm && !opt.bare) m.drawBeforeArm(c, o, K);
  line(af, col, 10);
  if (m.drawAfterArm && !opt.bare) m.drawAfterArm(c, o, K);
  if ((o.crown || opt.crown) && !opt.noCrown) crownOnHead(c, hd, P.L + P.head, crownLift(o.id, m));
  if (opt.after) opt.after(c, K);
  c.restore();
}

function flagCape(c, sh, hip, t, fl, vx, air) {
  const sp = cl(Math.abs(vx || 0) / 400), wv = Math.sin(t * 9) * (6 + sp * 10), f2 = 16 + sp * 40 + (air ? 30 : 0);
  const bx = hip.x - 24 - f2, by = hip.y + 48 - sp * 18 - (air ? 30 : 0);
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(sh.x + 6, sh.y - 4); c.quadraticCurveTo(sh.x - 30, sh.y + 20, bx - 14 + wv, by); c.quadraticCurveTo((bx + hip.x) / 2, by + 10, hip.x + 8, by - 6); c.quadraticCurveTo(hip.x + 8, (sh.y + hip.y) / 2, sh.x + 6, sh.y - 4); c.closePath();
  c.save(); c.clip();
  const x0 = bx - 40, x1 = sh.x + 20, y0 = sh.y - 10, y1 = by + 20, h = y1 - y0, st = fl.stripes || ['#ffffff'];
  st.forEach((col, i) => { c.fillStyle = col; c.fillRect(x0, y0 + h * i / st.length, x1 - x0, h / st.length + 1) });
  const cx = (bx + sh.x) / 2 - 4, cy = (sh.y + by) / 2 + 4;
  if (fl.diamond) { c.fillStyle = fl.diamond; c.beginPath(); c.moveTo(cx, cy - 34); c.lineTo(cx + 26, cy); c.lineTo(cx, cy + 34); c.lineTo(cx - 26, cy); c.closePath(); c.fill() }
  if (fl.disc) { c.fillStyle = fl.disc; c.beginPath(); c.arc(cx, cy, 13, 0, 6.283); c.fill() }
  c.restore(); c.lineWidth = 5; c.strokeStyle = NAVY; c.stroke(); c.restore();
}

module.exports = { flagCape, drawStick, pose, crownAt, crownOnHead, crownLift, NAVY, lerp, cl, dir };

},
"app/engines/stickvid/roster.js":function(module,exports,require,__dirname){const NAVY='#0b1028';const lerp=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const F={
 gun:{name:'DUSTY',cls:'THE GUNSLINGER',col:'#f2c879',dark:'#b98c3e',powers:['Six-shot revolver bursts','Ricochet Shot off the walls','HIGH NOON: 6 shots that never miss']},
 ninja:{name:'KAZE',cls:'THE NINJA',col:'#3fd0ff',dark:'#1f8fb8',powers:['Lightning-fast katana combos','Dash Slash + dodges and parries','SHADOW CLONES: 3 clones strike at once']},
 mage:{name:'ARCANIS',cls:'THE MAGE',col:'#b38cff',dark:'#7550c9',powers:['Arcane orbs from long range','Teleports away when cornered','ARCANE STORM: lightning hits everywhere']},
 archer:{name:'ROBYN',cls:'THE ARCHER',col:'#6fdc6f',dark:'#3f9c3f',powers:['Longest range in the tournament','Charged arrow knocks enemies back','ARROW RAIN: the sky turns to arrows']},
 brawler:{name:'KNUX',cls:'THE BRAWLER',col:'#ff4d5e',dark:'#b52a38',powers:['Fastest punches up close','Dodges and launches with an uppercut','FINAL ROUND: a punch flurry + mega punch']},
 knight:{name:'SIR BULWARK',cls:'THE KNIGHT',col:'#c3cde3',dark:'#8590ab',powers:['Shield blocks attacks from the front','Shield Charge rams enemies','FORTRESS: invincible unstoppable charge']},
 pyro:{name:'PYRO',cls:'THE FIRE MAGE',col:'#ff7a2f',dark:'#c4521b',powers:['Fireballs that burn on hit','Flame Burst pushes enemies away','METEOR RAIN: meteors fall from the sky']},
 necro:{name:'HEX',cls:'THE NECROMANCER',col:'#8ff0d0',dark:'#4fae90',powers:['Summons skeletons to fight for him','Drains life from his enemies','ARMY OF THE DEAD: raises a skeleton army']},
};
function pose(id,mode,t){const k=(t%1.2)/1.2;let P={L:0.05,bob:Math.sin(t*4)*2,lf:[0.3,0.25],lb:[-0.25,0.2],af:[0.6,1.0],ab:[0.3,0.8],head:0};
  if(mode==='idle'){if(id==='brawler'){P.af=[0.9,2.2];P.ab=[0.7,2.3];P.bob=Math.sin(t*8)*4;P.lf=[0.4,0.3];P.lb=[-0.35,0.3]}
    if(id==='ninja'){P.af=[0.9,1.2];P.ab=[0.3,1.4]}if(id==='knight'){P.ab=[1.2,0.4];P.af=[0.4,0.6]}if(id==='archer'){P.af=[1.0,0.5];P.ab=[0.3,0.6]}if(id==='mage'||id==='necro'){P.af=[0.7,1.0]}return P}
  // attack showcase
  switch(id){
   case 'gun':P.af=[1.57,0];P.ab=[1.45,0.15];P.L=-0.05+(k<0.08?-0.08:0);P.lf=[0.4,0.15];P.lb=[-0.4,0.15];break;
   case 'ninja':{const q=cl(k/0.35);P.af=k<0.35?[lerp(2.9,0.5,q),0]:[0.5,0.2];P.ab=[-0.6,0.8];P.L=0.25;P.lf=[0.7,0.35];P.lb=[-0.6,0.2];break}
   case 'mage':P.af=[2.5,0.3];P.ab=[1.4,0.3];P.L=-0.08;P.bob=-10+Math.sin(t*4)*6;P.lf=[0.2,0.5];P.lb=[-0.1,0.6];break;
   case 'archer':{const sm=q=>q*q*(3-2*q);let u,e;if(k<0.55){const q=sm(k/0.55);u=lerp(1.5,-1.45,q);e=lerp(0.05,3.0,q)}else if(k<0.8){const q=sm(Math.min(1,(k-0.55)/0.08));u=lerp(-1.45,-1.95,q);e=lerp(3.0,2.25,q)}else{const q=sm((k-0.8)/0.2);u=lerp(-1.95,1.5,q);e=lerp(2.25,0.05,q)}
     P.af=[1.57,0];P.ab=[u,e];P.L=k>=0.55&&k<0.62?-0.06:0;P.lf=[0.45,0.15];P.lb=[-0.45,0.15];break}
   case 'brawler':{const jab=Math.sin(t*14)>0;P.af=jab?[1.57,0]:[0.9,2.2];P.ab=jab?[0.9,2.3]:[1.57,0];P.L=0.18;P.lf=[0.55,0.3];P.lb=[-0.5,0.3];P.bob=Math.sin(t*8)*3;break}
   case 'knight':P.ab=[1.45,0.1];P.af=[2.6,0.4];P.L=0.1;P.lf=[0.5,0.3];P.lb=[-0.45,0.2];break;
   case 'pyro':P.af=[1.57,0];P.ab=[0.3,0.7];P.L=0.15;P.lf=[0.45,0.2];P.lb=[-0.4,0.15];break;
   case 'necro':P.af=[2.7,0.2];P.ab=[2.5,0.3];P.L=-0.1;P.lf=[0.3,0.2];P.lb=[-0.3,0.2];break}
  return P}
function modOf(id){try{return require('./core').mod(id)}catch(e){return null}}
function drawModFighter(c,m,id,x,y,face,scale,mode,t,opt){const Dr=require('./draw');const st=mode==='attack'&&m.showcase?m.showcase:'idle';
  const o={id,mod:m,col:opt.col||m.color,dark:opt.dark||m.dark||m.color,x:0,y:0,face,st,stT:m.showcaseT||0,anim:t,combo:0,s:{},R:Object.assign({},m.RULE||{}),ult:0,grounded:true,vx:0,vy:0,hp:1,maxHp:1};
  if(m.init){try{m.init({r:()=>0.5,fr:()=>0.5,t:0,proj:[],parts:[],fx:[],texts:[],ev:[],banners:[]},o,o)}catch(e){}}
  o.st=st;if(opt.flag)o.flag=opt.flag;c.save();if(opt.alpha!=null)c.globalAlpha=opt.alpha;Dr.drawStick(c,o,{t,r:()=>0.5,fr:()=>0.5},{sx:x,sy:y,scale,col:opt.col,dark:opt.dark,crown:opt.crown});c.restore();
  return {hand:{x:x+face*scale*40,y:y-scale*110},dir:{x:face,y:0}}}
function drawFighter(c,id,x,y,face,scale,mode,t,opt={}){if(!F[id]){const m=modOf(id);if(m)return drawModFighter(c,m,id,x,y,face,scale,mode,t,opt)}const D=F[id]||{col:'#9aa6c2',dark:'#5d6680'},P=pose(id,mode,t),col=opt.col||D.col,dark=opt.dark||D.dark;
  c.save();c.translate(x,y);c.scale(scale*face,scale);if(opt.alpha!=null)c.globalAlpha=opt.alpha;
  const hip={x:0,y:-70+P.bob},dir=a=>({x:Math.sin(a),y:Math.cos(a)});
  const neck={x:hip.x+Math.sin(P.L)*60,y:hip.y-Math.cos(P.L)*60},sh={x:neck.x-Math.sin(P.L)*6,y:neck.y+Math.cos(P.L)*6};
  const hd={x:neck.x+Math.sin(P.L+P.head)*22,y:neck.y-Math.cos(P.L+P.head)*22};
  const limb=(o0,[a,b])=>{const d1=dir(a),k={x:o0.x+d1.x*37,y:o0.y+d1.y*37},d2=dir(a-b);return[o0,k,{x:k.x+d2.x*37,y:k.y+d2.y*37}]};
  const arm=(o0,[u,e])=>{const d1=dir(u),k={x:o0.x+d1.x*31,y:o0.y+d1.y*31},d2=dir(u+e);return[o0,k,{x:k.x+d2.x*30,y:k.y+d2.y*30},u+e]};
  const line=(p,cc,w)=>{c.beginPath();c.moveTo(p[0].x,p[0].y);c.lineTo(p[1].x,p[1].y);c.lineTo(p[2].x,p[2].y);c.lineCap='round';c.lineJoin='round';c.strokeStyle=NAVY;c.lineWidth=w+7;c.stroke();c.strokeStyle=cc;c.lineWidth=w;c.stroke()};
  const blob=(fn,fill,lw=5)=>{c.beginPath();fn();c.fillStyle=fill;c.fill();c.lineWidth=lw;c.strokeStyle=NAVY;c.lineJoin='round';c.stroke()};
  const lb=limb(hip,P.lb),lf=limb(hip,P.lf),ab=arm(sh,P.ab),af=arm(sh,P.af),W=id==='brawler'||id==='knight'?12:10;
  if(opt.flag)require('./draw').flagCape(c,sh,hip,t,opt.flag,0,false);
  if(id==='necro'||id==='mage')blob(()=>{c.moveTo(neck.x-6,neck.y+8);c.lineTo(hip.x-28,hip.y+50);c.quadraticCurveTo(hip.x,hip.y+60,hip.x+28,hip.y+50);c.closePath()},id==='necro'?'#26313a':'#4b2e8a');
  // back arm (+ knight shield / archer bow string hand)
  line(ab,dark,W);
  if(id==='brawler'){const h=ab[2];blob(()=>c.arc(h.x,h.y,14,0,6.28),'#d42a3a')}
  line(lb,dark,W+1);line([hip,{x:(hip.x+neck.x)/2,y:(hip.y+neck.y)/2},neck],col,W+2);line(lf,col,W+1);
  // head
  blob(()=>c.arc(hd.x,hd.y,18,0,6.28),col);
  c.save();c.translate(hd.x,hd.y);c.rotate(P.L+P.head);
  if(id==='gun'){blob(()=>{c.ellipse(0,-12,36,8,0,0,6.28)},'#8a5a2b');blob(()=>{c.moveTo(-16,-14);c.quadraticCurveTo(-18,-38,-6,-36);c.quadraticCurveTo(0,-30,6,-36);c.quadraticCurveTo(18,-38,16,-14);c.closePath()},'#8a5a2b')}
  if(id==='ninja'){c.fillStyle='#ff3b5c';c.fillRect(-18,-9,36,8);c.strokeStyle='#ff3b5c';c.lineWidth=6;c.lineCap='round';for(const q of [0,1]){c.beginPath();c.moveTo(-14,-6);c.quadraticCurveTo(-32,-4+q*8+Math.sin(t*6)*4,-50,6+q*10+Math.sin(t*6+1)*6);c.stroke()}}
  if(id==='mage'){blob(()=>{c.moveTo(-28,-8);c.lineTo(28,-8);c.lineTo(10,-60);c.quadraticCurveTo(-2,-74,-20,-60);c.closePath()},'#4b2e8a');c.fillStyle='#ffcf3f';c.beginPath();c.arc(2,-34,5,0,6.28);c.fill()}
  if(id==='archer'){blob(()=>{c.moveTo(-22,-4);c.quadraticCurveTo(-22,-30,4,-30);c.quadraticCurveTo(26,-28,30,-10);c.lineTo(-22,-4)},'#2f7a3a');c.strokeStyle='#e8433f';c.lineWidth=5;c.beginPath();c.moveTo(-10,-26);c.quadraticCurveTo(-30,-50,-40,-46);c.stroke()}
  if(id==='brawler'){c.fillStyle='#fff';c.fillRect(-18,-12,36,7)}
  if(id==='knight'){blob(()=>{c.arc(0,0,21,Math.PI,0);c.lineTo(21,10);c.lineTo(-21,10);c.closePath()},'#9aa6c2');c.fillStyle=NAVY;c.fillRect(2,-3,18,5);blob(()=>{c.moveTo(-6,-20);c.quadraticCurveTo(-30,-44,-40,-24);c.quadraticCurveTo(-24,-30,-6,-14)},'#e8433f',4)}
  if(id==='pyro'){const f=t*12;for(const [cc,s] of [['#ff5a1f',1],['#ffcf4a',0.62]]){c.beginPath();c.moveTo(-15*s,-8);c.quadraticCurveTo(-20*s,-30*s,-8*s,-42*s-Math.sin(f)*4);c.quadraticCurveTo(-4*s,-30*s,0,-36*s);c.quadraticCurveTo(4*s,-52*s-Math.sin(f+1)*6,10*s,-34*s);c.quadraticCurveTo(14*s,-40*s,18*s,-26*s);c.quadraticCurveTo(20*s,-10,15*s,-8);c.closePath();c.fillStyle=cc;c.fill()}}
  if(id==='necro'){blob(()=>{c.moveTo(-26,14);c.quadraticCurveTo(-30,-34,0,-30);c.quadraticCurveTo(30,-30,26,14);c.quadraticCurveTo(18,-6,0,-8);c.quadraticCurveTo(-14,-8,-26,14)},'#26313a')}
  c.restore();
  // face
  c.fillStyle=id==='gun'||id==='knight'?NAVY:(id==='necro'?'#d6fff3':(id==='ninja'?'#fff':NAVY));
  if(id!=='knight'){c.beginPath();c.ellipse(hd.x+6,hd.y+3,3,4.5,0,0,6.28);c.ellipse(hd.x+14,hd.y+3,3,4.5,0,0,6.28);c.fill()}
  // front weapon
  const h=af[2],a=af[3],d=dir(a);
  const stick=(len,back,colr,w)=>{c.lineCap='round';c.beginPath();c.moveTo(h.x-d.x*back,h.y-d.y*back);c.lineTo(h.x+d.x*len,h.y+d.y*len);c.strokeStyle=NAVY;c.lineWidth=w+6;c.stroke();c.strokeStyle=colr;c.lineWidth=w;c.stroke()};
  if(id==='gun'){c.save();c.translate(h.x,h.y);c.rotate(Math.atan2(d.y,d.x));blob(()=>{c.rect(-4,-8,42,12)},'#9aa6c2',4);blob(()=>{c.rect(-8,-2,14,22)},'#6b3f1d',4);c.restore();
    const h2=ab[2],d2=dir(ab[3]);c.save();c.translate(h2.x,h2.y);c.rotate(Math.atan2(d2.y,d2.x));blob(()=>{c.rect(-4,-8,42,12)},'#7d88a3',4);c.restore()}
  if(id==='ninja'){stick(80,12,'#eef3ff',5);c.beginPath();c.moveTo(h.x+d.y*10,h.y-d.x*10);c.lineTo(h.x-d.y*10,h.y+d.x*10);c.strokeStyle='#ffcf3f';c.lineWidth=6;c.stroke()}
  if(id==='mage'||id==='necro'){stick(60,45,'#b88a52',5);const gx=h.x+d.x*64,gy=h.y+d.y*64;if(id==='mage')blob(()=>c.arc(gx,gy,12,0,6.28),'#e0ccff');else{blob(()=>c.arc(gx,gy,13,0,6.28),'#f2f2e6');c.fillStyle=NAVY;c.beginPath();c.arc(gx-4,gy-2,3,0,6.28);c.arc(gx+4,gy-2,3,0,6.28);c.fill()}}
  if(id==='archer'){const px=-d.y,py=d.x,ka=(t%1.2)/1.2,drawn=mode==='attack'&&ka<0.55;const t1={x:h.x+px*55,y:h.y+py*55},t2={x:h.x-px*55,y:h.y-py*55};
    c.beginPath();c.moveTo(t1.x,t1.y);c.quadraticCurveTo(h.x+d.x*40,h.y+d.y*40,t2.x,t2.y);c.strokeStyle=NAVY;c.lineWidth=11;c.stroke();c.strokeStyle='#8a5a2b';c.lineWidth=6;c.stroke();
    const hb=ab[2],pull=drawn||mode!=='attack';const sp=pull?hb:{x:h.x-d.x*6,y:h.y-d.y*6};
    c.beginPath();c.moveTo(t1.x,t1.y);c.lineTo(sp.x,sp.y);c.lineTo(t2.x,t2.y);c.strokeStyle='#eee';c.lineWidth=2.5;c.stroke();
    if(drawn){const tip={x:h.x+d.x*28,y:h.y+d.y*28};c.beginPath();c.moveTo(hb.x,hb.y);c.lineTo(tip.x,tip.y);c.strokeStyle=NAVY;c.lineWidth=7;c.stroke();c.strokeStyle='#e8d3a8';c.lineWidth=3.5;c.stroke();
      c.beginPath();c.moveTo(tip.x+d.x*14,tip.y+d.y*14);c.lineTo(tip.x+py*7,tip.y-px*7);c.lineTo(tip.x-py*7,tip.y+px*7);c.closePath();c.fillStyle='#cfd7ea';c.fill();c.lineWidth=2;c.strokeStyle=NAVY;c.stroke();
      c.fillStyle='#e8433f';c.save();c.translate(hb.x,hb.y);c.rotate(Math.atan2(d.y,d.x));c.fillRect(2,-6,14,12);c.restore()}}
  if(id==='knight'){stick(75,12,'#eef3ff',6);c.beginPath();c.moveTo(h.x+d.y*12,h.y-d.x*12);c.lineTo(h.x-d.y*12,h.y+d.x*12);c.strokeStyle='#ffcf3f';c.lineWidth=7;c.stroke()}
  line(af,col,W);
  if(id==='brawler')blob(()=>c.arc(h.x,h.y,15,0,6.28),'#ff2a3d');
  if(id==='knight'){const s=ab[2];c.save();c.translate(s.x+8,s.y);blob(()=>{c.moveTo(-6,-38);c.lineTo(30,-38);c.quadraticCurveTo(34,10,12,30);c.quadraticCurveTo(-10,10,-6,-38)},'#3b5bdb',6);c.fillStyle='#ffcf3f';c.fillRect(9,-34,6,56);c.fillRect(-2,-14,30,6);c.restore()}
  if(opt.crown)require('./draw').crownOnHead(c,hd,P.L+P.head,require('./draw').crownLift(id,null));
  c.restore();return {hand:{x:x+face*scale*h.x,y:y+scale*h.y},dir:{x:face*d.x,y:d.y}}}

const GOLD='#ffcf3f';
const ALIAS={sword:'ninja',hex:'necro',dusty:'gun',kaze:'ninja',arcanis:'mage',robyn:'archer',knux:'brawler',bulwark:'knight',gunslinger:'gun'};
const resolve=id=>F[id]?id:(ALIAS[id]||id);
function trophy(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=6;c.strokeStyle=NAVY;c.fillStyle=GOLD;
  c.beginPath();c.moveTo(-50,-80);c.lineTo(50,-80);c.quadraticCurveTo(50,-10,0,10);c.quadraticCurveTo(-50,-10,-50,-80);c.fill();c.stroke();
  for(const sx of [-1,1]){c.beginPath();c.arc(sx*52,-55,20,sx>0?-1.6:1.6-Math.PI,sx>0?1.6:4.7);c.lineWidth=12;c.strokeStyle=NAVY;c.stroke();c.lineWidth=6;c.strokeStyle=GOLD;c.stroke()}
  c.lineWidth=6;c.strokeStyle=NAVY;c.fillRect(-10,8,20,30);c.strokeRect(-10,8,20,30);c.beginPath();c.roundRect(-38,36,76,22,6);c.fill();c.stroke();c.fillStyle='#fff8';c.fillRect(-30,-72,10,50);c.restore()}
function fighterData(id,over={}){const k=resolve(id),M=F[k]?null:modOf(k),D=F[k]||(M?{name:String(M.name).toUpperCase(),cls:String(M.title||'').toUpperCase(),col:M.color,dark:M.dark||M.color,powers:M.powers||['','','']}:null)||{name:String(id).toUpperCase(),cls:'',col:'#9aa6c2',dark:'#5d6680',powers:['','','']};
  return Object.assign({},D,{id:k},over.name?{name:String(over.name).toUpperCase()}:{},over.col?{col:over.col}:{},over.dark?{dark:over.dark}:{},over.cls?{cls:over.cls}:{},over.powers?{powers:over.powers}:{})}
function draw(c,id,x,y,face,scale,mode,t,opt={}){return drawFighter(c,resolve(id),x,y,face,scale,mode,t,opt)}
module.exports={F,ALIAS,resolve,fighterData,pose,drawFighter,draw,trophy,NAVY,GOLD,lerp,cl};

},
"game/src/control.js":function(module,exports,require,__dirname){const C = require('../../app/engines/stickvid/core');
const K = require('../../app/engines/stickvid/kit');

const FREE = ['idle', 'walk', 'run'];

const PLAY = {
  gun: {
    spd: 'mageSpd',
    J: { name: 'Shoot', cd: o => o.ammo <= 0 ? 1 : Math.max(0, o.cdA) / o.R.shotCd, hold: true, go(G, o) {
      if (o.ammo <= 0) { o.rl = o.R.reload; C.pop(G, o.x, o.y - 200, 'RELOAD', '#f2c879', 28); G.ev.push(['reload', G.t]); o.st = 'reload'; o.stT = o.rl; return true }
      if (o.cdA > 0) return false;
      o.rico = false; o.st = 'shoot'; o.stT = 0.22; o.fired = false; o.cdA = o.R.shotCd; o.vx = 0; return true;
    } },
    K: { name: 'Ricochet', cd: o => Math.max(0, o.cdC) / o.R.ricoCd, go(G, o) {
      if (o.cdC > 0 || o.ammo <= 0) return false;
      o.rico = true; o.cdC = o.R.ricoCd; o.st = 'shoot'; o.stT = 0.22; o.fired = false; o.cdA = o.R.shotCd; o.vx = 0; return true;
    } },
    L: { name: 'Kick', cd: o => Math.max(0, o.cdB) / o.R.kickCd, go(G, o) {
      if (o.cdB > 0) return false;
      o.st = 'kick'; o.stT = 0.3; o.fired = false; o.cdB = o.R.kickCd; return true;
    } },
    U(G, o, e) {
      if (e.hidden || e.st === 'ko') return false;
      o.ult = 0; o.st = 'highnoon'; o.stT = 2.6; o.hnT = 0; o.hnShots = 0; G.frz = 2.6; G.frzBy = o; C.banner(G, o, 'HIGH NOON!'); G.ev.push(['ult_gun', G.t]); return true;
    },
    info: o => 'Ammo ' + Math.max(0, o.ammo) + '/' + o.R.ammo
  },
  ninja: {
    spd: 'ninjaSpd', run: true,
    J: { name: 'Katana', cd: o => 0, go(G, o) { o.st = 'slash'; o.stT = 0.26; o.hitDone = false; o.combo = 0; o.vx = 0; return true } },
    airJ(G, o) { if (o.cdB > 0) return false; o.cdB = 1; o.st = 'airslash'; o.stT = 0.22; o.hitDone = false; return true },
    K: { name: 'Dash', cd: o => Math.max(0, o.cdA) / o.R.dashCd, go(G, o) {
      if (o.cdA > 0) return false;
      o.st = 'dash'; o.stT = 0.45; o.hitDone = false; o.cdA = o.R.dashCd; G.ev.push(['dash', G.t]); return true;
    } },
    L: { name: 'Parry', cd: o => Math.max(0, o.cdC) / 0.8, go(G, o) {
      if (o.cdC > 0) return false;
      o.cdC = 0.8; o.st = 'parry'; o.stT = 0.3; o.vx = 0; return true;
    } },
    tick(G, o, e) {
      if (o.st !== 'parry') return;
      for (const f of G.proj) if (f.owner !== o && !f.parried && Math.abs(f.x - o.x) < 95 && Math.sign(o.x - f.x) === Math.sign(f.vx)) f.parried = true;
    },
    U(G, o, e) {
      if (!o.grounded || e.hidden) return false;
      const W = C.W;
      o.ult = 0; o.st = 'ult'; o.stT = 2.5; o.hidden = true; C.burst(G, o.x, o.y - 80, '#1b1f33', 25, 260); G.ev.push(['ult_ninja', G.t]); C.banner(G, o, 'SHADOW CLONES!');
      [[-1, 0.35], [1, 0.8], [-1, 1.25]].forEach(([s, dl]) => { const sx = Math.max(-100, Math.min(W + 100, e.x + s * 380)); o.s.clones.push({ x: sx, y: C.floorY(G, e.x, e.y), dir: -s, t: -dl, hit: false }) });
      return true;
    }
  },
  warrior: {
    spd: 'walkSpd',
    J: { name: 'Combo', cd: o => Math.max(0, o.cdA) / o.R.comboCd, go(G, o) { if (o.cdA > 0) return false; K.startCombo(o, { dur: 0.2 }); return true } },
    K: { name: 'Ki Blast', cd: o => Math.max(0, o.cdC) / o.R.kiCd, go(G, o) {
      if (o.cdC > 0) return false;
      o.st = 'ki'; o.stT = 0.24; o.fired = false; o.cdC = o.R.kiCd; o.s.hand = !o.s.hand; return true;
    } },
    L: { name: 'Spirit Wave', cd: o => Math.max(0, o.s.waveCd) / o.R.waveCd, go(G, o) {
      if (o.s.waveCd > 0) return false;
      o.st = 'wave'; o.stT = 1.0; o.fired = false; o.s.waveCd = o.R.waveCd; G.ev.push(['charge', G.t]); return true;
    } },
    free(G, o, dt) { o.s.waveCd -= dt },
    U(G, o, e) {
      if (!o.grounded || e.hidden || e.st === 'ko') return false;
      const R = o.R, GOLD = '#ffd93b';
      o.ult = 0; o.s.ss = R.ssDur; o.st = 'transform'; o.stT = 0.9; o.vx = 0; C.banner(G, o, 'SUPER FORM!'); G.ev.push(['ult_warrior', G.t]);
      G.fx.push({ k: 'ring', x: o.x, y: o.y - 90, t: 0, dur: .6, col: GOLD, R: 240 }); C.burst(G, o.x, o.y - 90, GOLD, 34, 460); G.shake = Math.min(22, G.shake + 10); return true;
    },
    mul: o => o.s.ss > 0 ? o.R.ssSpd : 1
  },
  pyro: {
    spd: 'mageSpd',
    J: { name: 'Fireball', cd: o => Math.max(0, o.cdA) / o.R.fbCd, hold: true, go(G, o) {
      if (o.cdA > 0) return false;
      o.st = 'cast'; o.stT = 0.34; o.fired = false; o.cdA = o.R.fbCd; o.vx = 0; G.ev.push(['charge', G.t]); return true;
    } },
    K: { name: 'Fire Burst', cd: o => Math.max(0, o.cdB) / o.R.burstCd, go(G, o) {
      if (o.cdB > 0 || !o.grounded) return false;
      o.st = 'burst'; o.stT = 0.32; o.fired = false; o.cdB = o.R.burstCd; G.ev.push(['charge', G.t]); return true;
    } },
    U(G, o, e) {
      if (e.hidden) return false;
      const R = o.R;
      o.ult = 0; o.s.meteorT = R.meteorDur; o.s.meteorNext = 0.5; o.st = 'ultcast'; o.stT = 0.9; o.vx = 0; C.banner(G, o, 'METEOR RAIN!'); G.ev.push(['ult_pyro', G.t]); return true;
    }
  }
};

const fs = require('fs');
const path = require('path');
const PD = path.join(__dirname, 'play');
for (const f of fs.readdirSync(PD).sort()) if (f.endsWith('.js')) { const m = require(path.join(PD, f)); PLAY[m.id] = m }

function attach(G, o, inp) {
  const base = o.mod, P = PLAY[o.id];
  const m = Object.create(base);
  m.react = undefined;
  m.ai = function (G, o, e, dt) {
    if (P.tick) P.tick(G, o, e, dt);
    if (o.st === 'air') {
      if (P.free) P.free(G, o, dt);
      const mx = inp.axis();
      if (mx) o.vx += (mx * spd(o) - o.vx) * Math.min(1, dt * 6);
      if (P.airJ && inp.take('J')) P.airJ(G, o, e);
      return;
    }
    if (!FREE.includes(o.st)) {
      const u = o.ult; if (u >= 1) o.ult = 0.999;
      base.ai(G, o, e, dt);
      if (o.ult === 0.999) o.ult = u;
      return;
    }
    if (P.free) P.free(G, o, dt);
    if (!e.hidden) o.face = Math.sign(e.x - o.x) || o.face;
    if (o.ult >= 1 && inp.take('U') && P.U(G, o, e)) return;
    for (const k of ['J', 'K', 'L']) {
      const mv = P[k];
      if (mv && (inp.take(k) || (mv.hold && inp.held(k))) && mv.go(G, o, e)) return;
    }
    const mx = inp.axis();
    if (inp.take('W') && o.grounded) { C.jump(o, mx * spd(o), -1050); G.ev.push(['jump', G.t]); return }
    if (mx) { o.st = P.run ? 'run' : 'walk'; o.vx = mx * spd(o) } else { o.st = 'idle'; o.vx = 0 }
  };
  function spd(o) { return (o.R[P.spd] || 300) * (P.mul ? P.mul(o) : 1) }
  o.mod = m;
  return P;
}

module.exports = { PLAY, attach };

},
"game/src/view.js":function(module,exports,require,__dirname){const C = require('../../app/engines/stickvid/core');
const D = require('../../app/engines/stickvid/draw');
const { drawStick, NAVY, cl } = D;

const VW = 1000, VH = 1070, AX = 0, AY = 170, GOLD = '#ffcf3f', INK = '#f4f6ff', MUTED = '#aab3dc', PANEL = '#161d42';
const ease = k => 1 - Math.pow(1 - cl(k), 3);
const ALL = G => G.coop ? [...G.team, G.boss] : [G.p, G.n];
const HEROES = G => G.coop ? G.team : [G.p, G.n];

const stars = []; { let s = 12345; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }; for (let i = 0; i < 60; i++) stars.push([r() * 1000, r() * 520, r() * 2 + 0.6, r() * 6]) }

function view(c) {
  function txt(s, x, y, font, col, stroke = 0, al = 'center', sc = NAVY) { c.font = font; c.textAlign = al; c.textBaseline = 'middle'; if (stroke) { c.lineJoin = 'round'; c.lineWidth = stroke; c.strokeStyle = sc; c.strokeText(s, x, y) } c.fillStyle = col; c.fillText(s, x, y) }
  function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r) }
  function fit(s, base, max, fam = 'Bungee', min = 14) { let z = base; c.font = z + 'px ' + fam; while (c.measureText(s).width > max && z > min) { z -= 2; c.font = z + 'px ' + fam } return z }
  const env = { D, txt, AX, AY, C };

  function arena(G, vt) {
    c.save(); c.beginPath(); c.rect(AX, AY, 1000, 820); c.clip();
    const sky = c.createLinearGradient(0, AY, 0, AY + 820); sky.addColorStop(0, '#141a44'); sky.addColorStop(0.7, '#3b2a66'); sky.addColorStop(1, '#6a3a6e'); c.fillStyle = sky; c.fillRect(AX, AY, 1000, 820);
    for (const [x, y, r, p] of stars) { c.globalAlpha = 0.4 + 0.4 * Math.sin(vt * 2 + p); c.fillStyle = '#fff'; c.beginPath(); c.arc(AX + x, AY + y, r, 0, 6.28); c.fill() } c.globalAlpha = 1;
    c.beginPath(); c.arc(AX + 800, AY + 140, 60, 0, 6.28); c.fillStyle = '#f3e6c4'; c.fill();
    c.fillStyle = '#2a2156'; c.beginPath(); c.moveTo(AX, AY + 700); [[0, 560], [120, 470], [230, 560], [360, 430], [500, 560], [640, 480], [760, 560], [880, 450], [1000, 540], [1000, 700]].forEach(([x, y]) => c.lineTo(AX + x, AY + y)); c.fill();
    c.fillStyle = '#1d1844'; c.beginPath(); c.moveTo(AX, AY + 740); [[0, 640], [150, 590], [300, 650], [460, 600], [620, 660], [800, 610], [1000, 650], [1000, 740]].forEach(([x, y]) => c.lineTo(AX + x, AY + y)); c.fill();
    for (const o of ALL(G)) if (!o.dead && o.mod.drawTint) o.mod.drawTint(c, G, o, AX, AY);
    c.fillStyle = '#10152f'; c.fillRect(AX, AY + C.GY, 1000, 90); c.fillStyle = GOLD; c.fillRect(AX, AY + C.GY - 3, 1000, 6);
    c.restore();
  }

  function world(G, vt) {
    const both = ALL(G).filter(o => !o.dead || o.deadT < 1.8);
    c.save(); c.beginPath(); c.rect(AX, AY, 1000, 820); c.clip(); const sh = G.shake;
    c.translate(AX + Math.sin(vt * 90) * sh * 0.6, AY + Math.cos(vt * 77) * sh * 0.6);
    for (const o of both) if (o.mod.drawUnderShadows) o.mod.drawUnderShadows(c, G, o, vt, env);
    for (const o of both) { if (o.hidden) continue; const hgt = C.GY - o.y, sc = o.scale || 1; c.beginPath(); c.ellipse(o.x, C.GY + 4, Math.max(14, 34 - hgt * 0.06) * sc, 7 * sc, 0, 0, 6.28); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill() }
    for (const o of both) if (o.mod.drawBehind) o.mod.drawBehind(c, G, o, vt, D, env);
    for (const o of G.coop ? [G.boss, ...G.team] : [G.n, G.p]) {
      if (o.hidden || (o.dead && o.deadT >= 1.8)) continue;
      const fl = o.flash > 0, kr = o.dead ? cl(o.deadT * 2.5) : o.st === 'ko' ? cl((G.t - (G.koT || G.t)) / 0.5) : null;
      drawStick(c, o, G, { col: fl ? '#ffffff' : undefined, dark: fl ? '#dfe4ff' : undefined, koRot: kr, scale: o.scale, alpha: o.dead ? Math.max(0, 1 - Math.max(0, o.deadT - 1) / 0.8) : undefined });
    }
    for (const f of G.proj) if (f.owner.mod.drawProj) f.owner.mod.drawProj(c, G, f.owner, f, vt);
    for (const o of both) if (o.mod.drawFront) o.mod.drawFront(c, G, o, vt, env);
    for (const f of G.fx) {
      const k = f.t / f.dur; c.save();
      if (f.k === 'flash') { const k2 = 1 - k; c.translate(f.x, f.y); c.scale(f.f, 1); c.fillStyle = `rgba(255,240,170,${k2})`; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = i % 2 ? 12 : 34; c.lineTo(Math.cos(a) * r + 12, Math.sin(a) * r * 0.7) } c.fill() }
      if (f.k === 'tracer') { c.globalAlpha = 1 - k; c.strokeStyle = '#fff3b0'; c.lineWidth = 6; c.shadowColor = '#ffd54a'; c.shadowBlur = 20; c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke() }
      if (f.k === 'ring') { c.globalAlpha = 1 - k; c.beginPath(); c.arc(f.x, f.y, f.R * ease(k), 0, 6.28); c.strokeStyle = f.col; c.lineWidth = 12 * (1 - k) + 2; c.stroke() }
      if (f.k === 'arc') { c.globalAlpha = 1 - k; c.translate(f.x, f.y); c.scale(f.f, 1); const R = f.big ? 95 : 75; c.beginPath(); c.arc(-30, 0, R, -1.3, 1.3); c.arc(-50, 0, R - 6, 1.2, -1.2, true); c.closePath(); c.fillStyle = '#ffffff'; c.shadowColor = f.glow || '#3fd0ff'; c.shadowBlur = 25; c.fill() }
      if (f.k === 'cut') { c.globalAlpha = 1 - k; c.translate(f.x, f.y); c.scale(f.f, 1); const L = (f.big ? 170 : 120) * ease(k * 3); c.beginPath(); c.moveTo(-L, L * 0.55); c.lineTo(L, -L * 0.55); c.strokeStyle = '#ffffff'; c.lineWidth = (f.big ? 14 : 9) * (1 - k); c.shadowColor = f.glow || (f.big ? '#8b5cf6' : '#3fd0ff'); c.shadowBlur = 30; c.lineCap = 'round'; c.stroke() }
      if (f.draw) { const o = f.own || (f.side === 0 ? G.p : G.n); if (o.mod.drawFx) o.mod.drawFx(c, G, o, f, k) }
      c.restore();
    }
    for (const q of G.parts) { c.globalAlpha = Math.min(1, q.t * 3); c.fillStyle = q.col; if (q.line) c.fillRect(q.x - 18, q.y - 2, 36, 4); else { c.beginPath(); c.arc(q.x, q.y, q.s, 0, 6.28); c.fill() } } c.globalAlpha = 1;
    for (const t of G.texts) { c.globalAlpha = Math.min(1, t.t * 2.5); txt(t.txt, t.x, t.y, t.size + 'px Bungee', t.col, 8) } c.globalAlpha = 1;
    const H = HEROES(G);
    for (const [me, tag, col] of G.online ? [[G.me, 'YOU', '#4ade80']] : G.duo ? [[H[0], 'P1', '#4ade80'], [H[1], 'P2', '#38bdf8']] : [[H[0], 'YOU', '#4ade80']]) if (!me.hidden && me.st !== 'ko' && !me.dead) { c.fillStyle = col; c.beginPath(); c.moveTo(me.x - 12, me.y - 236); c.lineTo(me.x + 12, me.y - 236); c.lineTo(me.x, me.y - 220); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = NAVY; c.stroke(); txt(tag, me.x, me.y - 252, '20px Bungee', col, 5) }
    for (const bn of G.banners) {
      const o = bn.own || (bn.side === 0 ? G.p : G.n), sgn = (bn.own ? bn.own.side : bn.side) === 0 ? 1 : -1;
      const k = bn.t, x = k < 0.25 ? (1 - ease(k / 0.25)) * -1100 * sgn : k > 1.3 ? ease((k - 1.3) / 0.3) * 1100 * sgn : 0;
      c.save(); c.translate(500 + x, 330); c.rotate(-0.06); c.fillStyle = o.col; c.fillRect(-560, -70, 1120, 140); c.fillStyle = NAVY; c.fillRect(-560, -70, 1120, 10); c.fillRect(-560, 60, 1120, 10);
      txt(bn.txt, 0, 4, (bn.txt.length > 16 ? 68 : 82) + 'px Bungee', '#fff', 12); c.restore();
    }
    c.restore();
  }

  const disp = [0, 0], dmap = new Map();
  function hpbar(o, x, y, w, h, r, col) {
    if (!dmap.has(o)) dmap.set(o, o.hp);
    dmap.set(o, dmap.get(o) + (o.hp - dmap.get(o)) * Math.min(1, (1 / 60) * 3));
    rr(x, y, w, h, r); c.fillStyle = '#0b1028'; c.fill();
    const fr = o.hp / o.maxHp, dr = dmap.get(o) / o.maxHp;
    if (dr > 0) { rr(x, y, w * dr, h, r); c.fillStyle = '#fff'; c.fill() }
    if (fr > 0) { rr(x, y, w * fr, h, r); c.fillStyle = col || (fr > 0.5 ? '#4ade80' : fr > 0.25 ? '#facc15' : '#f43f5e'); c.fill() }
  }
  let G0 = null;
  function bossCards(G, vt) {
    if (G0 !== G) { dmap.clear(); G0 = G }
    const Bo = G.boss, x = 14, y = 12, w = 420, h = 146;
    rr(x, y, w, h, 20); c.fillStyle = PANEL; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ff3b5c'; c.stroke();
    const ic = { ...Bo, x: 0, y: 0, st: 'idle', face: 1, flash: 0, anim: vt, hidden: false };
    c.save(); rr(x, y, w, h, 20); c.clip(); drawStick(c, ic, G, { sx: x + 56, sy: y + 138, scale: 0.36 }); c.restore();
    rr(x + 104, y + 14, 70, 28, 8); c.fillStyle = '#ff3b5c'; c.fill(); txt('BOSS', x + 139, y + 29, '18px Bungee', '#fff');
    const nm = Bo.name.toUpperCase(); txt(nm, x + 184, y + 29, fit(nm, 26, w - 200) + 'px Bungee', Bo.mod.bannerCol || INK, 6, 'left');
    hpbar(Bo, x + 104, y + 56, w - 122, 34, 10, '#ff3b5c');
    txt(Math.ceil(Bo.hp) + ' / ' + Bo.maxHp, x + 104 + (w - 122) / 2, y + 74, '22px Bungee', '#fff', 5);
    const uy = y + 102, uf = Bo.ult; rr(x + 104, uy, w - 122, 12, 6); c.fillStyle = '#0b1028'; c.fill(); rr(x + 104, uy, Math.max(0.001, (w - 122) * uf), 12, 6); c.fillStyle = GOLD; c.fill();
    txt('ULT: ' + (Bo.ultName || '').toUpperCase(), x + 104, uy + 28, '17px NunitoX', GOLD, 0, 'left');
    G.team.forEach((o, i) => {
      const hx = 448 + i * 274, hw = 264;
      rr(hx, y, hw, h, 20); c.fillStyle = PANEL; c.fill(); c.lineWidth = 4; c.strokeStyle = o.dead ? 'rgba(255,255,255,.15)' : o.col; c.stroke();
      c.save(); if (o.dead) c.globalAlpha = 0.4;
      const ic2 = { ...o, x: 0, y: 0, st: 'idle', face: 1, flash: 0, anim: vt + i, hidden: false };
      c.save(); rr(hx, y, hw, h, 20); c.clip(); drawStick(c, ic2, G, { sx: hx + 40, sy: y + 128, scale: 0.34 }); c.restore();
      const nm2 = o.name.toUpperCase(); txt(nm2, hx + 80, y + 30, fit(nm2, 24, hw - 92) + 'px Bungee', INK, 6, 'left');
      hpbar(o, hx + 80, y + 54, hw - 96, 26, 9);
      txt(o.dead ? 'DOWN' : Math.ceil(o.hp) + ' HP', hx + 80 + (hw - 96) / 2, y + 68, '18px Bungee', o.dead ? '#ff3b5c' : '#fff', 5);
      const uy2 = y + 90, uf2 = o.ult; rr(hx + 80, uy2, hw - 96, 10, 5); c.fillStyle = '#0b1028'; c.fill(); rr(hx + 80, uy2, Math.max(0.001, (hw - 96) * uf2), 10, 5); c.fillStyle = uf2 >= 1 ? (Math.sin(vt * 20) > 0 ? '#fff' : GOLD) : GOLD; c.fill();
      c.restore();
      const mine = G.online ? o === G.me : G.duo || i === 0, lab = G.online ? (o === G.me ? 'YOU' : 'FRIEND') : G.duo ? 'P' + (i + 1) : i === 0 ? 'YOU' : 'CPU';
      txt(lab, hx + 80, y + 124, '17px Bungee', mine ? (o === G.me || (G.duo && i === 0) ? '#4ade80' : '#38bdf8') : MUTED, 4, 'left');
    });
  }
  function cards(G, vt) {
    c.fillStyle = '#0b1028'; c.fillRect(0, 0, VW, AY);
    if (G.coop) return bossCards(G, vt);
    for (const o of [G.p, G.n]) {
      const L = o.side === 0, x = L ? 14 : 506, y = 12, w = 480, h = 146;
      if (!disp[o.side] || G.t < 0.05) disp[o.side] = o.maxHp; disp[o.side] += (o.hp - disp[o.side]) * Math.min(1, (1 / 60) * 3);
      rr(x, y, w, h, 20); c.fillStyle = PANEL; c.fill(); c.lineWidth = 4; c.strokeStyle = o.col; c.stroke();
      const ic = { ...o, x: 0, y: 0, st: 'idle', face: L ? 1 : -1, flash: 0, anim: vt, hidden: false };
      c.save(); rr(x, y, w, h, 20); c.clip(); drawStick(c, ic, G, { sx: L ? x + 52 : x + w - 52, sy: y + 128, scale: 0.42 }); c.restore();
      const tx = L ? x + 100 : x + w - 100, al = L ? 'left' : 'right', nm = o.name.toUpperCase();
      txt(nm, tx, y + 30, fit(nm, 32, 250) + 'px Bungee', INK, 7, al);
      const mine = G.online ? (G.me === G.p) === !!L : !!L; txt(G.online ? (mine ? 'YOU' : 'FRIEND') : G.duo ? (L ? 'P1' : 'P2') : L ? 'YOU' : 'CPU', L ? x + w - 18 : x + 18, y + 30, '22px Bungee', G.online ? (mine ? '#4ade80' : '#38bdf8') : L ? '#4ade80' : G.duo ? '#38bdf8' : '#f43f5e', 5, L ? 'right' : 'left');
      const bx = x + 100, bw = w - 118, by = y + 60, BX = L ? bx : x + 18;
      rr(BX, by, bw, 30, 10); c.fillStyle = '#0b1028'; c.fill();
      const fr = o.hp / o.maxHp, dr = disp[o.side] / o.maxHp;
      const seg = (f1, col) => { if (f1 <= 0) return; const x0 = L ? BX : BX + bw * (1 - f1); rr(x0, by, bw * f1, 30, 10); c.fillStyle = col; c.fill() };
      seg(dr, '#ffffff'); seg(fr, fr > 0.5 ? '#4ade80' : fr > 0.25 ? '#facc15' : '#f43f5e');
      txt(Math.ceil(o.hp) + ' HP', BX + bw / 2, by + 16, '22px Bungee', '#fff', 5);
      const uy = by + 42, uf = o.ult; rr(BX, uy, bw, 12, 6); c.fillStyle = '#0b1028'; c.fill();
      rr(L ? BX : BX + bw * (1 - uf), uy, Math.max(0.001, bw * uf), 12, 6); c.fillStyle = uf >= 1 ? (Math.sin(vt * 20) > 0 ? '#fff' : GOLD) : GOLD; c.fill();
      txt('ULT: ' + o.ultName.toUpperCase() + (uf >= 1 ? ' READY!' : ''), L ? BX : BX + bw, uy + 30, '19px NunitoX', GOLD, 0, al);
    }
  }

  function btns(o, P, keys, x0, w, gap, by, bh, vt) {
    const list = [[keys[0], P.J], [keys[1], P.K], [keys[2], P.L], [keys[3], { name: o.ultName, cd: () => 1 - o.ult, ult: true }]].filter(m => m[1]);
    list.forEach(([key, mv], i) => {
      const x = x0 + i * (w + gap), cd = cl(mv.cd(o)), ready = cd <= 0;
      c.save(); rr(x, by, w, bh, 12); c.clip(); c.fillStyle = PANEL; c.fill();
      if (!ready) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, by, w * cd, bh) }
      const kf = (key.length > 1 ? 15 : 22) + 'px Bungee'; c.font = kf; const kx = x + 12 + c.measureText(key).width + 10;
      txt(key, x + 12, by + bh / 2, kf, ready ? GOLD : MUTED, 0, 'left');
      txt(mv.name, kx, by + bh / 2, fit(mv.name, 21, x + w - 8 - kx, 'NunitoX', 10) + 'px NunitoX', ready ? INK : MUTED, 0, 'left');
      c.restore();
      c.lineWidth = 3; c.strokeStyle = ready ? (mv.ult ? (Math.sin(vt * 14) > 0 ? '#fff' : GOLD) : o.col) : 'rgba(255,255,255,.15)'; rr(x, by, w, bh, 12); c.stroke();
    });
  }

  function moves(G, P, vt, P2) {
    const y = AY + 820, o = G.me || G.p, H = HEROES(G);
    c.fillStyle = '#0b1028'; c.fillRect(0, y, VW, VH - y);
    if (P2) {
      btns(H[0], P, ['J', 'K', 'L', 'SPC'], 14, 112, 8, y + 6, 44, vt);
      btns(H[1], P2, ['1', '2', '3', '0'], 506, 112, 8, y + 6, 44, vt);
      for (const [q, PP, hint, x, al] of [[H[0], P, 'A/D move · W jump', 14, 'left'], [H[1], P2, 'Arrows move · Up jump · numpad 1 2 3 0', VW - 14, 'right']]) {
        const info = PP.info ? PP.info(q) : '', s = info || hint;
        txt(s, x, y + 66, fit(s, 16, 470, info ? 'Bungee' : 'NunitoX') + 'px ' + (info ? 'Bungee' : 'NunitoX'), info ? GOLD : MUTED, 0, al);
      }
      return;
    }
    const w = 172, gap = 12, x0 = 14;
    btns(o, P, ['J', 'K', 'L', 'SPACE'], x0, w, gap, y + 14, 52, vt);
    const info = P.info ? P.info(o) : '', hx = x0 + 4 * (w + gap) + 6, hw = VW - 14 - hx;
    if (info) { txt(info, VW - 14, y + 28, fit(info, 20, hw, 'Bungee') + 'px Bungee', GOLD, 0, 'right'); txt('A/D move · W jump', VW - 14, y + 54, fit('A/D move · W jump', 17, hw, 'NunitoX') + 'px NunitoX', MUTED, 0, 'right') }
    else txt('A/D move · W jump', VW - 14, y + 40, fit('A/D move · W jump', 18, hw, 'NunitoX') + 'px NunitoX', MUTED, 0, 'right');
  }

  function center(lines, a = 1) {
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(8,12,32,.55)'; c.fillRect(AX, AY, 1000, 820);
    for (const [s, y, size, col, font] of lines) txt(s, 500, AY + y, fit(s, size, 920, font || 'Bungee') + 'px ' + (font || 'Bungee'), col, font ? 6 : 14);
    c.restore();
  }

  function frame(G, P, vt, overlay, P2) {
    c.fillStyle = '#0b1028'; c.fillRect(0, 0, VW, VH);
    arena(G, vt); world(G, vt); cards(G, vt); moves(G, P, vt, P2);
    if (overlay) overlay(center, txt);
  }

  return { frame, txt };
}

module.exports = { view, VW, VH, AY, GOLD, INK, MUTED };

},
"game/src/audio.js":function(module,exports,require,__dirname){let A = null, out = null, noiseBuf = null;

function init() {
  if (A) { if (A.state === 'suspended') A.resume(); return }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  A = new AC(); out = A.createGain(); out.gain.value = 0.5; out.connect(A.destination);
  noiseBuf = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur) }

function noise(dur, lo, hi, peak, a = 0.004) {
  const t = A.currentTime, s = A.createBufferSource(); s.buffer = noiseBuf;
  const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = Math.sqrt(lo * hi); f.Q.value = Math.max(0.3, Math.sqrt(lo * hi) / (hi - lo));
  const g = A.createGain(); env(g, t, a, peak, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
}

function tone(f0, f1, dur, peak, type = 'sine', a = 0.005, delay = 0) {
  const t = A.currentTime + delay, o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = A.createGain(); env(g, t, a, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}

const boom = (p = 0.6, d = 0.35) => { tone(140, 40, d, p); noise(d * 0.6, 60, 600, p * 0.5) };
const whoosh = (p = 0.25) => noise(0.16, 500, 3000, p, 0.04);

const SFX = {
  hit(v) { const k = Math.min(1, (v || 3) / 10); noise(0.09, 300, 2500, 0.25 + k * 0.35); tone(220, 70, 0.12 + k * 0.1, 0.25 + k * 0.4) },
  ko() { boom(1, 0.9); noise(0.8, 80, 900, 0.5, 0.01); tone(330, 110, 0.7, 0.25, 'sawtooth') },
  jump() { tone(260, 520, 0.12, 0.12, 'triangle') },
  shot() { noise(0.07, 800, 5000, 0.35, 0.001); tone(900, 200, 0.06, 0.15, 'square') },
  rico() { SFX.shot(); tone(2400, 1800, 0.18, 0.08, 'sine', 0.005, 0.03) },
  ping() { tone(3000, 2500, 0.15, 0.1) },
  reload() { tone(700, 650, 0.04, 0.15, 'square'); tone(900, 850, 0.04, 0.15, 'square', 0.001, 0.12) },
  reloaded() { tone(1200, 1100, 0.05, 0.15, 'square') },
  charge() { tone(200, 700, 0.3, 0.12, 'triangle', 0.05) },
  fireball() { noise(0.35, 200, 1500, 0.3, 0.03) },
  fbhit() { boom(0.5, 0.3) },
  burst() { boom(0.7, 0.4); noise(0.4, 300, 2500, 0.3) },
  boom() { boom(0.6, 0.45) },
  meteor() { tone(1200, 300, 0.5, 0.06, 'sine', 0.2) },
  slash() { whoosh(0.3) }, swing() { whoosh(0.25) }, dash() { noise(0.25, 800, 4000, 0.3, 0.02) },
  finisher() { whoosh(0.5); boom(0.6, 0.3) }, poof() { noise(0.3, 200, 1200, 0.25, 0.02) }, clone() { whoosh(0.2) },
  parry() { tone(2200, 2000, 0.25, 0.25, 'triangle'); noise(0.05, 2000, 6000, 0.3) },
  ki() { tone(500, 1400, 0.15, 0.15, 'sawtooth', 0.01) },
  wave(v) { noise(0.8, 200, 3000, 0.45, 0.05); tone(120, 60, 0.8, 0.4, 'sawtooth') },
  blink() { tone(1500, 400, 0.12, 0.12) },
  fight() { tone(220, 220, 0.25, 0.25, 'square'); tone(330, 330, 0.5, 0.25, 'square', 0.005, 0.18); boom(0.5) },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.35, 0.18, 'square', 0.005, i * 0.13)) },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, 0.4, 0.16, 'triangle', 0.005, i * 0.18)) },
  tick() { tone(900, 900, 0.05, 0.1, 'square') }
};

function play(name, v) {
  if (!A) return;
  if (SFX[name]) return SFX[name](v);
  if (name.startsWith('ult_')) { boom(0.7, 0.6); tone(110, 440, 0.6, 0.2, 'sawtooth', 0.05); return }
  whoosh(0.15);
}

module.exports = { init, play };

},
"game/src/net.js":function(module,exports,require,__dirname){const PREFIX = 'stickduel-3amdb-';
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const KEYS = ['left', 'right', 'W', 'J', 'K', 'L', 'U'];
const DELAY = 8, BUF = 30, WIN = 40;

const N = { peer: null, conn: null, fast: null, host: false, code: '', status: 'idle', err: '', peerPick: null, onMsg: null, onChange: null };

function code4() { let s = ''; for (let i = 0; i < 4; i++) s += ABC[Math.floor(Math.random() * ABC.length)]; return s }
function changed() { if (N.onChange) N.onChange() }
function hasLib() { return typeof window !== 'undefined' && typeof window.Peer === 'function' }

function wireFast(conn) {
  N.fast = conn;
  conn.on('data', m => { if (N.onMsg) N.onMsg(m) });
  conn.on('close', () => { if (N.fast === conn) N.fast = null });
  conn.on('error', () => { });
}

function wire(conn) {
  N.conn = conn;
  conn.on('open', () => { N.status = 'connected'; N.err = ''; changed() });
  conn.on('data', m => { if (N.onMsg) N.onMsg(m) });
  conn.on('close', () => { if (N.conn === conn) { N.conn = null; N.status = 'lost'; N.err = 'Your friend left the room.'; changed() } });
  conn.on('error', () => { });
}

function reset() {
  try { if (N.conn) N.conn.close() } catch (e) { }
  try { if (N.fast) N.fast.close() } catch (e) { }
  try { if (N.peer) N.peer.destroy() } catch (e) { }
  Object.assign(N, { peer: null, conn: null, fast: null, host: false, code: '', status: 'idle', err: '', peerPick: null });
}

function create(tries = 0) {
  if (!hasLib()) { N.status = 'error'; N.err = 'Could not load the online library. Check your internet.'; return changed() }
  reset();
  N.host = true; N.code = code4(); N.status = 'opening'; changed();
  const p = N.peer = new window.Peer(PREFIX + N.code);
  p.on('open', () => { N.status = 'waiting'; changed() });
  p.on('connection', conn => {
    if (conn.label === 'in') { if (!N.fast || !N.fast.open) wireFast(conn); return }
    if (N.conn && N.conn.open) { conn.on('open', () => { conn.send({ t: 'full' }); setTimeout(() => conn.close(), 300) }); return }
    wire(conn);
  });
  p.on('error', e => {
    if (e.type === 'unavailable-id' && tries < 5) return create(tries + 1);
    N.status = 'error'; N.err = 'Connection error (' + (e.type || 'unknown') + ').'; changed();
  });
  p.on('disconnected', () => { try { p.reconnect() } catch (e) { } });
}

function join(code) {
  if (!hasLib()) { N.status = 'error'; N.err = 'Could not load the online library. Check your internet.'; return changed() }
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) { N.err = 'The room code has 4 characters.'; return changed() }
  reset();
  N.host = false; N.code = code; N.status = 'joining'; changed();
  const p = N.peer = new window.Peer();
  p.on('open', () => { wire(p.connect(PREFIX + code, { reliable: true, label: 'ctl' })); wireFast(p.connect(PREFIX + code, { reliable: false, serialization: 'json', label: 'in' })) });
  p.on('error', e => {
    N.status = 'error';
    N.err = e.type === 'peer-unavailable' ? 'Room ' + code + ' not found. Check the code with your friend.' : 'Connection error (' + (e.type || 'unknown') + ').';
    changed();
  });
  setTimeout(() => { if (N.status === 'joining') { N.status = 'error'; N.err = 'Could not reach room ' + code + '. Try again.'; changed() } }, 15000);
}

function send(m) { if (N.conn && N.conn.open) N.conn.send(m) }
function sendFast(m) { if (N.fast && N.fast.open) N.fast.send(m); else send(m) }
const online = () => N.status === 'connected';

function mkNetInp() {
  const st = { down: {}, buf: {}, tick: 0 };
  return {
    down: st.down,
    axis: () => (st.down.right ? 1 : 0) - (st.down.left ? 1 : 0),
    held: k => !!st.down[k],
    take(k) { if (st.buf[k] != null && st.tick - st.buf[k] <= BUF) { st.buf[k] = null; return true } return false },
    clear() { for (const k in st.buf) st.buf[k] = null },
    apply(tick, d, p) { st.tick = tick; KEYS.forEach((k, i) => { st.down[k] = !!((d >> i) & 1); if ((p >> i) & 1) st.buf[k] = tick }) }
  };
}

function lockstep() {
  const L = { tick: 0, loc: {}, rem: {}, hashes: {}, desync: false, stall: 0, sampled: DELAY - 1, presses: {}, remAt: 0, remMax: DELAY - 1, dirty: false };
  for (let k = 0; k < DELAY; k++) { L.loc[k] = [0, 0]; L.rem[k] = [0, 0] }
  return L;
}

function sample(L, raw) {
  let d = 0, p = 0;
  KEYS.forEach((k, i) => { if (raw.down[k]) d |= 1 << i; if (L.presses[k]) p |= 1 << i });
  L.presses = {};
  const k = ++L.sampled;
  L.loc[k] = [d, p]; L.dirty = true;
}

function packet(L) {
  const l = [];
  for (let k = Math.max(0, L.sampled - WIN + 1); k <= L.sampled; k++) if (L.loc[k]) l.push([k, L.loc[k][0], L.loc[k][1]]);
  return { t: 'in', at: L.tick, l };
}

function receive(L, m) {
  for (const [k, d, p] of m.l) if (k >= L.tick && !L.rem[k]) L.rem[k] = [d, p];
  while (L.rem[L.remMax + 1]) L.remMax++;
  if (m.at > L.remAt) L.remAt = m.at;
}

function pace(L) {
  const adv = L.tick - L.remAt;
  return adv > 2 ? Math.max(0.7, 1 - (adv - 2) * 0.05) : adv < -2 ? Math.min(1.3, 1 + (-adv - 2) * 0.05) : 1;
}

function hashOf(G) {
  const r = v => Math.round(v * 10);
  return (G.team ? [...G.team, G.boss] : [G.p, G.n]).map(o => [r(o.x), r(o.y), r(o.hp), o.st].join(':')).join('|') + '|' + G.proj.length;
}

module.exports = { N, KEYS, DELAY, create, join, reset, send, sendFast, online, mkNetInp, lockstep, sample, packet, receive, pace, hashOf };

},
"app/engines/stickvid/boss.js":function(module,exports,require,__dirname){const fs = require('fs');
const path = require('path');
const C = require('./core');

const SCALE = 1.6, REACH_H = 22;
const ALIVE = o => !o.dead;

const BOSSES = {};
for (const f of fs.readdirSync(path.join(__dirname, 'bosses'))) if (f.endsWith('.js')) { const m = require(path.join(__dirname, 'bosses', f)); BOSSES[m.id] = m }

function rule(m, params) {
  const r = JSON.parse(JSON.stringify(m.RULE || {}));
  for (const [k, v] of Object.entries(m.RULE || {})) if (typeof v === 'function') r[k] = v;
  if (params) for (const k of Object.keys(params)) if (typeof r[k] !== 'function') r[k] = params[k];
  return r;
}

function mkBoss(cfg, opt, n) {
  const m = BOSSES[cfg.id];
  if (!m) throw new Error('Boss desconhecido: ' + cfg.id + ' (existem: ' + Object.keys(BOSSES).join(', ') + ')');
  const R = rule(m, cfg.params), k = opt.hpMul || (1 + 1.15 * (n - 1)), hp = Math.round((R.hp || 200) * k);
  return {
    id: m.id, mod: m, R, side: 1, name: cfg.name || m.name, col: cfg.color || m.color, dark: m.dark || m.color, ultName: m.ultName, dmgMul: opt.diff || 1, key: 'boss',
    crown: false, flag: null, x: 780, y: C.GY, vx: 0, vy: 0, face: -1, hp, maxHp: hp, st: 'idle', stT: 0, anim: 0, cdA: 1, cdB: 2.5, cdC: 2, ult: 0, flash: 0, combo: 0,
    hitDone: false, fired: false, grounded: true, hidden: false, s: {}, boss: true, scale: SCALE
  };
}

function list() {
  return Object.fromEntries(Object.values(BOSSES).map(m => [m.id, { name: m.name, color: m.color, ultName: m.ultName, emoji: m.emoji || '', powers: m.powers || [] }]));
}

function makeBoss(seed, team, bossCfg, opt = {}) {
  C.setArena(null);
  const n = team.length, xs = n === 2 ? [170, 310] : [130, 240, 350];
  const heroes = team.map((cfg, i) => Object.assign(C.mk(cfg, xs[i], 1, 0), { slot: i, dead: false, deadT: 0, dealt: 0 }));
  const boss = mkBoss(bossCfg, opt, n);
  const G = {
    p: heroes[0], n: boss, team: heroes, boss, t: 0, proj: [], parts: [], texts: [], fx: [], banners: [], shake: 0, over: false, win: null, teamWon: false,
    ev: [], frz: 0, frzBy: null, r: C.rng(seed), fr: C.rng(seed * 31 + 7), W: C.W, H: C.H, GY: C.GY, bossMode: true, cleave: opt.cleave || 0,
    retarget: 0, cur: null
  };
  for (const h of heroes) h.foe = boss;
  boss.foe = heroes[0];
  for (const h of heroes) if (h.mod.init) h.mod.init(G, h, boss);
  if (boss.mod.init) boss.mod.init(G, boss, boss.foe);
  return G;
}

function frozen(G, o) {
  if (!(G.frz > 0) || !G.frzBy || G.frzBy === o) return false;
  if (G.frzBy.boss) return !o.boss;
  return o.boss;
}

function finish(G, teamWon) {
  G.over = true; G.teamWon = teamWon; G.koT = G.t; G.ev.push(['ko', G.t]);
  G.win = teamWon ? G.team.filter(ALIVE).sort((a, b) => b.hp - a.hp)[0] : G.boss;
}

const origHurt = C.hurt;
function bossHurt(G, o, amt, dir, kbx, kby, col, src) {
  if (!G || !G.bossMode) return origHurt.apply(this, arguments);
  if (G.over || o.hidden || o.dead) return 0;
  if (src && src !== o && src.dmgMul && src.dmgMul !== 1) amt = Math.max(1, Math.round(amt * src.dmgMul));
  if (o.mod.incoming) { amt = o.mod.incoming(G, o, amt, src, { dir, kbx, kby, col }); if (!(amt > 0)) return 0 }
  o.hp = Math.max(0, o.hp - amt);
  if (!o.boss) o.flash = .12; else if (!(o.flashT > G.t) || amt >= 6) { o.flash = .07; o.flashT = G.t + 0.35 }
  const big = o.boss ? SCALE : 1;
  G.shake = Math.min(16, G.shake + amt * (o.boss ? 0.6 : 1.1));
  C.pop(G, o.x, o.y - 185 * big, '-' + (Number.isInteger(amt) ? amt : (Math.round(amt * 10) / 10)), '#fff', amt >= 7 ? 44 : 36);
  C.burst(G, o.x, o.y - 90 * big, col || o.col, 12 + amt, 260);
  G.ev.push(['hit', G.t, amt]);
  if (src && !src.boss && o.boss) src.dealt = (src.dealt || 0) + amt;
  const armor = o.st === 'ult' || (o.mod.superArmor && o.mod.superArmor(G, o));
  if (!armor) {
    if (o.boss) { if (amt >= 9) { o.st = 'hurt'; o.stT = 0.18; o.vx = dir * kbx * 0.3; o.face = -dir } }
    else { o.st = 'hurt'; o.stT = amt >= 7 ? 0.34 : 0.22; o.vx = dir * kbx; o.face = -dir; if (kby) { o.vy = -kby; o.grounded = false; o.y -= 1 } }
  }
  if (src && src !== o && src.mod.onDealt) src.mod.onDealt(G, src, o, amt);
  if (o.hp <= 0) {
    o.st = 'ko'; o.vx = (dir || 1) * 520; o.vy = -620; o.grounded = false; o.y -= 1; C.burst(G, o.x, o.y - 90, o.col, 50, 420);
    if (o.boss) { G.shake = 24; finish(G, true) }
    else {
      o.dead = true; o.deadT = 0; G.shake = Math.min(20, G.shake + 10); G.ev.push(['down', G.t]);
      C.pop(G, o.x, o.y - 230, o.name.toUpperCase() + ' IS DOWN!', '#ff3b5c', 40);
      if (G.frzBy === o) { G.frz = 0; G.frzBy = null }
      if (!G.team.some(ALIVE)) finish(G, false); else if (G.boss.foe === o) retarget(G, true);
    }
  }
  if (src && src.boss && !o.boss && !G.cleaving && G.cleave > 0 && !G.over) {
    G.cleaving = true;
    for (const h of G.team) if (h !== o && !h.dead && !h.hidden && Math.abs(h.x - o.x) < 110 && Math.abs(h.y - o.y) < 150) bossHurt.call(this, G, h, Math.max(1, Math.round(amt * G.cleave / (src.dmgMul || 1))), Math.sign(h.x - src.x) || dir, kbx, kby, col, src);
    G.cleaving = false;
  }
  return amt;
}
C.hurt = bossHurt;

function retarget(G, force) {
  const b = G.boss, live = G.team.filter(h => !h.dead && !h.hidden);
  if (!live.length) return;
  if (!force && b.foe && !b.foe.dead && !b.foe.hidden && G.retarget > 0) return;
  let best = null, bs = 1e9;
  for (const h of live) { const s = Math.abs(h.x - b.x) + G.r() * 160 + (h === b.foe ? -60 : 0); if (s < bs) { bs = s; best = h } }
  b.foe = best; G.n = b; G.p = best; G.retarget = 2.2 + G.r() * 1.5;
}

function tag(G, o, f0, b0) {
  for (let i = f0; i < G.fx.length; i++) if (!G.fx[i].own) G.fx[i].own = o;
  for (let i = b0; i < G.banners.length; i++) if (!G.banners[i].own) G.banners[i].own = o;
}

function act(G, o, e, reach, fn) {
  const f0 = G.fx.length, b0 = G.banners.length, s = Math.sign(e.x - o.x) || o.face, d = -s * reach;
  e.x += d; const prev = G.cur; G.cur = o;
  try { fn() } finally { e.x -= d; G.cur = prev }
  tag(G, o, f0, b0);
}

function step(G) {
  const dt = C.DT, B = G.boss, all = [...G.team, B]; G.t += dt;
  for (const o of all) { o.cdA -= dt; o.cdB -= dt; o.cdC -= dt }
  if (G.frz > 0) G.frz -= dt;
  G.retarget -= dt;
  if (!G.over) {
    retarget(G, false);
    for (const o of all) {
      if (o.dead) continue;
      if (frozen(G, o)) { if (o.st !== 'hurt' && o.st !== 'ko') { o.vx = 0; if (o.grounded && o.st !== 'air') o.st = 'idle' } continue }
      act(G, o, o.foe, o.boss ? 0 : REACH_H, () => o.mod.ai(G, o, o.foe, dt));
    }
  } else for (const o of all) if (o === G.win || (G.teamWon && !o.boss && !o.dead)) { if (o.grounded && o.st !== 'ult') { if (o.st !== 'win') { o.st = 'win'; o.stT = 0; o.hidden = false } o.vx = 0 } }
  for (const o of all) { C.phys(G, o, dt); if (o.dead) o.deadT += dt }
  const live = G.team.filter(h => !h.dead && !h.hidden && h.grounded);
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j], dx = b.x - a.x; if (Math.abs(dx) < 46) { const p = (46 - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1); a.x -= p * 0.5; b.x += p * 0.5 } }
  for (const f of G.proj) {
    const own = f.owner, tg = own.foe;
    f.x += f.vx * dt; f.t += dt;
    const f0 = G.fx.length, b0 = G.banners.length;
    if (own.mod.projTrail) own.mod.projTrail(G, own, f);
    tag(G, own, f0, b0);
    if (!tg || tg.dead) { if (f.x < -80 || f.x > C.W + 80) f.dead = true; continue }
    const toward = Math.sign(f.vx) === Math.sign(tg.x - f.x), dist = Math.abs(tg.x - f.x), top = tg.boss ? (f.top || 160) * SCALE : (f.top || 160), hr = f.hitR + (tg.boss ? 16 : 0);
    if (!G.over && toward && dist < (f.react || 0) && !f.checked && !(G.frz > 0)) { f.checked = true; if (tg.mod.react) tg.mod.react(G, tg, f) }
    if (f.parried && dist < 60) { f.dead = true; if (tg.mod.onParry) tg.mod.onParry(G, tg, f); continue }
    if (!G.over && !tg.hidden && dist < hr && f.y > tg.y - top && f.y < tg.y) {
      if (tg.mod.blockProj && tg.mod.blockProj(G, tg, f)) { f.dead = true; continue }
      f.dead = true; const g0 = G.fx.length, h0 = G.banners.length; G.cur = own; own.mod.projHit(G, own, tg, f); G.cur = null; tag(G, own, g0, h0); continue;
    }
    if (own.mod.projWall) own.mod.projWall(G, own, f);
    else if (f.x < 0 || f.x > C.W) f.dead = true;
  }
  G.proj = G.proj.filter(f => !f.dead);
  for (const o of all) if (!o.dead && o.mod.update) act(G, o, o.foe, o.boss ? 0 : REACH_H, () => o.mod.update(G, o, o.foe, dt));
  if (!G.over) for (const o of all) {
    if (o.dead || frozen(G, o)) continue;
    if (o.mod.canCharge && !o.mod.canCharge(G, o)) continue;
    o.ult = Math.min(1, o.ult + dt / (o.R.ultTime || 15));
  }
}

function simulate(seed, team, boss, opt = {}, maxT = 200) {
  const G = makeBoss(seed, team, boss, opt);
  let lc = 0, lead = null;
  while (!G.over && G.t < maxT) {
    step(G); G.parts.length = 0; G.texts.length = 0; G.fx.length = 0; G.banners.length = 0;
    const tf = G.team.reduce((a, h) => a + h.hp, 0) / G.team.reduce((a, h) => a + h.maxHp, 0), bf = G.boss.hp / G.boss.maxHp;
    const l = tf > bf ? 't' : 'b'; if (l !== lead) { lc++; lead = l }
  }
  const alive = G.team.filter(ALIVE);
  return { seed, over: G.over, teamWon: G.teamWon, alive: alive.length, teamHp: alive.reduce((a, h) => a + h.hp, 0), bossHp: G.boss.hp, bossMax: G.boss.maxHp, t: G.t, swaps: lc };
}

function stats(team, boss, opt = {}, n = 120) {
  let won = 0, done = 0; const ts = [];
  for (let i = 1; i <= n; i++) { const r = simulate(i * 7919 + 13, team, boss, opt); if (r.over) { done++; ts.push(r.t); if (r.teamWon) won++ } }
  ts.sort((a, b) => a - b);
  return { winTeam: done ? won / done : 0, median: ts.length ? ts[ts.length >> 1] : 200, finished: done / n };
}

function balanceDiff(team, boss, opt, target, n) {
  let lo = Math.log(0.25), hi = Math.log(6), best = null;
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2, diff = Math.exp(mid), s = stats(team, boss, Object.assign({}, opt, { diff }), n);
    if (!best || Math.abs(s.winTeam - target) < Math.abs(best.stats.winTeam - target)) best = { diff, stats: s };
    if (Math.abs(s.winTeam - target) <= 0.03) break;
    if (s.winTeam > target) lo = mid; else hi = mid;
  }
  return best;
}

function balance(team, boss, opt = {}) {
  const target = opt.targetWin == null ? 0.5 : opt.targetWin, n = opt.n || 80, want = opt.wantT || 55;
  let hpMul = opt.hpMul || (1 + 1.15 * (team.length - 1)), best = balanceDiff(team, boss, { hpMul }, target, n);
  for (let k = 0; k < 2 && Math.abs(best.stats.median - want) > 6; k++) {
    hpMul = Math.max(1, Math.min(8, hpMul * want / best.stats.median));
    best = balanceDiff(team, boss, { hpMul }, target, n);
  }
  return { diff: +best.diff.toFixed(4), hpMul: +hpMul.toFixed(3), stats: best.stats };
}

function pick(job) {
  const n = job.tries || 800, lo = job.minT || 48, hi = job.maxT || 62, opt = { diff: job.diff || 1, hpMul: job.hpMul };
  let best = null, bs = Infinity, s = (job.base || 1) >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return 1 + (s % 99991) };
  for (let i = 0; i < n; i++) {
    const seed = next(), r = simulate(seed, job.team, job.boss, opt);
    if (!r.over) continue;
    if (job.forced === 'team' && !r.teamWon) continue;
    if (job.forced === 'boss' && r.teamWon) continue;
    let sc = 0;
    if (r.t < lo || r.t > hi) sc += 1000 + Math.min(Math.abs(r.t - lo), Math.abs(r.t - hi)) * 10;
    sc += r.teamWon ? (r.alive - 1) * 40 + r.teamHp / 4 : r.bossHp / r.bossMax * 200;
    sc -= r.swaps * 2;
    if (sc < bs) { bs = sc; best = r }
  }
  return best;
}

module.exports = { SCALE, BOSSES, list, makeBoss, step, simulate, stats, balance, pick, frozen };

if (require.main === module) {
  const fs = require('fs');
  const [cmd, file] = process.argv.slice(2);
  const job = file ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const opt = { diff: job.diff, hpMul: job.hpMul };
  let res;
  if (cmd === 'list') res = list();
  else if (cmd === 'sim') res = simulate(job.seed, job.team, job.boss, opt);
  else if (cmd === 'stats') res = stats(job.team, job.boss, opt, job.n || 120);
  else if (cmd === 'balance') res = balance(job.team, job.boss, { targetWin: job.targetWin, n: job.n, hpMul: job.hpMul, wantT: job.wantT });
  else if (cmd === 'pick') res = pick(job);
  else { console.error('usage: node boss.js sim|stats|balance|pick job.json'); process.exit(2) }
  process.stdout.write(JSON.stringify(res));
}

}};
const C={};
const norm=p=>{const o=[];for(const s of p.split('/')){if(!s||s==='.')continue;if(s==='..')o.pop();else o.push(s)}return o.join('/')};
const dir=k=>k.split('/').slice(0,-1).join('/');
const PATH={join:(...a)=>norm(a.join('/'))};
const FS={readdirSync:d=>{d=norm(d);return Object.keys(M).filter(k=>dir(k)===d).map(k=>k.slice(d.length+1))}};
function load(k){if(!k.endsWith('.js'))k+='.js';if(C[k])return C[k].exports;if(!M[k])throw new Error('módulo não encontrado: '+k);const m=C[k]={exports:{}};M[k](m,m.exports,s=>s==='fs'?FS:s==='path'?PATH:load(s.startsWith('.')?norm(dir(k)+'/'+s):norm(s)),dir(k));return m.exports}
load("game/src/main.js");
})();