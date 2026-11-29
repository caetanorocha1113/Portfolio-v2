/* ---------- moradores: os NPCs da história, as larvas presas e o mapa grande ----------
   Fichas (desenhos e falas): recursos/NPCs/npcs.json. Os lugares de cada um são daqui:
     o Ancião e a Cartógrafa na vila; o Velho Mestre caído no salão de Humanas (acordado, volta para a vila);
     o Guardião das Vozes aparece na câmara de Linguagens, antes da arena; uma larva presa num pote na gruta de cada matéria
     (libertada, vai morar na vila; as cinco juntas dão uma máscara de vida a mais).
   Conversa: ▲ ou E perto de alguém (o mesmo aviso das placas, js/04b-segredos.js). As falas aceitam {vencidos}, {total},
   {proxima}, {guardiao}, {salas}, {totalSalas}, {larvas} e {poder}.
   O mapa grande (tecla M) mostra as salas por onde o viajante passou; depois de falar com a Cartógrafa, mostra todas
   as terras abertas. Globais usados pelo resto: MORADORES, carregarFichasMoradores, atualizarMoradores, desenharMoradores,
   golpearMoradores, falarCom, abrirMapa. */

const MORADORES=[],FICHAS_NPC={};
let FICHAS_NPC_LIDAS=false;
const VILA=WORLD.salas.find(s=>s.tipo==='vila');
const regDe=id=>REGS.findIndex(g=>g.id===id);
const salaDe=(reg,tipo)=>reg<0?null:WORLD.salas.find(s=>s.regiao===reg&&s.tipo===tipo)||null;
function pontoChao(s,x){const xx=chaoLivre(s,x);return{x:xx,y:MUNDO.chaoEm(s,xx)}}
/* os lugares fixos da vila (js/00a-mundo.js, VILA.pontos): a lojinha, o banco, o banquinho do mestre e o poço da praça */
const PV=(VILA&&VILA.pontos)||{mestre:.2,anciao:.445,banco:.48,loja:.64,larvas:.78};
const xVila=f=>VILA.x+VILA.w*f,naVila=x=>({x,y:MUNDO.chaoEm(VILA,x)});
const conversa=(k,v)=>{if(v===undefined)return ACH.conversas[k];ACH.conversas[k]=v;guardarAchados()};

/* ---------- onde cada um fica ---------- */
function montarMoradores(){MORADORES.length=0;
  const add=(id,o)=>{const m=Object.assign({id,ficha:id,x:0,y:0,face:1,papel:'parado',papelT0:T,vis:true,alfa:1,ativo:true,reg:0,co:null,espera:0,cond:null,mover:null,b:null},o);MORADORES.push(m);return m};
  if(VILA){
    /* o Ancião ao lado do banco da praça; a Cartógrafa atrás do balcão da lojinha de mapas */
    add('anciao',Object.assign(naVila(xVila(PV.anciao)),{reg:0,face:1}));
    add('cartografa',Object.assign(naVila(xVila(PV.loja)+24),{reg:0,face:-1,loja:true}));}
  /* o Velho Mestre: caído no salão de Humanas até alguém acordá-lo; depois, sentado na vila */
  {const r=regDe('humanas'),H=salaDe(r,'salao');
    if(conversa('mestre')==='vila'||!H){if(VILA){const p=naVila(xVila(PV.mestre));p.y-=24;/* sentado no banquinho, não no chão */add('mestre',Object.assign(p,{reg:0,face:1,papel:'sentado',estado:'vila'}))}}
    else{const d=REGS[r].dir||1,p=pontoChao(H,H.x+H.w/2+d*H.w*.18);add('mestre',Object.assign(p,{reg:r,face:-d,papel:'tonto',estado:'tonto'}))}}
  /* o Guardião das Vozes, antes da arena de Linguagens (só no modo Jogo e só enquanto ele não tiver caído) */
  {const r=regDe('linguagens'),C=salaDe(r,'camara');if(C){const d=REGS[r].dir||1,p=pontoChao(C,d>0?C.x+C.w-330:C.x+330);
    add('encenador',Object.assign(p,{reg:r,face:d,vis:false,ativo:false,estado:'escondido'}))}}
  /* larvas: uma por matéria, num pote no fundo da gruta; as libertadas moram na vila */
  let k=0;for(const a of(CONTEUDO.areas||[])){const r=regDe(a.id),G=salaDe(r,'gruta'),id='larva-'+a.id;
    if(ACH.larvas.includes(id)){if(VILA)add(id,Object.assign(naVila(xVila(PV.larvas)+[-150,-96,96,150,204][k%5]),{ficha:'larva',reg:0,face:[-150,-96,96,150,204][k%5]<0?1:-1,papel:'casa_olhar',estado:'casa'}));}
    else if(G){const p=pontoChao(G,G.x+G.w*(r%2?.78:.22));add(id,Object.assign(p,{ficha:'larva',reg:r,face:r%2?-1:1,papel:'parado',estado:'pote',pote:2,tremor:0}))}
    k++}
  /* o aviso "▲ Conversar" usa o mesmo sistema das placas */
  for(let i=COISAS.length-1;i>=0;i--)if(COISAS[i].tipo==='morador')COISAS.splice(i,1);
  for(const m of MORADORES)if(m.estado!=='pote')COISAS.push({tipo:'morador',npc:m,x:m.x,y:m.y,raio:m.ficha==='larva'?90:125,reg:m.reg})}
montarMoradores();
/* as cinco larvas libertadas: uma máscara a mais */
function aplicarBonusLarvas(){const n=(CONTEUDO.areas||[]).length,todas=n&&(CONTEUDO.areas||[]).every(a=>ACH.larvas.includes('larva-'+a.id));const max=5+(todas?1:0);if(PL.max!==max){PL.max=max;PL.hp=Math.min(PL.hp+(todas?1:0),max);if(typeof hudGame==='function')hudGame()}}
aplicarBonusLarvas();

