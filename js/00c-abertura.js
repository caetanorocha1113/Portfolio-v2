/* ---------- abertura de cinema ----------
   No estilo das cenas pintadas dos jogos de tinta: azul-noite pincelado, correntes, luz âmbar pulsando, um clarão,
   um selo que acende e depois esfria. A história é a do Atlas (original deste portfólio):
     1. no escuro, correntes;  2. o Atlas fechado e acorrentado, com uma luz pulsando por dentro;
     3. o medalhão da capa de perto: a luz cresce, o vidro racha e estoura;
     4. o clarão: as páginas voam como mariposas em volta do pequeno viajante;
     5. um selo com uma marca por matéria acende, marca por marca, e esfria; o título aparece e pousa no título do site.
   Som, no seu próprio AudioContext: a música "02 Enter Hallownest" de recursos/musicas/ (ou "abertura.musica" no
   portfolio.json) e efeitos dos arquivos do dono em recursos/sons/ (correntes, portão, carga, vidro, sopros, brilho),
   com graves, batidas e sinos sintetizados por baixo. Sem a pasta, só a síntese.
   O navegador só deixa tocar som depois de um gesto: a abertura começa com "Clique para começar" (o botão "Rever
   abertura" já é um clique e começa direto). Dá para pular com o botão, Esc, clique ou rolagem.
   Os textos vêm de conteudo/portfolio.json ("abertura"). "mostrar": "sempre" | "uma_vez_por_sessao" | "nunca".
   O laço do jogo fica parado enquanto ela cobre a tela (classe abertura-cobrindo). Vem depois de js/00b-conteudo.js.
   Global exposto: ABERTURA.tocar() (botão "Rever abertura"). */
