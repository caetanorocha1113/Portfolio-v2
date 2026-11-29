/* ---------- poderes: habilidades do personagem ----------
   estado: 'liberado' vale desde o começo; 'bloqueado' chega quando o Guardião da matéria cai
   (cada matéria diz quais dá em jogo.poder_recompensa, em conteudo/portfolio.json; as lutas ficam em js/08c-chefes.js).
   A ação de cada poder fica em PODER_ACAO (js/08-pasta-recursos.js). */
const PODERES=[
 {id:'avanco',nome:'Avanço',grupo:'Movimento',tecla:'K, C ou Shift',estado:'liberado',
  desc:'Avanço rápido no chão ou no ar. Durante o avanço, o personagem não leva dano.',anims:['dash','fx-dash'],
  icone:'M3 12h12M6 7h9M6 17h9M15 6l6 6-6 6'},
 {id:'salto_duplo',nome:'Salto duplo',grupo:'Movimento',tecla:'pular de novo no ar',estado:'bloqueado',
  desc:'Um segundo pulo no ar.',anims:['double-jump','fx-double-jump'],
  icone:'M12 21V10M12 10C9 4 3 5 4 11c1 4 5 4 8-1M12 10c3-6 9-5 8 1-1 4-5 4-8-1'},
 {id:'garras',nome:'Escalar paredes',grupo:'Movimento',tecla:'encostar na parede e pular',estado:'bloqueado',
  desc:'Agarra nas paredes, desliza devagar e salta delas para subir.',anims:['wall-slide','wall-jump'],
  icone:'M5 21c2-6 2-12 0-17M10 21c2-6 2-12 0-17M15 21c2-6 2-12 0-17M20 4v17'},
 {id:'corrida',nome:'Super avanço',grupo:'Movimento',tecla:'segurar L e soltar',estado:'bloqueado',
  desc:'Carrega e dispara numa corrida longa em linha reta, atravessando abismos.',anims:['superdash-charge','superdash','fx-superdash'],
  icone:'M12 3l5 9-5 9-5-9zM2 12h4M18 12h4'},
 {id:'nevoa',nome:'Avanço sombrio',grupo:'Melhoria',tecla:'avanço',estado:'bloqueado',
  desc:'O avanço passa a atravessar criaturas.',anims:['shadow-dash','fx-shadow-dash'],
  icone:'M4 14c2-3 5-3 7 0s5 3 7 0M6 9c2-3 5-3 7 0s5 3 7 0M4 19c2-3 5-3 7 0'},
 {id:'faisca',nome:'Magia para frente',grupo:'Magia',custo:33,tecla:'F',estado:'bloqueado',
  desc:'Lança um espírito de luz que voa reto e atravessa as criaturas no caminho.',anims:['spell','fx-spell'],
  icone:'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z'},
 {id:'queda',nome:'Magia para baixo',grupo:'Magia',custo:33,tecla:'S + F',estado:'bloqueado',
  desc:'Encolhe no ar, mergulha reto para baixo e explode ao tocar o chão, ferindo dos dois lados. No chão, explode ali mesmo.',anims:['dive','fx-dive'],
  icone:'M12 3v13M7 11l5 5 5-5M4 21c3-2 13-2 16 0'},
 {id:'clarao',nome:'Magia para cima',grupo:'Magia',custo:33,tecla:'W + F',estado:'bloqueado',
  desc:'Uma explosão acima da cabeça, que acerta o que estiver em cima.',anims:['spell-up','fx-spell-up'],
  icone:'M12 21v-6M12 11V3M5 7l3 3M19 7l-3 3M3 15h4M17 15h4'},
 {id:'reacender',nome:'Cura',grupo:'Magia',custo:33,tecla:'H',estado:'liberado',
  desc:'Concentra energia para recuperar uma máscara de vida.',anims:['heal','fx-heal'],
  icone:'M12 22c4 0 6-3 6-6 0-4-4-6-4-10-3 2-4 5-3 7-2-1-3-3-3-3-2 3-2 6-2 6 0 3 2 6 6 6z'}
];
/* ações dos poderes: ficam em PODER_ACAO, declarado em js/08-pasta-recursos.js (só pode existir uma declaração no site) */
const LUZ_MAX=99,LUZ_POR_ACERTO=11;/* energia: enche ao acertar criaturas, gasta nas magias */
const poderDe=id=>PODERES.find(q=>q.id===id);
const temPoder=id=>{const p=poderDe(id);return!!p&&(p.estado==='liberado'||(typeof poderGanho==='function'&&poderGanho(id)))};
/* quem guarda um poder ainda bloqueado ("Vença os Guardiões das Eras, em Humanas") */
function quemGuarda(id){const b=typeof guardiaoDoPoder==='function'&&guardiaoDoPoder(id);if(!b)return'';const nome=(b.def&&b.def.nome)||'o Guardião',area=b.area?String(b.area.materia):'';
  return`Vença ${nome.replace(/^O /,'o ').replace(/^A /,'a ').replace(/^Os /,'os ').replace(/^As /,'as ')}${area?', em '+area:''}`}