/* ---------- fichas e desenhos ---------- */
async function carregarFichasMoradores(){const js=await probeJSON('NPCs/npcs.json');FICHAS_NPC_LIDAS=true;
  if(!js){FOLDER.push({grupo:'NPCs',arquivo:'NPCs/npcs.json',ok:null,nota:'opcional: sem ele, a vila fica sem moradores'});return}
  const list=Array.isArray(js)?js:js.npcs;if(!Array.isArray(list)){FOLDER.push({grupo:'NPCs',arquivo:'NPCs/npcs.json',ok:false,nota:'precisa ter uma lista "npcs": [ … ]'});return}
  for(const d of list){if(d&&d.id&&d.pasta)FICHAS_NPC[d.id]={def:d,spr:null,carregando:false,falhou:false}}}
async function carregarMorador(f){if(f.carregando||f.spr||f.falhou)return;f.carregando=true;
  try{const r=await carregarFicha(f.def,'NPCs');f.spr=r.spr;if(!r.spr)f.falhou=true;
    FOLDER.push({grupo:'NPCs',arquivo:'NPCs/'+f.def.pasta,ok:!!r.spr,nota:r.spr?`${f.def.nome||f.def.id} · ${Object.keys(r.spr.anims).length} animações`+(r.faltam.length?` · sem quadros: ${r.faltam.join(', ')}`:''):'não encontrei os quadros (confira os nomes das pastas no npcs.json)'});
    r.ruins.forEach(x=>FOLDER.push({grupo:'NPCs',arquivo:x,ok:false,nota:'imagem vazia ou não encontrada'}));if(typeof renderFolderStatus==='function')renderFolderStatus()}
  catch(e){console.warn('Portfólio: NPC',f.def.id,e);f.falhou=true}
  f.carregando=false}
const fichaDe=m=>FICHAS_NPC[m.ficha]||null;
const temPapel=(m,p)=>{const f=fichaDe(m);return!!(f&&f.spr&&f.spr.anims[p])};
function papelM(m,p){m.papel=p;m.papelT0=T}
function durM(m,p){const f=fichaDe(m),A=f&&f.spr&&f.spr.anims[p];return A?A.frames.length/A.fps:.4}
function*tocarM(m,p,min){papelM(m,p);yield Math.max(min||0,durM(m,p))}

/* ---------- o quadro ---------- */
function atualizarMoradores(dt){const reg=Math.max(0,lastIdx),jog=MODE==='play'&&PL.dead<=0;
  for(const m of MORADORES){const f=fichaDe(m);
    if(f&&!f.spr&&!f.carregando&&!f.falhou&&Math.abs(reg-m.reg)<=1)carregarMorador(f);
    if(f&&!f.sonsPedidos&&Math.abs(reg-m.reg)<=1&&typeof prepararSons==='function'&&AU.C){f.sonsPedidos=true;prepararSons(f.def.pasta)}
    rodar(m,dt);
    if(m.co)continue;
    const perto=jog&&Math.abs(PL.x-m.x)<300&&Math.abs(PL.y-m.y)<160;
    switch(m.ficha){
    case'anciao':{const fim=CHEFES.length&&CHEFES.every(b=>b.estado==='vencido'||b.q.aberto),flor=fim&&conversa('anciao_flor');
      const p=flor?'flor':perto?(PL.x<m.x?'parado':'parado_direita'):'parado';if(m.papel!==p&&!(p==='parado_direita'&&!temPapel(m,p)))papelM(m,p);break}
    case'cartografa':if(m.papel!=='parado'&&m.papel!=='olhar')papelM(m,'parado');if(m.papel==='parado'&&Math.random()<dt*.06)roteiro(m,(function*(){yield* tocarM(m,'olhar',1.2);papelM(m,'parado')})());break;
    case'mestre':if(m.estado==='vila'&&m.papel!=='sentado')papelM(m,'sentado');if(m.estado==='tonto'&&perto&&!FALA&&Math.random()<dt*.12)somM(m,'tonto',.7);break;
    case'encenador':if(m.estado==='escondido'&&jog){const b=chefeDaRegiao(m.reg);
      if((!b||b.estado!=='vencido')&&!conversa('encenador')&&Math.abs(PL.x-m.x)<640&&Math.abs(PL.y-m.y)<260&&fichaDe(m)&&fichaDe(m).spr){m.estado='surgindo';roteiro(m,surgirEncenador(m))}}
      if(MODE!=='play'&&m.estado!=='escondido'&&m.estado!=='foi'){m.estado='escondido';m.vis=false;m.ativo=false}break;
    case'larva':if(m.estado==='pote'){const p=perto&&Math.abs(PL.x-m.x)<220?'chorar':'parado';if(m.papel!==p)papelM(m,p);m.tremor=Math.max(0,m.tremor-dt);
        /* chora no pote quando alguém passa perto */if(perto&&Math.random()<dt*.35)somM(m,'choro',.7)}
      else if(m.estado==='casa'&&Math.random()<dt*.18){const p=['casa_pular','casa_olhar','casa_acenar'][(Math.random()*3)|0];if(temPapel(m,p)){papelM(m,p);if(p==='casa_acenar'&&perto)somM(m,'acenar',.6)}}break}}
  /* o aviso de conversa acompanha quem anda */
  for(const o of COISAS)if(o.tipo==='morador'){o.x=o.npc.x;o.y=o.npc.y;o.reg=o.npc.reg}}
