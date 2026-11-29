/* ---------- modo do criador ----------
   Uma sequência de comandos (no teclado ou no controle) abre um painel para testar o jogo: vencer os Guardiões, ter todos
   os poderes, ficar invencível, ir para qualquer terra, ver as caixas de acerto e deixar o jogo em câmera lenta.
   A sequência não está escrita aqui: o site guarda só um resumo (hash) dela e compara com o que a pessoa aperta.
   Global: CRIADOR (entrada(símbolo), abrir(), fechar(), invencivel, tempo). Símbolos: U D L R (direções), G (golpe), P (pulo). */
const CRIADOR=(()=>{
  const ALVO='pl2fw8',TAM=10;
  let buf=[],ult=0,painel=null;
  const C={invencivel:false,tempo:1,aberto:false,entrada,abrir,fechar};
  const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(36)};
  function entrada(sim){const agora=performance.now();if(agora-ult>2600)buf=[];ult=agora;buf.push(sim);if(buf.length>TAM)buf.shift();
    if(buf.length===TAM&&fnv(buf.join(''))===ALVO){buf=[];if(C.aberto)fechar();else abrir();return true}return false}
  /* teclado: setas ou WASD, J/X (golpe), espaço/Z (pulo); fora dos campos de texto */
  const TECLA={ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D',ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',KeyJ:'G',KeyX:'G',Space:'P',KeyZ:'P'};
  addEventListener('keydown',e=>{if(e.repeat)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;const s=TECLA[e.code];if(s)entrada(s)},true);

  /* ---------- o painel ---------- */
  const reg=()=>Math.max(0,typeof lastIdx!=='undefined'?lastIdx:0);
  function salvar(){try{guardarAchados()}catch(e){/* ignora */}if(typeof renderPoderes==='function'&&!$('powModal').hidden)renderPoderes();if(typeof hudGame==='function')hudGame()}
  function vencerSemFesta(b){if(!b)return;if(b.estado==='luta')reiniciarChefe(b);b.estado='vencido';b.q.aberto=true;b.pose='';if(!ACH.chefes.includes(b.chave))ACH.chefes.push(b.chave)}
  function trazerDeVolta(b){if(b.estado==='luta')reiniciarChefe(b);b.estado='calmo';b.q.aberto=false;b.pose='';b.fase=1;const i=ACH.chefes.indexOf(b.chave);if(i>=0)ACH.chefes.splice(i,1)}
  function irPara(i,emPe){if(MODE!=='play')setMode('play');const f=()=>{if(emPe)spawnEm(emPe.x,emPe.y);else spawnAt(i);PL.inv=1;moverCamera(PL.x,PL.y,0,0,true)};
    if(typeof veuDeTinta==='function')veuDeTinta(f);else f()}
  const ACOES={
    vencerAqui(){const b=chefeDaRegiao(reg())||CHEFES.find(c=>c.estado!=='vencido');if(!b)return'Nenhum Guardião de pé.';if(b.estado==='luta'){vencerChefe(b);return'Vitória.'}vencerSemFesta(b);salvar();return comArtigo(b.def&&b.def.nome||'o Guardião')+' foi vencido: a passagem abriu e os poderes dele valem.'},
    vencerTodos(){for(const b of CHEFES)vencerSemFesta(b);salvar();return'Todos os Guardiões vencidos: todas as terras e todos os poderes liberados.'},
    trazerTodos(){for(const b of CHEFES)trazerDeVolta(b);salvar();return'Os Guardiões voltaram às arenas (e os poderes deles saíram).'},
    invencivel(){C.invencivel=!C.invencivel;return C.invencivel?'Invencível: nada machuca o viajante.':'Invencível desligado.'},
    cheio(){if(typeof PL!=='undefined'){PL.hp=PL.max;PL.luz=LUZ_MAX}salvar();return'Vida e luz cheias.'},
    caixas(){VER_CAIXAS=!VER_CAIXAS;return VER_CAIXAS?'Caixas à vista: azul é o viajante, verde leva golpe, vermelho machuca, laranja são os tiros.':'Caixas escondidas.'},
    lento(){C.tempo=C.tempo<1?1:.4;return C.tempo<1?'Câmera lenta (40%).':'Velocidade normal.'},
    arena(){const r=reg(),b=chefeDaRegiao(r)||CHEFES.find(c=>c.reg>=r)||CHEFES[0];if(!b)return'Sem arena.';const B=(typeof BANCOS!=='undefined'?BANCOS:[]).find(q=>q.antessala&&q.reg===b.reg);
      irPara(b.reg,B?{x:B.x-70,y:B.y}:null);return'Na antessala de '+comArtigo(b.def&&b.def.nome||'Guardião')+'.'},
    apresentacao(){fechar();if(typeof APRESENTACAO!=='undefined')setTimeout(()=>APRESENTACAO.abrir(),260);return''},
    apagar(){if(!confirm('Apagar todo o progresso guardado neste navegador (Guardiões, páginas, segredos, larvas, conversas, banco)?'))return'Nada foi apagado.';try{localStorage.removeItem('atlas:achados')}catch(e){/* ignora */}location.reload();return''}};
  function montar(){
    const el=document.createElement('div');el.className='criador';el.id='criador';el.setAttribute('role','dialog');el.setAttribute('aria-label','Modo do criador');el.hidden=true;
    const opcoes=REGS.map((g,i)=>`<option value="${i}">${roman[i]||i} · ${g.nome}</option>`).join('');
    el.innerHTML=`<div class="cr-topo"><b>Modo do criador</b><button type="button" class="cr-x" data-a="fechar" aria-label="Fechar">×</button></div>
<div class="cr-grupo"><span>Guardiões</span><button type="button" data-a="vencerAqui">Vencer o desta terra</button><button type="button" data-a="vencerTodos">Vencer todos</button><button type="button" data-a="trazerTodos">Trazer todos de volta</button></div>
<div class="cr-grupo"><span>Viajante</span><button type="button" data-a="invencivel">Invencível</button><button type="button" data-a="cheio">Vida e luz cheias</button><button type="button" data-a="caixas">Ver caixas</button><button type="button" data-a="lento">Câmera lenta</button></div>
<div class="cr-grupo"><span>Ir para</span><select class="cr-reg" aria-label="Terra">${opcoes}</select><button type="button" data-a="ir">Ir</button><button type="button" data-a="arena">Antessala do Guardião</button></div>
<div class="cr-grupo"><span>Apresentação</span><button type="button" data-a="apresentacao">Abrir as telas da apresentação</button></div>
<div class="cr-grupo"><span>Progresso</span><button type="button" data-a="apagar">Apagar o progresso</button></div>
<p class="cr-nota" aria-live="polite">A mesma sequência fecha o painel. Nada daqui fica guardado, a não ser os Guardiões vencidos.</p>`;
    el.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a;
      if(a==='fechar'){fechar();return}
      let msg='';if(a==='ir'){const i=+el.querySelector('.cr-reg').value;irPara(i);msg='Indo para '+REGS[i].nome+'.'}else if(ACOES[a])msg=ACOES[a]();
      el.querySelector('.cr-nota').textContent=msg||' ';marcar()});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fechar()}});
    document.body.appendChild(el);return el}
  function marcar(){if(!painel)return;const liga=(a,v)=>{const b=painel.querySelector(`[data-a="${a}"]`);if(b)b.setAttribute('aria-pressed',v?'true':'false')};
    liga('invencivel',C.invencivel);liga('caixas',typeof VER_CAIXAS!=='undefined'&&VER_CAIXAS);liga('lento',C.tempo<1);
    const s=painel.querySelector('.cr-reg');if(s&&document.activeElement!==s)s.value=String(reg())}
  function abrir(){if(!painel)painel=montar();painel.hidden=false;C.aberto=true;C.pausou=!paused;paused=true;marcar();requestAnimationFrame(()=>painel.classList.add('on'));
    const p=painel.querySelector('button[data-a="vencerAqui"]');if(p)p.focus({preventScroll:true});if(typeof sfx==='function')sfx('coleta',.5);if(typeof toast==='function')toast('Modo do criador.',1800)}
  function fechar(){if(!painel)return;painel.classList.remove('on');C.aberto=false;if(C.pausou)paused=false;C.pausou=false;setTimeout(()=>{if(!C.aberto)painel.hidden=true},250)}
  return C})();
