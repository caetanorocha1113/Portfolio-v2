/* ---------- Guardiões: as lutas das arenas ----------
   Cada matéria termina numa arena fechada (js/00a-mundo.js), depois da antessala com o banco. No modo Jogo, entrar nela começa a luta:
   o portão de entrada desce e o de saída, do outro lado, só sobe quando o Guardião cai. Morrer devolve o viajante ao banco da
   antessala, antes da arena, e a luta recomeça do zero. Vencer libera os poderes
   da matéria (campo jogo.poder_recompensa em conteudo/portfolio.json) e abre a passagem para a terra seguinte.
   No Passeio nada disso trava: o Guardião aparece calmo na arena e o personagem passa.
   Desenhos e ficha de cada um: recursos/Bosses/chefes.json (pasta, nome, vida, música e as animações de cada "papel").
   O jeito de lutar ("luta") é daqui: tribunal, arcano, trupe, ninhada e agulha.
   Cada ator roda um roteiro (função geradora): yield <segundos> espera; yield <função> espera a condição ficar verdadeira.
   O que já foi vencido fica guardado no navegador (ACH.chefes, em localStorage "atlas:achados").
   Globais usados pelo resto: CHEFES, chefeAtivo, atualizarChefes, desenharChefesFundo, desenharChefes, golpearChefes,
   magiaChefes, contatoChefes, limiteLiberado, regiaoLiberada, poderGanho, guardiaoDoPoder. */

const SELOS=WORLD.selos||[];
const CHEFES=[];
const FICHAS_CHEFE={};/* area → ficha do chefes.json */
let FICHAS_LIDAS=false;
const TIROS_CHEFE=[];
let chefeLutando=null;
ACH.chefes=ACH.chefes||[];

/* px do desenho → unidades do mundo: a mesma escala do personagem (as proporções batem) */
function unidadePx(){const P=ASSETS.player;return P&&P.kind==='quadros'?84*K*(+P.cfg.scale||1)/P.refH:.656}
const chaoArena=(b,x)=>{const g=MUNDO.chaoEm(b.sala,x);return g===g?g:b.piso};
/* o "teto" das lutas é o alto da tela (a câmera fica presa na arena com o chão embaixo), não o teto de pedra lá em cima */
const tetoArena=(b,x)=>{const t=MUNDO.tetoEm(b.sala,x),vis=b.piso-VH*.86+40;return Math.max(t===t&&t>b.sala.y?t:b.sala.y+160,vis)};

/* ---------- as arenas ---------- */
for(const q of SELOS){const sala=WORLD.salas[q.sala],area=((window.CONTEUDO&&CONTEUDO.areas)||[]).find(a=>a.id===q.chave)||null;
  const banco=(WORLD.bancos||[]).find(x=>x.reg===q.reg&&x.antessala)||null;
  const b={q,reg:q.reg,sala,area,chave:q.chave,dir:q.dir||1,piso:sala.y+sala.h,meio:sala.x+sala.w/2,banco,def:null,spr:null,carregando:false,falhou:false,
    estado:ACH.chefes.includes(q.chave)?'vencido':'calmo',atores:[],hp:1,maxHp:1,fase:1,t:0,pose:'',faixa:-1,
    /* altura de cada portão (1 = fechado, no chão; 0 = recolhido no alto) */
    gEntrada:0,gSaida:1};
  CHEFES.push(b);
  if(b.estado==='vencido'){q.aberto=true;b.gSaida=0}}
function liberarDegraus(b){b.gSaida=b.gSaida||0}
const chefeDaRegiao=i=>CHEFES.find(b=>b.reg===i)||null;
const comArtigo=n=>String(n||'o Guardião').replace(/^(O|A|Os|As) /,m=>m.toLowerCase());
function avisoSelado(lim){const b=chefeDaRegiao(lim),g=REGS[lim];toast(`A passagem depois de ${g?g.nome:'esta terra'} está selada: vença ${comArtigo(b&&b.def&&b.def.nome)} para seguir.`,4200);sfx('trava')}
const chefeAtivo=()=>chefeLutando;
/* até onde o jogador pode ir no modo Jogo: a primeira terra com Guardião de pé (ela mesma está aberta; as seguintes, não) */
function limiteLiberado(){let lim=REGS.length-1;for(const b of CHEFES)if(b.estado!=='vencido'&&!b.q.aberto&&b.reg<lim)lim=b.reg;return lim}
const regiaoLiberada=i=>i<=limiteLiberado();

/* ---------- fichas e desenhos (os quadros só carregam quando o Guardião está perto) ---------- */
async function carregarFichasChefes(){const js=await probeJSON('Bosses/chefes.json');FICHAS_LIDAS=true;
  if(!js){FOLDER.push({grupo:'Chefes',arquivo:'Bosses/chefes.json',ok:null,nota:'sem ficha: as arenas ficam abertas e os poderes, liberados'});abrirSemGuardiao();return}
  const list=Array.isArray(js)?js:js.chefes;if(!Array.isArray(list)){FOLDER.push({grupo:'Chefes',arquivo:'Bosses/chefes.json',ok:false,nota:'precisa ter uma lista "chefes": [ … ]'});abrirSemGuardiao();return}
  for(const d of list){if(!d||!d.area||!d.pasta){FOLDER.push({grupo:'Chefes',arquivo:'Bosses/chefes.json',ok:false,nota:'cada chefe precisa de "area" e "pasta"'});continue}
    if(!LUTAS[d.luta])FOLDER.push({grupo:'Chefes',arquivo:d.pasta,ok:false,nota:`luta "${d.luta}" não existe (use tribunal, arcano, trupe, ninhada ou agulha)`});
    FICHAS_CHEFE[d.area]=d}
  for(const b of CHEFES){b.def=FICHAS_CHEFE[b.chave]||null;if(!b.def||!LUTAS[b.def.luta]){b.def=null;if(b.estado!=='vencido')b.q.aberto=true}}
  abrirSemGuardiao(true)}
