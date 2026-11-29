# Atlas · Portfólio de Caetano Rocha de Oliveira

Portfólio escolar apresentado como uma jornada por um mapa. Cada área do mapa é uma matéria, com as atividades, os projetos e os trabalhos dela.

- **Mapa**: o mundo é um mapa 2D de salas, corredores e poços, como num metroidvania. Cada matéria é uma região; algumas ficam lado a lado (passa-se por um portal) e outras embaixo (desce-se por um poço). Cada região tem salão, mirante, gruta, corredor, câmara, galeria e uma ala secreta. O salão e as salas em volta guardam as atividades do 1º trimestre, a câmara as do 2º e a galeria embaixo dela as do 3º; no fim ficam a antessala com banco e a arena fechada do Guardião. O início é um menu, como a tela de título de um jogo: as regiões viram itens (com a legenda do que há em cada uma), e Destaques e Mapa (o mapa desenhado, em tela cheia) abrem no lugar dele. Um minimapa no canto mostra a área atual; no modo Jogo, a tecla M abre o mapa inteiro.
- **Passeio**: o portfólio se lê rolando a página. Ao fundo, atrás do texto, o personagem atravessa o mapa sozinho (a rolagem vira distância no caminho) e a música toca como uma playlist.
- **Jogo**: plataforma com teclado, controle (Xbox, PlayStation e outros que o navegador reconhece) ou toque no mesmo mapa. No fim de cada matéria um Guardião (chefe) fecha a passagem numa arena com portões: é preciso vencê-lo para seguir, e cada vitória libera poderes (salto duplo, garras, magias, super avanço…). Bancos na vila, antes de cada arena e na Trajetória enchem a vida e marcam onde o viajante desperta depois de cair. Os sons dos Guardiões, moradores e larvas vêm de `recursos/sons/outro/`. Moradores contam a história: o Ancião e a Cartógrafa na vila, o Velho Mestre, o Guardião das Vozes e as larvas presas em potes. Os Guardiões ficam em `recursos/Bosses/chefes.json` e os moradores, com as falas, em `recursos/NPCs/npcs.json`.
- **Conteúdo**: tudo o que se lê vem de [`conteudo/portfolio.json`](conteudo/portfolio.json). Mudar o arquivo muda o site. Veja [`conteudo/LEIA-ME.md`](conteudo/LEIA-ME.md).
- **Pasta `recursos/`**: personagem, inimigos, fontes, fundos, sons e músicas do jogo. Coloque arquivos com os nomes certos e eles carregam sozinhos. Lista completa em [`recursos/LEIA-ME.md`](recursos/LEIA-ME.md).
- **Abertura**: uma cena de cinema pintada em azul-noite, no estilo das cenas dos jogos de tinta: correntes no escuro, o Atlas acorrentado com uma luz âmbar pulsando, o medalhão que racha e estoura, as páginas voando no clarão em volta do pequeno viajante, um selo com uma marca por matéria que acende e esfria, e o título que pousa no lugar. Tem música (`02 Enter Hallownest`, da pasta) e efeitos sonoros feitos dos arquivos do dono, por isso começa com "Clique para começar". Os textos ficam em `conteudo/portfolio.json` (`abertura`). Dá para pular; o botão "Rever abertura" toca de novo.

## Rodar

```bash
python -m http.server 8000
```