function*surgirEncenador(m){m.vis=true;m.alfa=1;mirarM(m);somM(m,'surgir',.9,'musgo');somM(m,'aparece',.9);yield* tocarM(m,'surgir');papelM(m,'parado');m.estado='esperando';m.ativo=true}
function mirarM(m){m.face=PL.x>m.x?1:-1}
/* sons dos moradores: as vozes sintetizadas das criaturas (js/05b-sons.js) */
function somM(m,ev,v,voz){if(typeof vozInimigo==='function')vozInimigo({x:m.x,y:m.y-60,air:true,cfg:{pasta:(fichaDe(m)||{def:{}}).def.pasta},_voz:voz||'geral'},ev,v||1)}
function alturaMorador(m){const f=fichaDe(m);return f&&f.spr?unidadePx()*f.spr.refH*(+f.def.escala||1):110}

/* ---------- desenho ---------- */
function desenharMoradores(caixa){const s0=unidadePx(),x0=CAM.x-VW*.8,x1=CAM.x+VW*.8,y0=CAM.y-VH*.9,y1=CAM.y+VH*.9;
  cenarioVila(false,x0,x1,y0,y1,caixa);
  for(const m of MORADORES){if(!m.vis||m.alfa<=0||m.x<x0||m.x>x1||m.y<y0||m.y>y1)continue;const f=fichaDe(m);
    if(m.id==='encenador')desenharTenda(m);
    if(m.estado==='pote')desenharPote(m,false);
    if(!f||!f.spr||!f.spr.anims[m.papel])continue;
    const h=s0*f.spr.refH*(+f.def.escala||1),tr=m.tremor>0?(Math.random()-.5)*5:0;
    ac2.globalAlpha=m.alfa;drawSprite(ac2,f.spr,m.papel,T-m.papelT0,m.x+tr,m.estado==='pote'?m.y-14:m.y,m.face,h,0,false);ac2.globalAlpha=1;
    if(m.estado==='pote')desenharPote(m,true);
    somaCaixa(caixa,m.x,m.y-120,180,200)}
  cenarioVila(true,x0,x1,y0,y1,caixa)}
/* ---------- os lugares da vila, desenhados a tinta como o cenário ---------- */
const TINTA_V='#0b0a10',MAD='#2f2a37',MAD2='#3d3647',LUZ_V='rgba(236,230,216,.16)';
function cenarioVila(frente,x0,x1,y0,y1,caixa){if(!VILA||VILA.y>y1||VILA.y+VILA.h<y0)return;const c=ac2;c.save();c.lineJoin='round';c.lineCap='round';
  const lx=xVila(PV.loja);if(lx>x0-320&&lx<x1+320){desenharLoja(c,lx,MUNDO.chaoEm(VILA,lx),frente);somaCaixa(caixa,lx,MUNDO.chaoEm(VILA,lx)-130,380,300)}
  if(!frente){const mx=xVila(PV.mestre);if(mx>x0-200&&mx<x1+200&&MORADORES.some(m=>m.id==='mestre'&&m.estado==='vila')){desenharBanquinho(c,mx,MUNDO.chaoEm(VILA,mx));somaCaixa(caixa,mx,MUNDO.chaoEm(VILA,mx)-60,220,160)}
    const px=xVila(PV.larvas);if(px>x0-220&&px<x1+220){desenharPoco(c,px,MUNDO.chaoEm(VILA,px));somaCaixa(caixa,px,MUNDO.chaoEm(VILA,px)-90,260,220)}}
  c.restore()}
/* a lojinha de mapas: postes, toldo listrado, prateleira com rolos de mapa atrás; na frente, o balcão em que ela se encosta */
function desenharLoja(c,x,y,frente){const L=150,A=236,bal=62;
  if(!frente){
    c.fillStyle=MAD;c.strokeStyle=TINTA_V;c.lineWidth=2.6;c.beginPath();c.rect(x-L+10,y-A+28,2*L-20,A-30);c.fill();c.stroke();
    c.strokeStyle=LUZ_V;c.lineWidth=1.2;for(let k=1;k<6;k++){const xx=x-L+10+k*(2*L-20)/6;c.beginPath();c.moveTo(xx,y-A+30);c.lineTo(xx+(k%2?1.5:-1.5),y-2);c.stroke()}
    for(const yy of[y-A+82,y-A+138]){c.fillStyle=MAD2;c.strokeStyle=TINTA_V;c.lineWidth=2;c.beginPath();c.rect(x-L+22,yy,2*L-44,8);c.fill();c.stroke();
      for(let k=0;k<7;k++){const rx=x-L+36+k*36+((k*13+yy)%7),rw=10+(k%3)*2;c.fillStyle=k%3===1?'#cdbf9f':'#e6dbc1';c.beginPath();c.ellipse(rx,yy-rw*.55,rw*.5,rw*.55,0,0,TAU);c.fill();c.stroke();c.beginPath();c.rect(rx-rw*.5,yy-rw*1.1,rw*1.1,rw*.55);c.fill();c.stroke()}}
    c.fillStyle='#e9dfc8';c.strokeStyle=TINTA_V;c.lineWidth=2;c.beginPath();c.moveTo(x+L-70,y-A+40);c.lineTo(x+L-24,y-A+46);c.lineTo(x+L-30,y-A+72);c.lineTo(x+L-76,y-A+66);c.closePath();c.fill();c.stroke();
    c.strokeStyle='rgba(11,10,16,.55)';c.lineWidth=1.2;c.beginPath();c.moveTo(x+L-66,y-A+52);c.quadraticCurveTo(x+L-50,y-A+60,x+L-36,y-A+54);c.moveTo(x+L-62,y-A+62);c.lineTo(x+L-42,y-A+64);c.stroke();
    for(const px of[x-L,x+L]){c.fillStyle=MAD2;c.strokeStyle=TINTA_V;c.lineWidth=2.6;c.beginPath();c.moveTo(px-7,y+2);c.lineTo(px-5,y-A-6);c.lineTo(px+5,y-A-6);c.lineTo(px+7,y+2);c.closePath();c.fill();c.stroke()}
    const n=7,top=y-A-26;for(let k=0;k<n;k++){const a0=x-L-16+k*(2*L+32)/n,a1=a0+(2*L+32)/n;c.fillStyle=k%2?'#5d6886':'#ddd3c0';c.beginPath();c.moveTo(a0,top);c.lineTo(a1,top);c.lineTo(a1,top+34);c.quadraticCurveTo((a0+a1)/2,top+48,a0,top+34);c.closePath();c.fill();c.strokeStyle=TINTA_V;c.lineWidth=2;c.stroke()}
    c.beginPath();c.moveTo(x-L-22,top+1);c.quadraticCurveTo(x,top-22,x+L+22,top+1);c.strokeStyle=TINTA_V;c.lineWidth=3;c.stroke();
    c.fillStyle='#e9dfc8';c.beginPath();c.moveTo(x-46,top-30);c.lineTo(x+46,top-30);c.lineTo(x+42,top-8);c.lineTo(x-42,top-8);c.closePath();c.fill();c.lineWidth=2;c.stroke();
    c.fillStyle=TINTA_V;c.font=`600 15px ${typeof FONTE_TITULO==='function'?FONTE_TITULO():'serif'}`;c.textAlign='center';c.textBaseline='middle';c.fillText('MAPAS',x,top-19);return}
  /* o balcão, na frente dela: tampo um pouco mais largo e um mapa aberto em cima */
  const b0=x-118,b1=x+84;c.fillStyle=MAD2;c.strokeStyle=TINTA_V;c.lineWidth=2.6;c.beginPath();c.rect(b0,y-bal,b1-b0,bal+2);c.fill();c.stroke();
  c.strokeStyle=LUZ_V;c.lineWidth=1.2;for(let k=1;k<4;k++){const yy=y-bal+k*bal/4;c.beginPath();c.moveTo(b0+4,yy);c.lineTo(b1-4,yy+(k%2?1:-1));c.stroke()}
  c.fillStyle='#4a4356';c.strokeStyle=TINTA_V;c.lineWidth=2.6;c.beginPath();c.rect(b0-10,y-bal-10,b1-b0+20,11);c.fill();c.stroke();
  c.fillStyle='#e9dfc8';c.lineWidth=1.8;c.beginPath();c.moveTo(b0+18,y-bal-12);c.lineTo(b0+70,y-bal-15);c.lineTo(b0+74,y-bal-11);c.lineTo(b0+20,y-bal-9);c.closePath();c.fill();c.stroke()}