/* sem ficha (ou sem desenhos), a terra não fica trancada: a passagem abre e os poderes dela valem */
function abrirSemGuardiao(soSemFicha){for(const b of CHEFES)if(!soSemFicha||!b.def){if(b.estado!=='vencido')b.q.aberto=true}if(typeof renderPoderes==='function'&&!$('powModal').hidden)renderPoderes()}
/* carrega os quadros de uma ficha (Bosses/…, NPCs/… ou inimigos/…): { papel: pasta ou [pastas] } */
async function carregarFicha(d,raiz){const anims={},ruins=[],faltam=[],A=d.animacoes||{},fps=d.fps||{},rep=d.repetir||{};
  await Promise.all(Object.entries(A).map(async([papel,v])=>{let fr=[];
    for(const p0 of[].concat(v)){const p=String(p0).replace(/^\/+|\/+$/g,''),dir=/^(inimigos|Bosses|NPCs|personagem)\//.test(p)?p:raiz+'/'+d.pasta+'/'+p;fr=fr.concat(await loadFramesFrom(dir,ruins))}
    if(fr.length)anims[papel]={frames:fr,fps:+fps[papel]||+fps.padrao||12,loop:!!rep[papel]};else faltam.push(papel)}));
  const ks=Object.keys(anims);if(!ks.length)return{spr:null,ruins,faltam};
  /* "viradas": animações desenhadas olhando para o lado contrário das outras; "ancora": [x, y] (0 a 1) do ponto fixo do quadro */
  for(const k of[].concat(d.viradas||[]))if(anims[k])anims[k].flip=!d.olha_esquerda;
  for(const[k,v]of Object.entries(d.ancora||{}))if(anims[k]&&Array.isArray(v))for(const f of anims[k].frames){f.cx=clamp(+v[0],0,1);f.cy=clamp(+v[1],0,1)}
  const base=anims[ks.includes('parado')?'parado':ks[0]].frames.map(f=>f.oh).sort((a,b)=>a-b);
  return{spr:{kind:'inimigo',img:null,cfg:{scale:1,flip:!!d.olha_esquerda,pixel:false,ink:false},anims,refH:base[base.length>>1]||100},ruins,faltam}}
/* "branco" no chefes.json: as placas brancas chapadas do corpo ganham essa cor; a máscara (branco pequeno e quase redondo) fica branca */
function tingirBrancos(f,cor){const im=f.img;if(!im||!im.width)return;const W=im.width,H=im.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const id=x.getImageData(0,0,W,H),d=id.data,vis=new Uint8Array(W*H),marca=new Uint8Array(W*H),pilha=new Int32Array(W*H),[mr,mg,mb]=hx(cor).map(v=>v/255);
  const branco=i=>d[i*4+3]>200&&d[i*4]+d[i*4+1]+d[i*4+2]>645;let mudou=false;
  for(let i=0;i<W*H;i++){if(vis[i]||!branco(i))continue;let sp=0,x0=W,x1=0,y0=H,y1=0;const comp=[];pilha[sp++]=i;vis[i]=1;
    while(sp){const j=pilha[--sp];comp.push(j);const px=j%W,py=(j/W)|0;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;
      for(const k of[j+1,j-1,j+W,j-W]){if(k<0||k>=W*H||vis[k]||(k===j+1&&px===W-1)||(k===j-1&&px===0))continue;if(branco(k)){vis[k]=1;pilha[sp++]=k}}}
    const bw=x1-x0+1,bh=y1-y0+1,n=comp.length,mascara=n>=120&&n<=520&&bw>=12&&bw<=38&&bh>=12&&bh<=34&&bw/bh>=.55&&bw/bh<=1.9&&n/(bw*bh)>.42;
    if(mascara)continue;mudou=true;for(const j of comp){d[j*4]*=mr;d[j*4+1]*=mg;d[j*4+2]*=mb;marca[j]=1}}
  if(!mudou)return;
  /* a borda clara em volta da placa também (senão sobra um fio branco) */
  for(let j=0;j<W*H;j++){if(marca[j]||d[j*4+3]<20)continue;const px=j%W;if(!((px<W-1&&marca[j+1])||(px>0&&marca[j-1])||(j+W<W*H&&marca[j+W])||(j-W>=0&&marca[j-W])))continue;
    const lum=(d[j*4]+d[j*4+1]+d[j*4+2])/3;if(lum>110){const q=Math.min(1,(lum-110)/120);d[j*4]*=1-q*(1-mr);d[j*4+1]*=1-q*(1-mg);d[j*4+2]*=1-q*(1-mb)}}
  x.putImageData(id,0,0);f.img=c}
async function tingirFicha(spr,cor){let k=0;for(const A of Object.values(spr.anims))for(const f of A.frames){tingirBrancos(f,cor);if(++k%6===0)await new Promise(r=>setTimeout(r,0))}}
async function carregarChefe(b){if(b.carregando||b.spr||!b.def)return;b.carregando=true;
  try{const r=await carregarFicha(b.def,'Bosses');if(r.spr&&b.def.branco)await tingirFicha(r.spr,String(b.def.branco));b.spr=r.spr;
    if(!r.spr){b.falhou=true;FOLDER.push({grupo:'Chefes',arquivo:'Bosses/'+b.def.pasta,ok:false,nota:'não encontrei os quadros (confira os nomes das pastas no chefes.json)'});if(b.estado!=='vencido')b.q.aberto=true}
    else{FOLDER.push({grupo:'Chefes',arquivo:'Bosses/'+b.def.pasta,ok:true,nota:`${b.def.nome||b.def.pasta} · ${b.area?texto(b.area.materia):b.chave} · ${Object.keys(r.spr.anims).length} animações`+(r.faltam.length?` · sem quadros: ${r.faltam.join(', ')}`:'')});
      if(b.def.filhote&&!SPR_INIMIGO[b.def.filhote])FOLDER.push({grupo:'Chefes',arquivo:b.def.pasta,ok:false,nota:`filhote "${b.def.filhote}" não está no inimigos.json`})}
    r.ruins.forEach(f=>FOLDER.push({grupo:'Chefes',arquivo:f,ok:false,nota:'imagem vazia ou não encontrada'}));
    if(typeof renderFolderStatus==='function')renderFolderStatus()}
  catch(e){console.warn('Portfólio: chefe',b.chave,e);b.falhou=true;if(b.estado!=='vencido')b.q.aberto=true}
  b.carregando=false;b.pose=''}
const texto=s=>String(s==null?'':s);

/* ---------- atores e roteiros ---------- */
function novoAtor(b,o){return Object.assign({b,x:0,y:0,vx:0,vy:0,face:1,papel:'parado',papelT0:b.relogio!=null?b.relogio:T,vis:true,alfa:1,fl:0,centro:false,rot:0,dano:false,vulneravel:false,invulneravel:false,
  hw:30,hh:60,hp:1,maxHp:1,vivo:true,co:null,espera:0,cond:null,mover:null,arma:0},o)}
/* cada Guardião tem o seu relógio: anda "velocidade" vezes o tempo normal (chefes.json). Animações, pausas, movimentos e tiros seguem ele */
const relogioDe=a=>a.b&&a.b.relogio!=null?a.b.relogio:T;
const ritmo=b=>Math.max(.4,Math.min(2.5,+(b&&b.def&&b.def.velocidade)||1));
function papel(a,nome){a.papel=nome;a.papelT0=relogioDe(a)}
function durPapel(a,nome){const A=a.b.spr&&a.b.spr.anims[nome];return A?A.frames.length/A.fps:.35}
function*tocar(a,nome,min){papel(a,nome);yield Math.max(min||0,durPapel(a,nome))}
function roteiro(a,gen){a.co=gen;a.espera=0;a.cond=null}
function rodar(a,dt){if(a.mover)a.mover(a,dt);if(!a.co)return;
  if(a.espera>0){a.espera-=dt;if(a.espera>0)return;a.espera=0}
  if(a.cond){if(!a.cond(a))return;a.cond=null}
  for(let g=0;g<24;g++){const co=a.co;if(!co)return;const r=co.next();
    /* o roteiro trocou por outro (roteiro() chamado lá dentro): segue com o novo */
    if(a.co!==co){if(a.espera>0||a.cond)return;continue}
    if(r.done){a.co=null;return}
    const v=r.value;
    if(typeof v==='number'){if(v>0){a.espera=v;return}continue}
    if(typeof v==='function'){if(!v(a)){a.cond=v;return}continue}}}
const jaParou=a=>!a.mover;
/* caixa de um ator (centro + metades) e a do personagem */
function caixaAtor(a){const e=(a.b.def&&+a.b.def.escala)||1;return{x:a.x+(a.dx||0),y:a.centro?a.y:a.y-a.hh*e,hw:a.hw*e,hh:a.hh*e}}
/* a caixa pelo desenho: o retângulo da parte sólida do quadro que está na tela (com a âncora, o lado e o giro do ator).
   "corpo" (leva golpe) fica quase do tamanho do desenho; "dano" (machuca ao encostar) é menor, para ser justo.
   Sem o desenho, vale a caixa fixa de cada golpe (hw, hh) */
function caixaQuadro(a,fx,fy,modo){const b=a.b,A=b.spr&&b.spr.anims[a.papel];if(!A||!A.frames.length)return null;
  const n=A.frames.length,t=relogioDe(a)-a.papelT0,once=A.loop===false||(A.loop==null&&ANIM_ONCE[a.papel]),i=once?Math.min(n-1,Math.floor(t*A.fps)):Math.floor(t*A.fps)%n,f=A.frames[Math.max(0,i)];if(!f||!f.solido)return null;
  const cfg=b.spr.cfg||{},s=unidadePx()*(+b.def.escala||1)*(+cfg.scale||1),centro=a.centro,px=centro&&!f.pivot?(f.cx??.5):f.px,py=centro&&!f.pivot?(f.cy??.5):f.py,sx=(a.face||1)*((A.flip??cfg.flip)?-1:1)*s;
  const ret=q=>{const[l,tt,r,bb]=q,x0=(l-px)*f.w,x1=(r-px)*f.w,y0=(tt-py)*f.h,y1=(bb-py)*f.h;let X0=Math.min(sx*x0,sx*x1),X1=Math.max(sx*x0,sx*x1),Y0=s*y0,Y1=s*y1;
    if(a.rot){const c=Math.cos(a.rot),sn=Math.sin(a.rot),P=[[X0,Y0],[X1,Y0],[X0,Y1],[X1,Y1]].map(([u,v])=>[u*c-v*sn,u*sn+v*c]);X0=Math.min(...P.map(p=>p[0]));X1=Math.max(...P.map(p=>p[0]));Y0=Math.min(...P.map(p=>p[1]));Y1=Math.max(...P.map(p=>p[1]))}
    return[X0,X1,Y0,Y1]};
  /* corpo: só o miolo do desenho (sem rastro nem arco do golpe). dano: o desenho todo, menos o que fica atrás do miolo (o rastro não machuca) */
  let[X0,X1,Y0,Y1]=ret(modo==='corpo'&&f.nucleo?f.nucleo:f.solido);
  if(modo==='dano'&&f.nucleo){const[N0,N1]=ret(f.nucleo);if((a.face||1)>0)X0=Math.max(X0,N0);else X1=Math.min(X1,N1)}
  return{x:a.x+(X0+X1)/2,y:a.y+(Y0+Y1)/2,hw:(X1-X0)/2*fx,hh:(Y1-Y0)/2*fy}}
const caixaCorpo=a=>caixaQuadro(a,1,1,'corpo')||caixaAtor(a);
const caixaDano=a=>caixaQuadro(a,.74,.8,'dano')||caixaAtor(a);
/* ver as caixas (painel do criador): verde = leva golpe, vermelho = machuca, azul = o viajante e o golpe dele */
let VER_CAIXAS=false;
function desenharCaixas(){const c=fc,ret=(b,cor,tr)=>{c.strokeStyle=cor;c.lineWidth=2;c.globalAlpha=1;c.strokeRect(b.x-b.hw,b.y-b.hh,b.hw*2,b.hh*2);if(tr){c.globalAlpha=.12;c.fillStyle=cor;c.fillRect(b.x-b.hw,b.y-b.hh,b.hw*2,b.hh*2);c.globalAlpha=1}};
  c.save();ret({x:PL.x,y:PL.y-40,hw:13,hh:40},'#6fb7ff',true);
  for(const list of ENEMIES)for(const e of list){if(!e.vis||e.dead>0)continue;ret(enemyBox(e),'#ff5b5b')}
  for(const b of CHEFES){if(b.estado!=='luta')continue;for(const a of b.atores){if(!a.vis)continue;if(a.vulneravel)ret(caixaCorpo(a),'#5bff8f');if(a.dano)ret(caixaDano(a),'#ff5b5b',true)}}
  for(const s of TIROS_CHEFE){c.strokeStyle='#ffb15b';c.lineWidth=2;c.beginPath();if(s.rx)c.ellipse(s.x,s.y,s.rx,s.ry,0,0,TAU);else c.arc(s.x,s.y,s.r||16,0,TAU);c.stroke()}
  for(const s of shots){c.strokeStyle='#ffb15b';c.lineWidth=2;c.beginPath();c.arc(s.x,s.y,s.r||14,0,TAU);c.stroke()}
  c.restore()}
const caixaPL=()=>({x:PL.x,y:PL.y-40,hw:13,hh:40});
const tocam=(A,B)=>Math.abs(A.x-B.x)<A.hw+B.hw&&Math.abs(A.y-B.y)<A.hh+B.hh;
function sumir(a){a.vis=false;a.dano=false;a.vulneravel=false;a.mover=null;a.rot=0}
function mirar(a){a.face=PL.x>a.x?1:-1}
function sfxChefe(b,ev,v,x,y){if(typeof vozInimigo!=='function'||!b.def)return;vozInimigo({x:x??(b.atores[0]||{}).x??b.sala.x,y:y??b.piso-100,air:true,cfg:{pasta:b.def.pasta},_voz:b.def.voz||VOZ_LUTA[b.def.luta]||'geral'},ev,v||1)}
const VOZ_LUTA={tribunal:'louva',arcano:'cristal',trupe:'guarda',ninhada:'voador',agulha:'louva'};
function tremer(t,a){shake.t=Math.max(shake.t,t);shake.a=Math.max(shake.a,a)}
function poeira(x,y,n){burst(x,y,'#cfc6b4',n||10,160)}

/* ---------- projéteis e efeitos dos Guardiões ---------- */
/* tipo: foice (bumerangue a tinta), orbe (persegue), onda (corre pelo chão), morcego (voa reto), bola (fogo), chama (cai em arco),
   espinho (sobe do chão), agulha (vai e volta), farpa (pendurada num fio), efeito (só desenho) */
function tiro(b,o){const t=Object.assign({b,t:0,vida:3,r:22,dano:true,quebra:false,vx:0,vy:0,x:0,y:0},o);TIROS_CHEFE.push(t);return t}
function efeito(b,papelNome,x,y,o){return tiro(b,Object.assign({tipo:'efeito',papel:papelNome,x,y,dano:false,vida:durAnim(b,papelNome)+.02,face:1},o))}
function durAnim(b,nome){const A=b.spr&&b.spr.anims[nome];return A?A.frames.length/A.fps:.4}
function atualizarTirosChefe(dt){const P=caixaPL(),jog=MODE==='play'&&PL.dead<=0;
  for(let k=TIROS_CHEFE.length-1;k>=0;k--){const s=TIROS_CHEFE[k],b=s.b;s.t+=dt;
    switch(s.tipo){
    case'foice':{/* sai baixa (é preciso pular) e volta alta (passa por cima de quem fica no chão), com as mudanças de altura suaves */
      const T2=s.dur||2.3,f=Math.min(1,s.t/T2),baixo=b.piso-72,alto=b.piso-225,ease=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
      s.x=s.x0+s.dir*s.alc*Math.sin(Math.PI*f);
      const desce=ease(f/.18),sobe=ease((f-.42)/.2),volta=ease((f-.9)/.1);
      s.y=s.y0+(baixo-s.y0)*desce;s.y+=(alto-baixo)*sobe;s.y+=(s.y0-alto)*volta;
      s.rot+=dt*15*s.dir;if(f>=1)s.vida=0;break}
    case'orbe':{if(s.t<.45)break;s.fase='voo';const dx=PL.x-s.x,dy=(PL.y-46)-s.y,d=Math.hypot(dx,dy)||1,v=s.vel||150;s.vx+=(dx/d*v-s.vx)*Math.min(1,dt*2.2);s.vy+=(dy/d*v-s.vy)*Math.min(1,dt*2.2);s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(!WORLD.dentro(s.x,s.y))s.vida=0;break}
    case'onda':{s.x+=s.vx*dt;if(s.x<b.sala.x+40||s.x>b.sala.x+b.sala.w-40)s.vida=0;break}
    case'morcego':case'bola':{s.x+=s.vx*dt;s.y+=s.vy*dt+(s.tipo==='morcego'?Math.sin(s.t*9)*40*dt:0);if(!WORLD.dentro(s.x,s.y)||s.x<b.sala.x+20||s.x>b.sala.x+b.sala.w-20)s.vida=0;break}
    case'chama':{s.vy+=1500*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y>=b.piso-14){s.y=b.piso-14;s.vida=Math.min(s.vida,s.t+.25);s.vx=0;s.vy=0}break}
    case'espinho':{/* aviso → sobe → volta */const fa=s.t<.85?'aviso':s.t<1.45?'alto':'volta';if(fa!==s.fase){s.fase=fa;if(fa==='alto'){sfxChefe(b,'espinho',.5,s.x,b.piso-60)}}s.dano=fa==='alto';if(s.t>1.8)s.vida=0;break}
    case'agulha':{const ida=.42,f=s.t<ida?s.t/ida:Math.max(0,1-(s.t-ida-.12)/ida);s.x=s.dono.x+s.dir*(30+s.alc*Math.sin(f*Math.PI/2));s.y=s.dono.y-58;if(s.t>ida*2+.12)s.vida=0;break}
    case'farpa':{if(s.t>s.dur-0.3)s.fase='quebra';break}
    case'bolha':{s.x=s.dono.x;s.y=s.dono.y-(s.dono.centro?0:60);break}
    case'efeito':if(s.voa){s.x+=s.vx*dt;s.y+=s.vy*dt}break}
    if(s.t>=s.vida||s.vida<=0){TIROS_CHEFE.splice(k,1);if(s.tipo==='orbe'&&s.fase!=='fim')efeito(b,'orbe_fim',s.x,s.y);continue}
    if(jog&&s.dano&&PL.inv<=0&&PL.dash<=0){const r=s.r||20,cx=s.cx!=null?s.cx:s.x,cy=s.cy!=null?s.cy:s.y;
      let toca=false;
      if(s.tipo==='espinho')toca=Math.abs(PL.x-s.x)<s.r+11&&PL.y>b.piso-470&&PL.y-80<b.piso;
      else if(s.tipo==='onda')toca=Math.abs(PL.x-s.x)<s.r+11&&PL.on&&Math.abs(PL.y-b.piso)<40;
      else if(s.tipo==='agulha')toca=Math.abs(PL.y-40-s.y)<34&&(PL.x-s.dono.x)*s.dir>0&&Math.abs(PL.x-s.dono.x)<Math.abs(s.x-s.dono.x)+20;
      else if(s.tipo==='bolha')toca=Math.hypot(PL.x-s.x,PL.y-40-s.y)<s.r;
      else toca=Math.abs(PL.x-cx)<(s.rx||r)+11&&Math.abs(PL.y-40-cy)<(s.ry||r)+34;
      if(toca){hurtPlayer({x:s.x});if(s.tipo==='orbe'||s.tipo==='morcego'||s.tipo==='bola'){s.fase='fim';TIROS_CHEFE.splice(k,1);if(s.tipo==='orbe')efeito(b,'orbe_fim',s.x,s.y);burst(s.x,s.y,s.cor||'#ff9a7a',10,200)}}}}}
