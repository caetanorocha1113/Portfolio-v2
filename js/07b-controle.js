/* ---------- controle (Gamepad API) ----------
   No modo Jogo, o controle escreve nas mesmas entradas do teclado (inp, jumpQ, atkQ…). Esquema (posições do controle de Xbox;
   no de PlayStation: A = ✕, B = ◯, X = ▢, Y = △):
     analógico esquerdo ou direcional: andar e mirar (▲ conversa, lê a placa, senta no banco)
     A: pular (segurar pula mais alto) · X: golpe · B: magia (toque) ou cura (segurar) · Y: conversar
     RT ou RB: avanço · LT: super avanço (segurar e soltar) · LB ou Back: mapa · Start: poderes
   Fora do jogo: direcional e analógico andam pelo menu (ou rolam a página), A escolhe, B volta, Start entra no modo Jogo.
   Na abertura: A começa, B pula. Nas conversas: A, X ou Y passa a fala, B fecha. */
const CONTROLE=(()=>{
  const C={ativo:false,nome:''};let ant=[],raf=0,bSeg=0,bDesde=0,ltSeg=false,dirAnt={x:0,y:0},repete=0,ultimo=0;
  /* o que o controle apertou (para soltar só isso: o teclado continua valendo junto) */
  const meu={left:0,right:0,up:0,down:0,jump:0};
  function por(k,v){if(typeof inp==='undefined')return;if(v){if(!meu[k]){meu[k]=1;inp[k]=1}}else if(meu[k]){meu[k]=0;inp[k]=0}}
  const B={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,CIMA:12,BAIXO:13,ESQ:14,DIR:15};
  /* tecla de mentira para os menus (só a "key": assim não conta como seta de verdade para o jogo nem para a sequência secreta) */
  const tecla=key=>{const alvo=document.activeElement&&document.activeElement!==document.body?document.activeElement:document;alvo.dispatchEvent(new KeyboardEvent('keydown',{key,code:key==='Escape'?'Escape':'',bubbles:true,cancelable:true}))};
  const aberto=id=>{const e=document.getElementById(id);return!!e&&!e.hidden};
  const algumPainel=()=>['powModal','guide','painelJogo','ovoModal','detalhe','mPainel'].some(aberto);
  function botoes(gp){return gp.buttons.map(b=>typeof b==='object'?(b.pressed||b.value>.5):b===1)}
  function quadro(){raf=requestAnimationFrame(quadro);
    const lista=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];if(!lista.length){if(C.ativo){C.ativo=false;soltarTudo()}return}
    const gp=lista.find(g=>g.mapping==='standard')||lista[0],bt=botoes(gp),ap=i=>bt[i]&&!ant[i],solto=i=>!bt[i]&&ant[i],ax=gp.axes||[];
    if(!C.ativo){C.ativo=true;C.nome=gp.id}
    const lx=Math.abs(ax[0]||0)>.35?ax[0]:0,ly=Math.abs(ax[1]||0)>.45?ax[1]:0;
    const dx=(bt[B.DIR]?1:0)-(bt[B.ESQ]?1:0)||Math.sign(lx),dy=(bt[B.BAIXO]?1:0)-(bt[B.CIMA]?1:0)||Math.sign(ly);
    /* a sequência do modo do criador também vale no controle */
    if(typeof CRIADOR!=='undefined'){if(dx&&dx!==dirAnt.x)CRIADOR.entrada(dx>0?'R':'L');if(dy&&dy!==dirAnt.y)CRIADOR.entrada(dy>0?'D':'U');if(ap(B.X))CRIADOR.entrada('G');if(ap(B.A))CRIADOR.entrada('P')}
    const agora=performance.now(),algo=bt.some(Boolean)||dx||dy;if(algo)ultimo=agora;
    /* abertura na tela */
    const ab=window.ABERTURA&&ABERTURA.estado?ABERTURA.estado():'parado';
    if(ab!=='parado'){if(ab==='porta'&&(ap(B.A)||ap(B.START)))ABERTURA.tocar();else if(ap(B.B)||(ab==='rodando'&&ap(B.START)))ABERTURA.pular();fim(bt,dx,dy);return}
    /* conversa aberta */
    if(typeof FALA!=='undefined'&&FALA){if(ap(B.A)||ap(B.X)||ap(B.Y)||(dy<0&&dirAnt.y>=0))avancarFala();else if(ap(B.B))fecharFala();fim(bt,dx,dy);return}
    /* mapa grande, poderes, guia, player e o painel do criador: B fecha; o direcional anda pelos botões */
    const mapa=typeof MAPA!=='undefined'&&MAPA.aberto,painel=typeof CRIADOR!=='undefined'&&CRIADOR.aberto;
    if(mapa){if(ap(B.B)||ap(B.LB)||ap(B.BACK))fecharMapa();fim(bt,dx,dy);return}
    if(painel||algumPainel()){soltarTudo();
      if(ap(B.B)){if(painel)CRIADOR.fechar();else if(aberto('mPainel')&&typeof abrirMusica==='function')abrirMusica(false);else tecla('Escape')}
      else if(ap(B.START)&&aberto('powModal'))closePanels();
      else{navegar(dx,dy,agora);if(ap(B.A)){const f=document.activeElement;if(f&&f!==document.body&&f.click)f.click()}}
      fim(bt,dx,dy);return}
    if(MODE==='play'&&!paused){
      por('left',dx<0);por('right',dx>0);por('up',dy<0);por('down',dy>0);
      if(ap(B.A)){jumpQ=.13}por('jump',bt[B.A]);
      if(ap(B.X))atkQ=.12;
      if(ap(B.RT)||ap(B.RB))dashQ=.1;
      if(ap(B.Y)&&typeof cimaAte!=='undefined')cimaAte=performance.now()+220;
      /* B: toque = magia; segurar = cura (como concentrar a alma) */
      if(ap(B.B)){bDesde=agora;bSeg=0}
      if(bt[B.B]&&bDesde&&!bSeg&&agora-bDesde>340){bSeg=1;acenderQ=.12}
      if(solto(B.B)){if(!bSeg&&bDesde)poderQ=.12;bDesde=0;bSeg=0}
      /* LT: super avanço (carrega enquanto segura) */
      if(bt[B.LT]){inp.corrida=1;if(!ltSeg)corridaQ=.12;ltSeg=true}else if(ltSeg){inp.corrida=0;ltSeg=false}
      if(ap(B.LB)||ap(B.BACK)){if(typeof abrirMapa==='function'){if(typeof closePanels==='function')closePanels();abrirMapa()}}
      if(ap(B.START)&&typeof openPoderes==='function')openPoderes();
    }else{
      soltarTudo(true);
      if(ap(B.START)){const j=document.getElementById('mPlay');if(j)j.click()}
      else if(ap(B.B))tecla('Escape');
      else{const noMenu=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.mi-vista');
        if(noMenu||(scrollY<80&&dy))navegar(dx,dy,agora);else if(dy)scrollBy({top:dy*Math.max(14,innerHeight*.018),behavior:'instant'});
        if(ap(B.A)){const f=document.activeElement;if(f&&f!==document.body&&f.click)f.click()}}}
    fim(bt,dx,dy)}
  /* andar pelos botões: direcional com repetição ao segurar */
  function navegar(dx,dy,agora){const d=dy||dx;if(!d){repete=0;return}const novo=(dy&&dy!==dirAnt.y)||(dx&&dx!==dirAnt.x);if(!novo&&agora<repete)return;repete=agora+(novo?380:140);
    const menu=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.mi-vista');
    if(menu&&dy){tecla(dy>0?'ArrowDown':'ArrowUp');return}
    const foco=[...document.querySelectorAll('#criador:not([hidden]) button,#criador:not([hidden]) select,.modal:not([hidden]) button,.modal:not([hidden]) a[href],#mPainel:not([hidden]) button,.mi-vista:not([hidden]) a,.mi-vista:not([hidden]) button')].filter(e=>e.offsetParent!==null);
    if(!foco.length)return;let i=foco.indexOf(document.activeElement);i=i<0?0:(i+(d>0?1:-1)+foco.length)%foco.length;foco[i].focus({preventScroll:false})}
  function soltarTudo(semFilas){for(const k in meu)por(k,0);if(ltSeg&&typeof inp!=='undefined'){inp.corrida=0;ltSeg=false}if(!semFilas)bDesde=0}
  function fim(bt,dx,dy){ant=bt;dirAnt={x:dx,y:dy}}
  addEventListener('gamepadconnected',e=>{C.nome=e.gamepad.id;if(typeof toast==='function')toast('Controle conectado. A pula, X golpeia, B faz magia (segure para curar), RT avança. O Guia tem o resto.',4200);if(!raf)raf=requestAnimationFrame(quadro)});
  addEventListener('gamepaddisconnected',()=>{soltarTudo();if(typeof toast==='function')toast('Controle desconectado.',2200)});
  /* alguns navegadores só avisam do controle depois do primeiro botão: o laço roda sempre (barato quando não há controle) */
  raf=requestAnimationFrame(quadro);
  return C})();