/* o banquinho do Velho Mestre, com uma lanterna no chão */
function desenharBanquinho(c,x,y){c.fillStyle=MAD2;c.strokeStyle=TINTA_V;c.lineWidth=2.6;c.beginPath();c.rect(x-30,y-30,60,10);c.fill();c.stroke();
  for(const d of[-22,18]){c.beginPath();c.moveTo(x+d,y-20);c.lineTo(x+d-2,y+1);c.lineTo(x+d+5,y+1);c.lineTo(x+d+6,y-20);c.closePath();c.fill();c.stroke()}
  const lx=x+58,ly=y;dotAt('#ffe9b0',lx,ly-16,60,.32);c.fillStyle='#ffe9b0';c.beginPath();c.rect(lx-8,ly-26,16,22);c.fill();c.stroke();c.fillStyle=MAD2;c.beginPath();c.moveTo(lx-11,ly-26);c.lineTo(lx,ly-36);c.lineTo(lx+11,ly-26);c.closePath();c.fill();c.stroke();c.beginPath();c.rect(lx-10,ly-4,20,5);c.fill();c.stroke()}
/* o poço da praça, onde as larvas libertadas brincam */
function desenharPoco(c,x,y){c.fillStyle='#4b5163';c.strokeStyle=TINTA_V;c.lineWidth=2.6;c.beginPath();c.moveTo(x-56,y+2);c.lineTo(x-52,y-52);c.quadraticCurveTo(x,y-62,x+52,y-52);c.lineTo(x+56,y+2);c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(11,10,16,.55)';c.lineWidth=1.4;for(const yy of[y-38,y-20]){c.beginPath();c.moveTo(x-54,yy);c.quadraticCurveTo(x,yy-6,x+54,yy);c.stroke()}
  c.fillStyle='#232733';c.strokeStyle=TINTA_V;c.lineWidth=2.4;c.beginPath();c.ellipse(x,y-54,50,9,0,0,TAU);c.fill();c.stroke();
  for(const d of[-46,46]){c.fillStyle=MAD2;c.beginPath();c.rect(x+d-4,y-128,8,74);c.fill();c.stroke()}
  c.fillStyle=MAD;c.beginPath();c.moveTo(x-66,y-120);c.lineTo(x,y-150);c.lineTo(x+66,y-120);c.lineTo(x+58,y-114);c.lineTo(x,y-140);c.lineTo(x-58,y-114);c.closePath();c.fill();c.stroke();
  c.strokeStyle=TINTA_V;c.lineWidth=1.6;c.beginPath();c.moveTo(x,y-128);c.lineTo(x,y-96);c.stroke();c.fillStyle='#5b5468';c.beginPath();c.moveTo(x-9,y-96);c.lineTo(x+9,y-96);c.lineTo(x+7,y-82);c.lineTo(x-7,y-82);c.closePath();c.fill();c.stroke()}
