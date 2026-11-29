/* ---------- modo apresentação (só do dono) ----------
   Telas para projetar na banca: um resumo do site que segue o documento orientador (apresentação pessoal; duas
   atividades de cada área do conhecimento, com contexto, aprendizagens, competências e importância; duas do Técnico e
   STEAM, com o porquê da escolha; reflexão), em uns 10 minutos.
   Abre pelo painel do código secreto (js/08e-criador.js) ou pelo endereço com ?apresentacao (?roteiro também vale).
   Os textos curtos e as notas de fala ficam em conteudo/apresentacao.json; título, matéria, disciplina, trimestre,
   imagens, trabalho embutido e habilidades de cada atividade vêm do conteudo/portfolio.json, e as cores, de cada terra.
   Teclas: → ← espaço PageUp/PageDown (os passadores de slide), Home/End, N notas, T cronômetro, G todas as telas,
   P janela do apresentador (notas e cronômetro em outra tela, sincronizada), F tela cheia, B tela escura, V ver no
   site, Esc sai. "Ver no site" esconde as telas e abre a atividade; ao fechar a atividade (ou no botão "Voltar à
   apresentação"), as telas voltam onde estavam. Enquanto as telas cobrem o site, o mundo do jogo não é desenhado
   (js/06-loop.js) e a música do site espera. Global: APRESENTACAO. */