(function () {
  'use strict';
  const raiz = document.documentElement, ov = document.getElementById('abertura');
  if (!ov) { window.ABERTURA = { tocar() {} }; return; }
  const tela = document.getElementById('abTela'), ctx = tela.getContext('2d');
  const falasEl = document.getElementById('abFalas'), mapaEl = document.getElementById('abMapa'), tituloEl = document.getElementById('abTitulo');
  const nomeEl = document.getElementById('abNome'), pularEl = document.getElementById('abPular'), portaEl = document.getElementById('abComecar');
  const CHAVE = 'portfolio:abertura-vista';
  /* roteiro, em segundos (o som segue o mesmo desenho: crescendo, estouro, clarão, brilho do selo, baque, silêncio) */
  const R = { correntes: .3, fala1: 2.2, livro: 5.0, brilho: 6.2, orbe: 9.2, fala2: 11.0, racha: 12.5, estouro: 13.9, selo: 18.3, fala3: 18.9, marcas: 19.7, esfria: 22.7, titulo: 23.7, sai: 27.4 };
  const DURA = [2.9, 2.3, 3.4];
  const TAU = Math.PI * 2;

  let musicaDoSite = false, estado = 'parado', raf = 0, t0 = 0, t = 0, W = 0, H = 0, D = 1, calmo = false, dados = null, feitos = {}, redim = 0;
  let FONTE_D = 'serif', C = null, poeira = [], paginas = [], rachas = [], fagulhas = [], rotulos = [], batidas = [], chao = null;

  /* ---------- utilidades ---------- */
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
  const suave = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
  const fase = (a, b) => suave((t - a) / (b - a));
  const lin = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const mistura = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const romanoCurto = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'][n] || String(n);
  const fonte = v => (getComputedStyle(raiz).getPropertyValue(v) || 'serif').trim() || 'serif';
  function sprite(stops) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([o, cor]) => g.addColorStop(o, cor)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  }
  const BR_AMBAR = sprite([[0, 'rgba(255,249,230,1)'], [.16, 'rgba(255,214,140,.78)'], [.42, 'rgba(255,148,58,.24)'], [1, 'rgba(255,110,30,0)']]);
  const BR_FRIO = sprite([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(228,238,255,.72)'], [.5, 'rgba(150,182,238,.2)'], [1, 'rgba(110,140,220,0)']]);
  const BR_AZUL = sprite([[0, 'rgba(176,200,246,.9)'], [.3, 'rgba(110,140,210,.35)'], [1, 'rgba(60,80,150,0)']]);
  /* um brilho somado (luz): sprite esticado com composição "lighter" */
  function luz(spr, x, y, r, a, ry) {
    if (a <= .004 || r <= 0) return;
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(spr, x - r, y - (ry || r), r * 2, (ry || r) * 2); ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  }
  function camada(w, h) {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * D)); c.height = Math.max(1, Math.round(h * D));
    const x = c.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round'; return [c, x];
  }
  /* desfoca uma camada inteira de uma vez (desfocar cada traço trava o navegador) */
  function desfocar(c, px) {
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d');
    if (!('filter' in x)) return c;
    x.filter = `blur(${Math.round(px * D)}px)`; x.drawImage(c, 0, 0); return o;
  }
  function bezPt(p, u) {
    const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
  }

  /* ---------- pintura: fundo pincelado, correntes, carapaça ---------- */
  const NOITE = ['#0b1020', '#101830', '#16203a', '#0a0e1a', '#1c2744', '#070a14', '#121a30'];
  function pintarFundo(x, w, h, sem, o) {
    const r = rng(sem), g = x.createRadialGradient(w * o.cx, h * o.cy, 0, w * o.cx, h * o.cy, Math.max(w, h) * .8);
    g.addColorStop(0, o.c1); g.addColorStop(.55, o.c2); g.addColorStop(1, '#020308');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const n = Math.round(w * h / 2300);
    for (let i = 0; i < n; i++) {
      const px = r() * w, py = r() * h, ang = o.fluxo + Math.sin(px * .005 + sem) * .7 + Math.cos(py * .004 - sem) * .5 + (r() - .5) * .6;
      const len = 30 + r() * 170, lw = 2 + r() * r() * 30, k = (r() - .5) * len * .6, dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
      x.globalAlpha = .05 + r() * .2; x.strokeStyle = o.pal[(r() * o.pal.length) | 0]; x.lineWidth = lw;
      x.beginPath(); x.moveTo(px - dx / 2, py - dy / 2); x.quadraticCurveTo(px - dy / len * k, py + dx / len * k, px + dx / 2, py + dy / 2); x.stroke();
    }
    /* pinceladas claras raras: a luz batendo na pedra */
    for (let i = 0; i < n / 14; i++) {
      const px = r() * w, py = r() * h, d = Math.hypot(px / w - o.cx, py / h - o.cy), ang = o.fluxo + (r() - .5) * .8, len = 20 + r() * 80;
      x.globalAlpha = Math.max(0, .1 - d * .1) * r(); x.strokeStyle = '#3c4c78'; x.lineWidth = 1 + r() * 5;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len); x.stroke();
    }
    x.globalAlpha = 1;
    const v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .28, w / 2, h / 2, Math.max(w, h) * .78);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.78)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  }
  /* um elo: de frente é um anel alongado; de lado, uma barra. A luz vem de cima */
  function elo(x, px, py, ang, comp, esp, deLado, brilho) {
    x.save(); x.translate(px, py); x.rotate(ang);
    const hl = comp / 2, hw = deLado ? esp * .62 : comp * .3, rr = Math.min(hw, hl), cima = Math.cos(ang) >= 0 ? -1 : 1;
    x.beginPath(); x.moveTo(-hl + rr, -hw); x.lineTo(hl - rr, -hw); x.arc(hl - rr, 0, rr, -Math.PI / 2, Math.PI / 2); x.lineTo(-hl + rr, hw); x.arc(-hl + rr, 0, rr, Math.PI / 2, Math.PI * 1.5); x.closePath();
    if (deLado) {
      x.fillStyle = '#0c1222'; x.fill(); x.strokeStyle = '#010204'; x.lineWidth = Math.max(1.2, esp * .3); x.stroke();
      x.strokeStyle = brilho; x.lineWidth = Math.max(1, esp * .26); x.beginPath(); x.moveTo(-hl + rr, cima * hw * .4); x.lineTo(hl - rr, cima * hw * .4); x.stroke();
    } else {
      x.strokeStyle = '#010204'; x.lineWidth = esp + 2.6; x.stroke();
      x.strokeStyle = '#0e1426'; x.lineWidth = esp; x.stroke();
      x.strokeStyle = brilho; x.lineWidth = Math.max(1, esp * .3); x.beginPath(); x.moveTo(-hl + rr * .8, cima * (hw + esp * .2)); x.lineTo(hl - rr * .8, cima * (hw + esp * .2)); x.stroke();
    }
    x.restore();
  }
  function corrente(x, p, comp, brilho) {
    const pts = []; let tot = 0, ant = null;
    for (let i = 0; i <= 240; i++) { const q = bezPt(p, i / 240); if (ant) tot += Math.hypot(q[0] - ant[0], q[1] - ant[1]); pts.push([q[0], q[1], tot]); ant = q; }
    let j = 1, k = 0;
    for (let s = 0; s < tot; s += comp * .72, k++) {
      while (j < pts.length - 1 && pts[j][2] < s) j++;
      const a = pts[j - 1], b = pts[j], f = (s - a[2]) / Math.max(1e-6, b[2] - a[2]);
      elo(x, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0]), comp, comp * .22, k % 2 === 1, brilho);
    }
  }
  /* espinho de carapaça: uma lua curva escura com a borda acesa */
  function espinho(x, bx, by, tx, ty, larg, curva, brilho) {
    const mx = (bx + tx) / 2 + curva, my = (by + ty) / 2;
    x.beginPath(); x.moveTo(bx - larg, by); x.quadraticCurveTo(mx - larg * .4, my, tx, ty); x.quadraticCurveTo(mx + larg * .6, my + larg * .2, bx + larg, by); x.closePath();
    x.fillStyle = '#070a13'; x.fill(); x.strokeStyle = '#010204'; x.lineWidth = 3; x.stroke();
    x.strokeStyle = brilho; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx - larg * .7, by - 4); x.quadraticCurveTo(mx - larg * .35, my, tx, ty); x.stroke();
  }

  /* ---------- os planos, pintados uma vez por tamanho de tela ---------- */
  function planoCorrentes() {
    const m = .14, w = W * (1 + m * 2), h = H * (1 + m * 2), r = rng(11), esc = Math.max(.7, Math.min(1.45, Math.min(W, H * 1.6) / 1300));
    const [fundo, xf] = camada(w, h); pintarFundo(xf, w, h, 3, { cx: .66, cy: .16, c1: '#18213b', c2: '#080b16', fluxo: 2.2, pal: NOITE });
    const prof = [];
    for (let p = 0; p < 3; p++) {
      const [c, x] = camada(w, h);
      const comp = [15, 28, 54][p] * esc, brilho = ['rgba(64,80,122,.55)', 'rgba(92,110,158,.8)', 'rgba(132,150,200,.92)'][p];
      x.globalAlpha = [.5, .85, 1][p];
      const n = [7, 5, 3][p];
      for (let i = 0; i < n; i++) {
        const x0 = w * (.2 + .8 * r()), x1 = x0 - w * (.3 + r() * .55);
        corrente(x, [[x0, -60], [x0 - w * .04, h * (.3 + r() * .2)], [x1 + w * .14, h * (.5 + r() * .2)], [x1, h + 60]], comp, brilho);
      }
      if (p === 1) {
        /* duas correntes caídas de lado a lado (em U) */
        for (let i = 0; i < 2; i++) { const y0 = h * (.18 + i * .2 + r() * .06); corrente(x, [[-60, y0], [w * .3, y0 + h * (.45 + r() * .1)], [w * .7, y0 + h * (.4 + r() * .1)], [w + 60, y0 + h * .12]], comp, brilho); }
        /* a carapaça de espinhos que as correntes prendem, embaixo */
        for (let i = 0; i < 9; i++) { const bx = w * (.04 + i * .11 + r() * .04), lg = (40 + r() * 50) * esc; espinho(x, bx, h + 30, bx + (r() - .3) * 160 * esc, h * (.58 + r() * .2), lg, (r() - .5) * 160 * esc, 'rgba(110,128,178,.55)'); }
      }
      if (p === 2) for (let i = 0; i < 4; i++) { const bx = w * (.1 + i * .27 + r() * .06), lg = (60 + r() * 40) * esc; espinho(x, bx, h + 40, bx + (r() - .5) * 200 * esc, h * (.74 + r() * .12), lg, (r() - .5) * 200 * esc, 'rgba(140,158,206,.7)'); }
      x.globalAlpha = 1; prof.push(p === 0 ? desfocar(c, 2.5) : c);
    }
    return { fundo, prof, w, h, m };
  }

  function desenharLivro(x, cx, cy, bw, bh, r) {
    const lomb = bw * .1, L0 = cx - bw / 2, T0 = cy - bh / 2, capaX = L0 + lomb * .55, capaW = bw - lomb * .55, raio = bw * .035;
    const ret = (a, b, w, h, rr) => { x.beginPath(); x.moveTo(a + rr, b); x.lineTo(a + w - rr, b); x.quadraticCurveTo(a + w, b, a + w, b + rr); x.lineTo(a + w, b + h - rr); x.quadraticCurveTo(a + w, b + h, a + w - rr, b + h); x.lineTo(a + rr, b + h); x.quadraticCurveTo(a, b + h, a, b + h - rr); x.lineTo(a, b + rr); x.quadraticCurveTo(a, b, a + rr, b); x.closePath(); };
    /* sombra no chão escuro */
    x.save(); x.filter = 'blur(22px)'; x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(L0 + 10, T0 + 30, bw + 10, bh); x.restore();
    /* bloco das páginas (aparece à direita e embaixo, com riscos claros) */
    ret(capaX + 6, T0 + bh * .02, capaW + 4, bh + 2, raio); x.fillStyle = '#1b2236'; x.fill(); x.strokeStyle = '#010204'; x.lineWidth = 3; x.stroke();
    x.strokeStyle = 'rgba(160,172,200,.16)'; x.lineWidth = 1;
    for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(capaX + capaW + 1 + i * .6, T0 + bh * .05); x.lineTo(capaX + capaW + 1 + i * .6, T0 + bh * .99); x.stroke(); x.beginPath(); x.moveTo(capaX + 20, T0 + bh + i * .5 - 2); x.lineTo(capaX + capaW, T0 + bh + i * .5 - 2); x.stroke(); }
    /* a capa: couro escuro com nervuras em volta do medalhão (como uma carapaça) */
    const mx = capaX + capaW * .5, my = cy - bh * .06, rm = bw * .2;
    ret(capaX, T0, capaW, bh, raio);
    const g = x.createLinearGradient(capaX, T0, capaX + capaW, T0 + bh); g.addColorStop(0, '#1d2846'); g.addColorStop(.5, '#121a30'); g.addColorStop(1, '#070a14');
    x.fillStyle = g; x.fill();
    x.save(); x.clip();
    for (let k = 0; k < 64; k++) {
      const rr = rm * 1.05 + k * bw * .017, rx = rr, ry = rr * 1.18;
      x.strokeStyle = k % 3 ? 'rgba(46,60,98,.5)' : 'rgba(70,88,136,.42)'; x.lineWidth = 1 + r() * 1.8;
      x.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, w2 = 1 + Math.sin(a * 6 + k) * .012; const px = mx + Math.cos(a) * rx * w2, py = my + Math.sin(a) * ry * w2; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    }
    /* luz fria de cima e escuro embaixo */
    const s = x.createLinearGradient(0, T0, 0, T0 + bh); s.addColorStop(0, 'rgba(120,140,190,.12)'); s.addColorStop(.45, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = s; x.fillRect(capaX, T0, capaW, bh);
    x.restore();
    ret(capaX, T0, capaW, bh, raio); x.strokeStyle = '#010204'; x.lineWidth = 4.5; x.stroke();
    x.strokeStyle = 'rgba(140,160,210,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(capaX + raio, T0 + 2.5); x.lineTo(capaX + capaW - raio, T0 + 2.5); x.stroke();
    /* lombada com cintas */
    ret(L0, T0 - bh * .012, lomb * 1.15, bh * 1.024, lomb * .35);
    const gl = x.createLinearGradient(L0, 0, L0 + lomb, 0); gl.addColorStop(0, '#05070e'); gl.addColorStop(.6, '#162040'); gl.addColorStop(1, '#0b1020'); x.fillStyle = gl; x.fill(); x.strokeStyle = '#010204'; x.lineWidth = 4; x.stroke();
    for (let i = 0; i < 5; i++) { const yy = T0 + bh * (.12 + i * .19); x.fillStyle = '#0a0f1d'; x.fillRect(L0 + 2, yy - 7, lomb * 1.1, 14); x.strokeStyle = '#010204'; x.lineWidth = 2; x.strokeRect(L0 + 2, yy - 7, lomb * 1.1, 14); x.strokeStyle = 'rgba(140,160,210,.4)'; x.beginPath(); x.moveTo(L0 + 5, yy - 5); x.lineTo(L0 + lomb, yy - 5); x.stroke(); }
    /* cantoneiras de metal com garras */
    const canto = (px, py, sx, sy) => {
      x.save(); x.translate(px, py); x.scale(sx, sy); const k = bw * .14;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(k, 0); x.quadraticCurveTo(k * .55, k * .2, k * .3, k * .5); x.quadraticCurveTo(k * .2, k * .8, 0, k); x.closePath();
      x.fillStyle = '#0d1322'; x.fill(); x.strokeStyle = '#010204'; x.lineWidth = 3; x.stroke();
      x.beginPath(); x.moveTo(k * .9, k * .04); x.quadraticCurveTo(k * 1.25, k * -.05, k * 1.32, k * -.35); x.quadraticCurveTo(k * 1.12, k * .02, k * .82, k * .12); x.fillStyle = '#0b101e'; x.fill(); x.stroke();
      x.strokeStyle = 'rgba(150,170,215,.55)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(4, 4); x.lineTo(k * .9, 4); x.stroke();
      x.restore();
    };
    canto(capaX + capaW, T0, -1, 1); canto(capaX + capaW, T0 + bh, -1, -1); canto(capaX + lomb * .3, T0, 1, 1); canto(capaX + lomb * .3, T0 + bh, 1, -1);
    /* fechos */
    for (const fy of [.3, .7]) { const yy = T0 + bh * fy, x0 = capaX + capaW - bw * .1; x.fillStyle = '#0a0f1c'; x.fillRect(x0, yy - bh * .028, bw * .14, bh * .056); x.strokeStyle = '#010204'; x.lineWidth = 3; x.strokeRect(x0, yy - bh * .028, bw * .14, bh * .056); x.strokeStyle = 'rgba(150,170,215,.5)'; x.lineWidth = 2; x.strokeRect(x0 + 6, yy - bh * .018, bw * .04, bh * .036); }
    /* o medalhão: aro grosso com dentes e um vidro escuro */
    x.save(); x.translate(mx, my);
    x.lineWidth = rm * .26; x.strokeStyle = '#010204'; x.beginPath(); x.arc(0, 0, rm, 0, TAU); x.stroke();
    x.lineWidth = rm * .2; x.strokeStyle = '#141c33'; x.stroke();
    x.lineWidth = rm * .05; x.strokeStyle = 'rgba(150,170,220,.45)'; x.beginPath(); x.arc(0, 0, rm * 1.03, Math.PI * 1.05, Math.PI * 1.85); x.stroke();
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; x.save(); x.rotate(a); x.beginPath(); x.moveTo(rm * 1.1, -rm * .05); x.lineTo(rm * 1.26, 0); x.lineTo(rm * 1.1, rm * .05); x.closePath(); x.fillStyle = '#0c1222'; x.fill(); x.strokeStyle = '#010204'; x.lineWidth = 1.5; x.stroke(); x.restore(); }
    const gv = x.createRadialGradient(-rm * .2, -rm * .25, 0, 0, 0, rm * .9); gv.addColorStop(0, '#101629'); gv.addColorStop(1, '#020306');
    x.fillStyle = gv; x.beginPath(); x.arc(0, 0, rm * .88, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(200,215,245,.08)'; x.lineWidth = rm * .06; x.beginPath(); x.arc(0, 0, rm * .7, Math.PI * 1.1, Math.PI * 1.45); x.stroke();
    x.restore();
    return { mx, my, rm, capaX, capaW, T0, bh };
  }
  function planoLivro() {
    const [c, x] = camada(W, H), r = rng(21), esc = Math.max(.7, Math.min(1.4, Math.min(W, H * 1.6) / 1300));
    pintarFundo(x, W, H, 7, { cx: .5, cy: .42, c1: '#141c34', c2: '#070a14', fluxo: .5, pal: NOITE });
    { const [cl, xl] = camada(W, H); for (let i = 0; i < 6; i++) { const x0 = W * (r()), x1 = x0 + (r() - .5) * W * .5; corrente(xl, [[x0, -40], [x0, H * .3], [x1, H * .6], [x1, H + 40]], 16 * esc, 'rgba(64,80,122,.6)'); }
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .55; x.drawImage(desfocar(cl, 3), 0, 0); x.restore(); }
    const bw = Math.min(W * .42, H * .5), bh = bw * 1.3, cx = W / 2, cy = H * .5;
    const L = desenharLivro(x, cx, cy, bw, bh, r);
    /* correntes cruzadas por cima, com uma argola grande no cruzamento */
    const cxz = cx + bw * .04, cyz = cy + bh * .3, comp = 34 * esc * Math.max(.8, bw / 520), br = 'rgba(132,150,200,.9)';
    x.save(); x.filter = 'blur(6px)'; x.globalAlpha = .55; x.strokeStyle = '#000'; x.lineWidth = comp * .5;
    x.beginPath(); x.moveTo(-80, cy - bh * .78); x.lineTo(cxz + 14, cyz + 16); x.lineTo(W + 80, H + 80); x.moveTo(W + 80, cy - bh * .7); x.lineTo(cxz + 14, cyz + 16); x.lineTo(-80, H + 80); x.stroke(); x.restore();
    x.filter = 'none'; x.globalAlpha = 1;
    corrente(x, [[-90, cy - bh * .8], [cx - bw * .6, cy - bh * .2], [cxz - bw * .2, cyz - bh * .02], [cxz, cyz]], comp, br);
    corrente(x, [[W + 90, cy - bh * .72], [cx + bw * .65, cy - bh * .12], [cxz + bw * .2, cyz - bh * .04], [cxz, cyz]], comp, br);
    corrente(x, [[cxz, cyz], [cxz + bw * .3, cyz + bh * .2], [W * .8, H * .95], [W + 90, H + 90]], comp, br);
    corrente(x, [[cxz, cyz], [cxz - bw * .3, cyz + bh * .18], [W * .2, H * .95], [-90, H + 90]], comp, br);
    x.lineWidth = comp * .3; x.strokeStyle = '#010204'; x.beginPath(); x.arc(cxz, cyz, comp * .9, 0, TAU); x.stroke(); x.lineWidth = comp * .22; x.strokeStyle = '#111830'; x.stroke();
    x.lineWidth = comp * .08; x.strokeStyle = br; x.beginPath(); x.arc(cxz, cyz, comp * .98, Math.PI * 1.1, Math.PI * 1.8); x.stroke();
    return Object.assign({ c, cx, cy, bw, bh }, L);
  }
  function planoLente() {
    const [c, x] = camada(W, H), r = rng(31);
    pintarFundo(x, W, H, 9, { cx: .5, cy: .5, c1: '#121a30', c2: '#05070e', fluxo: 1.2, pal: NOITE });
    const cx = W / 2, cy = H * .47, rl = Math.min(W * .3, H * .36);
    /* chifres curvos de carapaça em volta da lente */
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI * .5 + (k - 4) * .38 + (r() - .5) * .1, d0 = rl * 1.12, d1 = rl * (1.6 + r() * .5);
      const bx = cx + Math.cos(a) * d0, by = cy + Math.sin(a) * d0, tx = cx + Math.cos(a + .25) * d1, ty = cy + Math.sin(a + .25) * d1;
      espinho(x, bx, by, tx, ty, rl * .12, rl * .2 * (r() - .5), 'rgba(120,140,190,.6)');
    }
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * .5 + (k - 3) * .45 + (r() - .5) * .1, d0 = rl * 1.1, d1 = rl * (1.5 + r() * .4);
      espinho(x, cx + Math.cos(a) * d0, cy + Math.sin(a) * d0, cx + Math.cos(a - .3) * d1, cy + Math.sin(a - .3) * d1, rl * .1, rl * .2 * (r() - .5), 'rgba(110,128,178,.5)');
    }
    /* o aro: anel grosso com nervuras radiais */
    x.lineWidth = rl * .3; x.strokeStyle = '#010204'; x.beginPath(); x.arc(cx, cy, rl * 1.07, 0, TAU); x.stroke();
    x.lineWidth = rl * .24; x.strokeStyle = '#121a30'; x.stroke();
    for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, f = .5 + .5 * Math.cos(a + 2.2); x.strokeStyle = `rgba(${Math.round(60 + 70 * f)},${Math.round(76 + 80 * f)},${Math.round(120 + 90 * f)},${(.16 + .3 * f).toFixed(2)})`; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(cx + Math.cos(a) * rl * .96, cy + Math.sin(a) * rl * .96); x.lineTo(cx + Math.cos(a + .02) * rl * 1.18, cy + Math.sin(a + .02) * rl * 1.18); x.stroke(); }
    x.lineWidth = rl * .035; x.strokeStyle = 'rgba(170,190,235,.5)'; x.beginPath(); x.arc(cx, cy, rl * 1.2, Math.PI * 1.08, Math.PI * 1.75); x.stroke();
    x.lineWidth = 4; x.strokeStyle = '#010204'; x.beginPath(); x.arc(cx, cy, rl * .94, 0, TAU); x.stroke();
    x.fillStyle = '#020306'; x.beginPath(); x.arc(cx, cy, rl * .93, 0, TAU); x.fill();
    /* rachaduras: uma teia que nasce no meio (a luz empurra o vidro de dentro), com galhos e anéis ligando os raios */
    rachas = [];
    const ox = cx + (r() - .5) * rl * .06, oy = cy + (r() - .5) * rl * .06, fim = rl * .9, nr = 10, raios = [];
    const linha = (pts, ini, nivel) => { let tot = 0; const P = [[pts[0][0], pts[0][1], 0]]; for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); P.push([pts[i][0], pts[i][1], tot]); } rachas.push({ P, tot, ini, nivel }); };
    for (let k = 0; k < nr; k++) {
      let a = k / nr * TAU + (r() - .5) * .45, d = rl * .05; const pts = [[ox + Math.cos(a) * d, oy + Math.sin(a) * d]];
      while (d < fim) {
        a += (r() - .5) * .42; d = Math.min(fim, d + rl * (.05 + r() * .06)); const p = [ox + Math.cos(a) * d, oy + Math.sin(a) * d]; pts.push(p);
        if (d > rl * .28 && d < fim * .9 && r() < .25) { let b = a + (r() < .5 ? -1 : 1) * (.45 + r() * .4), e = d; const g = [p.slice()];
          for (let j = 0, nj = 2 + (r() * 3 | 0); j < nj && e < fim; j++) { b += (r() - .5) * .4; e = Math.min(fim, e + rl * .055); g.push([ox + Math.cos(b) * e, oy + Math.sin(b) * e]); }
          linha(g, .12 + d / fim * .5, 1); }
      }
      raios.push(pts); linha(pts, r() * .1, 0);
    }
    for (const f of [.38, .62]) for (let k = 0; k < nr; k++) {
      if (r() < .3) continue; const A = raios[k], B = raios[(k + 1) % nr], pa = A[Math.min(A.length - 1, Math.round((A.length - 1) * f))], pb = B[Math.min(B.length - 1, Math.round((B.length - 1) * f))];
      if (Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) > rl * .38) continue;
      linha([pa, [(pa[0] + pb[0]) / 2 + (r() - .5) * rl * .05, (pa[1] + pb[1]) / 2 + (r() - .5) * rl * .05], pb], .3 + f * .45, 2);
    }
    return { c, cx, cy, rl };
  }
  function planoRaios() {
    const S = Math.ceil(Math.hypot(W, H) * 1.15), [c, x] = camada(S, S), r = rng(41), m = S / 2;
    const g = x.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, '#fff3d6'); g.addColorStop(.07, '#ffcd80'); g.addColorStop(.26, '#d0782e'); g.addColorStop(.55, '#4a3330'); g.addColorStop(1, '#0b0f1c');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    const [cw, xw] = camada(S, S);
    for (let i = 0; i < 180; i++) {
      const a = r() * TAU, w2 = .003 + r() * .018, l0 = m * (.04 + r() * .3), l1 = m * (.7 + r() * .5), escuro = r() < .62;
      xw.globalAlpha = escuro ? .22 + r() * .45 : .1 + r() * .3; xw.fillStyle = escuro ? '#0c1222' : '#ffe2b0';
      xw.beginPath(); xw.moveTo(m + Math.cos(a - w2) * l0, m + Math.sin(a - w2) * l0); xw.lineTo(m + Math.cos(a) * l1, m + Math.sin(a) * l1); xw.lineTo(m + Math.cos(a + w2) * l0, m + Math.sin(a + w2) * l0); xw.closePath(); xw.fill();
    }
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(desfocar(cw, 6), 0, 0); x.restore(); x.globalAlpha = 1;
    /* páginas que voam do clarão */
    paginas = Array.from({ length: Math.round(Math.min(26, 12 + W / 110)) }, (_, i) => ({ a: r() < .8 ? -Math.PI * (.05 + r() * .9) : r() * Math.PI, v: .3 + r() * .45, atraso: r() * 2.6, giro: (r() - .5) * 2.4, ang: r() * TAU, bate: 5 + r() * 6, tam: .8 + r() * .7, fase: r() * TAU }));
    /* o chão escuro onde o viajante está */
    const P = new Path2D(), y0 = H * .86; P.moveTo(-10, H + 10); P.lineTo(-10, y0 + 18);
    for (let i = 0; i <= 24; i++) { const xx = i / 24 * (W + 20) - 10, d = Math.abs(xx - W / 2) / W; P.lineTo(xx, y0 + d * d * H * .25 + Math.sin(i * 1.7) * 6); }
    P.lineTo(W + 10, H + 10); P.closePath(); chao = P;
    return { c, S };
  }
  function gota(x, L, Wd) {
    x.beginPath(); x.moveTo(0, L * .55);
    x.bezierCurveTo(Wd * .56, L * .22, Wd * .6, -L * .34, 0, -L * .45);
    x.bezierCurveTo(-Wd * .6, -L * .34, -Wd * .56, L * .22, 0, L * .55); x.closePath();
  }
  function planoSelo() {
    const [c, x] = camada(W, H), r = rng(51), n = Math.max(1, (dados && dados.areas || []).length || 5);
    pintarFundo(x, W, H, 13, { cx: .5, cy: .44, c1: '#151e38', c2: '#060912', fluxo: 2.6, pal: NOITE });
    const estreito = W < 640, cx = W / 2, cy = H * (estreito ? .38 : .465), rs = Math.min(W * (estreito ? .34 : .38), H * .3);
    /* penas de carapaça em volta */
    for (let k = 0; k < 34; k++) {
      const a = k / 34 * TAU + (r() - .5) * .06, d1 = rs * (1.3 + r() * .4), lado = k % 2 ? 1 : -1;
      espinho(x, cx + Math.cos(a) * rs * .98, cy + Math.sin(a) * rs * .98, cx + Math.cos(a + .14 * lado) * d1, cy + Math.sin(a + .14 * lado) * d1, rs * .09, rs * .14 * lado, 'rgba(110,130,182,.5)');
    }
    /* o casco: anéis finos, mais claros no alto à esquerda */
    x.save(); x.translate(cx, cy);
    x.fillStyle = '#0a0f1c'; x.beginPath(); x.arc(0, 0, rs, 0, TAU); x.fill();
    for (let k = 0; k < 64; k++) {
      const rr = rs * (.6 + .4 * k / 64);
      x.lineWidth = rs * .4 / 64 * 1.15; x.strokeStyle = k % 2 ? '#1b2542' : '#0c1220'; x.beginPath();
      for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, w2 = 1 + Math.sin(a * 9 + k * .7) * .004; const px = Math.cos(a) * rr * w2, py = Math.sin(a) * rr * w2; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      if (k % 4 === 1) { x.strokeStyle = 'rgba(130,150,200,.32)'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, rr, Math.PI * (1.05 + r() * .05), Math.PI * (1.6 + r() * .15)); x.stroke(); }
    }
    x.lineWidth = 6; x.strokeStyle = '#010204'; x.beginPath(); x.arc(0, 0, rs, 0, TAU); x.stroke();
    x.lineWidth = 2.2; x.strokeStyle = 'rgba(160,180,225,.5)'; x.beginPath(); x.arc(0, 0, rs * 1.01, Math.PI * 1.02, Math.PI * 1.78); x.stroke();
    /* o miolo e a filigrana: anel central e um braço para cada marca */
    x.fillStyle = '#080c17'; x.beginPath(); x.arc(0, 0, rs * .6, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = '#010204'; x.stroke();
    x.lineWidth = 2; x.strokeStyle = 'rgba(120,140,190,.35)'; x.beginPath(); x.arc(0, 0, rs * .585, Math.PI * 1.05, Math.PI * 1.7); x.stroke();
    const marcas = [];
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + k / n * TAU, rr = rs * .4, px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      /* braço em S do centro até a marca */
      const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      for (const [cor, lw] of [['#010204', 7], ['#141c33', 4], ['rgba(130,150,200,.5)', 1.3]]) {
        x.strokeStyle = cor; x.lineWidth = lw; x.beginPath(); x.moveTo(ca * rs * .1, sa * rs * .1);
        x.bezierCurveTo(ca * rs * .18 + nx * rs * .08, sa * rs * .18 + ny * rs * .08, ca * rs * .24 - nx * rs * .08, sa * rs * .24 - ny * rs * .08, ca * rs * .28, sa * rs * .28); x.stroke();
      }
      x.save(); x.translate(px, py); x.rotate(a - Math.PI / 2);
      const Lg = rs * .3, Wd = rs * .2;
      gota(x, Lg * 1.22, Wd * 1.3); x.fillStyle = '#0d1322'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#010204'; x.stroke();
      x.lineWidth = 1.5; x.strokeStyle = 'rgba(140,160,210,.5)'; x.stroke();
      gota(x, Lg, Wd); const gg = x.createLinearGradient(0, -Lg * .5, 0, Lg * .5); gg.addColorStop(0, '#020306'); gg.addColorStop(1, '#0b1120'); x.fillStyle = gg; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#010204'; x.stroke();
      x.restore();
      marcas.push({ x: cx + px, y: cy + py, a, Lg, Wd });
    }
    x.lineWidth = 6; x.strokeStyle = '#010204'; x.fillStyle = '#121a30'; x.beginPath(); x.arc(0, 0, rs * .1, 0, TAU); x.fill(); x.stroke();
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(150,170,220,.55)'; x.beginPath(); x.arc(0, 0, rs * .07, Math.PI * 1.1, Math.PI * 1.8); x.stroke();
    x.restore();
    return { c, cx, cy, rs, marcas };
  }

  const PLANOS = { selo: () => planoSelo(), cor: () => planoCorrentes(), livro: () => planoLivro(), lente: () => planoLente(), raios: () => planoRaios() };
  let aosPoucos = 0;
  const plano = k => C[k] || (C[k] = PLANOS[k]());
  function pintarAosPoucos() { clearTimeout(aosPoucos); const falta = Object.keys(PLANOS).find(k => !C[k]); if (!falta || estado === 'parado') return; plano(falta); if (falta === 'selo') posicionarRotulos(); aosPoucos = setTimeout(pintarAosPoucos, 40); }
  function medir() {
    D = Math.min(window.devicePixelRatio || 1, 1.5); W = ov.clientWidth || innerWidth; H = ov.clientHeight || innerHeight;
    tela.width = Math.round(W * D); tela.height = Math.round(H * D);
    C = {}; plano('selo');
    const r = rng(77);
    poeira = Array.from({ length: Math.round(Math.min(110, W * H / 10000)) }, () => ({ x: r() * W, y: r() * H, v: 4 + r() * 12, s: .6 + r() * 1.7, f: r() * 6, a: .1 + r() * .35, z: .5 + r() }));
    fagulhas = Array.from({ length: 60 }, () => ({ a: r() * TAU, d: r(), v: .2 + r() * .6, s: .6 + r() * 1.8, f: r() * 6 }));
    posicionarRotulos();
  }
  function posicionarRotulos() {
    const S = C && C.selo; if (!S) return;
    /* tela estreita: os nomes ficam numa lista embaixo do selo (em volta dele não cabem) */
    const lista = W < 640; mapaEl.classList.toggle('lista', lista);
    if (lista) { rotulos.forEach((el, k) => { el.style.display = ''; el.style.left = (W / 2) + 'px'; el.style.top = (S.cy + S.rs * 1.42 + k * Math.min(26, H * .03)) + 'px'; el.classList.remove('e', 'd', 'cima', 'baixo'); }); return; }
    rotulos.forEach((el, k) => {
      const m = S.marcas[k]; if (!m) { el.style.display = 'none'; return; }
      const ca = Math.cos(m.a), sa = Math.sin(m.a), d = S.rs * 1.24;
      el.style.display = ''; el.style.left = (S.cx + ca * d) + 'px'; el.style.top = (S.cy + sa * d) + 'px';
      el.classList.toggle('e', ca < -.35); el.classList.toggle('d', ca > .35); el.classList.toggle('cima', ca >= -.35 && ca <= .35 && sa < 0); el.classList.toggle('baixo', ca >= -.35 && ca <= .35 && sa >= 0);
    });
  }

  /* ---------- quadro a quadro ---------- */
  const pulso = () => { let p = 0; for (const b of batidas) { if (t < b) break; p += Math.exp(-(t - b) * 5.5) * .9; } return Math.min(1.4, p); };
  function cenaCorrentes() {
    const P = plano('cor'), k = lin(0, R.livro), dx = -P.w * P.m * (.4 + .9 * k), dy = -P.h * P.m * (1.4 - .8 * k);
    ctx.drawImage(P.fundo, dx * .5 - P.w * P.m * .4, dy * .5 - P.h * P.m * .5, P.w, P.h);
    P.prof.forEach((c, i) => {
      const par = [.55, 1, 1.5][i], bal = Math.sin(t * .6 + i * 1.7) * .006 * (i + 1);
      ctx.save(); ctx.translate(W / 2, -H * .1); ctx.rotate(bal); ctx.translate(-W / 2, H * .1);
      ctx.drawImage(c, dx * par, dy * par, P.w, P.h); ctx.restore();
    });
    const ar = ctx.createRadialGradient(W * .7, H * .05, 0, W * .7, H * .05, Math.max(W, H) * .7);
    ar.addColorStop(0, 'rgba(70,90,140,.14)'); ar.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = ar; ctx.fillRect(0, 0, W, H);
  }
  function cenaLivro() {
    const L = plano('livro'), k = fase(R.livro, R.orbe + .4), s = 1 + .14 * k, fx = L.mx, fy = L.my + L.bh * .1 * (1 - k);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-(W / 2 + (fx - W / 2) * k * .6), -(H / 2 + (fy - H / 2) * k * .6));
    ctx.drawImage(L.c, 0, 0, W, H);
    /* luz âmbar escapando pelas páginas e pelo medalhão, no ritmo das batidas */
    const p = pulso(), b = fase(R.brilho, R.orbe - .3) * (.5 + .6 * p);
    if (b > 0) {
      luz(BR_AMBAR, L.mx, L.my, L.rm * (1.3 + .6 * p), .65 * b);
      luz(BR_AMBAR, L.mx, L.my, L.rm * .5, b);
      /* a luz vaza entre as páginas: frestas finas à direita e embaixo */
      const xr = L.capaX + L.capaW + 5, yb = L.T0 + L.bh + 2;
      for (let i = 0; i < 7; i++) { luz(BR_AMBAR, xr, L.T0 + L.bh * (.08 + i * .14), L.bw * .035, .55 * b, L.bh * .09); luz(BR_AMBAR, L.capaX + L.capaW * (.1 + i * .13), yb, L.bw * .09, .45 * b, L.bh * .018); }
      luz(BR_AMBAR, xr, L.T0 + L.bh * .5, L.bw * .08, .25 * b, L.bh * .55);
    }
    ctx.restore();
  }
  function cenaLente() {
    const L = plano('lente'), tr = lin(R.racha, R.estouro), treme = calmo ? 0 : (2 + 16 * tr * tr) * (t > R.racha - .2 ? 1 : .15);
    ctx.save(); ctx.translate((Math.random() - .5) * treme, (Math.random() - .5) * treme);
    const z = 1 + .06 * lin(R.orbe, R.estouro); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(L.c, 0, 0, W, H);
    /* o orbe dentro do vidro: cresce, pulsa e ganha um ponto de luz no meio */
    const g0 = fase(R.orbe + .2, R.orbe + 2.6), p = pulso(), ro = L.rl * .93;
    ctx.save(); ctx.beginPath(); ctx.arc(L.cx, L.cy, ro, 0, TAU); ctx.clip();
    if (g0 > 0) {
      const raio = ro * (.45 + .55 * g0) * (1 + .04 * p), a = g0 * (.55 + .25 * p + .2 * tr);
      const g = ctx.createRadialGradient(L.cx, L.cy, 0, L.cx, L.cy, raio);
      g.addColorStop(0, `rgba(255,214,150,${(a * .95).toFixed(3)})`); g.addColorStop(.45, `rgba(226,140,58,${(a * .8).toFixed(3)})`); g.addColorStop(.85, `rgba(120,62,22,${(a * .5).toFixed(3)})`); g.addColorStop(1, 'rgba(40,20,10,0)');
      ctx.fillStyle = g; ctx.fillRect(L.cx - ro, L.cy - ro, ro * 2, ro * 2);
      /* poeira dourada boiando dentro */
      for (const f of fagulhas) { const ang = f.a + t * .08 * f.v, d = Math.sqrt(f.d) * raio * .9, x = L.cx + Math.cos(ang) * d, y = L.cy + Math.sin(ang) * d - Math.sin(t * .7 + f.f) * 4;
        ctx.globalAlpha = a * (.35 + .45 * Math.sin(t * 2 + f.f) ** 2); ctx.fillStyle = '#ffe6b8'; ctx.beginPath(); ctx.arc(x, y, f.s, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    const nucleo = fase(R.fala2 - .6, R.estouro - .2);
    luz(BR_AMBAR, L.cx, L.cy, L.rl * (.12 + .5 * nucleo * nucleo + .08 * p), nucleo * (.8 + .2 * p));
    luz(BR_FRIO, L.cx, L.cy, L.rl * (.04 + .12 * nucleo), nucleo);
    ctx.restore();
    /* rachaduras com luz por dentro */
    if (tr > 0) for (const q of rachas) {
      const pr = Math.max(0, Math.min(1, (tr - q.ini * .7) / (1 - q.ini * .7))); if (pr <= 0) continue;
      const ate = pr * q.tot; ctx.beginPath(); ctx.moveTo(q.P[0][0], q.P[0][1]);
      for (let i = 1; i < q.P.length; i++) { const A = q.P[i - 1], B = q.P[i]; if (B[2] <= ate) ctx.lineTo(B[0], B[1]); else { const f = (ate - A[2]) / Math.max(1e-6, B[2] - A[2]); ctx.lineTo(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f); break; } }
      const lw = [2.4, 1.6, 1.1][q.nivel];
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,160,70,${(.25 + .35 * tr).toFixed(2)})`; ctx.lineWidth = lw * 3.6; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = lw * .7; ctx.stroke();
    }
    luz(BR_AMBAR, L.cx, L.cy, L.rl * 2.2 * tr * tr, .5 * tr * tr);
    ctx.restore();
  }
  function cenaClarao() {
    const Rr = plano('raios'), k = lin(R.estouro, R.selo), s = 1 + .45 * k, rot = t * .035, cx = W / 2, cy = H * .44;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.drawImage(Rr.c, -Rr.S / 2, -Rr.S / 2, Rr.S, Rr.S); ctx.restore();
    luz(BR_AMBAR, cx, cy, Math.min(W, H) * (.32 + .1 * Math.sin(t * 3)), .85);
    /* as páginas: saem do clarão, crescem ao se aproximar, batem como asas */
    const t1 = t - R.estouro;
    for (const q of paginas) {
      const u = t1 - q.atraso * .55; if (u <= 0) continue;
      const d = (u * q.v) ** 1.35 * Math.max(W, H) * .55, x = cx + Math.cos(q.a) * d, y = cy + Math.sin(q.a) * d * .85, tam = (24 + d * .13) * q.tam * Math.min(1, Math.max(W, H) / 1100 + .25);
      if (x < -200 || x > W + 200 || y < -200 || y > H + 200) continue;
      folha(x, y, tam * .85, tam, q.ang + q.giro * u, Math.sin(u * q.bate + q.fase), Math.min(1, u * 3));
    }
    /* o pequeno viajante, de costas, olhando o clarão */
    ctx.globalAlpha = 1; ctx.fillStyle = '#04060c'; ctx.fill(chao);
    ctx.strokeStyle = 'rgba(255,200,130,.55)'; ctx.lineWidth = 1.5; ctx.stroke(chao);
    viajante(cx, H * .865, Math.min(H * .13, 120), t1);
    /* o branco do estouro se desfazendo */
    const fl = Math.exp(-t1 * 2.6) * (calmo ? .55 : 1);
    if (fl > .01) { ctx.globalAlpha = Math.min(1, fl); ctx.fillStyle = '#fff6e4'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  /* uma página em voo: escura contra a luz, com a borda acesa (o bater encolhe a largura) */
  function folha(x, y, w, h, ang, bate, a) {
    const k = Math.max(.08, Math.abs(bate)), X = v => v * k, cv = h * .12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.quadraticCurveTo(X(w * .5), -h / 2 - cv, X(w), -h / 2 + cv * .4);
    ctx.quadraticCurveTo(X(w + cv * .5), 0, X(w * .96), h / 2); ctx.quadraticCurveTo(X(w * .5), h / 2 - cv, 0, h / 2); ctx.quadraticCurveTo(X(-cv * .15), 0, 0, -h / 2);
    ctx.fillStyle = '#0d1120'; ctx.fill(); ctx.strokeStyle = 'rgba(255,214,160,.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.globalAlpha = a * .35; ctx.strokeStyle = '#ffd9a8'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i <= 3; i++) { const yy = -h / 2 + i * h / 4.2; ctx.moveTo(X(w * .15), yy); ctx.quadraticCurveTo(X(w * .45), yy - 2, X(w * .78), yy + 1); }
    ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
  }
  /* o viajante: capa e cabeça redonda com duas pontinhas, em silhueta contra a luz */
  function viajante(x, y, h, tm) {
    const v = Math.sin(tm * 7) * h * .03, v2 = Math.sin(tm * 9 + 1) * h * .025;
    ctx.save(); ctx.translate(x, y);
    const capa = new Path2D();
    capa.moveTo(-h * .1, -h * .58); capa.quadraticCurveTo(-h * .26, -h * .32, -h * .3 + v, -h * .02); capa.lineTo(-h * .16 + v2, h * .02); capa.lineTo(-h * .06, -h * .04);
    capa.lineTo(h * .04, h * .02); capa.lineTo(h * .17 + v, -h * .03); capa.lineTo(h * .29 + v2, h * .01); capa.quadraticCurveTo(h * .25, -h * .32, h * .1, -h * .58); capa.closePath();
    const cab = new Path2D(); cab.ellipse(0, -h * .73, h * .17, h * .19, 0, 0, TAU);
    const pontas = new Path2D(); pontas.moveTo(-h * .13, -h * .82); pontas.quadraticCurveTo(-h * .2, -h * .98, -h * .1, -h * 1.02); pontas.quadraticCurveTo(-h * .1, -h * .92, -h * .05, -h * .88); pontas.closePath();
    pontas.moveTo(h * .13, -h * .82); pontas.quadraticCurveTo(h * .2, -h * .98, h * .1, -h * 1.02); pontas.quadraticCurveTo(h * .1, -h * .92, h * .05, -h * .88); pontas.closePath();
    ctx.fillStyle = '#030409'; for (const P of [capa, cab, pontas]) ctx.fill(P);
    ctx.strokeStyle = 'rgba(255,212,150,.8)'; ctx.lineWidth = 1.6; for (const P of [capa, cab, pontas]) ctx.stroke(P);
    ctx.restore();
  }
  function cenaSelo() {
    const S = plano('selo'), k = lin(R.selo, R.sai), s = 1.06 - .06 * suave(k), apaga = 1 - .62 * fase(R.titulo - .2, R.titulo + 1.2);
    /* o calor por trás do selo esfria até virar azul */
    const quente = 1 - fase(R.marcas, R.esfria + 1.2);
    luz(BR_AMBAR, S.cx, S.cy, S.rs * (2.1 + .1 * Math.sin(t * 1.3)), .6 * quente * apaga);
    luz(BR_AZUL, S.cx, S.cy, S.rs * 2.2, .35 * (1 - quente) * apaga);
    ctx.save(); ctx.translate(S.cx, S.cy); ctx.scale(s, s); ctx.translate(-S.cx, -S.cy);
    ctx.globalAlpha = apaga; ctx.drawImage(S.c, 0, 0, W, H); ctx.globalAlpha = 1;
    /* as marcas: acendem brancas, uma por vez, e depois esfriam para azul */
    const n = S.marcas.length, passo = Math.min(.55, 2.4 / Math.max(1, n)), fonteMarca = FONTE_D;
    S.marcas.forEach((m, i) => {
      const ti = R.marcas + i * passo; if (t < ti) return;
      const acende = fase(ti, ti + .25), frio = fase(R.esfria + i * .12, R.esfria + 1.4 + i * .12), forte = acende * (1 - .72 * frio) * apaga;
      const cor = mistura([255, 255, 255], [128, 158, 214], frio);
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a - Math.PI / 2);
      gota(ctx, m.Lg, m.Wd); ctx.save(); ctx.clip();
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, m.Lg * .6);
      g.addColorStop(0, `rgba(${cor},${forte})`); g.addColorStop(.7, `rgba(${mistura(cor, [90, 120, 190], .5)},${forte * .85})`); g.addColorStop(1, `rgba(40,60,110,${forte * .5})`);
      ctx.fillStyle = g; ctx.fillRect(-m.Wd, -m.Lg, m.Wd * 2, m.Lg * 2);
      /* o número da terra, a tinta, dentro da marca */
      ctx.rotate(-(m.a - Math.PI / 2)); ctx.fillStyle = `rgba(10,14,26,${(.75 * acende * apaga).toFixed(3)})`; ctx.font = `700 ${Math.round(m.Lg * .32)}px ${fonteMarca}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(romanoCurto(i + 2), 0, m.Lg * .02);
      ctx.restore(); ctx.restore();
      luz(frio < .5 ? BR_FRIO : BR_AZUL, m.x, m.y, m.Lg * (1.3 + 1.6 * Math.exp(-(t - ti) * 3)), (.75 * (1 - frio) + .3 * frio) * acende * apaga);
      /* faíscas ao acender */
      const u = t - ti; if (u < 1.2) for (let j = 0; j < 10; j++) { const a = j / 10 * TAU + i, d = m.Lg * (.4 + u * 1.6), al = (1 - u / 1.2) * .8;
        ctx.globalAlpha = al; ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.arc(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d - u * 20, 1.6, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }
  function desenharPoeira(cor, a0) {
    ctx.fillStyle = cor;
    for (const p of poeira) {
      const y = ((p.y - t * p.v * p.z) % H + H) % H, x = p.x + Math.sin(t * .4 + p.f) * 12 * p.z;
      ctx.globalAlpha = a0 * p.a * (.5 + .5 * Math.sin(t * 1.1 + p.f)); ctx.beginPath(); ctx.arc(x, y, p.s * p.z, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function quadro() {
    if (estado !== 'rodando') return;
    t = relogio(); efeitosDoQuadro(); volumeMusica();
    if (t >= R.fala1 && !feitos.f1) { feitos.f1 = 1; fala(0); }
    if (t >= R.fala2 && !feitos.f2) { feitos.f2 = 1; fala(1); }
    if (t >= R.fala3 && !feitos.f3) { feitos.f3 = 1; fala(2); }
    if (t >= R.selo && !feitos.mapa) { feitos.mapa = 1; mapaEl.classList.add('on'); }
    const n = rotulos.length, passo = Math.min(.55, 2.4 / Math.max(1, n));
    rotulos.forEach((el, i) => { if (t >= R.marcas + i * passo + .1 && !el.classList.contains('on')) el.classList.add('on'); });
    if (t >= R.titulo && !feitos.titulo) { feitos.titulo = 1; tituloEl.classList.add('on'); mapaEl.classList.add('apaga'); }
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#020307'; ctx.fillRect(0, 0, W, H);
    if (t < R.livro) { cenaCorrentes(); desenharPoeira('#9fb2dc', .8); }
    else if (t < R.orbe) { cenaLivro(); desenharPoeira('#ffd9a0', .55 * fase(R.brilho, R.orbe)); desenharPoeira('#9fb2dc', .4); }
    else if (t < R.estouro) cenaLente();
    else if (t < R.selo) cenaClarao();
    else { cenaSelo(); desenharPoeira('#aec2ea', .55); }
    /* passagens pelo preto entre os planos (cortes de cinema) */
    const preto = Math.max(1 - fase(R.correntes, R.correntes + 2.2), t < R.livro ? fase(R.livro - .7, R.livro - .02) : 0, t >= R.livro && t < R.orbe ? Math.max(1 - fase(R.livro, R.livro + .9), fase(R.orbe - .45, R.orbe - .02)) : 0,
      t >= R.orbe && t < R.estouro ? 1 - fase(R.orbe, R.orbe + .6) : 0, t >= R.estouro && t < R.selo ? fase(R.selo - 1, R.selo - .02) : 0, t >= R.selo ? 1 - fase(R.selo, R.selo + 1.3) : 0);
    if (preto > .003) { ctx.globalAlpha = Math.min(1, preto); ctx.fillStyle = '#020307'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (t >= R.sai) { encerrar(false); return; }
    raf = requestAnimationFrame(quadro);
  }

  /* ---------- "Clique para começar": a brasa no escuro ---------- */
  function quadroPorta(agora) {
    if (estado !== 'porta') return;
    const tt = (agora - t0) / 1000;
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#020307'; ctx.fillRect(0, 0, W, H);
    if (C && C.selo) { ctx.globalAlpha = .28 * Math.min(1, tt / 1.5); ctx.drawImage(C.selo.c, 0, 0, W, H); ctx.globalAlpha = 1; }
    const b = .55 + .25 * Math.sin(tt * 1.9), cx = W / 2, cy = C && C.selo ? C.selo.cy : H * .46;
    luz(BR_AMBAR, cx, cy, Math.min(W, H) * (.06 + .015 * Math.sin(tt * 1.9)), b * Math.min(1, tt / 1.2));
    luz(BR_AMBAR, cx, cy, Math.min(W, H) * .2, .18 * b * Math.min(1, tt / 1.2));
    t = tt; desenharPoeira('#9fb2dc', .5 * Math.min(1, tt / 2));
    raf = requestAnimationFrame(quadroPorta);
  }

  /* ---------- som ---------- */
  const ARQS = {
    correntes: 'sons/outro/Mantis Enemies/mantis_lords_gate_lower_loop.wav', portao: 'sons/outro/Mantis Enemies/mantis_lords_gate_close.wav',
    sombra: 'sons/personagem/hero_shade_dash_charge_pt_1.wav', carga: 'sons/outro/Soul Master/mage_lord_projectile_charge.wav',
    carga2: 'sons/personagem/hero_nail_art_charge_initiate.wav', carga3: 'sons/personagem/hero_nail_art_charge_loop.wav', cristal: 'sons/personagem/hero_super_dash_charge.wav',
    pronto: 'sons/personagem/hero_nail_art_charge_complete.wav', vidro: 'sons/outro/Soul Master/mage_lord_glass_floor_break.wav', vazio: 'sons/personagem/hero_void_quake_impact.wav',
    furia: 'sons/personagem/hero_fury_charm_burst.wav', sopro1: 'sons/outro/Mantis Enemies/mantis_lord_whoosh_to_above.wav', sopro2: 'sons/personagem/hero_shade_dash_1.wav',
    sopro3: 'sons/personagem/hero_dash.wav', sonho: 'sons/personagem/hero_dream_nail_slash.wav', banco: 'sons/outro/UI/ui_save-resources.wav', impacto: 'sons/personagem/hero_quake_spell_impact.wav'
  };
  /* o que toca primeiro carrega primeiro */
  const ORDEM = ['correntes', 'portao', 'sombra', 'carga', 'carga2', 'carga3', 'cristal', 'pronto', 'vidro', 'vazio', 'furia', 'sopro1', 'sopro2', 'sopro3', 'sonho', 'banco', 'impacto'];
  const urlRecurso = p => 'recursos/' + p.split('/').map(encodeURIComponent).join('/');
  function volumes() { let s = {}; try { s = JSON.parse(localStorage.getItem('portfolio:set') || '{}') || {}; } catch (e) { /* ignora */ } return { mus: s.muted ? 0 : Math.min(.8, s.vol ?? .55), fx: Math.min(1, s.sfxVol ?? .6) }; }
  /* na porta: a música e os bytes dos efeitos já vêm vindo (o AudioContext só nasce no clique, como o navegador exige) */
  const BYTES = {}; let baixando = null, MUSICA = null, som = { bufs: {}, decod: {} };
  function prepararMusica() {
    if (MUSICA) return MUSICA;
    let nome = String((dados && dados.abertura && dados.abertura.musica) || '02 Enter Hallownest');
    if (!/\.(mp3|ogg|m4a|wav)$/i.test(nome)) nome += '.mp3';
    /* a música toca pelo próprio elemento de áudio (fora do AudioContext: assim ela toca mesmo se os efeitos falharem) */
    const el = new Audio(); el.preload = 'auto'; el.src = urlRecurso('musicas/' + nome.replace(/^\/+|^musicas\//g, '')); el.volume = 0;
    return (MUSICA = el);
  }
  function baixarEfeitos() {
    if (baixando) return baixando;
    const fila = ORDEM.slice();
    const um = async () => { while (fila.length) { const k = fila.shift(); if (BYTES[k]) continue;
      try { const r = await fetch(urlRecurso(ARQS[k])); if (r.ok) { BYTES[k] = await r.arrayBuffer(); decodificar(k); } } catch (e) { /* sem o arquivo: fica a síntese */ } } };
    return (baixando = Promise.all([um(), um(), um()]));
  }
  function decodificar(k) {
    const S = som; if (!S.C || S.bufs[k] || S.decod[k] || !BYTES[k]) return; S.decod[k] = 1;
    try { const r = S.C.decodeAudioData(BYTES[k].slice(0), b => { S.bufs[k] = b; }, () => { /* arquivo ruim: fica a síntese */ }); if (r && r.catch) r.catch(() => { /* idem */ }); } catch (e) { /* idem */ }
  }
  function criarAudio() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    let A; try { A = new AC(); } catch (e) { return false; }
    const v = volumes(); som = { bufs: {}, decod: {}, C: A, v };
    som.mestre = A.createGain(); som.mestre.connect(A.destination);
    som.fx = A.createGain(); som.fx.gain.value = .35 + v.fx; som.fx.connect(som.mestre);
    /* eco de caverna: ruído que se apaga devagar */
    const n = Math.round(A.sampleRate * 2.8), ir = A.createBuffer(2, n, A.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let ult = 0; for (let i = 0; i < n; i++) { ult = ult * .6 + (Math.random() * 2 - 1) * .4; d[i] = ult * Math.pow(1 - i / n, 2.4); } }
    som.eco = A.createConvolver(); som.eco.buffer = ir; const ge = A.createGain(); ge.gain.value = .5; som.eco.connect(ge); ge.connect(som.mestre);
    const ruido = (seg, marrom) => { const m = Math.round(A.sampleRate * seg), b = A.createBuffer(1, m, A.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < m; i++) { const w = Math.random() * 2 - 1; if (marrom) { u = (u + .02 * w) / 1.02; d[i] = u * 3.5; } else d[i] = w; } return b; };
    som.marrom = ruido(4, true); som.branco = ruido(2.5, false);
    for (const k of Object.keys(BYTES)) decodificar(k);
    return true;
  }
  function osc(tipo, f0, f1, quando, dur, v, destino) {
    const A = som.C, o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, quando); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), quando + dur);
    g.gain.setValueAtTime(.0001, quando); g.gain.exponentialRampToValueAtTime(v, quando + Math.min(.03, dur * .2)); g.gain.exponentialRampToValueAtTime(.0001, quando + dur);
    o.connect(g); g.connect(destino || som.fx); o.start(quando); o.stop(quando + dur + .05); return g;
  }
  function ruidoEm(quando, dur, tipo, f0, f1, v, q, eco) {
    const A = som.C, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = som.branco; s.loop = true;
    f.type = tipo; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, quando); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), quando + dur);
    g.gain.setValueAtTime(.0001, quando); g.gain.exponentialRampToValueAtTime(v, quando + Math.min(.02, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, quando + dur);
    s.connect(f); f.connect(g); g.connect(som.fx); if (eco) { const e = A.createGain(); e.gain.value = eco; g.connect(e); e.connect(som.eco); }
    s.start(quando, Math.random() * 2); s.stop(quando + dur + .05);
  }
  function arquivo(k, quando, v, o) {
    const b = som.bufs[k]; if (!b) return; o = o || {}; const A = som.C, s = A.createBufferSource(), g = A.createGain();
    s.buffer = b; s.playbackRate.value = o.taxa || 1; g.gain.value = v;
    if (A.createStereoPanner && o.pan) { const p = A.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(som.fx); } else g.connect(som.fx);
    if (o.eco) { const e = A.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(som.eco); }
    s.connect(g); s.start(Math.max(A.currentTime, quando));
  }
  function sino(quando, f, v) {
    for (const [m, a, d] of [[1, 1, 2.6], [2.01, .45, 1.6], [3.02, .25, 1.1], [4.17, .12, .7]]) { const g = osc('sine', f * m, f * m, quando, d, v * a); const e = som.C.createGain(); e.gain.value = .9; g.connect(e); e.connect(som.eco); }
  }
  /* os efeitos em arquivo, com a hora de cada um: entram a cada quadro, assim que o arquivo chega (os atrasados ficam de fora) */
  function eventosArquivo() {
    const n = Math.max(1, rotulos.length || 5), passo = Math.min(.55, 2.4 / n);
    return [['correntes', .9, .38, { pan: -.35, eco: .35 }], ['correntes', 3.4, .3, { pan: .4, taxa: .9, eco: .35 }], ['portao', R.livro - .05, .55, { eco: .4 }], ['sombra', R.brilho, .4, { eco: .45 }],
      ['carga', R.orbe + .9, .5, { eco: .3 }], ['carga2', R.fala2 - .2, .42, { eco: .3 }], ['carga3', R.racha - .3, .38], ['correntes', R.racha + .1, .36, { taxa: 1.15, eco: .3 }], ['cristal', R.racha + .2, .3, { eco: .3 }],
      ['pronto', R.estouro - .45, .5, { eco: .4 }], ['vidro', R.estouro, .85, { eco: .45 }], ['vazio', R.estouro + .02, .7, { eco: .5 }], ['furia', R.estouro + .35, .32, { eco: .5 }],
      ['sopro1', R.estouro + .6, .42, { pan: -.4, eco: .3 }], ['sopro2', R.estouro + 1.4, .36, { pan: .45, eco: .3 }], ['sopro3', R.estouro + 2.3, .3, { pan: -.2, eco: .3 }], ['sopro1', R.estouro + 3.2, .3, { pan: .3, taxa: .9, eco: .3 }],
      ['sonho', R.marcas - .15, .42, { eco: .45 }], ['banco', R.marcas + passo * (n - 1) + .25, .32, { eco: .4 }], ['impacto', R.titulo, .34, { eco: .55 }]]
      .map(([k, q, v, o]) => ({ k, q, v, o: o || {}, feito: false }));
  }
  function efeitosDoQuadro() {
    if (!som.C || som.t0 == null || !som.evs) return;
    for (const e of som.evs) { if (e.feito || t < e.q - .3) continue; if (t > e.q + .12) { e.feito = true; continue; } if (som.bufs[e.k]) { arquivo(e.k, som.t0 + e.q, e.v, e.o); e.feito = true; } }
  }
  /* o volume da música acompanha a cena: sobe do nada, cresce até o estouro e se apaga enquanto o título pousa */
  function volumeMusica() {
    const el = som.el; if (!el) return;
    const mv = (som.v ? som.v.mus : .55) * .85, env = t < 3.5 ? .7 * suave(t / 3.5) : t < R.estouro ? .7 + .3 * (t - 3.5) / (R.estouro - 3.5) : t < R.sai - .9 ? 1 : Math.max(0, 1 - (t - (R.sai - .9)) / 2.4);
    try { el.volume = Math.max(0, Math.min(1, mv * env)); } catch (e) { /* no iPhone o volume é do aparelho */ }
  }
  /* a síntese (graves, batidas, rachaduras, estouro, sinos, baque): marcada de uma vez no relógio do áudio, sem esperar arquivo nenhum */
  function marcarSintese(T0) {
    const A = som.C, agora = A.currentTime, em = s => T0 + s, ja = s => T0 + s >= agora - .05;
    const f = A.createBiquadFilter(), g = A.createGain(); f.type = 'lowpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(110, em(0)); f.frequency.linearRampToValueAtTime(240, em(R.livro)); f.frequency.linearRampToValueAtTime(520, em(R.orbe)); f.frequency.exponentialRampToValueAtTime(1500, em(R.estouro));
    g.gain.setValueAtTime(.0001, em(0)); g.gain.exponentialRampToValueAtTime(.08, em(4)); g.gain.linearRampToValueAtTime(.12, em(R.orbe)); g.gain.linearRampToValueAtTime(.19, em(R.estouro - .05)); g.gain.linearRampToValueAtTime(.0001, em(R.estouro + .04));
    for (const [fr, tp, det] of [[41.2, 'sawtooth', 0], [41.2, 'sawtooth', 8], [61.7, 'triangle', -5], [82.4, 'sine', 4]]) { const o = A.createOscillator(); o.type = tp; o.frequency.value = fr; o.detune.value = det; o.connect(f); o.start(Math.max(agora, em(0))); o.stop(em(R.estouro + .2)); }
    f.connect(g); g.connect(som.fx);
    const rn = A.createBufferSource(), fr = A.createBiquadFilter(), gr = A.createGain(); rn.buffer = som.marrom; rn.loop = true; fr.type = 'lowpass'; fr.frequency.value = 240;
    gr.gain.setValueAtTime(.0001, em(0)); gr.gain.exponentialRampToValueAtTime(.16, em(5)); gr.gain.linearRampToValueAtTime(.3, em(R.estouro - .05)); gr.gain.linearRampToValueAtTime(.0001, em(R.estouro + .1));
    rn.connect(fr); fr.connect(gr); gr.connect(som.fx); rn.start(Math.max(agora, em(0))); rn.stop(em(R.estouro + .3));
    if (ja(R.livro)) osc('sine', 70, 34, em(R.livro), 1.2, .35);
    for (const b of batidas) if (ja(b)) { const k = (b - R.brilho) / (R.estouro - R.brilho); osc('sine', 66, 36, em(b), .34, .3 + .35 * k); osc('sine', 58, 33, em(b + .2), .3, (.3 + .35 * k) * .55); }
    if (ja(R.racha - .5)) ruidoEm(em(R.racha - .5), R.estouro - R.racha + .5, 'bandpass', 380, 5200, .22, 1.6);
    for (let i = 0; i < 18; i++) { const q = R.racha + (R.estouro - R.racha) * Math.sqrt(Math.random()); if (ja(q)) ruidoEm(em(q), .03 + Math.random() * .05, 'highpass', 2600, 2600, .12 + Math.random() * .12, .7); }
    if (ja(R.estouro)) {
      osc('sine', 95, 26, em(R.estouro), 2.4, .85); osc('triangle', 60, 22, em(R.estouro), 1.7, .4); ruidoEm(em(R.estouro), 2.6, 'lowpass', 9000, 260, .5, .7, .6);
      ruidoEm(em(R.estouro + .3), 3.6, 'bandpass', 6000, 3000, .05, 1.2, .8);
      for (const [d, fq] of [[.4, 1318.5], [.9, 1568], [1.5, 1760], [2.2, 2093]]) sino(em(R.estouro + d), fq, .05);
    }
    if (ja(R.selo)) {
      const fp = A.createBiquadFilter(), gp = A.createGain(); fp.type = 'lowpass'; fp.frequency.value = 900;
      gp.gain.setValueAtTime(.0001, em(R.selo)); gp.gain.exponentialRampToValueAtTime(.07, em(R.selo + 2)); gp.gain.setValueAtTime(.07, em(R.titulo)); gp.gain.exponentialRampToValueAtTime(.0001, em(R.sai + 1.2));
      for (const [fq, tp, det] of [[110, 'triangle', 0], [164.8, 'sine', 3], [220, 'triangle', -4], [261.6, 'sine', 5]]) { const o = A.createOscillator(); o.type = tp; o.frequency.value = fq; o.detune.value = det; o.connect(fp); o.start(em(R.selo)); o.stop(em(R.sai + 1.3)); }
      fp.connect(gp); gp.connect(som.fx); const e = A.createGain(); e.gain.value = .5; gp.connect(e); e.connect(som.eco);
      osc('sine', 52, 30, em(R.selo + .1), 2, .3);
    }
    const n = Math.max(1, rotulos.length || 5), passo = Math.min(.55, 2.4 / n), escala = [880, 987.8, 1174.7, 1318.5, 1568, 1760, 2093];
    for (let i = 0; i < n; i++) { const q = R.marcas + i * passo; if (ja(q)) { sino(em(q), escala[i % escala.length], .1); ruidoEm(em(q), .5, 'highpass', 5000, 9000, .04, .8, .6); } }
    for (let i = 0; i < n; i++) { const q = R.esfria + i * .12; if (ja(q)) sino(em(q), escala[(n - 1 - i) % escala.length] / 2, .04); }
    if (ja(R.titulo)) { osc('sine', 72, 30, em(R.titulo), 1.6, .55); ruidoEm(em(R.titulo), .5, 'lowpass', 600, 120, .3, .7, .6); }
  }
  /* no clique: o AudioContext nasce aqui (dentro do gesto), a música começa e a síntese é marcada assim que o áudio anda */
  function comecarSom() {
    baixarEfeitos();
    const el = prepararMusica();
    if (!som.C && !criarAudio()) som = { bufs: {}, decod: {}, v: volumes() };
    som.tocando = true; som.el = el; som.evs = eventosArquivo(); som.t0 = null;
    try { el.currentTime = 0; } catch (e) { /* ainda sem dados: começa do zero mesmo */ }
    try { el.volume = 0; const p = el.play(); if (p && p.catch) p.catch(() => { /* sem música: fica a síntese */ }); } catch (e) { /* ignora */ }
    const A = som.C; if (!A) return;
    const S = som, ligar = () => {
      if (estado !== 'rodando' || som !== S || S.t0 != null || A.state !== 'running') return;
      /* o relógio da abertura passa a ser o do áudio, sem pular o que já passou */
      S.t0 = A.currentTime - (performance.now() - t0) / 1000;
      try { marcarSintese(S.t0); } catch (e) { console.warn('Portfólio: som da abertura', e); }
    };
    A.onstatechange = ligar;
    if (A.state === 'running') ligar(); else { try { const r = A.resume(); if (r && r.then) r.then(ligar, () => { /* o navegador não deixou: fica só a música */ }); } catch (e) { /* ignora */ } }
  }
  function relogio() {
    if (som.C && som.t0 != null && som.C.state === 'running') return Math.max(0, som.C.currentTime - som.t0);
    return (performance.now() - t0) / 1000;
  }
  function pararSom(rapido) {
    const S = som; som = { bufs: {}, decod: {} }; const dur = rapido ? .45 : 1.6;
    if (S.el) { const el = S.el, v0 = el.volume, ini = performance.now(); const id = setInterval(() => { const k = Math.min(1, (performance.now() - ini) / (dur * 1000)); try { el.volume = v0 * (1 - k); } catch (e) { /* ignora */ } if (k >= 1) { clearInterval(id); try { el.pause(); } catch (e) { /* ignora */ } } }, 40); }
    if (!S.C) return;
    const A = S.C, agora = A.currentTime;
    try { S.mestre.gain.cancelScheduledValues(agora); S.mestre.gain.setValueAtTime(Math.max(.0001, S.mestre.gain.value), agora); S.mestre.gain.exponentialRampToValueAtTime(.0001, agora + dur); } catch (e) { /* ignora */ }
    setTimeout(() => { try { A.close(); } catch (e) { /* ignora */ } }, (dur + .15) * 1000);
  }
  /* para os testes: o estado do som da abertura */
  const estadoDoSom = () => ({ estado, audio: som.C ? som.C.state : null, relogioDoAudio: som.t0 != null, efeitos: Object.keys(som.bufs || {}).length, baixados: Object.keys(BYTES).length, musica: som.el ? { tocando: !som.el.paused, volume: +som.el.volume.toFixed(2), tempo: +som.el.currentTime.toFixed(1) } : null });

  /* ---------- montar, tocar, pular ---------- */
  function preparar() {
    calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; FONTE_D = fonte('--display');
    const areas = (dados && dados.areas) || [];
    mapaEl.textContent = ''; mapaEl.classList.remove('on', 'apaga');
    rotulos = areas.map((a, j) => {
      const r = document.createElement('div'); r.className = 'ab-rotulo';
      const n = document.createElement('span'); n.className = 'ab-rn'; n.textContent = romanoCurto(j + 2);
      const m = document.createElement('span'); m.className = 'ab-rm'; m.textContent = a.materia || '';
      r.append(n, m); mapaEl.append(r); return r;
    });
    /* as batidas da luz: cada vez mais perto até o estouro */
    batidas = []; for (let b = R.brilho + .3, gap = 1.25; b < R.estouro - .25; b += gap, gap = Math.max(.4, gap * .88)) batidas.push(b);
    medir();
    feitos = {}; falasEl.textContent = ''; tituloEl.classList.remove('on'); nomeEl.removeAttribute('style');
    const nome = (dados && dados.site && dados.site.nome) || 'Portfólio';
    nomeEl.textContent = '';
    [...nome].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; s.style.setProperty('--i', i); nomeEl.append(s); });
    document.getElementById('abSub').textContent = (dados && dados.site && dados.site.subtitulo) || '';
  }
  function fala(i) {
    const txt = ((dados && dados.abertura && dados.abertura.falas) || [])[i];
    if (!txt) return;
    const p = document.createElement('p'); p.className = 'ab-fala'; p.textContent = txt; falasEl.append(p);
    requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on')));
    setTimeout(() => { p.classList.add('sai'); setTimeout(() => p.remove(), 900); }, DURA[i] * 1000);
  }
  function cobrir() {
    if (!dados) dados = window.CONTEUDO && window.CONTEUDO.dados;
    /* a música do site para enquanto a abertura toca a sua (e volta depois) */
    musicaDoSite = false;
    try { if (typeof MUS !== 'undefined' && MUS.playing && typeof musicPause === 'function') { musicPause(); musicaDoSite = true; } } catch (e) { /* ignora */ }
    raiz.classList.add('com-abertura', 'abertura-cobrindo');
    ov.classList.remove('saindo', 'pousando', 'fora');
  }
  /* mostra "Clique para começar" (o som precisa de um gesto) e já vai buscando a música e os efeitos */
  function mostrarPorta() {
    if (estado !== 'parado') return;
    cobrir(); preparar(); estado = 'porta'; ov.classList.add('na-porta');
    if (portaEl) { portaEl.hidden = false; requestAnimationFrame(() => portaEl.classList.add('on')); portaEl.focus({ preventScroll: true }); }
    baixarEfeitos(); prepararMusica();
    t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(quadroPorta);
    aosPoucos = setTimeout(pintarAosPoucos, 120);
  }
  function rodar() {
    estado = 'rodando'; ov.classList.remove('na-porta');
    if (portaEl) { portaEl.classList.remove('on'); setTimeout(() => { if (estado !== 'porta') portaEl.hidden = true; }, 500); }
    t = 0; t0 = performance.now(); feitos = {};
    comecarSom(); plano('cor'); aosPoucos = setTimeout(pintarAosPoucos, 60);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(quadro);
    pularEl.focus({ preventScroll: true });
  }
  /* "Rever abertura" (um clique: o som já pode tocar) ou o começo pela porta */
  function tocar(forcado) {
    if (estado === 'rodando') return;
    if (estado === 'porta') { rodar(); return; }
    if (forcado) window.scrollTo({ top: 0, behavior: 'instant' });
    cobrir(); preparar(); rodar();
  }
  function encerrar(imediato) {
    const naturalmente = estado === 'rodando' && t >= R.sai - .05, comSom = !!som.tocando;
    estado = 'parado';
    pararSom(!naturalmente);
    raiz.classList.remove('abertura-cobrindo'); ov.classList.remove('na-porta');
    if (portaEl) { portaEl.classList.remove('on'); portaEl.hidden = true; }
    try { sessionStorage.setItem(CHAVE, '1'); } catch (e) { /* sem armazenamento: tudo bem */ }
    const acabar = () => {
      cancelAnimationFrame(raf);
      ov.classList.add('fora'); ov.classList.remove('saindo', 'pousando');
      raiz.classList.remove('com-abertura', 'abertura-pousando');
      falasEl.textContent = '';
      const alvo = document.activeElement;
      if (!alvo || alvo === document.body || ov.contains(alvo)) { const m = document.getElementById('conteudo'); if (m) m.focus({ preventScroll: true }); }
      /* a música do site volta (se estava tocando) ou entra depois que o título pousa (para quem assistiu com som) */
      if (musicaDoSite) { musicaDoSite = false; setTimeout(() => { try { if (typeof musicPlay === 'function') musicPlay(); } catch (e) { /* ignora */ } }, 400); }
      else if (naturalmente && comSom) setTimeout(() => { try { if (typeof audioWake === 'function') audioWake(); } catch (e) { /* ignora */ } }, 500);
    };
    if (imediato) { acabar(); return; }
    /* fim natural: o título pousa exatamente sobre o título do site enquanto o escuro se desfaz */
    const h1 = document.querySelector('.hero h1');
    if (naturalmente && h1 && scrollY < 40) {
      const a = nomeEl.getBoundingClientRect(), b = h1.getBoundingClientRect();
      ov.classList.add('pousando'); raiz.classList.add('abertura-pousando');
      nomeEl.style.transformOrigin = '0 0'; nomeEl.style.transition = 'transform 1.25s cubic-bezier(.65,0,.25,1)';
      requestAnimationFrame(() => { nomeEl.style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`; });
      cancelAnimationFrame(raf); setTimeout(acabar, 1350); return;
    }
    ov.classList.add('saindo'); setTimeout(acabar, 1150);
  }
  function travar(e) {
    if (estado === 'parado') return;
    if (e.type === 'keydown') {
      if (estado === 'porta' && ['Enter', ' ', 'Spacebar'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); rodar(); return; }
      if (!['Escape', 'Enter', ' ', 'Spacebar', 'ArrowDown', 'PageDown'].includes(e.key)) return;
      e.preventDefault();
    }
    e.stopPropagation();
    encerrar(false);
  }

  pularEl.addEventListener('click', e => { e.stopPropagation(); encerrar(false); });
  ov.addEventListener('click', () => { if (estado === 'porta') rodar(); else if (estado === 'rodando') encerrar(false); });
  addEventListener('keydown', travar, true);
  addEventListener('wheel', travar, { capture: true, passive: true });
  addEventListener('touchmove', travar, { capture: true, passive: true });
  addEventListener('resize', () => { if (estado === 'parado') return; clearTimeout(redim); redim = setTimeout(() => { medir(); pintarAosPoucos(); }, 160); });

  window.ABERTURA = { tocar, estadoDoSom, estado: () => estado, pular: () => { if (estado !== 'parado') encerrar(false); } };

  const CT = window.CONTEUDO;
  (CT ? CT.pronto : Promise.resolve(null)).then(d => {
    dados = d;
    if (!raiz.classList.contains('com-abertura')) { ov.classList.add('fora'); return; }
    const modo = (d && d.abertura && d.abertura.mostrar) || 'sempre';
    let vista = false;
    try { vista = !!sessionStorage.getItem(CHAVE); } catch (e) { /* ignora */ }
    const forcado = /[?&]abertura\b/.test(location.search), roteiro = /[?&](apresentacao|roteiro)\b/.test(location.search);
    if (!d || roteiro || (!forcado && (modo === 'nunca' || (modo === 'uma_vez_por_sessao' && vista)))) { encerrar(true); return; }
    /* espera as fontes do dono (no máximo 1,5 s) e mostra a porta */
    const ate = ms => new Promise(r => setTimeout(r, ms));
    Promise.race([CT.fontesProntas || Promise.resolve(), ate(1500)]).then(() => { if (estado === 'parado' && raiz.classList.contains('com-abertura')) mostrarPorta(); });
  });
})();