/* a tenda do Guardião das Vozes, antes da arena de Linguagens: duas cortinas listradas e a faixa em cima */
function desenharTenda(m){const c=ac2,x=m.x,y=m.y;c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=TINTA_V;c.lineWidth=2.4;
  for(const s of[-1,1]){const xa=x+s*120,xb=x+s*36;for(let k=0;k<4;k++){const u0=k/4,u1=(k+1)/4;c.fillStyle=k%2?'#7c1f2b':'#1b1218';c.beginPath();c.moveTo(xa+(xb-xa)*u0,y-250);c.lineTo(xa+(xb-xa)*u1,y-250);c.quadraticCurveTo(xa+(xb-xa)*u1+s*-10,y-120,xa+(xb-xa)*u1*.4+xa*.6,y+2);c.lineTo(xa+(xb-xa)*u0*.4+xa*.6,y+2);c.closePath();c.fill();c.stroke()}}
  c.fillStyle='#2a1219';c.beginPath();c.moveTo(x-140,y-262);c.quadraticCurveTo(x,y-300,x+140,y-262);c.lineTo(x+130,y-244);c.quadraticCurveTo(x,y-276,x-130,y-244);c.closePath();c.fill();c.stroke();
  c.restore()}
/* o pote de vidro da larva: o fundo atrás dela, o vidro e a tampa na frente */
function desenharPote(m,frente){const x=m.x+(m.tremor>0?(Math.random()-.5)*5:0),y=m.y,w=68,h=104,c=ac2,trinca=2-m.pote;
  c.save();c.lineJoin='round';c.lineCap='round';
  if(!frente){c.fillStyle='rgba(150,190,170,.10)';c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2+4,y-h+16);c.quadraticCurveTo(x,y-h+6,x+w/2-4,y-h+16);c.lineTo(x+w/2,y);c.closePath();c.fill();c.restore();return}
  c.strokeStyle='rgba(210,235,225,.75)';c.lineWidth=3;c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2+4,y-h+16);c.quadraticCurveTo(x,y-h+6,x+w/2-4,y-h+16);c.lineTo(x+w/2,y);c.stroke();
  c.strokeStyle='#0b0a10';c.lineWidth=1.6;c.stroke();
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2.4;c.beginPath();c.moveTo(x-w/2+12,y-12);c.lineTo(x-w/2+14,y-h+30);c.stroke();
  c.fillStyle='#3a2f24';c.beginPath();c.ellipse(x,y-h+12,w/2-2,9,0,0,TAU);c.fill();c.strokeStyle='#0b0a10';c.lineWidth=2.6;c.stroke();
  c.fillStyle='#2a221a';c.beginPath();c.ellipse(x,y+2,w/2+4,8,0,0,TAU);c.fill();c.stroke();
  if(trinca>0){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.4;c.beginPath();c.moveTo(x+6,y-h*.55);c.lineTo(x+14,y-h*.42);c.lineTo(x+9,y-h*.3);c.moveTo(x+14,y-h*.42);c.lineTo(x+24,y-h*.4);c.stroke()}
  c.restore()}

/* ---------- golpes: quebrar o pote ---------- */
function golpearMoradores(box){let hit=false;
  for(const m of MORADORES){if(m.estado!=='pote')continue;if(Math.abs(m.x-box.x)>box.hw+36||Math.abs((m.y-52)-box.y)>box.hh+52)continue;hit=true;m.pote--;m.tremor=.25;
    somM(m,'quebra',.9);burst(m.x,m.y-50,'#d6efe4',8,180);
    if(m.pote<=0)libertarLarva(m)}
  return hit}
function libertarLarva(m){m.estado='livre';m.ativo=false;for(let k=0;k<12;k++)burst(m.x+(Math.random()-.5)*50,m.y-20-Math.random()*80,'#e4f7ee',2,260);somM(m,'quebra',1.2);sfx('coleta');
  somM(m,'livre',1);roteiro(m,(function*(){mirarM(m);yield* tocarM(m,'livre',1.2);for(let k=0;k<16;k++){m.alfa=1-k/16;yield .04}m.vis=false;
    if(!ACH.larvas.includes(m.id)){ACH.larvas.push(m.id);guardarAchados()}
    const n=ACH.larvas.length,tot=(CONTEUDO.areas||[]).length;toast(n>=tot?`Todas as ${tot} larvas estão livres. Uma máscara de vida a mais!`:`Larva libertada (${n} de ${tot}). Ela foi correndo para a vila.`,3600);
    aplicarBonusLarvas();if(n>=tot)PL.hp=PL.max;hudGame();
    /* aparece na vila */
    const k=(CONTEUDO.areas||[]).findIndex(a=>'larva-'+a.id===m.id);if(VILA){const p=pontoChao(VILA,VILA.x+VILA.w*(.69+.03*k));Object.assign(m,{x:p.x,y:p.y,reg:0,estado:'casa',vis:true,alfa:1,ativo:true,face:k%2?1:-1});papelM(m,'casa_acenar');COISAS.push({tipo:'morador',npc:m,x:m.x,y:m.y,raio:90,reg:0})}})())}

/* ---------- bancos: descansar cura, guarda o caminho e é onde se desperta depois de cair ----------
   Um na vila, um na antessala de cada Guardião e um no salão da Trajetória (lugares em js/00a-mundo.js).
   Os desenhos são as imagens fundos/*_bench do dono (uma por região, na tabela abaixo); sem elas, um banco a tinta. */
const BANCO_IMAGEM={inicio:'Town_bench',humanas:'Mantis_bench',matematica:'Pay_bench0012',linguagens:'Salubra_bench',natureza:'Unn_bench',tecnico:'Pay_bench0012',trajetoria:'Town_bench'};
const BANCO_IMG={};
const BANCOS=(WORLD.bancos||[]).map(b=>Object.assign({},b,{img:BANCO_IMAGEM[(REGS[b.reg]||{}).id]||'Town_bench'}));
for(const b of BANCOS)COISAS.push({tipo:'banco',banco:b,x:b.x,y:b.y,raio:110,reg:b.reg});
async function carregarBancos(){const achou=[];
  for(const nome of new Set(Object.values(BANCO_IMAGEM)))for(const ext of['webp','png']){const f='fundos/'+nome+'.'+ext;if(!noIndice(f))continue;const bl=await grab(f);if(!bl)continue;try{BANCO_IMG[nome]=await blobImg(bl);achou.push(nome);break}catch(e){}}
  FOLDER.push({grupo:'Fundos',arquivo:'fundos/*_bench (bancos)',ok:achou.length?true:null,nota:achou.length?achou.join(', '):'sem as imagens: os bancos são desenhados a tinta'})}