/* golpe da espada nos projéteis que quebram (orbes, farpas) */
function quebrarTirosChefe(box){let hit=false;for(let k=TIROS_CHEFE.length-1;k>=0;k--){const s=TIROS_CHEFE[k];if(!s.quebra||s.fase==='fim')continue;
  if(Math.abs(s.x-box.x)<box.hw+(s.r||20)&&Math.abs(s.y-box.y)<box.hh+(s.r||20)){hit=true;s.fase='fim';TIROS_CHEFE.splice(k,1);
    if(s.tipo==='orbe')efeito(s.b,'orbe_fim',s.x,s.y);else if(s.tipo==='farpa')efeito(s.b,'farpa_quebra',s.x,s.y);burst(s.x,s.y,'#f4ead0',10,200);sfxChefe(s.b,'quebra',.7,s.x,s.y)}}return hit}

/* ---------- vida, dano e vitória ---------- */
function hpTotal(b){return b.atores.reduce((s,a)=>s+(a.lutador?Math.max(0,a.hp):0),0)}
function ferirAtor(a,dano,o){const b=a.b;if(!a.vis||!a.vulneravel||a.invulneravel||a.hp<=0||b.estado!=='luta')return'nada';
  if(a.defende){a.defende(a,o);return'bloqueio'}
  a.hp-=dano;a.fl=1;b.hp=hpTotal(b);barraChefe(b);
  if(a.hp<=0){a.vulneravel=false;a.dano=false;a.mover=null;sfxChefe(b,'morte',1,a.x,a.y);if(a.aoMorrer)a.aoMorrer(a);return'morte'}
  sfxChefe(b,'dano',.8,a.x,a.y);return'acerto'}
function golpearChefes(box,d,f){let hit=false;
  for(const b of CHEFES){if(b.estado!=='luta')continue;for(const a of b.atores){if(!a.vis||!a.vulneravel)continue;const c=caixaCorpo(a);
    if(Math.abs(c.x-box.x)<c.hw+box.hw&&Math.abs(c.y-box.y)<c.hh+box.hh){const r=ferirAtor(a,1,{tipo:'golpe',dir:d===0?f:Math.sign(a.x-PL.x)||1});if(r==='nada')continue;hit=true;
      if(r==='bloqueio'){burst((c.x+PL.x)/2,c.y,'#fff4d6',12,260);sfx('bloqueio');hitstop=.09;if(d===0)PL.vx=-f*480;continue}
      PL.luz=Math.min(LUZ_MAX,PL.luz+LUZ_POR_ACERTO);if(!spawnFx('efeito_acerto',c.x,c.y,f))burst(c.x,c.y,'#ffffff',14,240);sfx('acerto')}}}
  if(quebrarTirosChefe(box))hit=true;
  return hit}
function magiaChefes(dentro,ja){for(const b of CHEFES){if(b.estado!=='luta')continue;for(const a of b.atores){if(!a.vis||!a.vulneravel||(ja&&ja.has(a)))continue;const c=caixaCorpo(a);if(!dentro(c))continue;
  if(ja)ja.add(a);const r=ferirAtor(a,2,{tipo:'magia',dir:PL.face});if(r!=='nada')sfx('acerto',.8);if(r==='acerto'||r==='morte')spawnFx('efeito_acerto',c.x,c.y,PL.face)}}}
function contatoChefes(){if(PL.inv>0||PL.dash>0||PL.dead>0)return;const P=caixaPL();
  for(const b of CHEFES){if(b.estado!=='luta')continue;for(const a of b.atores){if(!a.vis||!a.dano)continue;const c=caixaDano(a);
    if(tocam(c,P)){hurtPlayer(a);return}
    if(a.arma){const e=(b.def&&+b.def.escala)||1,w={x:a.x+a.face*(c.hw+a.arma*e*.5),y:c.y,hw:a.arma*e*.5,hh:c.hh*.7};if(tocam(w,P)){hurtPlayer(a);return}}}}}

/* ---------- começar, perder e vencer ---------- */
function comecarLuta(b){const L=LUTAS[b.def.luta];if(!L)return;chefeLutando=b;b.estado='luta';b.fase=1;b.t=0;b.virou=false;b.caindo=false;TIROS_CHEFE.length=0;
  b.q.fechado=true;sfxChefe(b,'portao',1,b.q.entrada.x,b.piso-200);
  /* morrer na arena devolve o viajante ao banco da antessala, antes da entrada */
  if(b.banco&&typeof marcarBanco==='function')marcarBanco(b.banco,false);
  L.montar(b,true);b.maxHp=hpTotal(b);b.hp=b.maxHp;
  b.faixa=faixaDoChefe(b);b.faixa2=faixaDoChefe(b,'musica_fase2');
  mostrarTituloChefe(b);barraChefe(b,true);
  L.comecar(b)}
function encerrarLuta(b){if(chefeLutando===b)chefeLutando=null;TIROS_CHEFE.length=0;b.q.fechado=false;esconderBarraChefe();
  for(const list of ENEMIES)for(const e of list)if(e.filhoteDe===b)e.remover=true}
function reiniciarChefe(b){encerrarLuta(b);b.estado='calmo';b.pose='';b.fase=1}
function vencerChefe(b){encerrarLuta(b);b.estado='vencido';b.pose='';b.q.aberto=true;sfxChefe(b,'portao_abre',1,b.q.saida.x,b.piso-200);
  if(!ACH.chefes.includes(b.chave)){ACH.chefes.push(b.chave);guardarAchados()}
  tremer(.5,9);hitstop=.15;sfx('inimigo_morre');
  for(let k=0;k<4;k++)setTimeout(()=>burst(b.q.saida.x-b.dir*40,b.piso-60-k*60,'#e8e0cf',12,260),k*140);
  const ganhos=poderesDaArea(b);
  setTimeout(()=>mostrarVitoria(b,ganhos),900);
  if(typeof renderPoderes==='function'&&!$('powModal').hidden)renderPoderes();
  hudGame()}
/* os poderes que a matéria dá (string ou lista em jogo.poder_recompensa) */
function poderesDaArea(b){const j=b.area&&b.area.jogo||{};return[].concat(j.poder_recompensa||[]).filter(id=>typeof poderDe==='function'&&poderDe(id))}
/* poderes ganhos: os das terras cujo Guardião caiu (ou cuja passagem abriu sem Guardião) */
function poderGanho(id){for(const b of CHEFES)if((b.estado==='vencido'||b.q.aberto)&&poderesDaArea(b).includes(id))return true;return false}
function guardiaoDoPoder(id){return CHEFES.find(b=>poderesDaArea(b).includes(id))||null}
function faixaDoChefe(b,campo){const q=String(b.def[campo||'musica']||'').toLowerCase().replace(/\.(mp3|ogg|m4a)$/,'').trim();if(!q||!MUS.list.length)return-1;
  return MUS.list.findIndex(t=>!t.builtin&&(t.base===q||t.nome===q||(t.nome||'').startsWith(q.replace(/^\d+\s*/,''))))}

