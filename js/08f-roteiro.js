/* ---------- roteiro da apresentação (só do dono) ----------
   Abre pelo painel do criador (js/08e-criador.js) ou numa janela própria (o mesmo endereço com ?roteiro), para ficar
   numa tela que só o dono vê enquanto o site aparece no projetor. O texto vem de conteudo/roteiro.json; título, matéria,
   disciplina, trimestre e competências de cada atividade vêm do conteudo/portfolio.json.
   Segue o documento orientador da banca: apresentação pessoal, duas atividades por área do conhecimento (contexto,
   aprendizagens, competências, importância), duas do Técnico/STEAM e a reflexão, em 10 minutos. Global: ROTEIRO. */
const ROTEIRO=(()=>{
  const R={aberto:false,abrir,fechar},pagina=/[?&]roteiro\b/.test(location.search);
  let el=null,dados=null,t0=0,acum=0,corre=false,relogio=0;
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const marca=s=>esc(s).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>');
  const mmss=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const base=()=>(window.CONTEUDO&&CONTEUDO.dados)||{areas:[]};
  function acha(id){for(const a of base().areas||[])for(const t of a.atividades||[])if(t.id===id)return{a,t};return null}
  const codigos=t=>(t.habilidades||[]).map(h=>(String(h).match(/^\s*([CH]\s?\d{1,2})/i)||[])[1]).filter(Boolean).map(c=>c.replace(/\s+/g,'').toUpperCase());
  async function carregar(){if(!dados){const r=await fetch('conteudo/roteiro.json',{cache:'no-cache'});if(!r.ok)throw new Error('conteudo/roteiro.json não encontrado');dados=await r.json()}return dados}
  /* o que ainda falta no portfólio (lido do arquivo, antes de o site esconder os textos provisórios) */
  async function pendencias(){try{const d=await(await fetch('conteudo/portfolio.json',{cache:'no-cache'})).json(),out=[],marc=s=>/\[[^\]]+\]/.test(String(s||''));
    for(const a of(d.trajetoria&&d.trajetoria.anos)||[])if(marc(a.titulo)||marc(a.texto))out.push(`Trajetória: o ${a.ano} ainda tem texto provisório (o site esconde esse ano até ele ser preenchido).`);
    for(const ar of d.areas||[])for(const t of ar.atividades||[]){for(const l of t.links||[])if(marc(l.rotulo)&&!l.url)out.push(`${t.titulo}: o link "${l.rotulo}" está vazio (o site esconde).`);if(!(t.imagens||[]).length&&!t.embed)out.push(`${t.titulo}: sem imagem nem trabalho para abrir.`)}
    for(const c of(d.trajetoria&&d.trajetoria.conquistas)||[])if(!c.data)out.push(`Conquistas: "${c.titulo}" está sem o ano.`);
    if(!/valor/i.test(String(d.sobre||'')))out.push('Sobre: o documento pede os seus valores, e o texto do Sobre ainda não fala deles.');
    return out}catch(e){return['Não consegui ler o conteudo/portfolio.json.']}}
  function cartao(o,tec){const q=acha(o.id);if(!q)return`<article class="rt-cartao"><p>Atividade não encontrada: ${esc(o.id)}</p></article>`;const{a,t}=q;
    const disc=(t.disciplinas||[]).join(', '),cod=codigos(t),linha=(r,v)=>v?`<p><b>${r}</b> ${marca(v)}</p>`:'';
    return`<article class="rt-cartao"><p class="rt-meta">${esc(a.materia)}${disc?' · '+esc(disc):''}${t.trimestre?' · '+t.trimestre+'º trimestre':''}${t.destaque?' · destaque':''}</p><h4>${esc(t.titulo)}</h4>`+
      (tec?linha('Por que escolhi',o.porque)+linha('Aprendizagens',o.aprendizagens)
        :linha('Contexto',o.contexto)+linha('Aprendizagens',o.aprendizagens)+linha('Competências',o.competencias||(cod.length?cod.join(' · '):''))+linha('Importância',o.importancia))+
      `<button type="button" class="rt-ver" data-area="${esc(a.id)}" data-atv="${esc(t.id)}">Mostrar no site</button></article>`}
  function secao(titulo,tempo,miolo){return`<section class="rt-secao" data-t="${+tempo||0}"><h3><span>${esc(titulo)}</span><small>${mmss(+tempo||0)}</small></h3>${miolo}</section>`}
  async function montar(){const d=await carregar(),pend=await pendencias(),nomeArea=id=>{const a=(base().areas||[]).find(x=>x.id===id);return a?a.materia:id};
    let h=`<header class="rt-topo"><div><p class="rt-banca">${esc(d.banca||'')}</p><h2>${esc(d.titulo||'Roteiro da apresentação')}</h2></div>
      <div class="rt-tempo"><output class="rt-relogio" aria-live="off">0:00</output><button type="button" data-r="vai">Começar</button><button type="button" data-r="zera">Zerar</button>
      ${pagina?'':'<button type="button" data-r="janela">Abrir em outra janela</button>'}<button type="button" data-r="fecha" aria-label="Fechar">×</button></div></header>
      <p class="rt-nota">${marca(d.nota||'')}</p>`;
    const P=d.pessoal||{};h+=secao(P.titulo||'Apresentação pessoal',P.tempo,'<ul class="rt-pontos">'+(P.pontos||[]).map(p=>`<li><b>${esc(p.rotulo)}</b> ${marca(p.texto)}</li>`).join('')+'</ul>');
    for(const ar of d.areas||[])h+=secao(nomeArea(ar.area),ar.tempo,'<div class="rt-par">'+(ar.atividades||[]).map(o=>cartao(o)).join('')+'</div>');
    const Tc=d.tecnico||{};h+=secao(Tc.titulo||'Técnico e STEAM',Tc.tempo,'<div class="rt-par">'+(Tc.atividades||[]).map(o=>cartao(o,true)).join('')+'</div>'+
      ((Tc.reserva||[]).length?`<p class="rt-reserva">Se sobrar tempo ou perguntarem: ${(Tc.reserva||[]).map(id=>{const q=acha(id);return q?`<button type="button" class="rt-ver" data-area="${esc(q.a.id)}" data-atv="${esc(id)}">${esc(q.t.titulo)}</button>`:''}).join(' ')}</p>`:''));
    const F=d.fechamento||{};h+=secao(F.titulo||'Reflexão e fechamento',F.tempo,'<ul class="rt-pontos">'+(F.pontos||[]).map(p=>`<li>${marca(p)}</li>`).join('')+'</ul>');
    h+=`<section class="rt-secao rt-extra"><h3><span>Perguntas da banca</span><small>até 5:00</small></h3><dl class="rt-perguntas">${(d.perguntas||[]).map(q=>`<dt>${esc(q.p)}</dt><dd>${marca(q.r)}</dd>`).join('')}</dl></section>`;
    h+=`<section class="rt-secao rt-extra"><h3><span>O que a banca observa</span></h3><ul class="rt-criterios">${(d.criterios||[]).map(c=>`<li><b>${esc(c.c)}</b> ${esc(c.dica)}</li>`).join('')}</ul></section>`;
    h+=`<section class="rt-secao rt-extra"><h3><span>Antes de apresentar</span></h3><ul class="rt-pontos rt-check">${(d.antes||[]).map(p=>`<li>${marca(p)}</li>`).join('')}</ul></section>`;
    if(pend.length)h+=`<section class="rt-secao rt-extra rt-pend"><h3><span>O que ainda falta no portfólio</span></h3><ul class="rt-pontos">${pend.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></section>`;
    el.querySelector('.rt-miolo').innerHTML=h;atualizar()}
  const tempo=()=>acum+(corre?(performance.now()-t0)/1000:0);
  function atualizar(){if(!el)return;const s=tempo(),c=el.querySelector('.rt-relogio');if(c){c.textContent=mmss(s);c.classList.toggle('quase',s>=540&&s<600);c.classList.toggle('passou',s>=600)}
    const b=el.querySelector('[data-r="vai"]');if(b)b.textContent=corre?'Pausar':s>0?'Continuar':'Começar';
    let ac=0;el.querySelectorAll('.rt-secao[data-t]').forEach(sec=>{const d=+sec.dataset.t,ini=ac;ac+=d;sec.classList.toggle('agora',(corre||s>0)&&s>=ini&&s<ac);sec.classList.toggle('feita',s>=ac&&d>0)})}
  /* mostrar uma atividade: na janela própria, troca a página do site na outra janela (o projetor) */
  function mostrar(area,atv){const h='#'+area+'/'+atv;
    if(pagina){if(window.opener&&!window.opener.closed){try{window.opener.location.hash=h;window.opener.focus();return}catch(e){/* outra origem */}}window.open(location.pathname+h,'atlas');return}
    fechar();location.hash=h}
  function criar(){el=document.createElement('div');el.className='roteiro'+(pagina?' pagina':'');el.id='roteiro';el.setAttribute('role','dialog');el.setAttribute('aria-label','Roteiro da apresentação');el.hidden=true;
    el.innerHTML='<div class="rt-miolo"><p class="rt-nota">Carregando o roteiro…</p></div>';document.body.appendChild(el);
    el.addEventListener('click',e=>{const v=e.target.closest('.rt-ver');if(v){mostrar(v.dataset.area,v.dataset.atv);return}
      const b=e.target.closest('[data-r]');if(!b)return;const r=b.dataset.r;
      if(r==='vai'){if(corre){acum=tempo();corre=false}else{t0=performance.now();corre=true}atualizar()}
      else if(r==='zera'){acum=0;corre=false;atualizar()}
      else if(r==='janela'){window.open(location.pathname+'?roteiro','roteiro','width=820,height=940');fechar()}
      else if(r==='fecha'){if(pagina)window.close();fechar()}});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pagina){e.preventDefault();e.stopPropagation();fechar()}})}
  async function abrir(){if(!el)criar();el.hidden=false;R.aberto=true;if(!pagina&&typeof paused!=='undefined'){R.pausou=!paused;paused=true}
    requestAnimationFrame(()=>el.classList.add('on'));clearInterval(relogio);relogio=setInterval(atualizar,250);
    try{await montar()}catch(e){el.querySelector('.rt-miolo').innerHTML='<p class="rt-nota">Não consegui abrir o roteiro: '+esc(e.message)+'</p>'}
    const f=el.querySelector('[data-r="vai"]');if(f)f.focus({preventScroll:true})}
  function fechar(){if(!el)return;el.classList.remove('on');R.aberto=false;clearInterval(relogio);if(R.pausou&&typeof paused!=='undefined')paused=false;R.pausou=false;setTimeout(()=>{if(!R.aberto)el.hidden=true},250)}
  /* janela própria: abre sozinho quando o conteúdo do site estiver pronto */
  if(pagina){document.documentElement.classList.add('so-roteiro');/* esta janela não toca a música do site */if(typeof SET!=='undefined')SET.autoplay=false;const espera=()=>{if(window.CONTEUDO&&CONTEUDO.dados)abrir();else setTimeout(espera,150)};espera()}
  return R})();
