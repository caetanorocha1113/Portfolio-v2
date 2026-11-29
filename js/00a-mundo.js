/* ---------- mundo: o mapa 2D do portfólio ----------
   Gera, a partir da lista de regiões (início, uma por matéria, fim), um mapa de salas ligadas
   como num metroidvania: cada região é uma fileira de salas (poço de entrada, salão, corredor, câmara,
   uma gruta embaixo do salão) e as fileiras se alternam para a direita e para a esquerda, descendo.
   Depois da câmara, uma ala para explorar no modo Jogo (passagem e galeria) termina numa parede falsa:
   atrás dela fica uma sala secreta (m.segredos). O Passeio segue só pela fileira principal.

   Cada sala é um retângulo com um chão e um teto desenhados como curvas (amostradas a cada PASSO).
   O espaço livre do mapa é a união dos interiores das salas; o resto é rocha. As portas nascem sozinhas
   onde duas salas encostam (o teto desce até a altura da porta perto da parede); os poços são buracos
   no chão de uma sala e no teto da sala de baixo.

   Só dados e consultas, sem desenho: usado pelo motor (js/02b, 03, 04) e pelo mapa do início (js/00b).
   Global exposto: MUNDO. */
(function () {
  'use strict';
  const PASSO = 10, PORTA = 330, ROCHA = 300, BURACO = 300;

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ruido(r) { const v = Array.from({ length: 256 }, r); return x => { const i = Math.floor(x), f = x - i, a = v[((i % 256) + 256) % 256], b = v[(((i + 1) % 256) + 256) % 256], t = (1 - Math.cos(f * Math.PI)) / 2; return a + (b - a) * t; }; }
  const suave = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
  const entre = (a, b, r) => a + (b - a) * r();

  function novaSala(tipo, regiao, x, y, w, h) {
    return { id: 0, tipo, regiao, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), n: 0, chao: null, teto: null,
      ligE: false, ligD: false, buracosChao: [], buracosTeto: [], abismo: null, ceu: false, plataformas: [], vagas: [], frente: [] };
  }

  /* ---------- consultas (rápidas: o motor chama várias vezes por quadro) ---------- */
  function amostra(arr, s, x) {
    const f = (x - s.x) / PASSO;
    if (f < -.01 || f > s.n - 1 + .01) return NaN;
    const k = Math.max(0, Math.min(s.n - 2, Math.floor(f))), t = Math.max(0, Math.min(1, f - k)), a = arr[k], b = arr[k + 1];
    if (a !== a || b !== b) return t < .5 ? a : b;
    return a + (b - a) * t;
  }
  const chaoEm = (s, x) => amostra(s.chao, s, x);
  const tetoEm = (s, x) => amostra(s.teto, s, x);

  /* ---------- montagem ---------- */
  function gerar(regioes, semente) {
    const salas = [], regs = regioes.map((g, i) => ({ ...g, i, salas: [], dir: 1 }));
    const add = s => { s.id = salas.length; salas.push(s); regs[s.regiao].salas.push(s.id); return s; };
    const liga = (a, b, dir) => { if (dir > 0) { a.ligD = true; b.ligE = true; } else { a.ligE = true; b.ligD = true; } };
    const N = regs.length;

    /* região 0: a vila, na superfície, com céu aberto */
    const V = add(novaSala('vila', 0, 0, -1500, 5200, 1500));
    V.ceu = true;
    regs[0].dir = 1;
    const filas = [[V]], segredos = [], selos = [], bancos = [];
    let buracoX = V.x + V.w - 560, acima = V, fundoMax = 0, dir = -1, base = 0, ultima = null;
    V.buracosChao.push([buracoX - BURACO / 2, buracoX + BURACO / 2]);
    bancos.push({ reg: 0, sala: V.id, fx: .48 });
    /* o lugar de cada morador na vila (js/08d-moradores.js): os enfeites não ocupam esses pontos */
    V.pontos = { mestre: .2, anciao: .445, banco: .48, loja: .64, larvas: .78 };
    /* porão secreto à esquerda da vila, atrás de uma parede falsa */
    const SV = add(novaSala('segredo', 0, V.x - 1150, -600, 1150, 600));
    liga(SV, V, 1); SV.secreta = true;
    segredos.push({ chave: 'vila', sala: SV.id, viz: V.id, x: V.x });
    /* como se entra em cada região: de cima (um poço) ou do lado (um portal, na mesma altura da anterior).
       As duas formas se alternam: o mapa cresce para baixo e também para os lados. A última (o fim) é sempre por cima. */
    const entra = regs.map((g, i) => i <= 1 || i === N - 1 ? 'v' : i % 2 === 0 ? 'h' : 'v');
    const ALTURA_LINHA = 1950;

    for (let i = 1; i < N; i++) {
      const r = rng((semente || 7) * 1000 + i * 77), fim = i === N - 1, chefe = !fim && !!regs[i].chefe, saida = i < N - 1 ? entra[i + 1] : null;
      if (entra[i] === 'v' && i > 1) dir = -dir;
      regs[i].dir = dir;
      /* o salão guarda o 1º trimestre; a câmara, o 2º; a galeria embaixo dela, o 3º (js/04b-segredos.js) */
      const Hw = fim ? 2900 : Math.round(entre(3200, 4000, r)), Hh = fim ? 1450 : Math.round(entre(1080, 1300, r));
      const Cw = Math.round(entre(850, 1300, r)), Ch = 400;
      const Aw = Math.round(entre(2300, 2900, r)), Ah = Math.round(entre(950, 1150, r));
      const fila = [];
      let cursor, anterior;
      if (entra[i] === 'v') {
        /* poço: do buraco da sala de cima até a base de uma fileira nova (abaixo de tudo o que já existe) */
        base = fundoMax + ROCHA + (fim ? Hh : ALTURA_LINHA);
        const Sw = 620, Sy = acima.y + acima.h;
        const S = add(novaSala('poco', i, buracoX - Sw / 2, Sy, Sw, base - Sy));
        S.buracosTeto.push([buracoX - BURACO / 2, buracoX + BURACO / 2]);
        /* o poço junta duas terras: em cima ainda tem a cor da região de onde se vem */
        S.temaAcima = acima.regiao !== i ? regs[acima.regiao].tema : null; S.regiaoAcima = acima.regiao !== i ? acima.regiao : null;
        cursor = dir > 0 ? S.x + S.w : S.x; anterior = S; fila.push(S);
      } else {
        /* portal: entra-se pelo lado, pela porta de saída da região anterior, na mesma altura */
        const w = Math.round(entre(800, 1000, r)), h = 600, x = dir > 0 ? ultima.x + ultima.w : ultima.x - w;
        const P = add(novaSala('portal', i, x, base - h, w, h));
        P.temaAntes = regs[ultima.regiao].tema; P.regiaoAntes = ultima.regiao; P.dir = dir;
        liga(ultima, P, dir);
        cursor = dir > 0 ? P.x + P.w : P.x; anterior = P; fila.push(P);
      }
      const poe = (t, w, h, extra) => { const x = dir > 0 ? cursor : cursor - w, s = add(novaSala(t, i, x, base - h, w, h)); cursor = dir > 0 ? x + w : x; liga(anterior, s, dir); anterior = s; fila.push(s); return Object.assign(s, extra || {}); };
      if (fim) {
        const F = poe('fim', Hw, Hh);
        F.abismo = dir > 0 ? [F.x + 1050, F.x + F.w + 1] : [F.x - 1, F.x + F.w - 1050];
        fundoMax = Math.max(fundoMax, base);
        filas.push(fila);
        continue;
      }
      const H = poe('salao', Hw, Hh, { tri: 1 }), Co = poe('corredor', Cw, Ch, { tri: 1 }), A = poe('camara', Aw, Ah, { tri: 2 });
      fundoMax = Math.max(fundoMax, base);
      /* gruta sob o salão (1º trimestre) */
      {
        const gw = 1200, gh = 680, gx = Math.round(H.x + H.w * (i % 2 ? .3 : .6) - gw / 2 + (r() - .5) * H.w * .1), hx = gx + gw / 2;
        const G = add(novaSala('gruta', i, gx, base, gw, gh)); G.tri = 1;
        H.buracosChao.push([hx - 130, hx + 130]); G.buracosTeto.push([hx - 130, hx + 130]);
        fundoMax = Math.max(fundoMax, G.y + G.h);
      }
      /* mirante em cima do salão: um buraco no teto, alcançado pelas plataformas (com o salto duplo ou as garras) */
      {
        const mw = 1100, mh = 480, mx = Math.round(H.x + H.w * (i % 2 ? .72 : .28)), M = add(novaSala('mirante', i, mx - mw / 2, H.y - mh, mw, mh));
        M.tri = 1; H.buracosTeto.push([mx - 120, mx + 120]); M.buracosChao.push([mx - 120, mx + 120]); H.mirante = mx;
      }
      /* galeria sob a câmara (3º trimestre; numa matéria sem ele, fica com o 2º), com a passagem e a sala secreta seguindo por baixo da antessala e da arena
         (numa região que sai por um buraco na própria câmara, a ala vai para trás, para não cruzar o poço seguinte) */
      {
        const frente = chefe || saida !== 'v', ld = frente ? dir : -dir;
        const gw = Math.round(entre(1800, 2200, r)), gh = Math.round(entre(760, 900, r)), gx = frente ? (dir > 0 ? A.x + A.w * .28 : A.x + A.w * .72 - gw) : (dir > 0 ? A.x + A.w * .55 - gw : A.x + A.w * .45), hx = ld > 0 ? gx + 260 : gx + gw - 260;
        const G = add(novaSala('galeria', i, gx, base, gw, gh)); G.tri = 3; G.dir = ld;
        A.buracosChao.push([hx - 130, hx + 130]); G.buracosTeto.push([hx - 130, hx + 130]);
        let c2 = ld > 0 ? G.x + G.w : G.x, ant = G;
        for (const [t, w, h] of (frente ? [['passagem', Math.round(entre(700, 900, r)), 450]] : []).concat([['segredo', Math.round(entre(1000, 1200, r)), Math.round(entre(560, 660, r))]])) {
          const x = ld > 0 ? c2 : c2 - w, s2 = add(novaSala(t, i, x, base + gh - h, w, h)); s2.tri = 3;
          c2 = ld > 0 ? x + w : x; liga(ant, s2, ld);
          if (t === 'segredo') { s2.secreta = true; segredos.push({ chave: regs[i].id || 'r' + i, sala: s2.id, viz: ant.id, x: ld > 0 ? x : x + w }); }
          ant = s2;
        }
        fundoMax = Math.max(fundoMax, G.y + G.h);
      }
      if (chefe) {
        /* antessala com o banco e, depois, a arena: uma sala fechada, com um portão de cada lado.
           O de entrada fecha quando a luta começa; o de saída só abre quando o Guardião cai (js/08c-chefes.js). */
        const As = poe('antessala', 900, 620);
        bancos.push({ reg: i, sala: As.id, fx: .5, antessala: true });
        /* a arena cabe numa tela (a câmera fica presa nela durante a luta): os Guardiões sempre à vista */
        const Wa = 1500, Ha = 1000, Ar = poe('arena', Wa, Ha, { dir });
        const ex = dir > 0 ? Ar.x : Ar.x + Ar.w, sx = dir > 0 ? Ar.x + Ar.w : Ar.x;
        selos.push({ chave: regs[i].id || 'r' + i, reg: i, sala: Ar.id, antessala: As.id, dir,
          entrada: { x0: ex - 34, x1: ex + 34, y0: base - PORTA - 40, y1: base + 6, x: ex },
          saida: { x0: sx - 34, x1: sx + 34, y0: base - PORTA - 40, y1: base + 6, x: sx }, aberto: false, fechado: false, trancado: false });
        fila.arena = Ar;
      } else bancos.push({ reg: i, sala: H.id, fx: .5 });
      /* a saída da região: pelo lado (a próxima continua na mesma altura) ou por um buraco no chão (a próxima fica embaixo) */
      if (saida === 'v') {
        const B = chefe ? poe('beiral', 820, 560) : A, hx = dir > 0 ? B.x + B.w - (chefe ? 300 : 700) : B.x + (chefe ? 300 : 700);
        B.buracosChao.push([hx - BURACO / 2, hx + BURACO / 2]);
        acima = B; buracoX = hx; B.saidaBuraco = true;
      }
      ultima = anterior;
      filas.push(fila);
    }

    for (const s of salas) moldar(s, rng(5000 + s.id * 31));
    /* paredes falsas: tapam a porta da sala secreta até o jogador quebrar (o motor marca .aberto) */
    for (const g of segredos) { const S = salas[g.sala], base = S.y + S.h; g.parede = { x0: g.x - 46, x1: g.x + 46, y0: base - PORTA - 30, y1: base + 6 }; g.aberto = false; }
    for (const s of salas) plataformas(s, rng(9000 + s.id * 17));
    for (const s of salas) vagas(s, rng(13000 + s.id * 29));
    /* bancos: no chão firme da sala (o motor desenha e deixa sentar) */
    for (const b of bancos) { const S = salas[b.sala]; let x = S.x + S.w * b.fx;
      for (const d of [0, 60, -60, 120, -120, 200, -200]) { const c = chaoEm(S, x + d); if (c === c && !S.buracosChao.some(([a, q]) => x + d > a - 140 && x + d < q + 140)) { x += d; break; } }
      b.x = Math.round(x); b.y = chaoEm(S, b.x); }

    const m = { salas, regioes: regs, PASSO, PORTA, segredos, selos, bancos };
    m.rota = rota(m, filas);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of salas) { x0 = Math.min(x0, s.x); y0 = Math.min(y0, s.y); x1 = Math.max(x1, s.x + s.w); y1 = Math.max(y1, s.y + s.h); }
    m.limites = { x0, y0, x1, y1 };
    for (const g of regs) {
      const ss = g.salas.map(k => salas[k]), principal = ss.find(s => s.tipo === 'salao' || s.tipo === 'vila' || s.tipo === 'fim') || ss[0];
      g.caixa = { x0: Math.min(...ss.map(s => s.x)), y0: Math.min(...ss.map(s => s.y)), x1: Math.max(...ss.map(s => s.x + s.w)), y1: Math.max(...ss.map(s => s.y + s.h)) };
      g.principal = principal.id;
    }
    Object.assign(m, consultas(m));
    return m;
  }

  /* chão e teto de uma sala: curvas suaves, planas perto das portas e dos buracos */
  function moldar(s, r) {
    const n = Math.ceil(s.w / PASSO) + 1, base = s.y + s.h, topo = s.y;
    s.n = n; s.chao = new Float32Array(n); s.teto = new Float32Array(n);
    const amp = { vila: [70, 0], salao: [80, 120], corredor: [16, 34], passagem: [22, 40], camara: [55, 90], galeria: [70, 110], segredo: [30, 60], poco: [0, 40], gruta: [45, 80], fim: [40, 70],
      arena: [0, 26], antessala: [8, 30], portal: [18, 40], beiral: [18, 40], mirante: [30, 50] }[s.tipo] || [40, 60];
    /* na arena e na antessala a porta é só a porta: o teto fica alto até perto da parede (uma sala fechada, de paredes retas) */
    const folgaTeto = 0, largaPorta = s.tipo === 'arena' || s.tipo === 'antessala' ? 90 : 300;
    const nc = ruido(r), nt = ruido(r), nt2 = ruido(r);
    const dist = (x, [a, b]) => x < a ? a - x : x > b ? x - b : 0;
    for (let k = 0; k < n; k++) {
      const lx = Math.min(k * PASSO, s.w), x = s.x + lx;
      const bump = amp[0] * nc(lx / 420), pend = amp[1] * Math.pow(nt(lx / 300), 1.6) + amp[1] * .5 * Math.pow(nt2(lx / 80), 3);
      const wE = s.ligE ? suave((lx - 50) / largaPorta) : 1, wD = s.ligD ? suave((s.w - lx - 50) / largaPorta) : 1, wp = Math.min(wE, wD);
      let wb = 1;
      for (const h of s.buracosChao) wb = Math.min(wb, suave((dist(x, h) - 20) / 170));
      let chao = base - bump * Math.min(wp, wb);
      for (const [a, b] of s.buracosChao) if (x >= a && x <= b) chao = NaN;
      if (s.abismo && x >= s.abismo[0] && x <= s.abismo[1]) chao = NaN;
      let wt = 1;
      for (const h of s.buracosTeto) wt = Math.min(wt, suave((dist(x, h) - 10) / 140));
      let teto = s.ceu ? topo : topo + (pend + folgaTeto) * wt;
      if (s.tipo !== 'poco' && !s.ceu && wp < 1) teto = Math.max(teto, (base - PORTA) * (1 - wp) + teto * wp);
      for (const [a, b] of s.buracosTeto) if (x >= a && x <= b) teto = topo - 1;
      s.chao[k] = chao; s.teto[k] = teto;
    }
  }

  /* plataformas que se atravessam por baixo e se pisa por cima */
  function plataformas(s, r) {
    const P = s.plataformas, longe = (x, folga) => !s.buracosChao.some(([a, b]) => x > a - folga && x < b + folga) && x > s.x + (s.ligE ? 380 : 160) && x < s.x + s.w - (s.ligD ? 380 : 160);
    if (s.tipo === 'poco') {
      /* degraus por igual, do chão até a boca do poço: dá para subir de volta só com o pulo simples */
      const base = s.y + s.h, topo = s.y + 150, n = Math.max(1, Math.ceil((base - 150 - topo) / 165));
      for (let k = 0; k <= n; k++) P.push({ x: s.x + s.w * (k % 2 ? .3 : .7), y: Math.round(base - 150 - (base - 150 - topo) * k / n), w: 150 });
    } else if (s.tipo === 'salao' || s.tipo === 'camara' || s.tipo === 'fim' || s.tipo === 'galeria') {
      const q = s.tipo === 'salao' || s.tipo === 'galeria' ? 4 : 3;
      for (let k = 0; k < q; k++) {
        const x = s.x + s.w * (.15 + .7 * (k + .25 + r() * .5) / q);
        if (!longe(x, 160) || (s.abismo && x > s.abismo[0] - 200 && x < s.abismo[1] + 200)) continue;
        const c = chaoEm(s, x);
        if (c !== c) continue;
        P.push({ x, y: Math.round(c - (190 + r() * 160)), w: Math.round(140 + r() * 90) });
      }
    }
    /* degraus até cada buraco no teto (o mirante em cima do salão, a câmara em cima da galeria): sempre dá para subir de volta.
       Por igual, no máximo 170 de um para o outro (o pulo simples alcança 209), e o último perto da boca do buraco.
       Antes a galeria não tinha degraus: quem caía nela (o caminho das salas secretas, como a câmara do π) não voltava */
    const escada = cx => {
      for (let i = P.length - 1; i >= 0; i--) if (Math.abs(P[i].x - cx) < 330) P.splice(i, 1);
      const c = chaoEm(s, cx), piso = c === c ? c : s.y + s.h, topo = s.y + 145, n = Math.max(1, Math.ceil((piso - 150 - topo) / 155));
      for (let k = 0; k <= n; k++) { const y = Math.round(piso - 150 - (piso - 150 - topo) * k / n), ult = k === n; P.push({ x: cx + (k % 2 ? -1 : 1) * (ult ? 80 : 100), y, w: 150 }) }
    };
    if (s.tipo === 'salao' && s.mirante) escada(s.mirante);
    if (s.tipo === 'galeria' || s.tipo === 'gruta') for (const [a, b] of s.buracosTeto) escada((a + b) / 2);
  }

  /* lugares para enfeites (o desenho de cada tema decide o que vai em cada um) e para a frente desfocada */
  function vagas(s, r) {
    const V = s.vagas, perto = x => s.buracosChao.some(([a, b]) => x > a - 70 && x < b + 70) || (s.abismo && x > s.abismo[0] - 40 && x < s.abismo[1] + 40),
      reservado = x => !!s.pontos && Object.values(s.pontos).some(f => Math.abs(x - (s.x + s.w * f)) < 230);
    const margem = 90;
    /* um ou dois marcos grandes nos salões e na vila */
    if (s.tipo === 'salao' || s.tipo === 'vila' || s.tipo === 'fim' || s.tipo === 'camara' || s.tipo === 'galeria' || s.tipo === 'gruta' || s.tipo === 'mirante' || s.tipo === 'portal') {
      const q = s.tipo === 'vila' ? 4 : s.tipo === 'salao' || s.tipo === 'galeria' ? 3 : s.tipo === 'camara' ? 2 : 1;
      for (let k = 0; k < q; k++) {
        const x = s.x + s.w * (.12 + .76 * (k + .2 + r() * .6) / q);
        if (perto(x) || reservado(x) || x < s.x + (s.ligE ? 420 : 200) || x > s.x + s.w - (s.ligD ? 420 : 200)) continue;
        const c = chaoEm(s, x); if (c !== c) continue;
        V.push({ tipo: 'grande', x, y: c, s: .85 + r() * .35, seed: (r() * 1e9) | 0 });
      }
    }
    for (let x = s.x + margem + r() * 160; x < s.x + s.w - margem; x += 170 + r() * 190) {
      if (perto(x) || reservado(x)) continue;
      const c = chaoEm(s, x); if (c !== c) continue;
      V.push({ tipo: 'chao', x, y: c, s: .7 + r() * .6, seed: (r() * 1e9) | 0 });
    }
    if (!s.ceu) for (let x = s.x + margem + r() * 200; x < s.x + s.w - margem; x += 220 + r() * 260) {
      const t = tetoEm(s, x); if (t !== t || t < s.y) continue;
      V.push({ tipo: 'teto', x, y: t, s: .7 + r() * .6, seed: (r() * 1e9) | 0 });
    }
    /* lugares para inimigos: ao longo do chão, longe de portas e buracos, espaçados */
    s.vagasInimigo = [];
    if (s.tipo !== 'poco' && s.tipo !== 'segredo' && s.tipo !== 'arena' && s.tipo !== 'antessala' && s.tipo !== 'beiral') for (let x = s.x + (s.ligE ? 360 : 200) + r() * 120; x < s.x + s.w - (s.ligD ? 360 : 200); x += 260 + r() * 160) {
      if (perto(x)) continue;
      const c = chaoEm(s, x); if (c !== c) continue;
      s.vagasInimigo.push({ x, y: c });
    }
    /* frente: silhuetas escuras entre o jogador e a câmera, e mato na frente dos pés */
    for (let x = s.x + 60 + r() * 120; x < s.x + s.w - 40; x += 120 + r() * 170) {
      const c = chaoEm(s, x);
      if (c === c && !perto(x)) s.frente.push({ tipo: 'grama', x, y: c + 4, s: .8 + r() * .5, seed: (r() * 1e9) | 0 });
    }
    for (let x = s.x + r() * 400; x < s.x + s.w; x += 520 + r() * 520) {
      const c = chaoEm(s, x);
      if (c === c) s.frente.push({ tipo: 'baixo', x, y: c + 30, s: .8 + r() * .5, seed: (r() * 1e9) | 0 });
    }
    if (!s.ceu) for (let x = s.x + 200 + r() * 500; x < s.x + s.w; x += 700 + r() * 700) {
      const t = tetoEm(s, x);
      if (t === t && t >= s.y) s.frente.push({ tipo: 'cima', x, y: t - 20, s: .8 + r() * .5, seed: (r() * 1e9) | 0 });
    }
  }

  /* rota do Passeio: o caminho que o personagem faz sozinho, de região em região */
  function rota(m, filas) {
    const R = [], salas = m.salas;
    const no = (x, y, j, s) => R.push({ x: Math.round(x), y: Math.round(y), j: j ? 1 : 0, sala: s.id, reg: s.regiao });
    const chao = (s, x) => chaoEm(s, x);
    const V = filas[0][0], bv = V.buracosChao[0];
    no(V.x + 420, chao(V, V.x + 420), 0, V);
    no(V.x + V.w * .45, chao(V, V.x + V.w * .45), 0, V);
    no(bv[0] - 36, chao(V, bv[0] - 36), 0, V);
    m.regioes[0].rota = 0;
    for (let f = 1; f < filas.length; f++) {
      const fila = filas[f], S0 = fila[0], dir = m.regioes[S0.regiao].dir;
      m.regioes[S0.regiao].rota = R.length;
      for (const s of fila) {
        /* poço: desce pelas plataformas e sai pela porta de baixo */
        if (s.tipo === 'poco') {
          s.plataformas.slice().sort((a, b) => a.y - b.y).forEach(p => no(p.x, p.y, 1, s));
          const pe = dir > 0 ? s.x + s.w - 70 : s.x + 70;
          no(pe, chao(s, pe), 1, s);
          continue;
        }
        /* as outras: entra por um lado e atravessa até o outro, pulando os buracos do chão */
        const ent = dir > 0 ? s.x + 70 : s.x + s.w - 70, sai = dir > 0 ? s.x + s.w - 70 : s.x + 70;
        const em = x => (x - ent) * dir;
        no(ent, chao(s, ent), 0, s);
        const eventos = [];
        s.buracosChao.forEach(b => eventos.push({ t: 'b', b, x: dir > 0 ? b[0] : b[1] }));
        if (s.tipo === 'salao' && s.plataformas.length) { const p = s.plataformas[(s.id * 7) % s.plataformas.length]; if (p.y > s.y + s.h - 420) eventos.push({ t: 'p', p, x: p.x - dir * (p.w / 2 + 120) }); }
        eventos.sort((a, b) => em(a.x) - em(b.x));
        let parar = null;
        for (const e of eventos) {
          if (e.t === 'b') {
            const antes = dir > 0 ? e.b[0] - 36 : e.b[1] + 36, depois = dir > 0 ? e.b[1] + 36 : e.b[0] - 36;
            /* o buraco de saída da região (no beiral ou na câmara): o caminho para na beirada e cai no próximo poço */
            if (s.saidaBuraco && e.b === s.buracosChao[s.buracosChao.length - 1]) { parar = antes; continue; }
            no(antes, chao(s, antes), 0, s); no(depois, chao(s, depois), 1, s);
          } else {
            const a = e.x, b2 = e.p.x + dir * (e.p.w / 2 + 130);
            if (em(a) < 80 || em(b2) > em(sai) - 80) continue;
            const ca = chao(s, a), cb = chao(s, b2);
            if (ca !== ca || cb !== cb) continue;
            no(a, ca, 0, s); no(e.p.x, e.p.y, 1, s); no(b2, cb, 1, s);
          }
        }
        if (parar != null) no(parar, chao(s, parar), 0, s);
        else if (s.tipo === 'fim') { const borda = dir > 0 ? s.abismo[0] - 60 : s.abismo[1] + 60; no(borda, chao(s, borda), 0, s); }
        else no(sai, chao(s, sai), 0, s);
      }
    }
    /* distância acumulada, para ligar a rolagem da página ao caminho */
    let d = 0;
    R.forEach((n, k) => { if (k) d += Math.hypot(n.x - R[k - 1].x, n.y - R[k - 1].y); n.s = d; });
    return R;
  }

  function consultas(m) {
    const S = m.salas;
    const emX = x => S.filter(s => x >= s.x - .5 && x <= s.x + s.w + .5);
    const G = m.segredos || [], SL = m.selos || [];
    function dentro(x, y) {
      for (const g of G) { const p = g.parede; if (!g.aberto && p && x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1) return false; }
      /* portões da arena: o de entrada fecha durante a luta; o de saída fica trancado até o Guardião cair (só no modo Jogo) */
      for (const q of SL) { const e = q.entrada, o = q.saida;
        if (q.fechado && x >= e.x0 && x <= e.x1 && y >= e.y0 && y <= e.y1) return false;
        if (q.trancado && x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1) return false; }
      for (const s of S) {
        if (x < s.x - .5 || x > s.x + s.w + .5) continue;
        const f = chaoEm(s, x), t = tetoEm(s, x), fl = f !== f ? s.y + s.h + 2 : f;
        if (y >= t - .5 && y <= fl + .5) return true;
      }
      return false;
    }
    /* chão que se cruza ao descer de y0 até y1 (o mais alto) */
    function chaoAbaixo(x, y0, y1) {
      let best = null, sala = null;
      for (const s of S) {
        if (x < s.x - .5 || x > s.x + s.w + .5) continue;
        const f = chaoEm(s, x);
        if (f === f && f >= y0 - 8 && f <= y1 + 1 && (best == null || f < best)) { best = f; sala = s; }
      }
      return best == null ? null : { y: best, sala };
    }
    /* chão perto de y (para andar acompanhando o relevo) */
    function chaoPerto(x, y, tol) {
      let best = null, bd = tol;
      for (const s of S) {
        if (x < s.x - .5 || x > s.x + s.w + .5) continue;
        const f = chaoEm(s, x);
        if (f === f && Math.abs(f - y) <= bd) { best = f; bd = Math.abs(f - y); }
      }
      return best;
    }
    function salaEm(x, y) {
      let fora = null;
      for (const s of S) {
        if (x < s.x - .5 || x > s.x + s.w + .5 || y < s.y - 2 || y > s.y + s.h + 2) continue;
        const f = chaoEm(s, x), t = tetoEm(s, x), fl = f !== f ? s.y + s.h + 2 : f;
        if (y >= t - 1 && y <= fl + 1) return s;
        fora = fora || s;
      }
      return fora;
    }
    return { emX, dentro, chaoAbaixo, chaoPerto, salaEm };
  }

  window.MUNDO = { gerar, chaoEm, tetoEm, PASSO, PORTA };
})();