/* o banco onde se desperta: o último em que se sentou (guardado no navegador) ou o da vila */
{const g=ACH.banco,ok=g&&BANCOS.find(b=>b.reg===g.reg&&Math.abs(b.x-g.x)<4);PL.banco=ok?{x:ok.x,y:ok.y,reg:ok.reg}:BANCOS[0]?{x:BANCOS[0].x,y:BANCOS[0].y,reg:0}:null}
function marcarBanco(b,salvar){PL.banco={x:b.x,y:b.y,reg:b.reg};if(salvar){ACH.banco={reg:b.reg,x:b.x,y:b.y};guardarAchados()}}
function sentarNoBanco(b){if(PL.sentado||MODE!=='play')return;Object.assign(PL,{sentado:true,levantando:0,x:b.x,y:b.y,vx:0,vy:0,on:{t:'g'}});heroAnimName='';
  const cura=PL.hp<PL.max;PL.hp=PL.max;hudGame();marcarBanco(b,true);if(typeof somUI==='function')somUI('banco');burst(b.x,b.y-50,'#fff4d6',14,150);
  toast(cura?'Descansou no banco: vida cheia. Se cair, você desperta aqui.':'Banco marcado. Se cair, você desperta aqui.',3400)}
function desenharBanco(c,o){const b=o.banco,im=BANCO_IMG[b.img],s=unidadePx(),x=b.x,y=b.y;
  if(im){const w=im.width*s,h=im.height*s;c.drawImage(im,x-w/2,y-h+8,w,h);return}
  const Tm=ROCHA_TEMA[temaDe((REGS[b.reg]||{}).tema)];c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=Tm.tinta;c.lineWidth=4;
  c.fillStyle=mix(Tm.pedra.base,Tm.pedra.light,.2);c.beginPath();c.moveTo(x-62,y-34);c.quadraticCurveTo(x,y-40,x+62,y-34);c.lineTo(x+58,y-24);c.lineTo(x-58,y-24);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(x-52,y-26);c.lineTo(x-56,y+2);c.moveTo(x+52,y-26);c.lineTo(x+56,y+2);c.moveTo(x-58,y-36);c.quadraticCurveTo(x-60,y-62,x-48,y-70);c.lineTo(x+48,y-70);c.quadraticCurveTo(x+60,y-62,x+58,y-36);c.stroke();c.restore()}

/* ---------- conversa ---------- */
let FALA=null;
function preencher(t,extra){const vencidos=CHEFES.filter(b=>b.estado==='vencido').length,prox=CHEFES.find(b=>b.estado!=='vencido'&&!b.q.aberto);
  const vals=Object.assign({vencidos,total:CHEFES.length,proxima:prox?REGS[prox.reg].nome:'',guardiao:prox&&prox.def?comArtigo(prox.def.nome):'o Guardião',salas:visitadas.size,totalSalas:WORLD.salas.filter(s=>!s.secreta).length,larvas:ACH.larvas.length},extra||{});
  return String(t).replace(/\{(\w+)\}/g,(m0,k)=>vals[k]!=null?vals[k]:m0)}
function linhas(m,chave){const f=fichaDe(m),L=f&&f.def.falas&&f.def.falas[chave];return Array.isArray(L)?L.slice():L?[L]:[]}
function falarCom(m){if(!m||!m.ativo||FALA)return;const f=fichaDe(m),nome=(f&&f.def.nome)||'';let L=[],fim=null;
  if(m.ficha!=='larva')mirarM(m);
  switch(m.ficha){
  case'anciao':{const venc=CHEFES.filter(b=>b.estado==='vencido').length,todos=CHEFES.length&&CHEFES.every(b=>b.estado==='vencido'||b.q.aberto);
    if(!conversa('anciao')){L=linhas(m,'primeira');fim=()=>conversa('anciao',1)}
    else if(todos){L=linhas(m,'fim');fim=()=>{conversa('anciao_flor',1);roteiro(m,(function*(){yield* tocarM(m,'alcancar',.5);somM(m,'flor',1);papelM(m,'flor')})())}}
    else{L=linhas(m,venc?'progresso':'comeco')}
    if(ACH.larvas.length&&!todos)L=L.concat(linhas(m,'larvas'));
    if(temPapel(m,'falar'))papelM(m,PL.x<m.x?'falar':'falar_direita');break}
  case'cartografa':{if(!conversa('cartografa')){L=linhas(m,'primeira');fim=()=>{conversa('cartografa',1);toast('Mapa completo das terras abertas. Aperte M para abrir.',3600)}}else{L=linhas(m,'depois');fim=()=>abrirMapa()}
    roteiro(m,(function*(){yield* tocarM(m,'falar');papelM(m,'parado')})());break}
  case'mestre':{if(m.estado==='tonto'){L=linhas(m,'tonto');fim=()=>roteiro(m,mestreVoltaParaVila(m))}
    else{const novos=PODERES.filter(p=>temPoder(p.id)&&p.estado!=='liberado'&&!(conversa('poderes_vistos')||[]).includes(p.id));
      if(novos.length){L=linhas(m,'novo').map(t=>preencher(t,{poder:novos.map(p=>p.nome).join(' e ')}));fim=()=>{conversa('poderes_vistos',[...(conversa('poderes_vistos')||[]),...novos.map(p=>p.id)]);powSel=novos[0].id;openPoderes()}}
      else{L=linhas(m,'vila');fim=()=>openPoderes()}
      roteiro(m,(function*(){yield* tocarM(m,'reverencia');papelM(m,'sentado')})())}break}
  case'encenador':{L=linhas(m,'encontro');fim=()=>{conversa('encenador',1);m.ativo=false;roteiro(m,(function*(){somM(m,'reverencia',1);yield* tocarM(m,'reverencia');yield .2;somM(m,'sumir',.9,'musgo');yield* tocarM(m,'sumir');m.vis=false;m.estado='foi'})())};
    roteiro(m,(function*(){yield .3;somM(m,'estalo',.9);yield* tocarM(m,'mao');papelM(m,'parado')})());break}
  case'larva':{L=linhas(m,'casa');roteiro(m,(function*(){yield* tocarM(m,'casa_acenar',1.2);papelM(m,'casa_olhar')})());break}}
  if(!L.length)return;
  abrirFala(nome,L.map(t=>preencher(t)),fim,m,m.ficha==='anciao'&&!conversa('anciao'))}