Abra http://localhost:8000. Para ver a abertura de novo, use http://localhost:8000/?abertura.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html` | esqueleto da página (barra, player, painéis, abertura, detalhe) |
| `css/estilo.css` | estilos do cenário, do jogo e dos painéis |
| `css/portfolio.css` | estilos do portfólio (abertura, início, áreas resumidas e registro, detalhe, sobre, HUD, poderes) |
| `conteudo/portfolio.json` | o conteúdo do portfólio |
| `conteudo/` | imagens e arquivos das atividades |
| `js/00-tinta.js` | o traço de tinta desenhado à mão (fita de largura variável que "ferve"), usado pela abertura, pelo HUD e pelo minimapa |
| `js/00a-mundo.js` | gera o mapa 2D (salas, portas, poços, alas, grutas, salas secretas, chão e teto, plataformas, caminho do Passeio) |
| `js/00b-conteudo.js` | lê o conteúdo, monta as seções (área resumida + registro que abre), a lista de atividades, o detalhe e as rotas (`#area/atividade`), o mapa do início, e carrega o motor |
| `js/00c-abertura.js` | abertura de cinema pintada (correntes, o Atlas acorrentado, o medalhão que estoura, o clarão com as páginas, o selo das matérias, o título), com música e efeitos no seu próprio AudioContext |
| `js/01-base.js` | utilitários e kit de pintura (formas, folhagem, cristais, luz) |
| `js/02-regioes.js` | os oito temas: fundos distantes pintados e partículas |
| `js/02b-salas.js` | pintura das salas no estilo desenhado: rocha, aros, estalactites, enfeites por tema, plataformas, frente desfocada |
| `js/02d-enfeites.js` | objetos de cada matéria (colunas, bustos, poliedros, quadro-negro, estantes, livros, árvores, frascos, servidores, robôs…) e de todas as áreas (postes, lanternas, casas, torres, cogumelos, cristais), com contorno de tinta e textura (hachura, veios, pontilhado) |
| `js/02c-pintor.js` | pintor em segundo plano (Web Worker): pinta os blocos do mapa e os fundos sem travar o jogo |
| `js/03-cenario.js` | câmera, blocos pintados do mundo, fundos com parallax, tinta e papel, minimapa, HUD, partículas, criaturas desenhadas |
| `js/03c-vivos.js` | cenário vivo: plantas que se dobram, lanternas e cipós que balançam, vasos, caixas, livros e cristais que quebram e soltam fragmentos de luz, borboletas que fogem |
| `js/03b-hud.js` | HUD: o medidor de luz (`recursos/hud/alma.png`) que se enche com a luz das magias, num anel de tinta; as máscaras de vida (`recursos/hud/mascara/`) que quebram, se refazem e brilham, num traço de pena; fragmentos de luz, páginas do Atlas e o nome da área. Sem as imagens, desenha tudo a tinta |
| `js/04-jogo.js` | colisão com o mapa, modo Passeio (rolagem → caminho), modo Jogo, inimigos (percepção, alerta, preparo, ataque), combate |
| `js/04c-inimigos.js` | o comportamento de cada criatura (patrulha, emboscada, escudo, mergulho, raio, concha, esporos…), projéteis, raios, nuvens e o dano |
| `js/04b-segredos.js` | o portfólio dentro do jogo: placa de cada matéria, páginas das atividades, paredes falsas, salas secretas e easter eggs |
| `js/05-audio.js` | trilha gerada, efeitos sonoros, motor do player |
| `js/05b-sons.js` | música que acompanha a área (com a versão de combate e a das salas secretas), passos e outros sons em laço, vozes sintetizadas das criaturas, sons do cenário e a tabela dos sons do dono (`sons/outro/`), lidos quando a criatura está por perto |
| `js/06-loop.js` | laço de animação e parallax |
| `js/07-interface.js` | player de música no canto, modos, controles e Guia (com a lista do que a pasta `recursos/` carregou) |
| `js/07b-controle.js` | o controle (Gamepad API): joga, anda pelos menus, conversa, abre o mapa e os poderes, começa e pula a abertura |
| `js/08-pasta-recursos.js` | carregamento automático da pasta `recursos/` |
| `js/08b-poderes.js` | lista de poderes, quais valem desde o começo e quais cada Guardião libera, e o painel |
| `js/08c-chefes.js` | os Guardiões: arenas, portões, as cinco lutas (tribunal, arcano, trupe, ninhada, agulha), barra de vida e cartão da vitória |
| `js/08d-moradores.js` | os moradores (NPCs) e as conversas, as larvas presas nos potes, os bancos (sentar, marcar o lugar de despertar) e o mapa grande (tecla M) |
| `js/08e-criador.js` | o painel de testes do dono (aberto por uma sequência que só ele sabe; o código guarda só o resumo dela) |
| `js/08f-apresentacao.js` | as telas da apresentação do dono para a banca (abertas pelo painel secreto; os textos e as notas de fala ficam em `conteudo/apresentacao.json`) |
| `js/09-inicio.js` | inicialização do motor |
| `recursos/` | arquivos do jogo (fontes, personagem, inimigos, chefes, moradores, fundos, sons, músicas) |
| `recursos/indice.json` | lista de todos os arquivos de `recursos/`, gerada sozinha pelo GitHub |
| `ferramentas/gerar-indice.py` | gera o índice (o GitHub roda isso a cada envio; também dá para rodar à mão) |
| `.github/workflows/indice.yml` | automação do GitHub que mantém o índice em dia |
| `docs/PROMPT-PORTFOLIO.md` | o plano de reconstrução do site |

Os scripts são clássicos (não módulos) e compartilham o escopo global, na ordem numérica: um nome declarado duas vezes quebra o site. `js/00-tinta.js`, `js/00a-mundo.js`, `js/00b-conteudo.js` e `js/00c-abertura.js` ficam dentro de funções e só expõem `TINTA`, `MUNDO`, `CONTEUDO` e `ABERTURA`. O conteúdo aparece mesmo se o motor do jogo falhar. A pintura pesada do cenário roda em `js/02c-pintor.js` (Web Worker, que carrega `01-base.js`, `02-regioes.js`, `00a-mundo.js`, `02b-salas.js` e `02d-enfeites.js`); aberto direto do disco (`file://`) ou num navegador sem `OffscreenCanvas`, a pintura volta para a página, um pedaço por quadro.