/* ---------- interface: nome do Guardião, barra de vida e o cartão da vitória ---------- */
function mostrarTituloChefe(b){const el=$('tituloArea');if(!el)return;$('taN').textContent=b.def.subtitulo||'Guardião';$('taNome').textContent=b.def.nome||b.def.pasta;$('taSub').textContent='';
  el.classList.add('chefe');el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(mostrarTituloArea.t);mostrarTituloArea.t=setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.classList.remove('chefe'),700)},3200)}
function barraChefe(b,abrir){document.documentElement.classList.toggle('em-luta',!!abrir);const el=$('chefeBarra');if(!el)return;if(abrir){$('cbNome').textContent=b.def.nome||'';el.hidden=false;requestAnimationFrame(()=>el.classList.add('on'))}
  const f=Math.max(0,b.hp/Math.max(1,b.maxHp));$('cbVida').style.transform=`scaleX(${f})`;clearTimeout(barraChefe.t);barraChefe.t=setTimeout(()=>{$('cbRecente').style.transform=`scaleX(${f})`},420)}
function esconderBarraChefe(){document.documentElement.classList.remove('em-luta');const el=$('chefeBarra');if(!el)return;el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on')){el.hidden=true;$('cbVida').style.transform=$('cbRecente').style.transform='scaleX(1)'}},500)}
function mostrarVitoria(b,ganhos){const el=$('vitoria');if(!el)return;const nome=b.area?texto(b.area.materia):b.chave;
  el.querySelector('.vt-n').textContent=`Página de ${nome} recuperada`;el.querySelector('.vt-t').textContent=(b.def.nome||'O Guardião')+(/^(Os|As) /.test(b.def.nome||'')?' caíram':' caiu');
  const ul=el.querySelector('.vt-poderes');ul.textContent='';
  for(const id of ganhos){const p=poderDe(id);const li=document.createElement('li');li.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p.icone}"/></svg><span><b></b><small></small></span>`;li.querySelector('b').textContent=p.nome;li.querySelector('small').textContent=p.tecla;ul.append(li)}
  el.querySelector('.vt-p').textContent=ganhos.length?(ganhos.length>1?'Poderes liberados':'Poder liberado'):'';
  const prox=REGS[b.reg+1];el.querySelector('.vt-dica').textContent=prox?`O portão do outro lado da arena se abriu: ${prox.nome} espera depois dele.`:'';
  el.hidden=false;requestAnimationFrame(()=>el.classList.add('on'));sfx('coleta');clearTimeout(mostrarVitoria.t);mostrarVitoria.t=setTimeout(fecharVitoria,7000)}
function fecharVitoria(){const el=$('vitoria');if(!el)return;el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true},450)}
{const el=$('vitoria');if(el){el.addEventListener('click',fecharVitoria)}}

/* ---------- o quadro: carregar quem está perto, poses calmas, gatilho da luta, roteiros ---------- */
function atualizarChefes(dt){
  const reg=Math.max(0,lastIdx);
  for(const b of CHEFES){
    b.relogio=(b.relogio!=null?b.relogio:T)+(dt||0)*ritmo(b);
    /* portões: o de saída trancado no modo Jogo até a vitória; os dois descem e sobem devagar */
    b.q.trancado=MODE==='play'&&!b.q.aberto;
    const ge=b.q.fechado?1:0,gs=b.q.trancado?1:0;b.gEntrada+=(ge-b.gEntrada)*Math.min(1,(dt||.016)*(ge?7:2.2));b.gSaida+=(gs-b.gSaida)*Math.min(1,(dt||.016)*(gs?7:1.6));
    if(b.def&&!b.spr&&!b.carregando&&!b.falhou&&Math.abs(reg-b.reg)<=1)carregarChefe(b);
    if(b.def&&!b.sonsPedidos&&Math.abs(reg-b.reg)<=1&&typeof prepararSons==='function'&&AU.C){b.sonsPedidos=true;prepararSons(b.def.pasta)}
    if(!b.spr)continue;
    const L=LUTAS[b.def.luta];
    if(b.estado==='luta'){
      /* perdeu (ou saiu do modo Jogo): tudo volta ao começo, sem a pessoa ver (a tela está escura) */
      if(MODE!=='play'||PL.dead>0||PL.abyss>0){reiniciarChefe(b);continue}
      b.t+=dt*ritmo(b);
      if(L.quadro)L.quadro(b,dt*ritmo(b));
      if(b.atores.every(a=>!a.lutador||a.hp<=0)&&!b.caindo){b.caindo=true;L.cair(b)}
    }else{
      if(b.pose!==b.estado+MODE){b.pose=b.estado+MODE;b.caindo=false;L.montar(b,false)}
      if(b.estado==='calmo'&&MODE==='play'&&PL.dead<=0&&PL.abyss<=0&&!b.q.aberto){const s=WORLD.salaEm(PL.x,PL.y-40),dentro=(PL.x-b.q.entrada.x)*b.dir>200;if(s===b.sala&&PL.on&&dentro)comecarLuta(b)}
    }
    for(const a of b.atores){a.fl=Math.max(0,a.fl-dt*4);rodar(a,dt*ritmo(b))}
  }
  atualizarTirosChefe(dt*(chefeLutando?ritmo(chefeLutando):1));
  /* a câmera não se afasta mais nas lutas (os Guardiões ficavam pequenos); se algo deixou afastada, volta */
  if(typeof afastarCamera==='function'&&AFASTA!==1)afastarCamera(1)}

/* ---------- desenho ---------- */
/* antes dos personagens (sem a cor ambiente das salas e sem halo: os desenhos ficam com as cores do dono):
   tronos, portões e os Guardiões. O viajante passa na frente deles. */
function desenharChefesFundo(){const x0=CAM.x-VW*.8,x1=CAM.x+VW*.8,y0=CAM.y-VH*.9,y1=CAM.y+VH*.9;
  for(const b of CHEFES){const S=b.sala;if(S.x>x1+200||S.x+S.w<x0-200||S.y>y1||S.y+S.h<y0)continue;const tm=ROCHA_TEMA[temaDe(S.tema)],lc=lcOf(b.reg);
    if(b.def&&b.def.luta==='tribunal'){desenharEstrado(fc,b,tm);for(const tx of tronosX(b))desenharTrono(fc,tx,b.piso-ALTO_TRONO,tm,lc)}
    desenharPortao(fc,b,b.q.entrada.x,b.gEntrada,tm,lc);desenharPortao(fc,b,b.q.saida.x,b.gSaida,tm,lc);
    if(!b.spr)continue;const h=unidadePx()*b.spr.refH*(+b.def.escala||1);
    for(const a of b.atores){if(!a.vis||a.alfa<=0||!b.spr.anims[a.papel])continue;fc.globalAlpha=a.alfa;
      if(a.rot){fc.save();fc.translate(a.x,a.y);fc.rotate(a.rot);drawSprite(fc,b.spr,a.papel,relogioDe(a)-a.papelT0,0,0,a.face,h,a.fl,a.centro);fc.restore()}
      else drawSprite(fc,b.spr,a.papel,relogioDe(a)-a.papelT0,a.x,a.y,a.face,h,a.fl,a.centro);
      fc.globalAlpha=1}}}
/* portão de grades (sobe e desce na porta da arena): g = 1 fechado, 0 recolhido */
function desenharPortao(c,b,x,g,tm,lc){if(g<.02)return;const topo=b.piso-PORTA_A-26,alt=(PORTA_A+30)*g,n=5,w=58;c.save();c.lineCap='round';c.lineJoin='round';
  c.fillStyle=rgba(tm.pedra.dark,.55);c.fillRect(x-w/2-6,topo-14,w+12,16);c.strokeStyle=tm.tinta;c.lineWidth=3;c.strokeRect(x-w/2-6,topo-14,w+12,16);
  for(let k=0;k<n;k++){const bx=x-w/2+w*k/(n-1),by=topo+alt;c.strokeStyle=tm.tinta;c.lineWidth=7;c.beginPath();c.moveTo(bx,topo);c.lineTo(bx,by);c.stroke();
    c.strokeStyle=mix(tm.pedra.light,'#ffffff',.15);c.lineWidth=3;c.beginPath();c.moveTo(bx,topo);c.lineTo(bx,by-6);c.stroke();
    c.fillStyle=mix(tm.pedra.light,'#ffffff',.2);c.beginPath();c.moveTo(bx-6,by-8);c.lineTo(bx,by+12);c.lineTo(bx+6,by-8);c.closePath();c.fill();c.strokeStyle=tm.tinta;c.lineWidth=2;c.stroke()}
  for(const fy of[.32,.68]){const yy=topo+alt*fy;if(yy>topo+alt-10)continue;c.strokeStyle=tm.tinta;c.lineWidth=6;c.beginPath();c.moveTo(x-w/2-4,yy);c.lineTo(x+w/2+4,yy);c.stroke();c.strokeStyle=rgba(tm.pedra.light,.7);c.lineWidth=2.4;c.stroke()}
  c.restore()}
const PORTA_A=330,ALTO_TRONO=250;
function tronosX(b){return[b.meio-150,b.meio,b.meio+150]}
/* o estrado dos juízes, ao fundo da arena (não é chão: o viajante passa embaixo) */
function desenharEstrado(c,b,tm){const x=b.meio,y=b.piso-ALTO_TRONO;c.save();c.lineJoin='round';c.lineCap='round';
  c.fillStyle=mix(tm.pedra.dark,'#000',.15);c.beginPath();c.moveTo(x-250,y+4);c.lineTo(x+250,y+4);c.lineTo(x+215,y+40);c.lineTo(x+70,y+52);c.lineTo(x+40,b.piso+2);c.lineTo(x-40,b.piso+2);c.lineTo(x-70,y+52);c.lineTo(x-215,y+40);c.closePath();c.fill();
  c.strokeStyle=tm.tinta;c.lineWidth=4;c.stroke();c.strokeStyle=rgba(tm.pedra.light,.35);c.lineWidth=2;c.beginPath();c.moveTo(x-236,y+12);c.lineTo(x+236,y+12);c.stroke();c.restore()}
function desenharTrono(c,x,y,tm,lc){c.save();c.lineJoin='round';c.lineCap='round';const cor=mix(tm.pedra.base,tm.pedra.dark,.3);
  c.fillStyle=cor;c.beginPath();c.moveTo(x-40,y);c.lineTo(x-34,y-170);c.quadraticCurveTo(x-30,y-250,x,y-292);c.quadraticCurveTo(x+30,y-250,x+34,y-170);c.lineTo(x+40,y);c.closePath();c.fill();
  c.strokeStyle=tm.tinta;c.lineWidth=4;c.stroke();
  c.strokeStyle=rgba(tm.pedra.light,.35);c.lineWidth=2;c.beginPath();c.moveTo(x-20,y-170);c.quadraticCurveTo(x,y-236,x+20,y-170);c.stroke();
  c.restore()}