let lockToastT=0;
function poderBloqueado(id){const p=poderDe(id);if(!p)return;const now=performance.now();if(now-lockToastT<1200)return;lockToastT=now;const q=quemGuarda(id);toast(`Bloqueado: ${p.nome}. ${q?q+' para liberar.':'Ainda não chegou a hora deste poder.'}`);sfx('trava')}
function usarPoder(id){const p=poderDe(id);if(!p)return;if(!temPoder(id))return poderBloqueado(id);
  const acao=PODER_ACAO[id];if(!acao){toast(`${p.nome} está liberado, mas ainda não tem efeito.`);return}
  if(p.custo&&PL.luz<p.custo){toast('Energia insuficiente. Acerte criaturas para encher o frasco.');sfx('trava');return}
  if(p.custo)PL.luz-=p.custo;acao(p)}

/* painel de poderes: grade de medalhões por grupo (resumo) e, ao lado, o detalhe do poder escolhido */
let powSel=null;
function powDetalhe(p){const d=$('powDet');if(!d||!p)return;const ok=temPoder(p.id);d.classList.toggle('on',ok);
  d.innerHTML=`<div class="pwd-cab"><svg class="pwd-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p.icone}"/></svg><div><p class="pwd-g"></p><h4></h4><p class="pwd-st"></p></div></div>
    <p class="pwd-d"></p><dl class="pwd-dl"><div><dt>Controle</dt><dd class="k"></dd></div>${p.custo?`<div><dt>Custo</dt><dd>${p.custo} de energia <span class="pwd-nota">(enche ao acertar criaturas)</span></dd></div>`:''}</dl>
    <details class="pwd-tec"><summary>Para quem monta o jogo</summary><p>Pastas de animação em <code>recursos/personagem/</code>: <span class="an"></span>.</p></details>`;
  d.querySelector('.pwd-g').textContent=p.grupo;d.querySelector('h4').textContent=p.nome;d.querySelector('.pwd-d').textContent=p.desc;
  d.querySelector('.pwd-st').textContent=ok?(p.estado==='liberado'?'Liberado desde o começo':'Liberado'):'Bloqueado'+(quemGuarda(p.id)?' · '+quemGuarda(p.id):'');
  d.querySelector('.k').append(...String(p.tecla).split(/(\b[A-Z]\b|Shift|Espaço)/).filter(Boolean).map(t=>{if(/^([A-Z]|Shift|Espaço)$/.test(t)){const k=document.createElement('kbd');k.textContent=t;return k}return t}));
  d.querySelector('.an').textContent=p.anims.length?p.anims.join(', '):'nenhuma'}