function*mestreVoltaParaVila(m){m.ativo=false;somM(m,'acordar',1);yield* tocarM(m,'acordar');yield* tocarM(m,'levantar');mirarM(m);somM(m,'reverencia',1);yield* tocarM(m,'reverencia');yield .3;
  for(let k=0;k<14;k++){m.alfa=1-k/14;yield .04}m.vis=false;conversa('mestre','vila');toast('O Velho Mestre voltou para a vila.',3000);
  if(VILA){const p=pontoChao(VILA,VILA.x+VILA.w*.22);Object.assign(m,{x:p.x,y:p.y,reg:0,estado:'vila',vis:true,alfa:1,ativo:true,face:1});papelM(m,'sentado')}}
function abrirFala(nome,L,fim,m,saudacao){const el=$('fala');if(!el)return;FALA={L,k:0,n:0,fim,id:0,m,saudacao};el.hidden=false;requestAnimationFrame(()=>el.classList.add('on'));$('flNome').textContent=nome;paused=true;mostrarLinha()}
function mostrarLinha(){const F=FALA;if(!F)return;const t=F.L[F.k],out=$('flTexto');F.n=0;clearInterval(F.id);out.textContent='';
  if(F.m)somM(F.m,F.k===0&&F.saudacao?'primeira':'fala',.9);
  const passo=reduce?t.length:1;F.id=setInterval(()=>{F.n=Math.min(t.length,F.n+passo);out.textContent=t.slice(0,F.n);if(F.n>=t.length)clearInterval(F.id)},22);
  $('flDica').textContent=F.k<F.L.length-1?'▲, E ou clique para continuar':'▲, E ou clique para fechar'}
function avancarFala(){const F=FALA;if(!F)return;const t=F.L[F.k];if(F.n<t.length){clearInterval(F.id);F.n=t.length;$('flTexto').textContent=t;return}
  if(F.k<F.L.length-1){F.k++;mostrarLinha()}else fecharFala()}
function fecharFala(){const F=FALA;if(!F)return;clearInterval(F.id);FALA=null;const el=$('fala');el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true},300);
  paused=false;cimaAte=0;upAntes=true;if(F.fim)F.fim()}
addEventListener('keydown',e=>{if(!FALA)return;if(['ArrowUp','KeyW','KeyE','Space','Enter','KeyZ','KeyJ','KeyX'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)avancarFala()}
  else if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();fecharFala()}},true);
{const el=$('fala');if(el)el.addEventListener('click',avancarFala)}

/* ---------- mapa grande (M) ---------- */
const MAPA={cv:null,c:null,aberto:false,cache:new Map()};
function abrirMapa(){const m=$('mapaModal');if(!m)return;m.hidden=false;MAPA.aberto=true;paused=true;if(typeof somUI==='function')somUI('mapa',.5);desenharMapaGrande();m.querySelector('.x').focus()}
function fecharMapa(){const m=$('mapaModal');if(!m||m.hidden)return;m.hidden=true;MAPA.aberto=false;if(typeof closePanels==='function')closePanels()}
function salasConhecidas(){const tudo=!!conversa('cartografa'),lim=typeof limiteLiberado==='function'?limiteLiberado():REGS.length-1;
  return WORLD.salas.filter(s=>!salaFechada(s)&&(visitadas.has(s.id)||(tudo&&s.regiao<=lim&&!s.secreta)))}