/* a foice desenhada pelo dono vale quando os quadros têm desenho de verdade (não só o rastro quase transparente) */
function foiceDoDono(b){const A=b&&b.spr&&b.spr.anims.foice;if(!A)return false;if(A.solida==null)A.solida=A.frames.some(f=>f.solido);return A.solida}
/* na frente dos personagens: projéteis com desenho do dono (orbes, morcegos, espinhos, agulha, farpas) e os desenhados a tinta */
function desenharTirosChefe(){const s0=unidadePx();
  for(const s of TIROS_CHEFE){const b=s.b;if(!b.spr)continue;const h=s0*b.spr.refH*(+b.def.escala||1);let nome=null,t=s.t,face=s.face||1;
    if(s.tipo==='efeito')nome=s.papel;
    else if(s.tipo==='orbe')nome=s.t<.45?'orbe_surge':'orbe';
    else if(s.tipo==='morcego'){nome='morcego';face=s.vx>=0?1:-1}
    else if(s.tipo==='espinho')nome=s.fase==='aviso'?'espinho_aviso':s.fase==='alto'?'espinho':'espinho_volta',t=s.fase==='aviso'?s.t:s.fase==='alto'?s.t-.85:s.t-1.45;
    else if(s.tipo==='agulha'){nome='agulha';face=s.dir}
    else if(s.tipo==='farpa')nome=s.fase==='quebra'?'farpa_quebra':'farpa';
    else if(s.tipo==='bolha')nome='bola';
    if(!nome||!b.spr.anims[nome])continue;
    const pe=s.tipo==='espinho';if(s.rot&&s.tipo==='efeito'){fc.save();fc.translate(s.x,s.y);fc.rotate(s.rot);drawSprite(fc,b.spr,nome,t,0,0,face,h,0,true);fc.restore()}
    else drawSprite(fc,b.spr,nome,t,s.x,pe?b.piso+4:s.y,face,h,0,!(pe||s.pes))}
  desenharTirosTinta()}
/* o que é desenhado a tinta: a foice dos juízes (com o rastro de giro), ondas, fogo, linha da agulha, fios das farpas */
function desenharTirosTinta(){
  for(const s of TIROS_CHEFE){
    if(s.tipo==='foice'&&foiceDoDono(s.b)){/* os quadros "Air Projectile" do dono (papel "foice"), girando */const b=s.b,h=unidadePx()*b.spr.refH*(+b.def.escala||1);
      drawSprite(fc,b.spr,'foice',(s.t||0),s.x,s.y,s.dir||1,h,0,true)}
    else if(s.tipo==='foice'){const e=(s.b.def&&+s.b.def.escala)||1;fc.save();fc.translate(s.x,s.y);fc.scale(e,e);fc.lineCap='round';fc.lineJoin='round';
      /* rastro: o giro visto de lado, uma elipse borrada (como os quadros "Air Projectile") */
      fc.strokeStyle='rgba(200,40,60,.28)';fc.lineWidth=9;fc.beginPath();fc.ellipse(0,0,74,20,0,0,TAU);fc.stroke();fc.strokeStyle='rgba(230,230,240,.22)';fc.lineWidth=3;fc.stroke();
      fc.rotate(s.rot);
      for(const d of[1,-1]){fc.save();fc.scale(d,d);fc.beginPath();fc.moveTo(4,-6);fc.quadraticCurveTo(46,-30,74,4);fc.quadraticCurveTo(48,-10,8,8);fc.closePath();
        fc.fillStyle='#d8dbe8';fc.fill();fc.strokeStyle='#0c0d18';fc.lineWidth=2.6;fc.stroke();fc.strokeStyle='rgba(255,255,255,.7)';fc.lineWidth=1.2;fc.beginPath();fc.moveTo(14,-8);fc.quadraticCurveTo(44,-22,66,0);fc.stroke();fc.restore()}
      fc.fillStyle='#1b1d33';fc.beginPath();fc.arc(0,0,9,0,TAU);fc.fill();fc.strokeStyle='#0c0d18';fc.lineWidth=2;fc.stroke();fc.restore()}
    else if(s.tipo==='onda'){const a=1-s.t/s.vida;fc.save();fc.strokeStyle=`rgba(255,236,250,${.75*a})`;fc.lineWidth=4;fc.lineCap='round';
      for(let k=0;k<3;k++){fc.beginPath();fc.ellipse(s.x-Math.sign(s.vx)*k*18,s.b.piso-8,26-k*5,34-k*8,0,Math.PI*1.02,Math.PI*1.98);fc.stroke()}dotAt('#ffd8f6',s.x,s.b.piso-20,70,.35*a);fc.restore()}
    else if(s.tipo==='bola'||s.tipo==='chama'){const r=s.tipo==='bola'?11:9;dotAt('#ff5a4a',s.x,s.y,r*4.5,.5);fc.fillStyle='#ff6b52';fc.beginPath();fc.ellipse(s.x,s.y,r*1.2,r,Math.atan2(s.vy,s.vx),0,TAU);fc.fill();fc.strokeStyle='#2a0806';fc.lineWidth=2;fc.stroke();fc.fillStyle='#ffe2c8';fc.beginPath();fc.arc(s.x-r*.25,s.y-r*.3,r*.3,0,TAU);fc.fill()}
    else if(s.tipo==='agulha'){fc.save();fc.strokeStyle='rgba(235,232,245,.8)';fc.lineWidth=1.6;fc.beginPath();fc.moveTo(s.dono.x+s.dir*20,s.dono.y-60);fc.quadraticCurveTo((s.x+s.dono.x)/2,s.y-8+Math.sin(T*20)*3,s.x,s.y);fc.stroke();fc.restore()}
    else if(s.tipo==='farpa'){fc.save();fc.strokeStyle='rgba(235,232,245,.55)';fc.lineWidth=1.4;fc.beginPath();fc.moveTo(s.x,tetoArena(s.b,s.x));fc.lineTo(s.x,s.y-20);fc.stroke();fc.restore()}
    else if(s.tipo==='espinho'&&s.fase==='aviso'){dotAt('#ff4a3a',s.x,s.b.piso-6,50,.25+.2*Math.sin(T*20))}}}
function desenharChefes(){/* os Guardiões agora são desenhados em desenharChefesFundo */}

/* ======================================================================
   As lutas. Cada uma tem:
     montar(b, luta)  põe os atores na pose (calma, vencida ou do começo da luta)
     comecar(b)       a entrada (o Guardião se apresenta) e os roteiros
     cair(b)          a derrota (animação) e, no fim, vencerChefe(b)
     quadro(b, dt)    (opcional) o que acontece a cada quadro durante a luta
   ====================================================================== */
const LUTAS={};

/* ---------- tribunal: três juízes louva-a-deus (Humanas). Um luta sozinho; caído, os outros dois descem juntos ---------- */
LUTAS.tribunal={
  montar(b,luta){const xs=tronosX(b),y=b.piso-ALTO_TRONO,d=b.def,vencido=b.estado==='vencido';
    b.atores=xs.map((x,k)=>novoAtor(b,{x,y,face:-b.dir,hw:26,hh:80,k,trono:{x,y},hp:k===1?+d.vida||10:+d.vida_fase2||7,lutador:true}));
    for(const a of b.atores){a.maxHp=a.hp;if(vencido){papel(a,'reverencia');a.papelT0=-99}else papel(a,'trono')}},
  comecar(b){const L=b.atores[1];roteiro(L,(function*(){yield .7;yield* tocar(L,'levantar');yield* tocar(L,'gesto');sfxChefe(b,'alerta',1,L.x,L.y-100);sfxChefe(b,'salto',1,L.x,L.y-100);yield* tocar(L,'sair_trono');sumir(L);yield .55;
    roteiro(L,juizLuta(L,0))})());
    for(const k of[0,2]){const a=b.atores[k];a.vulneravel=false}},
  quadro(b){const L=b.atores[1];
    /* o primeiro caiu: os outros dois fazem o gesto e descem */
    if(b.fase===1&&L.hp<=0&&!b.virou){b.virou=true;b.fase=2;const[A,C]=[b.atores[0],b.atores[2]];
      roteiro(A,(function*(){yield 1.6;yield* tocar(A,'gesto_triplo');yield* tocar(A,'sair_trono');sumir(A);yield .4;roteiro(A,juizLuta(A,0))})());
      roteiro(C,(function*(){yield 1.6;yield* tocar(C,'gesto_triplo');yield* tocar(C,'sair_trono');sumir(C);yield 1.5;roteiro(C,juizLuta(C,1))})())}},
  cair(b){/* os três de volta ao trono, curvados */
    for(const a of b.atores)roteiro(a,(function*(){if(a.vis&&!a.noTrono){a.mover=null;a.dano=false;a.rot=0;if(a.centro){a.centro=false;a.y=chaoArena(b,a.x)}papel(a,'morte')}
      yield 1.2;sumir(a);a.vis=true;a.centro=false;a.rot=0;a.x=a.trono.x;a.y=a.trono.y;a.face=-b.dir;a.noTrono=true;yield* tocar(a,'reverencia');})());
    setTimeout(()=>{if(b.estado==='luta')vencerChefe(b)},2600)}};
function*juizLuta(L,k0){const b=L.b;let k=k0+((Math.random()*3)|0);L.aoMorrer=a=>roteiro(a,juizCaido(a));
  while(L.hp>0){const tipo=['investida','queda','parede'][k%3];k+=1+(Math.random()<.3?1:0);
    if(tipo==='investida')yield* juizInvestida(L);else if(tipo==='queda')yield* juizQueda(L);else yield* juizParede(L);
    sumir(L);yield(b.fase===2?1.05:.5)+Math.random()*.45}}
function*juizCaido(L){const b=L.b;L.mover=null;L.rot=0;if(L.centro){L.centro=false;L.y=chaoArena(b,L.x)}L.vis=true;L.dano=false;
  yield* tocar(L,'morte',.7);yield* tocar(L,'sair_morte');sumir(L);yield .3;
  L.vis=true;L.x=L.trono.x;L.y=L.trono.y;L.face=-b.dir;L.noTrono=true;yield* tocar(L,'ferido_trono')}
function*juizInvestida(L){const b=L.b,S=b.sala,E=S.x+150,D=S.x+S.w-150,x0=Math.abs(PL.x-E)>Math.abs(PL.x-D)?E:D;
  Object.assign(L,{x:x0,y:chaoArena(b,x0),centro:false,vis:true,hw:30,hh:58,vulneravel:true});L.face=x0<PL.x?1:-1;
  sfxChefe(b,'chegada',1,L.x,L.y-40);yield* tocar(L,'chegar_investida');yield* tocar(L,'preparar_investida',.34);
  papel(L,'investida');L.dano=true;L.hw=96;L.hh=26;sfxChefe(b,'investida',1,L.x,L.y-40);const fim=L.face>0?D:E,v=1550;
  L.mover=(a,dt)=>{a.x+=a.face*v*dt;if((a.face>0&&a.x>=fim)||(a.face<0&&a.x<=fim)){a.x=fim;a.mover=null}a.y=chaoArena(b,a.x)};
  yield jaParou;L.dano=false;L.hw=40;L.hh=40;yield* tocar(L,'fim_investida');L.vulneravel=false;sfxChefe(b,'salto',.8,L.x,L.y-40);yield* tocar(L,'sair_investida')}