const APRESENTACAO=(()=>{
  const Q=new URLSearchParams(location.search),porEndereco=Q.has('apresentacao')||Q.has('roteiro'),apresentador=porEndereco&&Q.has('apresentador');
  const AP={aberto:false,abrir,fechar,ir:k=>ir(k,true)},W=1600,H=900,GUARDA='atlas:apresentacao',reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let el=null,palco=null,caixa=null,volta=null,telas=[],atual=0,dados=null,montada=false,min=null,musica=null,pausou=false;
  let acum=0,t0=0,corre=false,relogioT=0,mexeuT=0,heroiRAF=0,fundoRAF=0,cor='#e8d3a2',toque=null;
  const canal=typeof BroadcastChannel==='function'?new BroadcastChannel('atlas-apresentacao'):null,eu=Math.random().toString(36).slice(2);
  const $a=s=>el.querySelector(s);

  /* ---------- textos ---------- */
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* o que está entre [colchetes] é lembrete do dono: nunca vai para a tela (nas notas, aparece marcado) */
  const tela=s=>esc(String(s==null?'':s).replace(/\s*\[[^\]]*\]\s*/g,' ').trim());
  const nota=s=>esc(s).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>');
  const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const ROMANO=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  const TIPO={projeto:'Projeto',trabalho:'Trabalho',prova:'Prova','apresentação':'Apresentação',apresentacao:'Apresentação'};
  const ICONE_TIPO={projeto:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',trabalho:'M6 2h9l5 5v15H6zM15 2v5h5M9 12h8M9 16h8',prova:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM8 12l3 3 5-6',
    'apresentação':'M3 4h18v11H3zM12 15v5M8 20h8M7 11l3-3 3 3 4-4',outro:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'};
  const ICONE={estrela:'M12 2.8l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.8l-5.8 3.3 1.5-6.4-4.9-4.3 6.5-.6z',
    coracao:'M12 20.5s-7.6-4.7-9.3-9.6C1.4 7 3.9 3.8 7.2 3.8c2 0 3.6 1.1 4.8 2.9 1.2-1.8 2.8-2.9 4.8-2.9 3.3 0 5.8 3.2 4.5 7.1-1.7 4.9-9.3 9.6-9.3 9.6z',
    bandeira:'M5 21.5V3M5 4h12.5l-2.8 4.2 2.8 4.3H5',caminho:'M3.5 20.5c5 0 3.5-5.5 8.5-5.5s3.5-5.5 8.5-5.5M17.5 2.5l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z',
    abrir:'M14 3h7v7M21 3l-9 9M19 14v7H3V5h7'};
  const MASCARA='M11.2 19.2C9 12.4 8.6 6.4 11 2.4c1.2 5 3.2 8.8 6.1 10.9 1-.2 1.9-.3 2.9-.3s1.9.1 2.9.3c2.9-2.1 4.9-5.9 6.1-10.9 2.4 4 2 10-.2 16.8 2.1 2.6 3.3 6 3.3 9.6C32.1 37.6 26.6 45.4 20 45.4S7.9 37.6 7.9 27.8c0-3.6 1.2-6.9 3.3-8.6z';
  const mascara=(cls='',st='')=>`<svg class="${cls}" viewBox="0 0 40 50"${st?` style="${st}"`:''} aria-hidden="true"><path d="${MASCARA}"/><ellipse class="olho" cx="14.6" cy="29.2" rx="3.3" ry="4.9"/><ellipse class="olho" cx="25.4" cy="29.2" rx="3.3" ry="4.9"/></svg>`;
  const svg=(d,cls='',vb='0 0 24 24',st='')=>`<svg class="${cls}" viewBox="${vb}"${st?` style="${st}"`:''} aria-hidden="true"><path d="${d}"/></svg>`;
  const floreio=d=>`<svg class="ap-flor ap-e" style="--d:${d}" viewBox="0 0 300 18" aria-hidden="true"><path d="M0 9 H122 M178 9 H300"/><path d="M150 1 L158 9 L150 17 L142 9 Z"/><circle cx="150" cy="9" r="2"/><path d="M122 9 q8 -8 14 0 M178 9 q-8 -8 -14 0"/></svg>`;

  /* ---------- as telas, montadas a partir dos dois arquivos ---------- */
  const DADOS=()=>(window.CONTEUDO&&CONTEUDO.dados)||{areas:[]};
  function acha(id){const d=DADOS();for(let j=0;j<d.areas.length;j++){const a=d.areas[j],t=(a.atividades||[]).find(x=>x.id===id);if(t)return{a,t,j}}return null}
  const COR_TEMA={cidadela:'#9cc6ff',minas:'#ff9fd4',galerias:'#f2a145',sendas:'#8ff0b8',ninho:'#d8e09a'};
  /* a cor de cada terra é a mesma do site (a seção dela traz --accent) */
  function corDe(id,reserva){const s=document.getElementById(id),v=s&&s.style.getPropertyValue('--accent');return v&&v.trim()?v.trim():reserva}
  const corArea=a=>corDe(a.id,COR_TEMA[a.tema]||'#e8d3a2');
  const codigos=t=>[...new Set((t.habilidades||[]).map(h=>(String(h).match(/^\s*([CH]\s?\d{1,2})\b/i)||[])[1]).filter(Boolean).map(c=>c.replace(/\s+/g,'').toUpperCase()))];
  const EQUIPE=/^em (grupo|dupla|trio|equipe)$/i;
  /* a conquista que vira selo na imagem: vencer pesa mais que nota ou prêmio, que pesam mais que estar entre os melhores */
  const pesoSelo=x=>/vencedor|campe[ãa]|1º lugar|primeiro lugar/i.test(x)?3:/nota \d|pr[êe]mio|medalha/i.test(x)?2:/top \d|lugar/i.test(x)?1:0;
  /* "Desenvolvimento de Sistemas", "Implantação de Sistemas" e "Testes de Sistemas" viram "Desenvolvimento, Implantação e Testes de Sistemas" */
  function juntar(l){l=(l||[]).map(String).filter(Boolean);if(l.length<2)return l.join('');const p=l.map(x=>x.split(' '));let k=0;
    while(p.every(w=>w.length>k+1&&w[w.length-1-k]===p[0][p[0].length-1-k]))k++;
    const fim=k?' '+p[0].slice(p[0].length-k).join(' '):'',ini=p.map(w=>w.slice(0,w.length-k).join(' '));return ini.slice(0,-1).join(', ')+' e '+ini[ini.length-1]+fim}

  /* a imagem da atividade; sem imagem, a miniatura do vídeo; sem as duas, um painel desenhado (e, se ela tem um trabalho
     embutido, como o Canva, ele aparece ao vivo por cima quando a internet responde) */
  function midia(t,o,j){
    const imgs=[];if(o.imagem){const m=(t.imagens||[]).find(x=>x&&x.src===o.imagem);imgs.push({src:o.imagem,legenda:o.legenda||(m&&m.legenda)||''})}
    for(const im of t.imagens||[])if(im&&im.src&&!imgs.some(x=>x.src===im.src))imgs.push(im);
    const tags=(t.tags||[]).map(String),forte=tags.filter(pesoSelo).sort((x,y)=>pesoSelo(y)-pesoSelo(x))[0],selo=forte?`<span class="ap-selo">${svg(ICONE.estrela)}${esc(forte)}</span>`:'';
    /* no painel, até quatro etiquetas que caibam sem subir até o ícone */
    const e=t.embed,lista=[];let letras=0;for(const x of tags)if(!EQUIPE.test(x)&&x!==forte&&lista.length<4&&letras+x.length<=58){lista.push(x);letras+=x.length}
    /* o painel desenhado: a mídia de quem não tem imagem e a reserva de quem tem (se a imagem não carregar, ele entra no lugar) */
    const desenho=`<div class="ap-quadro"><div class="ap-painel"><span class="ap-marca" aria-hidden="true">${ROMANO[j]||''}</span>${svg(ICONE_TIPO[t.tipo]||ICONE_TIPO.outro,'ap-painel-ic')}<ul>${lista.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`+
      `${e&&e.src&&e.tipo!=='video'?`<iframe data-src="${esc(e.src)}" title="${esc(t.titulo)}${e.origem?' ('+esc(e.origem)+')':''}" tabindex="-1" referrerpolicy="strict-origin-when-cross-origin"></iframe>`:''}${selo}</div>`+
      `${e&&e.origem&&e.tipo!=='video'?`<figcaption class="ap-aovivo">${esc(e.origem)}, ao vivo</figcaption>`:''}`,reserva=`<template>${desenho}</template>`;
    if(imgs.length){const[p,q]=imgs;
      return`<figure class="ap-midia ap-e foto${q?' dupla':''}" style="--d:1"><div class="ap-quadro"><img src="${esc(p.src)}" alt="${esc(p.legenda||t.titulo)}" data-legenda="${esc(p.legenda||'')}" decoding="async">`+
        `${q?`<img class="ap-segunda" src="${esc(q.src)}" alt="${esc(q.legenda||'')}" data-legenda="${esc(q.legenda||'')}" decoding="async">`:''}${selo}</div><figcaption${p.legenda?'':' hidden'}>${esc(p.legenda||'')}</figcaption>${reserva}</figure>`}
    if(e&&e.tipo==='video'&&e.id)return`<figure class="ap-midia ap-e foto video" style="--d:1"><div class="ap-quadro"><img src="https://i.ytimg.com/vi/${encodeURIComponent(e.id)}/hqdefault.jpg" alt="${esc(t.titulo)}" decoding="async"><span class="ap-play" aria-hidden="true"></span>${selo}</div><figcaption>O vídeo abre no site</figcaption>${reserva}</figure>`;
    return`<figure class="ap-midia ap-e desenho" style="--d:1">${desenho}</figure>`}

  function telaAtividade(o,k,n,tec,olhoTec){
    const q=acha(o.id);if(!q)return null;/* a atividade saiu do portfólio: a tela é pulada */
    const{a,t,j}=q,disc=juntar(t.disciplinas),meta=[disc,t.trimestre?t.trimestre+'º\u00a0trimestre':'',TIPO[t.tipo]||''].filter(Boolean).join(' · '),cods=codigos(t);
    const linhas=(tec?[['Por que escolhi',o.porque],['Aprendizagens',o.aprendizagens],['Competências',o.competencias]]
      :[['Contexto',o.contexto||t.resumo],['Aprendizagens',o.aprendizagens],['Competências',o.competencias,cods.join(' · ')],['Importância',o.importancia]]).filter(l=>tela(l[1]));
    const tit=String(t.titulo||'');
    return{tipo:'atv',ac:corArea(a),titulo:tit,olho:tec?(olhoTec||'Técnico e STEAM'):a.materia,ver:{area:a.id,atv:t.id},nota:o.nota,tempo:+o.tempo||(tec?50:42),
      html:`<header class="ap-faixa ap-e"><span class="ap-num">${ROMANO[j]||''}</span><span class="ap-area">${esc(a.materia)}</span><span class="ap-terra">${esc(a.titulo_area||'')}</span><span class="ap-conta">${tec?esc(olhoTec||'Técnico e STEAM')+' · ':''}${k+1} de ${n}</span></header>`+
      `<div class="ap-corpo">${midia(t,o,j)}<div class="ap-info"><p class="ap-meta ap-e${meta.length>46?' longa':''}" style="--d:2">${esc(meta)}</p><h2 class="ap-titulo ap-e${tit.length>42?' longo':''}" style="--d:3">${esc(tit)}</h2>`+
      `<dl class="ap-blocos">${linhas.map((l,m)=>`<div class="ap-e" style="--d:${4+m}"><dt>${esc(l[0])}</dt><dd>${tela(l[1])}${l[2]?`<span class="ap-cods">${esc(l[2])}</span>`:''}</dd></div>`).join('')}</dl>`+
      `<button type="button" class="ap-acao ap-e" style="--d:${4+linhas.length}" data-ap="ver">${svg(ICONE.abrir)}Ver no site</button></div></div>`}}

  function telaCapa(C){const nome=String(C.titulo||'Atlas');
    return{tipo:'capa',titulo:nome,olho:'Capa',nota:C.nota,tempo:+C.tempo||15,
      html:`<p class="ap-olho ap-e">${tela(C.olho||'')}</p><h1 class="ap-nome" aria-label="${esc(nome)}">${[...nome].map((ch,k)=>`<span style="--i:${k}" aria-hidden="true">${esc(ch)}</span>`).join('')}</h1>${floreio(5)}`+
        `<p class="ap-sub ap-e" style="--d:6">${tela(C.subtitulo)}</p><p class="ap-linha ap-e" style="--d:7">${tela(C.linha)}</p><canvas class="ap-heroi ap-e" style="--d:9" data-w="240" data-h="230" data-pose="parado" aria-hidden="true"></canvas>`}}

  function telaPessoal(P){const tit=P.titulo||'Quem sou eu';
    return{tipo:'pessoal',titulo:tit,olho:'Apresentação pessoal',nota:P.nota,tempo:+P.tempo||60,
      html:`<div class="ap-pessoal-lado"><p class="ap-olho ap-e">Apresentação pessoal</p><h2 class="ap-e" style="--d:1">${tela(tit)}</h2>${mascara('ap-mascara ap-e','--d:2')}`+
        `${P.quem?`<p class="ap-quem ap-e" style="--d:3"><b>Quem sou</b>${tela(P.quem)}</p>`:''}</div>`+
        `<ul class="ap-cartoes">${(P.itens||[]).map((it,m)=>`<li class="ap-e" style="--d:${3+m}">${svg(ICONE[it.icone]||ICONE.estrela)}<h3>${esc(it.rotulo)}</h3><p>${tela(it.tela)}</p></li>`).join('')}</ul>`}}

  function telaPortfolio(P){const d=DADOS(),v=P.versoes||[];
    return{tipo:'portfolio',titulo:P.titulo||'O portfólio',olho:P.olho||'O portfólio',nota:P.nota,tempo:+P.tempo||25,
      html:`<header class="ap-cab"><p class="ap-olho ap-e">${tela(P.olho||'O portfólio')}</p><h2 class="ap-e" style="--d:1">${tela(P.titulo)}</h2></header>`+
        `<div class="ap-duas"><ol class="ap-versoes">${v.map((x,m)=>`<li class="ap-e${m===v.length-1?' agora':''}" style="--d:${2+m}"><span>${m+1}ª versão</span>${esc(x)}</li>`).join('')}</ol>`+
        `<ul class="ap-terras">${d.areas.map((a,j)=>`<li class="ap-e" style="--d:${3+j};--ac:${esc(corArea(a))}"><b>${ROMANO[j]||''}</b><span>${esc(a.materia)}</span><i>${esc(a.titulo_area||'')}</i></li>`).join('')}</ul></div>`+
        `<div class="ap-pe"><p class="ap-frase ap-e" style="--d:8">${tela(P.frase)}</p><button type="button" class="ap-acao ap-e" style="--d:9" data-ap="jogar">${mascara('ap-ic-mascara')}Entrar no jogo</button></div>`}}

  function telaReflexao(R){const m=R.marcos||[];
    return{tipo:'reflexao',titulo:R.titulo||'O que mudou',olho:R.olho||'Reflexão',nota:R.nota,tempo:+R.tempo||45,
      html:`<header class="ap-cab"><p class="ap-olho ap-e">${tela(R.olho||'Reflexão')}</p><h2 class="ap-e" style="--d:1">${tela(R.titulo||'O que mudou')}</h2></header>`+
        `<ol class="ap-marcos">${m.map((x,k)=>`<li class="ap-e${k===m.length-1?' agora':''}" style="--d:${2+k}"><span class="ap-quando">${esc(x.quando)}</span><p>${tela(x.o_que)}</p></li>`).join('')}</ol>`+
        `<p class="ap-frase ap-e" style="--d:${3+m.length}">${tela(R.frase)}</p>`}}

  function telaFim(F){
    /* o endereço do site, quando ele está publicado (não aparece rodando no próprio computador) */
    const end=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/.test(location.hostname)?(location.host+location.pathname).replace(/\/(index\.html)?$/,''):'';
    return{tipo:'fim',titulo:F.titulo||'Obrigado',olho:'Encerramento',nota:F.nota,tempo:+F.tempo||10,
      html:`<h2 class="ap-obrigado ap-e">${tela(F.titulo||'Obrigado')}</h2>${floreio(1)}<p class="ap-perguntas ap-e" style="--d:2">${tela(F.linha||'Perguntas?')}</p>`+
        `${end?`<p class="ap-endereco ap-e" style="--d:3">${esc(end)}</p>`:''}<canvas class="ap-heroi ap-e" style="--d:4" data-w="380" data-h="250" data-pose="banco" aria-hidden="true"></canvas>`}}

  function telasDe(d){const T=[],tc=d.tecnico||{};
    if(d.capa)T.push(telaCapa(d.capa));
    if(d.pessoal)T.push(telaPessoal(d.pessoal));
    if(d.portfolio)T.push(telaPortfolio(d.portfolio));
    for(const ar of d.areas||[]){const at=ar.atividades||[];at.forEach((o,k)=>{const x=telaAtividade(o,k,at.length,false);if(x)T.push(x)})}
    (tc.atividades||[]).forEach((o,k,at)=>{const x=telaAtividade(o,k,at.length,true,tc.olho);if(x)T.push(x)});
    if(d.reflexao)T.push(telaReflexao(d.reflexao));
    T.push(telaFim(d.fim||{}));
    const ac0=corDe('inicio','#f2d49b'),acF=corDe('sobre',ac0);
    let soma=0;T.forEach(x=>{if(!x.ac)x.ac=x.tipo==='reflexao'||x.tipo==='fim'?acF:ac0;soma+=x.tempo;x.ate=soma});
    return T}

  function montar(){telas=telasDe(dados);
    caixa.innerHTML=telas.map((x,k)=>`<section class="ap-tela ap-${x.tipo}" style="--ac:${esc(x.ac)}" role="group" aria-roledescription="tela" aria-label="${k+1} de ${telas.length}: ${esc(x.titulo)}" aria-hidden="true">${x.html}</section>`).join('');
    telas.forEach((x,k)=>{x.el=caixa.children[k]});
    /* duas imagens: a comprida (uma faixa, como a nota da redação) fica deitada embaixo da outra, não inclinada no canto */
    const larga=im=>im.naturalWidth>im.naturalHeight*2.6;
    caixa.querySelectorAll('.ap-midia.dupla').forEach(fig=>{const[a,b]=fig.querySelectorAll('.ap-quadro img');if(!a||!b)return;
      const ve=()=>{if(!a.naturalWidth||!b.naturalWidth)return;
        if(larga(a)&&!larga(b)){for(const k of['src','alt'])[a[k],b[k]]=[b[k],a[k]];[a.dataset.legenda,b.dataset.legenda]=[b.dataset.legenda,a.dataset.legenda];const cap=fig.querySelector('figcaption');cap.textContent=a.dataset.legenda||'';cap.hidden=!a.dataset.legenda;return}
        fig.classList.toggle('com-faixa',larga(b))};
      a.addEventListener('load',ve);b.addEventListener('load',ve);ve()});
    /* sem internet (a capa do vídeo) ou com um caminho errado, o painel desenhado entra no lugar da imagem */
    caixa.querySelectorAll('.ap-midia.foto img').forEach(im=>{const falha=()=>{const fig=im.closest('.ap-midia');if(!fig)return;
        if(im.classList.contains('ap-segunda')){im.remove();fig.classList.remove('dupla','com-faixa');return}
        const tp=fig.querySelector('template');if(!tp)return;fig.className='ap-midia ap-e desenho';fig.innerHTML=tp.innerHTML;carregarVizinhos(atual)};
      if(im.complete&&!im.naturalWidth)falha();else im.addEventListener('error',falha,{once:true})});
    $a('.ap-grade ol').innerHTML=telas.map((x,k)=>`<li><button type="button" data-ir="${k}" style="--ac:${esc(x.ac)}"><span>${k+1}</span><b>${esc(x.titulo)}</b><i>${esc(x.olho||'')}</i></button></li>`).join('');
    montada=true}

  /* ---------- navegar ---------- */
  function ir(k,daqui){if(!montada)return;k=Math.max(0,Math.min(telas.length-1,k|0));const antes=atual;atual=k;
    telas.forEach((x,m)=>{x.el.classList.toggle('atual',m===k);x.el.classList.toggle('antes',m<k);x.el.setAttribute('aria-hidden',m===k?'false':'true')});
    cor=telas[k].ac;el.style.setProperty('--ac',cor);
    $a('.ap-barra i').style.width=((k+1)/telas.length*100).toFixed(2)+'%';
    $a('.ap-onde').textContent=(k+1)+' / '+telas.length;
    $a('.ap-voz').textContent=(k+1)+' de '+telas.length+': '+telas[k].titulo;
    $a('.ap-grade').querySelectorAll('button').forEach((b,m)=>{if(m===k)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    notas();carregarVizinhos(k);heroi();
    /* o cronômetro começa sozinho quando a apresentação sai da capa */
    if(k>0&&antes===0&&!corre&&acum===0)relogioVai(true);
    try{sessionStorage.setItem(GUARDA,String(k))}catch(e){}
    if(daqui&&canal)canal.postMessage({t:'ir',i:k,de:eu});
    relogio()}
  const proxima=()=>ir(atual+1,true),anterior=()=>ir(atual-1,true);

  /* o trabalho embutido entra ao vivo só se a internet responde (sem ela, fica o painel desenhado, sem página de erro) */
  const alcance={};
  function alcanca(src){let o;try{o=new URL(src).origin}catch(e){return Promise.resolve(false)}
    if(!alcance[o])alcance[o]=navigator.onLine===false?Promise.resolve(false):Promise.race([fetch(o+'/favicon.ico',{mode:'no-cors',cache:'no-store'}).then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),6000))]);
    return alcance[o]}
  function carregarVizinhos(k){if(apresentador)return;for(const m of[k,k+1,k-1]){const x=telas[m];if(!x)continue;
    x.el.querySelectorAll('iframe[data-src]').forEach(f=>{const src=f.dataset.src;f.removeAttribute('data-src');
      alcanca(src).then(ok=>{if(!ok)return;f.addEventListener('load',()=>setTimeout(()=>{const fig=f.closest('.ap-midia');if(fig)fig.classList.add('pronto')},1200),{once:true});f.src=src})})}}

  /* ---------- notas e cronômetro ---------- */
  function notas(){const x=telas[atual],prox=telas[atual+1];if(!x)return;
    $a('.ap-notas').innerHTML=`<p class="ap-n-cab"><b>${atual+1}/${telas.length} · ${esc(x.titulo)}</b><span>${mmss(x.tempo)} nesta tela</span></p><p>${nota(x.nota||'Sem nota para esta tela.')}</p>${prox?`<p class="ap-n-prox">Depois: ${esc(prox.titulo)}</p>`:''}`}
  const tempo=()=>acum+(corre?(performance.now()-t0)/1000:0);
  function relogioVai(v){if(v&&!corre){t0=performance.now();corre=true}else if(!v&&corre){acum=tempo();corre=false}relogio()}
  function relogio(){if(!el||!montada)return;const s=tempo(),x=telas[atual],meta=x?x.ate:0,R=$a('.ap-relogio'),total=telas.length?telas[telas.length-1].ate:600;
    R.querySelector('output').textContent=mmss(s);
    R.querySelector('small').textContent=corre||s>0?'até aqui: '+mmss(meta)+' de '+mmss(Math.max(600,total)):'começa ao sair da capa';
    R.classList.toggle('atrasado',s>meta+20&&s<600);R.classList.toggle('passou',s>=600);R.classList.toggle('parado',!corre&&s>0);
    R.querySelector('[data-ap="pausa"]').setAttribute('aria-label',corre?'Pausar o cronômetro':'Continuar o cronômetro')}

  /* ---------- painéis ---------- */
  const alterna=(sel,v)=>{const p=$a(sel);p.hidden=v==null?!p.hidden:!v;return!p.hidden};
  function grade(v){if(alterna('.ap-grade',v)){alterna('.ap-ajuda',false);const b=$a('.ap-grade [aria-current]')||$a('.ap-grade button');if(b)b.focus({preventScroll:true})}else el.focus({preventScroll:true})}
  function ajuda(v){if(alterna('.ap-ajuda',v))alterna('.ap-grade',false);else el.focus({preventScroll:true})}
  const painelAberto=()=>!$a('.ap-grade').hidden||!$a('.ap-ajuda').hidden;
  function escuro(v){const p=$a('.ap-preto');p.hidden=v==null?!p.hidden:!v}
  function telaCheia(){try{if(document.fullscreenElement)document.exitFullscreen();else(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)}catch(e){}}
  function aviso(txt){const p=$a('.ap-aviso');p.textContent=txt;p.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>{p.hidden=true},2600)}
  function abrirApresentador(){if(!canal){aviso('Este navegador não sincroniza duas janelas.');return}
    const u=new URL(location.href);u.search='?apresentacao&apresentador';u.hash='';
    const w=window.open(u.href,'atlas-apresentador','popup,width=1220,height=760');if(!w)aviso('O navegador bloqueou a janela do apresentador.');else aviso('Janela do apresentador aberta: arraste para a sua tela.')}

  /* ---------- mostrar o site: a atividade ou o jogo, com as telas guardadas ---------- */
  function acao(a,remota){
    if(apresentador&&!remota){if(canal)canal.postMessage({t:'acao',a,i:atual,de:eu});aviso(a==='voltar'?'As telas voltaram na outra janela.':'Mostrando na tela da apresentação.');return}
    if(a==='ver'){const v=telas[atual].ver;if(!v)return;minimizar('ver');const h='#'+v.area+'/'+v.atv;if(location.hash===h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h}
    else if(a==='jogar'){minimizar('jogar');if(typeof setMode==='function'&&typeof MODE!=='undefined'&&MODE!=='play')setMode('play')}
    else if(a==='voltar')restaurar()}
  function minimizar(tipo){min=tipo;el.classList.add('min');document.documentElement.classList.remove('apresentando');volta.hidden=false;pararAnimacoes();
    if(tipo==='jogar'&&typeof paused!=='undefined')paused=false;
    if(canal)canal.postMessage({t:'min',tipo,de:eu})}
  function restaurar(){if(!min)return;const era=min;min=null;
    if(era==='ver'&&document.documentElement.classList.contains('detalhe-aberto')){const b=document.getElementById('detFechar');if(b)b.click()}
    el.classList.remove('min');document.documentElement.classList.add('apresentando');volta.hidden=true;if(typeof paused!=='undefined')paused=true;
    medir();heroi();fundo();el.focus({preventScroll:true});if(canal)canal.postMessage({t:'volta',de:eu})}
  function marcaOutra(tipo){if(!apresentador||!el)return;const b=$a('.ap-lado-volta');b.hidden=!tipo;b.textContent=tipo==='jogar'?'A outra tela está no jogo · voltar às telas':'A outra tela está no site · voltar às telas'}

  /* ---------- a música do site espera enquanto as telas estão abertas ---------- */
  function silenciar(){if(musica||typeof MUS==='undefined')return;musica={tocava:!!MUS.playing,comecou:!!MUS.started};if(MUS.playing&&typeof musicPause==='function')musicPause();MUS.started=true}
  function devolverSom(){if(!musica||typeof MUS==='undefined'){musica=null;return}if(musica.tocava&&typeof musicPlay==='function')musicPlay();else if(!MUS.playing)MUS.started=musica.comecou;musica=null}

  /* ---------- desenho: a escala do palco, o pó que sobe ao fundo e o viajante ---------- */
  function medir(){if(!el)return;const v=$a('.ap-vista'),k=Math.min(v.clientWidth/W,v.clientHeight/H)||1;palco.style.setProperty('--k',k.toFixed(4));palco.dataset.k=k}
  function pararAnimacoes(){if(heroiRAF)cancelAnimationFrame(heroiRAF);if(fundoRAF)cancelAnimationFrame(fundoRAF);heroiRAF=fundoRAF=0}
  const motes=[];
  function fundo(){if(fundoRAF||reduz||!el)return;const cv=$a('.ap-fundo'),c=cv.getContext('2d');let ult=performance.now();
    for(let k=motes.length;k<44;k++)motes.push({x:Math.random(),y:Math.random(),r:.7+Math.random()*2,v:.012+Math.random()*.03,f:Math.random()*6.3,a:.12+Math.random()*.4});
    const passo=agora=>{fundoRAF=0;if(!AP.aberto||min)return;const dt=Math.min(.05,(agora-ult)/1000),t=agora/1000;ult=agora;
      const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      c.clearRect(0,0,w,h);c.fillStyle=cor;
      for(const m of motes){m.y-=m.v*dt;if(m.y<-.03){m.y=1.03;m.x=Math.random()}const x=(m.x+Math.sin(t*.4+m.f)*.012)*w,y=m.y*h,tw=.55+.45*Math.sin(t*1.3+m.f*3);
        c.globalAlpha=m.a*tw*.35;c.beginPath();c.arc(x,y,m.r*3.2,0,6.283);c.fill();c.globalAlpha=m.a*tw;c.beginPath();c.arc(x,y,m.r,0,6.283);c.fill()}
      c.globalAlpha=1;fundoRAF=requestAnimationFrame(passo)};
    fundoRAF=requestAnimationFrame(passo)}
  /* o viajante do jogo na capa (parado) e no fim (sentado no banco), com os desenhos do dono, quando já carregaram */
  function heroi(){if(heroiRAF)cancelAnimationFrame(heroiRAF);heroiRAF=0;const x=telas[atual];if(!x||min||!AP.aberto)return;const cv=x.el.querySelector('canvas.ap-heroi');if(!cv)return;
    const cw=+cv.dataset.w,ch=+cv.dataset.h,c=cv.getContext('2d'),pose=cv.dataset.pose,ini=performance.now();cv.style.width=cw+'px';cv.style.height=ch+'px';
    const passo=agora=>{heroiRAF=requestAnimationFrame(passo);const P=typeof ASSETS!=='undefined'?ASSETS.player:null;if(!P||!P.anims||typeof drawSprite!=='function')return;
      const k=(+palco.dataset.k||1)*Math.min(2,devicePixelRatio||1),pw=Math.round(cw*k),ph=Math.round(ch*k);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
      const t=(agora-ini)/1000,href=120;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);c.setTransform(k,0,0,k,0,0);
      try{const banco=pose==='banco'&&typeof BANCO_IMG!=='undefined'&&BANCO_IMG.Town_bench,S=P.anims.sentar;
        if(banco&&S&&S.frames.length){const im=BANCO_IMG.Town_bench,s=href*(+P.cfg.scale||1)/P.refH,bw=im.width*s,bh=im.height*s,y=ch-16;
          c.drawImage(im,cw/2-bw/2,y-bh+8*href/84,bw,bh);drawSprite(c,P,'sentar',(S.frames.length-.5)/(S.fps||12),cw/2,y,1,href,0)}
        else{c.strokeStyle='rgba(236,230,216,.45)';c.lineWidth=1.3;c.lineCap='round';c.beginPath();c.moveTo(cw/2-74,ch-12);c.quadraticCurveTo(cw/2,ch-16,cw/2+74,ch-12);c.stroke();drawSprite(c,P,'parado',t,cw/2,ch-14,1,href,0)}}catch(e){cancelAnimationFrame(heroiRAF);heroiRAF=0}};
    heroiRAF=requestAnimationFrame(passo)}

  /* ---------- montar a janela ---------- */
  const BOTAO=(a,rot,d)=>`<button type="button" data-ap="${a}" aria-label="${rot}" title="${rot}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  function criar(){
    el=document.createElement('div');el.className='apres'+(apresentador?' apresentador':'');el.id='apresentacao';el.hidden=true;el.tabIndex=-1;
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Apresentação do portfólio');
    el.innerHTML=`<canvas class="ap-fundo" aria-hidden="true"></canvas><div class="ap-vista"><div class="ap-palco">`+
      `<svg class="ap-cantos" viewBox="0 0 1600 900" aria-hidden="true"><path d="M34 118V58q0-24 24-24h60M1566 118V58q0-24-24-24h-60M34 782v60q0 24 24 24h60M1566 782v60q0 24-24 24h-60"/><path d="M58 34l6 6-6 6-6-6zM1542 34l6 6-6 6-6-6zM58 854l6 6-6 6-6-6zM1542 854l6 6-6 6-6-6z"/></svg><div class="ap-telas"></div></div></div>`+
      `<div class="ap-barra" aria-hidden="true"><i></i></div>`+
      `<div class="ap-relogio" hidden><output aria-live="off">0:00</output><small></small>${BOTAO('pausa','Pausar o cronômetro','M8 5v14M16 5v14')}${BOTAO('zera','Zerar o cronômetro','M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5')}</div>`+
      `<aside class="ap-notas" hidden aria-label="Notas de fala"></aside>`+
      `<nav class="ap-ctrl" aria-label="Controles da apresentação">${BOTAO('ant','Tela anterior (←)','M15 5l-7 7 7 7')}<output class="ap-onde">1 / 1</output>${BOTAO('prox','Próxima tela (→)','M9 5l7 7-7 7')}`+
        `${BOTAO('grade','Todas as telas (G)','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')}${BOTAO('notas','Notas de fala (N)','M5 3h10l4 4v14H5zM8 11h8M8 15h8M8 7h4')}`+
        `${BOTAO('tempo','Cronômetro (T)','M12 8v5l3 2M9 2h6M12 4a9 9 0 1 0 0 18 9 9 0 1 0 0-18')}${apresentador?'':BOTAO('janela','Janela do apresentador (P)','M3 5h12v9H3zM9 14v4M6 18h6M17 8h4v11h-8v-3')}`+
        `${BOTAO('cheia','Tela cheia (F)','M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}${BOTAO('ajuda','Atalhos (?)','M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5')}${BOTAO('sair','Sair da apresentação (Esc)','M6 6l12 12M18 6L6 18')}</nav>`+
      `<div class="ap-grade" hidden><p class="ap-painel-tit">Todas as telas <small>G ou Esc fecha</small></p><ol></ol></div>`+
      `<div class="ap-ajuda" hidden><p class="ap-painel-tit">Atalhos <small>? ou Esc fecha</small></p><dl>`+
        [['→ ↓ espaço PageDown','próxima tela (os passadores de slide usam essas teclas)'],['← ↑ PageUp','tela anterior'],['Home / End','primeira / última'],['clique','à direita avança, no terço esquerdo volta'],
         ['V','ver a atividade no site'],['N','notas de fala (só você deve ver: com o projetor espelhando a tela, a banca vê também)'],['T','cronômetro (começa ao sair da capa)'],['G','todas as telas, para pular'],
         ['P','janela do apresentador: notas e cronômetro numa janela à parte, sincronizada (com o projetor como tela estendida)'],['F','tela cheia'],['B ou .','tela escura'],['Esc','fecha um painel; sem painel, sai']].map(([k,d])=>`<dt>${k}</dt><dd>${d}</dd>`).join('')+
      `</dl></div><div class="ap-preto" hidden></div><p class="ap-aviso" role="status" hidden></p><p class="ap-voz" aria-live="polite"></p>`+
      (apresentador?`<div class="ap-lado"><p class="ap-painel-tit">Janela do apresentador <small>as teclas daqui mudam as duas janelas</small></p><button type="button" class="ap-lado-volta" data-ap="voltar" hidden></button></div>`:'');
    document.body.appendChild(el);palco=$a('.ap-palco');caixa=$a('.ap-telas');
    if(apresentador){const L=$a('.ap-lado');L.append($a('.ap-relogio'),$a('.ap-notas'));$a('.ap-relogio').hidden=false;$a('.ap-notas').hidden=false}
    volta=document.createElement('button');volta.type='button';volta.className='ap-volta';volta.hidden=true;
    volta.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Voltar à apresentação';volta.onclick=()=>restaurar();document.body.appendChild(volta);
    el.addEventListener('click',e=>{const ir_=e.target.closest('[data-ir]');if(ir_){ir(+ir_.dataset.ir,true);grade(false);return}
      const b=e.target.closest('[data-ap]');if(b){e.stopPropagation();const a=b.dataset.ap;
        if(a==='ant')anterior();else if(a==='prox')proxima();else if(a==='grade')grade();else if(a==='notas')alterna('.ap-notas');else if(a==='tempo')alterna('.ap-relogio');
        else if(a==='janela')abrirApresentador();else if(a==='cheia')telaCheia();else if(a==='ajuda')ajuda();else if(a==='sair')fechar();
        else if(a==='pausa')relogioVai(!corre);else if(a==='zera'){acum=0;corre=false;relogio()}else acao(a);return}
      if(e.target.closest('.ap-ctrl,.ap-relogio,.ap-notas,.ap-grade,.ap-ajuda,.ap-lado,a'))return;
      if(!$a('.ap-preto').hidden){escuro(false);return}
      const r=$a('.ap-vista').getBoundingClientRect();if(e.clientX<r.left+r.width*.3)anterior();else proxima()});
    /* arrastar o dedo para os lados troca a tela */
    $a('.ap-vista').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')toque={x:e.clientX,y:e.clientY}});
    $a('.ap-vista').addEventListener('pointerup',e=>{if(!toque)return;const dx=e.clientX-toque.x,dy=e.clientY-toque.y;toque=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4)(dx<0?proxima:anterior)()});
    el.addEventListener('mousemove',()=>{el.classList.add('mexendo');clearTimeout(mexeuT);mexeuT=setTimeout(()=>el.classList.remove('mexendo'),2600)});
    addEventListener('resize',()=>{if(AP.aberto&&!min)medir()});
    /* a atividade aberta pelo "Ver no site" fechou: as telas voltam */
    const det=document.getElementById('detalhe');
    if(det)new MutationObserver(()=>{if(min==='ver'&&det.hidden)setTimeout(()=>{if(min==='ver'&&det.hidden)restaurar()},180)}).observe(det,{attributes:true,attributeFilter:['hidden']})}

  /* as teclas: com as telas na frente, nenhuma chega ao site (nem ao jogo); os atalhos do navegador continuam valendo */
  addEventListener('keydown',e=>{if(!AP.aberto||min||!el)return;e.stopPropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
    /* em tela cheia, o primeiro Esc só sai da tela cheia (é do navegador); o seguinte fecha as telas */
    if(k==='Escape'){e.preventDefault();if(painelAberto()){grade(false);ajuda(false)}else if(!$a('.ap-preto').hidden)escuro(false);else if(!apresentador&&!document.fullscreenElement)fechar();return}
    if(painelAberto()&&!/^[gG?hH]$/.test(k))return;
    const P={ArrowRight:proxima,ArrowDown:proxima,PageDown:proxima,' ':proxima,Spacebar:proxima,ArrowLeft:anterior,ArrowUp:anterior,PageUp:anterior,
      Home:()=>ir(0,true),End:()=>ir(telas.length-1,true),F5:telaCheia,n:()=>alterna('.ap-notas'),t:()=>alterna('.ap-relogio'),g:grade,h:ajuda,'?':ajuda,
      p:()=>{if(!apresentador)abrirApresentador()},f:telaCheia,b:escuro,'.':escuro,v:()=>{if(telas[atual]&&telas[atual].ver)acao('ver')}}[k.length===1?k.toLowerCase():k];
    if(P){e.preventDefault();if(!$a('.ap-preto').hidden&&P!==escuro)escuro(false);P()}},true);

  if(canal)canal.onmessage=({data:m})=>{if(!m||m.de===eu)return;
    if(m.t==='ola'){if(!apresentador&&AP.aberto)canal.postMessage({t:'ir',i:atual,de:eu})}
    else if(m.t==='ir'){if(montada)ir(m.i,false)}
    else if(m.t==='acao'){if(!apresentador&&AP.aberto){if(m.a!=='voltar'&&m.i!=null&&m.i!==atual)ir(m.i,false);acao(m.a,true)}}
    else if(m.t==='min')marcaOutra(m.tipo);else if(m.t==='volta')marcaOutra(null)};

  async function abrir(k){if(!el)criar();
    if(!dados){try{const r=await fetch('conteudo/apresentacao.json',{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);dados=await r.json()}
      catch(e){if(typeof toast==='function')toast('Não consegui abrir a apresentação (conteudo/apresentacao.json).');console.warn('Apresentação:',e);return}}
    if(!montada)montar();
    if(!AP.aberto){if(typeof paused!=='undefined'){pausou=!paused;paused=true}silenciar()}
    el.hidden=false;AP.aberto=true;min=null;el.classList.remove('min');volta.hidden=true;document.documentElement.classList.add('apresentando');
    requestAnimationFrame(()=>el.classList.add('on'));medir();
    if(k==null){k=0;try{k=+sessionStorage.getItem(GUARDA)||0}catch(e){}}
    ir(k,false);clearInterval(relogioT);relogioT=setInterval(relogio,500);fundo();
    el.focus({preventScroll:true});el.classList.add('mexendo');clearTimeout(mexeuT);mexeuT=setTimeout(()=>el.classList.remove('mexendo'),3200);
    if(canal&&apresentador)canal.postMessage({t:'ola',de:eu})}
  function fechar(){if(!el||!AP.aberto)return;if(apresentador){window.close();return}
    AP.aberto=false;min=null;el.classList.remove('on','min');volta.hidden=true;document.documentElement.classList.remove('apresentando','so-apresentacao');
    clearInterval(relogioT);pararAnimacoes();if(pausou&&typeof paused!=='undefined')paused=false;pausou=false;devolverSom();
    try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
    /* saiu pelo endereço próprio: o endereço volta a ser o do site (recarregar não abre as telas de novo) */
    if(porEndereco){const u=new URL(location.href);['apresentacao','roteiro','apresentador'].forEach(p=>u.searchParams.delete(p));history.replaceState(null,'',u.pathname+u.search+u.hash)}
    setTimeout(()=>{if(!AP.aberto)el.hidden=true},380)}

  /* pelo endereço (?apresentacao): abre sozinho quando o conteúdo do site estiver pronto, sem a abertura de cinema */
  if(porEndereco){document.documentElement.classList.add('so-apresentacao');const espera=()=>{if(window.CONTEUDO&&CONTEUDO.dados)abrir();else setTimeout(espera,150)};espera()}
  return AP})();