function desenharMapaGrande(){const cv=$('mapaTela');if(!cv)return;const D=Math.min(devicePixelRatio||1,2),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  cv.width=Math.round(W*D);cv.height=Math.round(H*D);const c=cv.getContext('2d');c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
  const conhecidas=salasConhecidas(),todas=WORLD.salas.filter(s=>!salaFechada(s));
  /* enquadra o que se conhece (com folga), para o mapa não ficar minúsculo no começo */
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const s of(conhecidas.length?conhecidas:todas)){x0=Math.min(x0,s.x);y0=Math.min(y0,s.y);x1=Math.max(x1,s.x+s.w);y1=Math.max(y1,s.y+s.h)}
  const pad=900;x0-=pad;y0-=pad;x1+=pad;y1+=pad;const esc=Math.min((W-40)/(x1-x0),(H-40)/(y1-y0)),ox=(W-(x1-x0)*esc)/2-x0*esc,oy=(H-(y1-y0)*esc)/2-y0*esc;
  const X=x=>ox+x*esc,Y=y=>oy+y*esc,reg=Math.max(0,lastIdx);
  c.lineJoin='round';c.lineCap='round';
  for(const s of conhecidas){const vis=visitadas.has(s.id),cur=s.regiao===reg,pts=contornoSala(s).pts.filter((p,k)=>k%4===0).map(([x,y])=>[X(x),Y(s.ceu?Math.max(y,s.y+s.h*.55):y)]),q=TINTA.chaikin(pts,true);
    c.beginPath();q.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=cur?'rgba(242,212,155,.22)':vis?'rgba(232,224,207,.12)':'rgba(232,224,207,.04)';c.fill();
    c.strokeStyle=cur?'#f2d49b':vis?'rgba(232,224,207,.75)':'rgba(232,224,207,.3)';c.lineWidth=cur?2:1.4;c.setLineDash(vis?[]:[5,5]);c.stroke();c.setLineDash([])}
  /* nomes das terras */
  c.font=`600 ${Math.max(11,Math.min(15,W/70))}px ${FONTE_TITULO()}`;c.textAlign='center';c.textBaseline='middle';
  for(const g of REGS){const ss=g.salas.map(i=>WORLD.salas[i]).filter(s=>conhecidas.includes(s));if(!ss.length)continue;const P=WORLD.salas[g.principal]||ss[0];
    const tx=X(P.x+P.w/2),ty=Y(P.y)-10;c.lineWidth=4;c.strokeStyle='rgba(6,5,10,.9)';c.strokeText(roman[g.i]+' · '+g.nome,tx,ty);c.fillStyle=g.i===reg?'#f2d49b':'#e8e0cf';c.fillText(roman[g.i]+' · '+g.nome,tx,ty)}
  /* Guardiões, páginas, moradores e o viajante */
  for(const b of CHEFES){if(!conhecidas.includes(b.sala))continue;const x=X(b.sala.x+b.sala.w/2),y=Y(b.sala.y+b.sala.h*.55);marcaGuardiao(c,x,y,b.estado==='vencido'||b.q.aberto)}
  for(const o of COISAS){if(o.tipo==='pagina'&&!o.achada){const s=WORLD.salaEm(o.x,o.y);if(!s||!conhecidas.includes(s)||!visitadas.has(s.id))continue;c.fillStyle='rgba(255,243,214,.85)';c.beginPath();c.arc(X(o.x),Y(o.y),2.6,0,TAU);c.fill()}
    else if(o.tipo==='banco'){const s=WORLD.salaEm(o.x,o.y-40);if(!s||!conhecidas.includes(s))continue;const x=X(o.x),y=Y(o.y)-3,meu=PL.banco&&Math.abs(PL.banco.x-o.x)<4&&PL.banco.reg===o.reg;
      c.strokeStyle=meu?'#f2d49b':'rgba(232,224,207,.8)';c.lineWidth=1.6;c.beginPath();c.moveTo(x-5,y-2);c.lineTo(x+5,y-2);c.moveTo(x-4,y-2);c.lineTo(x-4,y+3);c.moveTo(x+4,y-2);c.lineTo(x+4,y+3);c.moveTo(x-5,y-2);c.lineTo(x-5,y-6);c.lineTo(x+5,y-6);c.lineTo(x+5,y-2);c.stroke()}
    else if(o.tipo==='morador'&&o.npc.vis&&o.npc.ativo){const s=WORLD.salaEm(o.x,o.y-40);if(!s||!conhecidas.includes(s))continue;c.fillStyle='#bfe3d0';c.beginPath();const x=X(o.x),y=Y(o.y)-4;c.moveTo(x,y-4);c.lineTo(x+4,y);c.lineTo(x,y+4);c.lineTo(x-4,y);c.closePath();c.fill()}}
  const px=MODE==='play'?PL.x:L.x,py=MODE==='play'?PL.y:L.y,g=c.createRadialGradient(X(px),Y(py-40),0,X(px),Y(py-40),14);g.addColorStop(0,'rgba(255,246,220,1)');g.addColorStop(.4,'rgba(255,236,190,.5)');g.addColorStop(1,'rgba(255,236,190,0)');
  c.fillStyle=g;c.beginPath();c.arc(X(px),Y(py-40),14,0,TAU);c.fill();c.fillStyle='#fffaf0';c.beginPath();c.arc(X(px),Y(py-40),3,0,TAU);c.fill();
  const n=$('mapaNota');if(n){const tot=WORLD.salas.filter(s=>!s.secreta).length,vis=[...visitadas].filter(id=>!WORLD.salas[id].secreta).length;
    n.textContent=`${vis} de ${tot} salas visitadas · ${paginasAchadas()} de ${totalPaginas()} páginas · ${CHEFES.filter(b=>b.estado==='vencido').length} de ${CHEFES.length} Guardiões`+(conversa('cartografa')?'':' · A Cartógrafa, na vila, completa o mapa.')}}
function marcaGuardiao(c,x,y,vencido){c.save();c.translate(x,y);c.lineJoin='round';c.fillStyle=vencido?'rgba(232,224,207,.3)':'rgba(255,138,122,.85)';c.strokeStyle='#0b0a10';c.lineWidth=2;
  c.beginPath();c.moveTo(-9,4);c.lineTo(-10,-7);c.lineTo(-4,-2);c.lineTo(0,-10);c.lineTo(4,-2);c.lineTo(10,-7);c.lineTo(9,4);c.closePath();c.fill();c.stroke();
  if(vencido){c.strokeStyle='#e8e0cf';c.lineWidth=1.6;c.beginPath();c.moveTo(-12,8);c.lineTo(12,-12);c.stroke()}c.restore()}
{const m=$('mapaModal');if(m){m.querySelector('.x').onclick=()=>fecharMapa();m.addEventListener('click',e=>{if(e.target===m)fecharMapa()})}}
addEventListener('keydown',e=>{if(e.code!=='KeyM'||e.repeat||typing(e)||detalheAberto()||FALA)return;if(MODE!=='play')return;e.preventDefault();if(MAPA.aberto)fecharMapa();else{if(typeof closePanels==='function')closePanels();abrirMapa()}});
addEventListener('resize',()=>{if(MAPA.aberto)desenharMapaGrande()});