function*juizQueda(L){const b=L.b,S=b.sala,x=clamp(PL.x,S.x+140,S.x+S.w-140);
  Object.assign(L,{x,y:b.piso-700,centro:true,vis:true,hw:24,hh:62,vulneravel:true});mirar(L);
  sfxChefe(b,'acima',1,L.x,L.y);yield* tocar(L,'chegar_queda',.45);papel(L,'queda');L.dano=true;L.vy=0;sfxChefe(b,'queda',1,L.x,L.y);
  L.mover=(a,dt)=>{a.vy=Math.min(2700,a.vy+5400*dt);a.y+=a.vy*dt;const ch=chaoArena(b,a.x);if(a.y+60>=ch){a.y=ch;a.centro=false;a.mover=null}};
  yield jaParou;L.dano=false;tremer(.25,7);poeira(L.x,L.y,12);sfxChefe(b,'pancada',1,L.x,L.y);L.hw=34;L.hh=46;
  yield* tocar(L,'pouso_queda');L.vulneravel=false;yield* tocar(L,'sair_queda')}
function*juizParede(L){const b=L.b,S=b.sala,esq=PL.x>S.x+S.w/2,olhar=esq?1:-1,e=+b.def.escala||1,x=esq?S.x+44:S.x+S.w-44;
  /* agarrada na parede (o quadro fica preso pelo lado da parede: "ancora" no chefes.json), acima do portão, virada para dentro */
  Object.assign(L,{x,y:b.piso-PORTA_A-75,centro:true,vis:true,hw:30,hh:60,dx:olhar*50*e,vulneravel:true});L.face=olhar;sfxChefe(b,'chegada_parede',1,L.x,L.y);
  yield* tocar(L,'chegar_parede');yield* tocar(L,'pronto_parede',.25);papel(L,'arremesso');yield .18;
  const fo=tiro(b,{tipo:'foice',x0:L.x+olhar*110*e,y0:L.y+10,x:L.x+olhar*110*e,y:L.y+10,dir:olhar,alc:S.w-300,dur:2.3,rot:0,r:30,vida:2.4,dono:L});sfxChefe(b,'arremesso',1,L.x,L.y);
  /* com os quadros do dono, a caixa é a meia-lua desenhada (larga e baixa), não um círculo pequeno no meio */
  if(foiceDoDono(b)){const f=b.spr.anims.foice.frames.find(q=>q.solido),sc=unidadePx()*e*(+((b.spr.cfg||{}).scale)||1);if(f){fo.rx=(f.solido[2]-f.solido[0])*f.w*sc*.38;fo.ry=(f.solido[3]-f.solido[1])*f.h*sc*.4}}
  yield Math.max(.05,durPapel(L,'arremesso')-.18);
  /* espera a foice voltar para a mão e só então sai */
  yield a=>!TIROS_CHEFE.includes(fo);L.vulneravel=false;sfxChefe(b,'salto_parede',.8,L.x,L.y);yield* tocar(L,'sair_parede');L.dx=0}

/* ---------- arcano: o mestre das contas (Matemática). Some e aparece, solta orbes que perseguem, investe e cai como um peso ---------- */
LUTAS.arcano={
  montar(b,luta){const M=novoAtor(b,{x:b.meio,y:b.piso-430,centro:true,hw:60,hh:70,hp:+b.def.vida||26,lutador:true,face:-b.dir});M.maxHp=M.hp;b.atores=[M];
    if(b.estado==='vencido'){M.vis=false;return}papel(M,'parado');M.mover=(a)=>{a.y=b.piso-430+Math.sin(T*1.3)*14}},
  comecar(b){const M=b.atores[0];M.mover=null;M.vulneravel=true;roteiro(M,(function*(){mirar(M);sfxChefe(b,'conjurar',1,M.x,M.y);yield* tocar(M,'conjurar',.6);sfxChefe(b,'alerta',1,M.x,M.y);yield .3;roteiro(M,arcanoLuta(M))})())},
  cair(b){const M=b.atores[0];roteiro(M,(function*(){M.mover=null;M.dano=false;yield* tocar(M,'morte_inicio',.6);papel(M,'morte_ar');M.vy=0;
    M.mover=(a,dt)=>{a.vy+=1800*dt;a.y+=a.vy*dt;if(a.y>=b.piso-40){a.y=b.piso;a.centro=false;a.mover=null}};yield jaParou;tremer(.3,7);poeira(M.x,b.piso,14);sfxChefe(b,'chao_quebra',1,M.x,b.piso-40);
    yield* tocar(M,'morte',1);yield .6;for(let k=0;k<12;k++){M.alfa=1-k/12;yield .06}sumir(M);vencerChefe(b)})())}};
function*arcanoLuta(M){const b=M.b;let n=0;M.aoMorrer=null;
  while(M.hp>0){
    if(b.fase===1&&M.hp<=M.maxHp*.5){b.fase=2;yield* arcanoTonto(M)}
    const k=n++%4,rapido=b.fase===2;
    if(k===0||k===2)yield* arcanoOrbes(M,rapido?3:2);else if(k===1)yield* arcanoInvestida(M,rapido);else yield* arcanoQueda(M,rapido?2:1);
    yield rapido?.35:.6}}
function*teleporte(M,x,y){const b=M.b;M.vulneravel=false;M.dano=false;M.mover=null;papel(M,'teleporte');sfxChefe(b,'sumir',.8,M.x,M.y);yield .14;M.alfa=0;yield .16;
  M.x=x;M.y=y;M.centro=true;mirar(M);M.alfa=1;papel(M,'teleporte');sfxChefe(b,'surgir',.8,x,y);yield .18;M.vulneravel=true;papel(M,'parado')}
function*arcanoOrbes(M,n){const b=M.b,S=b.sala;yield* teleporte(M,clamp(PL.x+(Math.random()<.5?-1:1)*400,S.x+200,S.x+S.w-200),b.piso-420);
  M.mover=a=>{a.y=b.piso-420+Math.sin(T*1.6)*12};papel(M,'conjurar');yield .3;
  for(let i=0;i<n;i++){tiro(b,{tipo:'orbe',x:M.x+M.face*60+(i-(n-1)/2)*60,y:M.y-50-i*24,vida:5.2,r:20,quebra:true,vel:b.fase===2?205:155,fase:'surge',cor:'#ffb27a'});sfxChefe(b,'tiro',.7,M.x,M.y);yield .25}
  yield .55;M.mover=null}
function*arcanoInvestida(M,rapido){const b=M.b,S=b.sala,lado=PL.x<S.x+S.w/2?1:-1,x0=lado>0?S.x+S.w-180:S.x+180,y=clamp(PL.y-60,b.piso-250,b.piso-80);
  yield* teleporte(M,x0,y);M.face=-lado;yield* tocar(M,'preparar_investida',.44);papel(M,'investida');M.dano=true;sfxChefe(b,'ataque',1,M.x,M.y);
  const v=rapido?1450:1200,fim=lado>0?S.x+160:S.x+S.w-160;M.mover=(a,dt)=>{a.x+=a.face*v*dt;if((a.face>0&&a.x>=fim)||(a.face<0&&a.x<=fim))a.mover=null};
  yield jaParou;M.dano=false;yield .12}
function*arcanoQueda(M,vezes){const b=M.b,S=b.sala;for(let i=0;i<vezes;i++){
  yield* teleporte(M,clamp(PL.x,S.x+160,S.x+S.w-160),b.piso-640);sfxChefe(b,'queda_prepara',1,M.x,M.y);yield* tocar(M,'preparar_queda',.42);papel(M,'queda');M.dano=true;M.vy=0;
  M.mover=(a,dt)=>{a.vy=Math.min(2500,a.vy+5000*dt);a.y+=a.vy*dt;if(a.y>=b.piso-80){a.y=b.piso-80;a.mover=null}};
  yield jaParou;M.dano=false;tremer(.3,8);sfxChefe(b,'pancada',1,M.x,b.piso);poeira(M.x,b.piso,12);
  efeito(b,'impacto',M.x,b.piso-50);for(const d of[-1,1])tiro(b,{tipo:'onda',x:M.x+d*30,y:b.piso-10,vx:d*720,vida:.75,r:26});
  yield .5}}
function*arcanoTonto(M){const b=M.b;M.mover=null;M.dano=false;M.vulneravel=true;yield* tocar(M,'atordoar',.3);M.vy=0;
  M.mover=(a,dt)=>{a.vy+=1600*dt;a.y+=a.vy*dt;if(a.y>=b.piso-95){a.y=b.piso-95;a.mover=null}};yield jaParou;poeira(M.x,b.piso,10);
  papel(M,'atordoado');sfxChefe(b,'atordoado',1,M.x,M.y);yield 1.7;yield* tocar(M,'fugir',.3);sfxChefe(b,'alerta',1,M.x,M.y)}

/* ---------- trupe: o encenador (Linguagens). Some e reaparece em cena: investida do alto, golpes, morcegos de fogo, espinhos e o balão ---------- */
LUTAS.trupe={
  montar(b,luta){const G=novoAtor(b,{x:b.meio,y:b.piso,face:-b.dir,hw:34,hh:100,hp:+b.def.vida||30,lutador:true});G.maxHp=G.hp;b.atores=[G];
    /* o encenador só entra em cena na hora da luta */
    G.vis=false;papel(G,'parado')},
  comecar(b){const G=b.atores[0];roteiro(G,(function*(){yield .6;G.x=b.meio;G.y=chaoArena(b,G.x);G.centro=false;mirar(G);yield* trupeSurgir(G);
    yield* tocar(G,'reverencia');yield* tocar(G,'rugido',.7);tremer(.5,6);sfxChefe(b,'alerta',1.2,G.x,G.y-120);G.vulneravel=true;yield .3;roteiro(G,trupeLuta(G))})())},
  cair(b){const G=b.atores[0];roteiro(G,(function*(){G.mover=null;G.dano=false;G.rot=0;if(G.centro){G.centro=false;G.y=chaoArena(b,G.x)}yield* tocar(G,'atordoado',1);
    yield* tocar(G,'explodir');sfxChefe(b,'explosao',1,G.x,G.y-100);tremer(.4,8);
    for(let k=0;k<9;k++){const ang=-Math.PI*(.1+.8*k/8);tiro(b,{tipo:'efeito',papel:'morcego_voo',x:G.x,y:G.y-120,vx:Math.cos(ang)*420,vy:Math.sin(ang)*420,dano:false,vida:1.3,face:Math.cos(ang)>=0?1:-1,voa:true})}
    sumir(G);yield 1.3;vencerChefe(b)})())}};
function*trupeLuta(G){const b=G.b;let n=0;const limites=[.66,.33];
  while(G.hp>0){if(limites.length&&G.hp<=G.maxHp*limites[0]){limites.shift();yield* trupeBalao(G)}
    const k=n++%4;if(k===0)yield* trupeAr(G);else if(k===1)yield* trupeCorte(G);else if(k===2)yield* trupeMorcegos(G);else yield* trupeEspinhos(G);
    yield .42}}