function renderPoderes(){const g=$('powGrid');if(!g)return;g.innerHTML='';
  const grupos=[...new Set(PODERES.map(p=>p.grupo))],wrap=document.createElement('div');wrap.className='pw-grupos';const slots=[];
  for(const gr of grupos){const sec=document.createElement('section');sec.className='pw-grupo';const h=document.createElement('h4');h.textContent=gr;const row=document.createElement('div');row.className='pw-slots';row.setAttribute('role','listbox');row.setAttribute('aria-label',gr);
    for(const p of PODERES.filter(q=>q.grupo===gr)){const ok=temPoder(p.id),b=document.createElement('button');b.type='button';b.className='pw-slot'+(ok?' on':'');b.setAttribute('role','option');b.dataset.id=p.id;b.setAttribute('aria-label',p.nome+(ok?'':' (bloqueado)'));b.tabIndex=-1;
      b.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="pw-aro" cx="32" cy="32" r="27"/><circle class="pw-aro2" cx="32" cy="32" r="22.5"/><g transform="translate(20 20)"><path class="pw-ic" d="${p.icone}"/></g>${ok?'':'<path class="pw-trava" d="M47 45h9v8h-9zM48.6 45v-2.4a2.9 2.9 0 0 1 5.8 0V45"/>'}</svg><span class="pw-nome"></span>`;
      b.querySelector('.pw-nome').textContent=p.nome;
      b.onmouseenter=b.onfocus=()=>powDetalhe(p);b.onmouseleave=()=>powDetalhe(poderDe(powSel)||p);
      b.onclick=()=>{powSel=p.id;slots.forEach(x=>x.setAttribute('aria-selected',String(x===b)));powDetalhe(p)};
      row.appendChild(b);slots.push(b)}
    sec.append(h,row);wrap.appendChild(sec)}
  const det=document.createElement('article');det.className='pw-det';det.id='powDet';det.setAttribute('aria-live','polite');
  g.append(wrap,det);
  /* setas do teclado andam entre os medalhões */
  wrap.onkeydown=e=>{const k=slots.indexOf(document.activeElement);if(k<0)return;const d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(!d)return;e.preventDefault();const n=slots[(k+d+slots.length)%slots.length];slots.forEach(x=>x.tabIndex=-1);n.tabIndex=0;n.focus()};
  const ini=poderDe(powSel)||PODERES.find(p=>temPoder(p.id))||PODERES[0];powSel=ini.id;const b0=slots.find(x=>x.dataset.id===ini.id);b0.tabIndex=0;b0.setAttribute('aria-selected','true');powDetalhe(ini);
  const n=PODERES.filter(p=>temPoder(p.id)).length;$('powInfo').innerHTML=`<span class="pw-cont">${PODERES.map(p=>`<i class="${temPoder(p.id)?'on':''}"></i>`).join('')}</span> ${n} de ${PODERES.length} liberados.`+(n<PODERES.length?' Os outros, cada Guardião vencido libera.':' Todos os poderes estão com você.')}
function openPoderes(){renderPoderes();$('powModal').hidden=false;paused=true;$('powModal').querySelector('.x').focus()}
$('openPow').onclick=()=>$('powModal').hidden?openPoderes():closePanels();
$('powModal').addEventListener('click',e=>{if(e.target===$('powModal'))closePanels()});

/* ---------- magias que viajam: o espírito da magia para frente e o mergulho da magia para baixo ----------
   O pacote do personagem não traz desenho para o projétil: ele é desenhado aqui, em tinta e luz.
   Para frente: sai da mão, voa reto e atravessa as criaturas (cada uma leva um acerto); para numa parede.
   Para baixo: preparo encolhido no ar → queda reta, sem desvio → impacto com uma onda para os dois lados. */
const MAGIAS=[],ONDAS_MAGIA=[];
const VEL_MAGIA=1250,VIDA_MAGIA=.6,QUEDA_PREP=.16,QUEDA_VEL=1550,QUEDA_FIM=.34;
function lancarMagia(){const f=PL.face;MAGIAS.push({x:PL.x+f*30*K,y:PL.y-40*K,vx:f*VEL_MAGIA*K,f,t:0,fim:0,ja:new Set(),rastro:[],sd:Math.random()*99})}
function fimMagia(m,parede){if(m.fim)return;m.fim=.28;m.vx=0;burst(m.x,m.y,'#e9e4ff',parede?14:8,parede?240:150);if(parede){shake.t=Math.max(shake.t,.08);shake.a=Math.max(shake.a,3)}}
function atualizarMagias(dt){
  for(let i=MAGIAS.length-1;i>=0;i--){const m=MAGIAS[i];m.t+=dt;
    if(m.fim>0){m.fim-=dt;m.rastro.pop();if(m.fim<=0)MAGIAS.splice(i,1);continue}
    const passos=Math.max(1,Math.ceil(Math.abs(m.vx*dt)/20));
    for(let s=0;s<passos&&!m.fim;s++){m.x+=m.vx*dt/passos;
      if(!WORLD.dentro(m.x+m.f*14*K,m.y)){fimMagia(m,true);sfx('acerto',.35);break}
      const C={x:m.x,y:m.y,hw:30*K,hh:28*K};
      magiaEm(b=>Math.abs(b.x-C.x)<b.hw+C.hw&&Math.abs(b.y-C.y)<b.hh+C.hh,m.ja,m.x-m.f*60)}
    m.rastro.unshift([m.x,m.y]);if(m.rastro.length>10)m.rastro.pop();
    if(m.t>=VIDA_MAGIA)fimMagia(m,false)}
  for(let i=ONDAS_MAGIA.length-1;i>=0;i--){ONDAS_MAGIA[i].t+=dt;if(ONDAS_MAGIA[i].t>.55)ONDAS_MAGIA.splice(i,1)}}
/* um passo do mergulho (chamado por js/04-jogo.js antes dos comandos); devolve true enquanto ele manda no corpo */
function passoMergulho(dt){const M=PL.mergulho;if(!M)return false;M.t+=dt;PL.inv=Math.max(PL.inv,.12);PL.vx=0;PL.dash=0;PL.sdash=0;PL.sdashCharge=0;
  if(M.fase==='prep'){PL.vy=0;if(M.t>=QUEDA_PREP){if(M.noChao||PL.on){impactoMergulho(PL.y);return true}M.fase='queda';M.t=0;PL.vy=QUEDA_VEL*K;sfx(ASSETS.sfx.queda?'queda':'avanco')}}
  else if(M.fase==='queda'){PL.vy=QUEDA_VEL*K;if(M.t>4){PL.mergulho=null;PL.spellT=0}}
  else if(M.fase==='impacto'){PL.vy=0;if(M.t>=QUEDA_FIM){PL.mergulho=null;PL.spellT=0;heroAnimName=''}}
  return true}
function impactoMergulho(y){const M=PL.mergulho;if(M){M.fase='impacto';M.t=0}PL.vy=0;PL.inv=Math.max(PL.inv,.35);
  sfx(ASSETS.sfx.queda_impacto?'queda_impacto':'pouso_forte');shake.t=.34;shake.a=9;hitstop=Math.max(hitstop,.05);
  ONDAS_MAGIA.push({x:PL.x,y,t:0});for(const f of[-1,1])spawnFx('efeito_mergulho',PL.x+f*46*K,y-22*K,f);burst(PL.x,y-6,'#ece6ff',24,340);
  magiaEm(b=>Math.abs(b.x-PL.x)<230*K+b.hw&&b.y+b.hh>y-210*K&&b.y-b.hh<y+30,new Set(),PL.x)}
/* o tempo da animação do viajante: no mergulho, cada fase mostra os seus quadros (preparo, queda em laço, impacto) */
function tempoAnimHeroi(an,t){const M=PL.mergulho,spr=ASSETS.player;if(an!=='mergulho'||!M||MODE!=='play'||!spr||!spr.anims||!spr.anims.mergulho)return t;
  const A=spr.anims.mergulho,n=A.frames.length,fps=A.fps||20,q=Math.max(1,Math.round(n*5/13)),w=Math.min(n-1,Math.max(q+1,Math.round(n*9/13)));
  if(M.fase==='prep')return Math.min(q-.01,M.t/QUEDA_PREP*q)/fps;
  if(M.fase==='queda')return(q+(M.t*fps*1.2)%(w-q))/fps;
  return Math.min(n-.01,w+M.t/QUEDA_FIM*(n-w))/fps}
function desenharMagias(){const c=fc,cai=PL.mergulho&&PL.mergulho.fase==='queda'&&MODE==='play';if(!MAGIAS.length&&!ONDAS_MAGIA.length&&!cai)return;c.save();c.lineCap='round';c.lineJoin='round';
  /* rastro do mergulho: riscos de luz acima do viajante */
  if(cai){c.globalCompositeOperation='lighter';for(let k=0;k<5;k++){const ox=(k-2)*9*K+Math.sin(T*40+k)*2,L=(90+(k%2)*40)*K,g=c.createLinearGradient(0,PL.y-60*K-L,0,PL.y-40*K);
    g.addColorStop(0,'rgba(220,215,255,0)');g.addColorStop(1,'rgba(235,232,255,.5)');c.strokeStyle=g;c.lineWidth=(k===2?4:2)*K;c.beginPath();c.moveTo(PL.x+ox,PL.y-60*K-L);c.lineTo(PL.x+ox*.6,PL.y-50*K);c.stroke()}}
  /* onda do impacto: dois arcos que abrem rente ao chão e uma coluna de luz que some depressa */
  for(const o of ONDAS_MAGIA){const q=o.t/.55,a=1-q,R=(40+q*260)*K;c.globalCompositeOperation='lighter';
    c.strokeStyle=rgba('#f1edff',.9*a);c.lineWidth=(6*(1-q)+1.4)*K;c.beginPath();c.ellipse(o.x,o.y-4,R,R*.2,0,Math.PI,TAU);c.stroke();
    c.strokeStyle=rgba('#a99cff',.4*a);c.lineWidth=(8*(1-q)+1)*K;c.beginPath();c.ellipse(o.x,o.y-2,R*.7,R*.15,0,Math.PI,TAU);c.stroke();
    if(q<.4){const g=c.createLinearGradient(0,o.y-220*K,0,o.y);g.addColorStop(0,'rgba(230,226,255,0)');g.addColorStop(1,rgba('#f2efff',.45*(1-q/.4)));c.fillStyle=g;c.fillRect(o.x-28*K,o.y-220*K,56*K,220*K)}}
  /* com a arte do dono (o espírito branco de olhos escuros), ela é o projétil: pulsa de leve e some no fim */
  const arte=ASSETS.magiaArte;
  if(arte)for(const m of MAGIAS){const a=m.fim>0?m.fim/.28:Math.min(1,m.t/.05),hh=64*K*(m.fim>0?1+(1-a)*.5:1),ww=hh*arte.w/arte.h,pul=1+.05*Math.sin(m.t*34+m.sd);
    c.save();c.translate(m.x+m.f*10*K,m.y);c.scale(m.f*pul,1/pul);c.globalAlpha=a*(.9+.1*Math.sin(m.t*53));
    c.globalCompositeOperation='lighter';const g=c.createRadialGradient(-ww*.12,0,0,-ww*.12,0,hh*.9);g.addColorStop(0,'rgba(235,230,255,.35)');g.addColorStop(1,'rgba(200,190,255,0)');c.fillStyle=g;c.beginPath();c.ellipse(-ww*.12,0,hh*.95,hh*.7,0,0,TAU);c.fill();
    c.globalCompositeOperation='source-over';c.drawImage(arte.cv,-ww,-hh/2,ww,hh);c.restore()}
  /* sem a arte: o espírito desenhado em código (um véu de luz, três fitas de tinta que ondulam e a cabeça brilhante) */
  if(!arte)for(const m of MAGIAS){const a=m.fim>0?m.fim/.28:Math.min(1,m.t/.04),f=m.f,R=22*K*(m.fim>0?1+(1-a)*.9:1),N=12,L=Math.min(150,30+m.t*900)*K*(m.fim>0?a:1);
    const fita=(off,larg,fase,amp)=>{const P=[];for(let i=0;i<=N;i++){const u=i/N;P.push([m.x-f*u*L,m.y+off*u+Math.sin(m.t*24+u*5+fase+m.sd)*amp*u])}
      const w=i=>larg*Math.pow(1-i/N,.8);c.beginPath();c.moveTo(P[0][0],P[0][1]-w(0));for(let i=1;i<=N;i++)c.lineTo(P[i][0],P[i][1]-w(i));for(let i=N;i>=0;i--)c.lineTo(P[i][0],P[i][1]+w(i));c.closePath()};
    c.globalCompositeOperation='lighter';fita(0,R*.95,0,4*K);c.fillStyle=rgba('#b9adff',.28*a);c.fill();
    c.globalCompositeOperation='source-over';
    for(const[off,larg,fase,cor]of[[-7*K,5*K,1.7,'#2a2146'],[7*K,5*K,3.9,'#2a2146'],[0,8*K,0,'#16112a']]){fita(off,larg,fase,7*K);c.fillStyle=rgba(cor,.78*a);c.fill();c.strokeStyle=rgba('#d8d0ff',.3*a);c.lineWidth=1;c.stroke()}
    c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(m.x,m.y,0,m.x,m.y,R*2);g.addColorStop(0,rgba('#ffffff',.95*a));g.addColorStop(.3,rgba('#e6e0ff',.65*a));g.addColorStop(1,'rgba(120,100,200,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(m.x-f*6*K,m.y,R*2.1,R*1.3,0,0,TAU);c.fill();
    c.globalCompositeOperation='source-over';c.fillStyle=rgba('#f6f3ff',.95*a);c.beginPath();c.ellipse(m.x,m.y,R*.72,R*.52,0,0,TAU);c.fill();c.strokeStyle=rgba('#120d1c',.75*a);c.lineWidth=1.4*K;c.stroke()}
  c.restore()}