function*trupeSumir(G){if(!G.vis)return;G.vulneravel=false;G.dano=false;G.mover=null;G.arma=0;papel(G,'sumir');sfxChefe(G.b,'sumir',.8,G.x,G.y-100);trupeFumaca(G);yield durPapel(G,'sumir');G.vis=false;G.rot=0}
/* fumaça escura e brasas no lugar de onde ele some ou aparece */
function trupeFumaca(G){const y=G.centro?G.y:G.y-100;burst(G.x,y,'#1a0f14',14,200);burst(G.x,y,'#e2433f',9,260)}
function*trupeSurgir(G){G.vis=true;G.alfa=1;papel(G,'surgir');sfxChefe(G.b,'surgir',.8,G.x,G.y-100);trupeFumaca(G);yield durPapel(G,'surgir');G.vulneravel=true}
function*trupeAr(G){const b=G.b,S=b.sala,lado=Math.random()<.5?-1:1,x0=clamp(PL.x+lado*400,S.x+170,S.x+S.w-170);
  yield* trupeSumir(G);Object.assign(G,{x:x0,y:b.piso-440,centro:true,hw:40,hh:40});mirar(G);yield* trupeSurgir(G);
  yield* tocar(G,'preparar_ar',.3);const tx=clamp(PL.x,S.x+120,S.x+S.w-120),ty=b.piso-40,dx=tx-G.x,dy=ty-G.y,d=Math.hypot(dx,dy)||1,v=1750;
  papel(G,'ar');G.dano=true;G.rot=Math.atan2(dy,dx)-(G.face>0?0:Math.PI);sfxChefe(b,'ataque',1,G.x,G.y);
  if(b.spr&&b.spr.anims.efeito_ar)efeito(b,'efeito_ar',G.x,G.y,{centro:true,face:G.face,rot:G.rot});
  G.mover=(a,dt)=>{a.x+=dx/d*v*dt;a.y+=dy/d*v*dt;if(a.y>=b.piso-40){a.y=b.piso;a.centro=false;a.rot=0;a.mover=null}};yield jaParou;
  poeira(G.x,b.piso,10);tremer(.12,4);papel(G,'chao');G.hw=60;G.hh=40;let corrido=0;
  if(b.spr&&b.spr.anims.efeito_chao)efeito(b,'efeito_chao',G.x-G.face*60,b.piso,{face:G.face,pes:true});
  G.mover=(a,dt)=>{const s=a.face*1250*dt;a.x=clamp(a.x+s,S.x+110,S.x+S.w-110);corrido+=Math.abs(s);a.y=chaoArena(b,a.x);if(corrido>520||a.x<=S.x+110||a.x>=S.x+S.w-110)a.mover=null};
  yield jaParou;G.dano=false;G.hw=34;G.hh=100;yield* tocar(G,'preparar_chao',.25)}
function*trupeCorte(G){const b=G.b,S=b.sala,x0=clamp(PL.x+(PL.x>S.x+S.w/2?-1:1)*300,S.x+160,S.x+S.w-160);
  yield* trupeSumir(G);Object.assign(G,{x:x0,y:chaoArena(b,x0),centro:false,hw:34,hh:100});mirar(G);yield* trupeSurgir(G);
  yield* tocar(G,'preparar_corte',.4);papel(G,'corte');G.dano=true;G.arma=0;sfxChefe(b,'ataque',1,G.x,G.y-60);
  G.mover=(a,dt)=>{a.x=clamp(a.x+a.face*560*dt,S.x+100,S.x+S.w-100);a.y=chaoArena(b,a.x)};yield Math.max(.4,durPapel(G,'corte'));G.mover=null;G.arma=0;G.dano=false;
  yield* tocar(G,'fim_corte',.12);yield* tocar(G,'preparar_gancho',.2);papel(G,'gancho');G.dano=true;G.vy=-1300;sfxChefe(b,'ataque',1,G.x,G.y-60);
  G.mover=(a,dt)=>{a.vy+=2700*dt;a.y+=a.vy*dt;a.x=clamp(a.x+a.face*180*dt,S.x+100,S.x+S.w-100);if(a.vy>=0)a.mover=null};yield jaParou;
  for(let i=0;i<4;i++)tiro(b,{tipo:'chama',x:G.x,y:G.y-80,vx:(i-1.5)*190,vy:-380,vida:2.4,r:12,cor:'#ff6b52'});
  G.dano=false;papel(G,'fim_gancho');yield .3;yield* trupeSumir(G)}
function*trupeMorcegos(G){const b=G.b,S=b.sala,lado=PL.x>S.x+S.w/2?-1:1,x0=lado>0?S.x+270:S.x+S.w-270;
  yield* trupeSumir(G);Object.assign(G,{x:x0,y:chaoArena(b,x0),centro:false,hw:34,hh:100});G.face=lado;yield* trupeSurgir(G);
  yield* tocar(G,'preparar_magia',.3);
  for(const alt of[118,36,118]){papel(G,'magia');tiro(b,{tipo:'morcego',x:G.x+G.face*70,y:b.piso-alt,vx:G.face*640,vy:0,vida:3,r:26,cor:'#ff6b52'});sfxChefe(b,'tiro',1,G.x,G.y-60);yield .55}
  yield .25}
function*trupeEspinhos(G){const b=G.b,S=b.sala;yield* trupeSumir(G);Object.assign(G,{x:S.x+S.w/2,y:b.piso-560,centro:true,hw:40,hh:80});mirar(G);yield* trupeSurgir(G);
  papel(G,'capa');sfxChefe(b,'capa',1,G.x,G.y);const off=Math.random()*240;
  for(let x=S.x+130+off;x<S.x+S.w-110;x+=270)tiro(b,{tipo:'espinho',x,y:b.piso,vida:1.85,r:24,dano:false,fase:''});
  yield 1.8;yield* trupeSumir(G)}
function*trupeBalao(G){const b=G.b,S=b.sala;yield* trupeSumir(G);Object.assign(G,{x:S.x+S.w/2,y:b.piso-430,centro:true,hw:60,hh:60});G.invulneravel=true;yield* trupeSurgir(G);
  yield* tocar(G,'preparar_balao',.35);papel(G,'balao');sfxChefe(b,'balao',1,G.x,G.y);G.dano=true;
  for(let w=0;w<7;w++){const off=w*.21;for(let k=0;k<8;k++){const a=k/8*TAU+off;tiro(b,{tipo:'bola',x:G.x,y:G.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,vida:3.4,r:12,cor:'#ff6b52'})}sfxChefe(b,'bola',.8,G.x,G.y);yield .5}
  G.dano=false;G.invulneravel=false;yield* trupeSumir(G)}

/* ---------- ninhada: a mãe do enxame (Natureza). Dorme num canto; acordada, investe e quica entre o chão e o teto ---------- */
LUTAS.ninhada={
  montar(b,luta){const x=b.meio+b.dir*120,Z=novoAtor(b,{x,y:chaoArena(b,x),face:-b.dir,hw:72,hh:56,hp:+b.def.vida||24,lutador:true});Z.maxHp=Z.hp;b.atores=[Z];
    if(b.estado==='vencido'){papel(Z,'estourar');Z.papelT0=-99;return}papel(Z,'dormir')},
  comecar(b){const Z=b.atores[0];roteiro(Z,(function*(){yield .9;Z.vulneravel=true;yield* tocar(Z,'acordar');sfxChefe(b,'alerta',1.2,Z.x,Z.y-60);
    papel(Z,'voar');Z.centro=true;Z.y-=70;Z.dano=true;const alto=()=>b.piso-Math.max(330,meiaZ(Z).hh+230);Z.mover=(a,dt)=>{a.y=Math.max(alto(),a.y-420*dt);if(a.y<=alto())a.mover=null};yield jaParou;roteiro(Z,ninhadaLuta(Z))})())},
  cair(b){const Z=b.atores[0];roteiro(Z,(function*(){Z.mover=null;Z.dano=false;papel(Z,'cair');Z.vy=0;
    const m=meiaZ(Z);Z.mover=(a,dt)=>{a.vy+=1900*dt;a.y+=a.vy*dt;if(a.y>=b.piso-m.hh){a.y=chaoArena(b,a.x);a.centro=false;a.mover=null}};yield jaParou;tremer(.35,8);poeira(Z.x,b.piso,16);
    yield* tocar(Z,'tremer',1.1);yield* tocar(Z,'borbulhar',.9);yield* tocar(Z,'estourar');sfxChefe(b,'estouro',1.2,Z.x,Z.y-40);
    soltarFilhotes(b,4,Z.x,Z.y-60);yield 1;yield a=>!ENEMIES[b.reg].some(e=>e.filhoteDe===b&&e.dead<=0)||b.t>40;vencerChefe(b)})())}};
/* metade da altura e da largura do corpo dela agora (cresce com a "escala" do chefes.json): os limites de chão, teto e paredes acompanham */
const meiaZ=Z=>{const c=caixaCorpo(Z);return{hh:Math.max(40,c.hh),hw:Math.max(50,c.hw)}};
function impactoZ(Z,x,y,forte){tremer(forte?.32:.2,forte?10:6);burst(x,y,'#cfd8b0',forte?16:9,forte?300:200);burst(x,y,'#3f6b3a',forte?10:6,240);sfxChefe(Z.b,'pancada',forte?1.1:.9,x,y)}
function*ninhadaLuta(Z){const b=Z.b;let n=0;Z.dano=true;
  while(Z.hp>0){if(b.fase===1&&Z.hp<=Z.maxHp*.5)b.fase=2;
    const k=n++%3;if(k<2)yield* ninhadaInvestida(Z);else yield* ninhadaPancadas(Z);
    if(b.fase===2&&n%3===2)soltarFilhotes(b,2,Z.x,Z.y);
    yield* ninhadaPairar(Z,b.fase===2?.55:.95)}}
function*ninhadaPairar(Z,t){const b=Z.b,S=b.sala;papel(Z,'voar');
  const m=meiaZ(Z);Z.mover=(a,dt)=>{const tx=clamp(PL.x+(a.x>PL.x?1:-1)*(240+m.hw),S.x+m.hw+40,S.x+S.w-m.hw-40),ty=b.piso-Math.max(330,m.hh+230)+Math.sin(T*2.2)*22;a.x+=(tx-a.x)*Math.min(1,dt*1.6);a.y+=(ty-a.y)*Math.min(1,dt*2);mirar(a)};
  yield t;Z.mover=null}
function*ninhadaInvestida(Z){const b=Z.b,S=b.sala;mirar(Z);yield* tocar(Z,'preparar_investida',.44);
  const tx=PL.x,ty=PL.y-40,dx=tx-Z.x,dy=ty-Z.y,d=Math.hypot(dx,dy)||1,v=b.fase===2?1300:1080;Z.vx=dx/d*v;Z.vy=dy/d*v;papel(Z,'investida');sfxChefe(b,'ataque',1,Z.x,Z.y);
  const m=meiaZ(Z);let rastro=0;
  Z.mover=(a,dt)=>{const nx=a.x+a.vx*dt,ny=a.y+a.vy*dt;if(nx<S.x+m.hw+20||nx>S.x+S.w-m.hw-20||ny>b.piso-m.hh||ny<tetoArena(b,nx)+m.hh+10){a.mover=null;return}a.x=nx;a.y=ny;
    if((rastro-=dt)<=0){rastro=.045;burst(a.x-Math.sign(a.vx||1)*m.hw*.7,a.y,'#d9e2c0',2,90)}};
  yield jaParou;impactoZ(Z,Z.x+Math.sign(Z.vx||1)*m.hw*.8,Z.y,true);yield* tocar(Z,'fim_investida',.36)}
function*ninhadaPancadas(Z){const b=Z.b,S=b.sala,dirx=PL.x>Z.x?1:-1;Z.face=dirx;papel(Z,'subir');
  const m=meiaZ(Z);Z.mover=(a,dt)=>{const t=tetoArena(b,a.x)+m.hh+10;a.y-=820*dt;if(a.y<=t){a.y=t;a.mover=null}};yield jaParou;
  for(let i=0;i<5;i++){const desce=i%2===0;papel(Z,desce?'descer':'subir');
    Z.mover=(a,dt)=>{a.x=clamp(a.x+dirx*300*dt,S.x+m.hw+30,S.x+S.w-m.hw-30);a.y+=(desce?1:-1)*1350*dt;const t=tetoArena(b,a.x)+m.hh+10;if(desce&&a.y>=b.piso-m.hh){a.y=b.piso-m.hh;a.mover=null}else if(!desce&&a.y<=t){a.y=t;a.mover=null}};
    yield jaParou;impactoZ(Z,Z.x,desce?b.piso-4:Z.y-m.hh,desce);if(desce)poeira(Z.x,b.piso,8)}
  yield* tocar(Z,'fim_pancada',.25)}
/* filhotes: o inimigo do campo "filhote" (Gruzzer, do inimigos.json), quicando pela arena */
function soltarFilhotes(b,n,x,y){const base=SPR_INIMIGO[b.def.filhote];if(!base)return;const d=base.def,lista=ENEMIES[b.reg]||(ENEMIES[b.reg]=[]);
  for(let k=0;k<n;k++){const f=novoInimigo({k:'custom',sec:b.reg,beh:'quicar',air:true,spr:base.spr,cfg:d,nome:d.nome||d.pasta,maxHp:1,hp:1,vel:1.25,hv:200,alc:0,temp:true,filhoteDe:b});
    f.sala=b.sala;f.home={x,y:b.piso};f.cx=x;f.cy=b.piso;f.x=x+(k-(n-1)/2)*30;f.y=y;f.face=k%2?1:-1;f.vx=f.face*160;f.vy=-120-k*30;f.qv=1;f.rg=600;lista.push(f)}}

/* ---------- agulha: a guardiã da teia (Técnico). Rápida: investidas, agulha que vai e volta, esfera de fios, contra-ataque e farpas ---------- */
LUTAS.agulha={
  montar(b,luta){const x=b.q.saida.x-b.dir*240,H=novoAtor(b,{x,y:chaoArena(b,x),face:-b.dir,hw:22,hh:56,hp:+b.def.vida||30,lutador:true});H.maxHp=H.hp;b.atores=[H];
    if(b.estado==='vencido'){H.vis=false;return}papel(H,'parado')},
  comecar(b){const H=b.atores[0];roteiro(H,(function*(){yield .5;mirar(H);yield* tocar(H,'preparar_pulo',.18);
    const x1=clamp(b.meio+b.dir*200,b.sala.x+160,b.sala.x+b.sala.w-160);sfxChefe(b,'pulo',1,H.x,H.y-60);yield* agulhaSalto(H,x1,-900);papel(H,'pouso_forte');tremer(.2,5);poeira(H.x,H.y,10);sfxChefe(b,'pouso',1,H.x,H.y-60);yield durPapel(H,'pouso_forte');
    mirar(H);sfxChefe(b,'alerta',1.2,H.x,H.y-60);yield* tocar(H,'floreio');H.vulneravel=true;roteiro(H,agulhaLuta(H))})())},
  cair(b){const H=b.atores[0];roteiro(H,(function*(){H.mover=null;H.dano=false;H.defende=null;sfxChefe(b,'atordoada',1,H.x,H.y-60);if(H.y<chaoArena(b,H.x)-4){papel(H,'atordoada');yield* agulhaSalto(H,H.x,0)}
    yield* tocar(H,'atordoada',1.1);yield* tocar(H,'ferida',.6);vencerChefe(b);yield 2.2;
    /* foge pelo buraco de cima */
    papel(H,'pulo');H.vy=-1500;H.mover=(a,dt)=>{a.vy+=900*dt;a.y+=a.vy*dt;a.alfa=Math.max(0,a.alfa-dt*1.4)};yield 1;sumir(H)})())}};
/* salto em arco até x1 (vy0 negativo: sobe primeiro) */
function*agulhaSalto(H,x1,vy0){const b=H.b;papel(H,'pulo');H.vy=vy0;const vx=(x1-H.x)/.8;
  H.mover=(a,dt)=>{a.vy+=2300*dt;a.y+=a.vy*dt;a.x=clamp(a.x+vx*dt,b.sala.x+90,b.sala.x+b.sala.w-90);const ch=chaoArena(b,a.x);if(a.vy>0&&a.y>=ch){a.y=ch;a.mover=null}};yield jaParou}
function*agulhaLuta(H){const b=H.b;let n=0;
  while(H.hp>0){if(b.fase===1&&H.hp<=H.maxHp*.5){b.fase=2;yield* agulhaFarpas(H)}
    const ops=b.fase===1?['investida','arremesso','pulo','esfera']:['investida','contra','arremesso','pulo','esfera','farpas'];
    const op=ops[(n+++((Math.random()*2)|0))%ops.length];
    yield* ({investida:agulhaInvestida,arremesso:agulhaArremesso,pulo:agulhaPulo,esfera:agulhaEsfera,contra:agulhaContra,farpas:agulhaFarpas})[op](H);
    papel(H,'parado');mirar(H);yield b.fase===2?.32:.55}}
function*agulhaInvestida(H){const b=H.b,S=b.sala;mirar(H);yield* tocar(H,'preparar_investida',.36);papel(H,'investida');H.dano=true;H.hw=60;H.hh=30;sfxChefe(b,'ataque',1,H.x,H.y-40);if(Math.random()<.6)sfxChefe(b,'grito',1,H.x,H.y-60);
  let corrido=0;H.mover=(a,dt)=>{const s=a.face*1400*dt;a.x=clamp(a.x+s,S.x+90,S.x+S.w-90);a.y=chaoArena(b,a.x);corrido+=Math.abs(s);if(corrido>680||a.x<=S.x+90||a.x>=S.x+S.w-90)a.mover=null};
  yield jaParou;H.dano=false;H.hw=22;H.hh=56;yield* tocar(H,'fim_investida',.2)}
function*agulhaArremesso(H){const b=H.b;mirar(H);yield* tocar(H,'preparar_arremesso',.48);papel(H,'arremesso');sfxChefe(b,'arremesso',1,H.x,H.y-60);sfxChefe(b,'grito',1,H.x,H.y-60);
  const a=tiro(b,{tipo:'agulha',dono:H,dir:H.face,alc:640,x:H.x,y:H.y-58,vida:1.2,r:16});yield .96;sfxChefe(b,'agulha_volta',.9,H.x,H.y-60);yield* tocar(H,'fim_arremesso',.15)}
function*agulhaPulo(H){const b=H.b,S=b.sala;mirar(H);yield* tocar(H,'preparar_pulo',.16);papel(H,'pulo');H.vy=-1250;const vx=(PL.x>H.x?1:-1)*260;
  H.mover=(a,dt)=>{a.vy+=2300*dt;a.y+=a.vy*dt;a.x=clamp(a.x+vx*dt,S.x+90,S.x+S.w-90);if(a.vy>=0)a.mover=null};yield jaParou;
  mirar(H);yield* tocar(H,'preparar_ar',.16);const tx=clamp(PL.x,S.x+100,S.x+S.w-100),ty=chaoArena(b,tx),dx=tx-H.x,dy=ty-H.y,d=Math.hypot(dx,dy)||1;
  papel(H,'ar');H.dano=true;H.hw=50;H.hh=30;sfxChefe(b,'ataque',1,H.x,H.y);if(Math.random()<.5)sfxChefe(b,'grito',1,H.x,H.y);
  H.mover=(a,dt)=>{a.x+=dx/d*1500*dt;a.y+=dy/d*1500*dt;const ch=chaoArena(b,a.x);if(a.y>=ch||a.x<S.x+90||a.x>S.x+S.w-90){a.x=clamp(a.x,S.x+90,S.x+S.w-90);a.y=chaoArena(b,a.x);a.mover=null}};yield jaParou;
  H.dano=false;H.hw=22;H.hh=56;poeira(H.x,H.y,8);yield* tocar(H,'pouso',.12)}
function*agulhaEsfera(H){const b=H.b;mirar(H);yield* tocar(H,'preparar_esfera',.34);papel(H,'esfera');sfxChefe(b,'esfera',1,H.x,H.y-60);sfxChefe(b,'grito',1,H.x,H.y-60);
  const s=tiro(b,{tipo:'bolha',dono:H,x:H.x,y:H.y-60,vida:.95,r:150});yield .95;yield* tocar(H,'fim_esfera',.15)}
function*agulhaContra(H){const b=H.b;mirar(H);yield* tocar(H,'preparar_contra',.18);papel(H,'guarda');sfxChefe(b,'guarda',1,H.x,H.y-60);let pego=false;
  H.defende=()=>{pego=true;sfx('bloqueio')};yield a=>pego||relogioDe(a)-a.papelT0>1.05;H.defende=null;
  if(!pego){yield* tocar(H,'fim_contra',.15);return}
  mirar(H);yield* tocar(H,'preparar_contragolpe',.1);papel(H,'contragolpe');H.dano=true;H.arma=110;sfxChefe(b,'contragolpe',1.2,H.x,H.y-40);sfxChefe(b,'grito',1,H.x,H.y-60);let corrido=0;const S=b.sala;
  H.mover=(a,dt)=>{const s=a.face*1500*dt;a.x=clamp(a.x+s,S.x+90,S.x+S.w-90);a.y=chaoArena(b,a.x);corrido+=Math.abs(s);if(corrido>480)a.mover=null};yield jaParou;
  H.dano=false;H.arma=0;yield* tocar(H,'fim_contragolpe',.15)}
function*agulhaFarpas(H){const b=H.b,S=b.sala;mirar(H);yield* tocar(H,'preparar_farpas',.3);papel(H,'farpas');sfxChefe(b,'farpas',1,H.x,H.y-60);
  for(let k=0;k<3;k++){const x=clamp(PL.x+(k-1)*300+(Math.random()-.5)*120,S.x+140,S.x+S.w-140),y=b.piso-160-Math.random()*240;tiro(b,{tipo:'farpa',x,y,vida:7,dur:7,r:26,quebra:true,fase:''})}
  yield .3;yield* tocar(H,'fim_farpas',.15)}
