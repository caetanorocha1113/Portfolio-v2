# Pasta `recursos/`

Coloque aqui os seus arquivos com **exatamente** os nomes abaixo. O site carrega tudo sozinho ao abrir, sem configurar nada.

> Não apague este `LEIA-ME.md`: o site procura por ele para saber que a pasta existe.
> Nomes sempre em minúsculas, sem acento e sem espaço. As pastas de desenhos com nomes próprios (`inimigos/`, `Bosses/`, `NPCs/`) podem ter qualquer nome: o arquivo `.json` de cada uma diz qual pasta é de quem.

Para conferir o que foi encontrado, abra o site, clique em **Guia** e veja a aba **Pasta recursos** (a lista fica no fim):
✓ carregou · ainda não colocado · ✕ arquivo com problema.

---

## 1. Fontes — `recursos/fontes/`

| Arquivo | Onde aparece | Formatos aceitos |
|---|---|---|
| `titulo` | nome do portfólio, nomes das áreas, títulos, painel do canto, abertura | `.woff2` `.woff` `.ttf` `.otf` |
| `texto` | parágrafos, cartões, falas da abertura, lista de faixas | `.woff2` `.woff` `.ttf` `.otf` |

Exemplo: `recursos/fontes/titulo.ttf`. Confira se a fonte tem acentos (Â, ã, ç). As fontes carregam logo no início, para a abertura já usá-las.

## 2. Personagem — `recursos/personagem/`

**Uma pasta por animação** (nomes em inglês), com os quadros numerados na ordem em que tocam. Todas as pastas já estão criadas no repositório (o `.gitkeep` só serve para o Git guardar a pasta vazia).

```
recursos/personagem/
  idle/   1.png 2.png 3.png …
  run/    1.png 2.png …
  jump/   1.png …
  …
  settings.json
```

**Regras dos quadros:**

- PNG com **fundo transparente**.
- Numeração `1.png`, `2.png`, `3.png`… ou `01.png`, `02.png`… A contagem **para no primeiro número que faltar**: não pule números.
- O site encontra o desenho dentro de cada imagem e **alinha todos os quadros pelos pés**. Quadros recortados justos ou com sobra transparente funcionam igual.
- Todos os quadros (personagem e efeitos) precisam olhar para o **mesmo lado**. Se olharem para a esquerda, use `"faces_left": true` no `settings.json` (já está assim).
- Com o seu personagem, o site **não desenha efeitos próprios**: só aparecem os efeitos que você colocar nas pastas `fx-…`. Pasta `fx-…` vazia = nenhum efeito naquela ação.
- A pasta `idle/` é a mais importante. Enquanto ela estiver vazia, o 1º quadro de outra animação fica parado no lugar.

### Animações básicas

| Pasta | Quando toca | Repete? | Se faltar |
|---|---|---|---|
| `idle/` | parado | sim | 1º quadro de `land`, `run`… |
| `run/` | andando | sim | idle |
| `jump/` | subindo no ar | sim | idle |
| `fall/` | descendo no ar | sim | jump |
| `attack/` | ataque para frente | não | idle |
| `attack-up/` | ataque para cima (W + golpe) | não | attack |
| `attack-down/` | ataque para baixo no ar (S + golpe) | não | attack |
| `dash/` | avanço rápido | sim | run |
| `hurt/` | ao ser atingido | não | idle |
| `death/` | ao perder toda a vida | não | hurt |
| `double-jump/` | segundo pulo no ar | não | jump |
| `land/` | ao tocar o chão e ao se preparar para pular | não | idle |
| `look-up/` | parado segurando W | sim | idle |
| `look-down/` | parado segurando S | sim | idle |
| `sit/` | sentado num banco (e ao despertar depois de cair) | não (fica no último quadro) | idle |
| `wake/` | levantando do banco | não | idle |

### Animações dos poderes

Os poderes são liberados aos poucos (painel **Poderes**, tecla I). As pastas podem ser preenchidas antes.


### Efeitos

| Pasta | Onde aparece |
|---|---|
| `fx-attack/` | golpe para frente, à frente do personagem |
| `fx-attack-up/`, `fx-attack-down/` | golpes para cima e para baixo (se faltarem, o `fx-attack` é girado) |
| `fx-hit/` | no ponto em que o golpe acerta a criatura |
| `fx-double-jump/` | no segundo pulo |
| `fx-dash/` | no início do avanço |
| `fx-spell/` | o projétil da magia para frente |
| `fx-dive/` | o impacto da magia para baixo |
| `fx-spell-up/` | a explosão da magia para cima |
| `fx-heal/` | durante a cura |
| `fx-superdash/` | durante o super avanço |
| `fx-shadow-dash/` | no avanço sombrio |

Os efeitos são desenhados **centralizados** no ponto da ação.

### `personagem/settings.json`

```json
{
  "faces_left": true,
  "scale": 1,
  "pixel": false,
  "outline": false,
  "glow": false,
  "fps": { "run": 14, "attack": 20 },
  "loop": { "death": false }
}
```

- `faces_left`: `true` quando os quadros olham para a esquerda.
- `scale`: 1 = o desenho do `idle` com cerca de 84 px de altura numa tela de 1280 px. `ref_height` troca essa referência por uma altura fixa em px.
- `fps`: velocidade de cada animação, pelo nome da pasta.
- `loop`: força uma animação a tocar uma vez (`false`) ou em loop (`true`).
- `files`: a lista exata de quadros de uma animação. `folders`: uma pasta inteira para uma animação, com os quadros na ordem dos nomes (o site usa `"sit": "outros/039.Sit"`, `"wake": "outros/043.Get Off"` e `"fx-double-jump": "outros/100.Double Jump Wings 2"`, da pasta `outros/`).
- Quadros com a moldura vermelha de guia de quem recortou os sprites (como os da pasta `outros/`) podem ficar como estão: ao carregar, o site apaga as linhas retas de vermelho puro que atravessam meio quadro ou mais. O arquivo não muda.
- `pixel`: `true` para pixel art. `outline`: `true` desenha a linha de tinta do site em volta. `glow`: `true` acende um brilho de lanterna perto do personagem.
- O arquivo precisa conter só o JSON. Se estiver quebrado, o Guia → Pasta recursos mostra a linha do erro.

Os arquivos antigos `personagem.png` e `personagem.json` **não são mais lidos**.

## 3. Inimigos — `recursos/inimigos/`

Há dois jeitos, e eles podem ser usados juntos.

### A) Seus inimigos, descritos em `inimigos/inimigos.json`

1. Cada inimigo numa pasta, com uma subpasta por animação, com os nomes que você quiser:

   ```
   recursos/inimigos/
     Minha Criatura/
       Walk/    qualquer-nome-0001.png  qualquer-nome-0002.png …
       Turn/    …
       Death/   …
     inimigos.json
   ```

   Os quadros podem ter **qualquer nome**: o site usa a ordem numérica dos nomes (2 vem antes de 10), lida no índice `recursos/indice.json`, que o GitHub gera sozinho a cada envio.
2. No `inimigos/inimigos.json`, descreva cada inimigo: pasta, áreas em que aparece, comportamento e animações.

```json
{
  "substituir_originais": true,
  "inimigos": [
    {
      "nome": "Minha Criatura",
      "pasta": "Minha Criatura",
      "comportamento": "andar",
      "regioes": { "humanas": 2, "linguagens": 1 },
      "animacoes": { "andar": "Walk", "virar": "Turn", "morrer": "Death" },
      "vida": 3,
      "velocidade": 1,
      "tamanho": 1,
      "olha_esquerda": true,
      "fps": 12
    },
    {
      "nome": "Voador Atirador",
      "pasta": "Outra Pasta",
      "comportamento": "atirar",
      "regioes": { "ninho": 2 },
      "animacoes": { "andar": "Fly", "atacar": "Fire", "morrer": "Death", "projetil": "Bullet" },
      "altura_voo": 200,
      "recarga": 2.5,
      "olha_esquerda": true
    }
  ]
}
```

**Campos de cada inimigo:**

| Campo | O que é | Padrão |
|---|---|---|
| `nome` | nome que aparece no Guia → Pasta recursos | a pasta |
| `pasta` | pasta dentro de `recursos/inimigos/` | obrigatório |
| `comportamento` | um da tabela abaixo | `andar` |
| `regioes` | área (ou tema) → quantidade (até 12 por área) | obrigatório |
| `animacoes` | papel → subpasta (veja abaixo) | precisa de `andar` ou `parado` |
| `vida` | golpes para derrotar | 3 |
| `velocidade` | 1 = normal; 2 = o dobro | 1 |
| `tamanho` | multiplicador de tamanho | 1 |
| `olha_esquerda` | `true` se os quadros olham para a esquerda. Se algumas animações olham para um lado e outras para o outro, use um objeto por papel: `{ "padrao": true, "atacar": false }` | `false` |
| `fps` | velocidade das animações (número ou `{ "andar": 12, "morrer": 10 }`) | 10 |
| `dano` | `false` = não machuca ao encostar | `true` |
| `altura_voo` | altura em px dos voadores acima do chão | 170 |
| `recarga` | segundos entre tiros (`atirar`) | 2.2 |
| `alcance` | distância (px) em que ele percebe o jogador; precisa também ter linha de visão | depende do comportamento (veja abaixo) |
| `disparo` | em que ponto da animação `atacar` o tiro sai (0 = no começo, 0.5 = no meio) | 0 |
| `vel_projetil` | multiplicador da velocidade do tiro | 1 |
| `projetil_olha_esquerda` | `true` se os quadros do projétil apontam para a esquerda (o projétil voa de ponta, girado na direção do voo) | `false` |
| `projetil_gira` | `true` para projéteis que giram no ar (uma picareta, por exemplo) | `false` |
| `projetil_ponta` | `true` para tiros compridos, como uma lança: a ponta é o que acerta o jogador e crava na parede (com o papel `projetil_crava`) | `false` |
| `caixa` | o corpo que encosta e leva golpe, em frações do quadro de `andar`: `{ "largura": 0.32, "altura": 0.5, "x": -0.07, "y": -0.08 }` (`x` para a frente, `y` para baixo). Use quando o quadro tem uma arma comprida que não deve contar (o Lance Sentry) | 80% do quadro |
| `projetil_tipo` | `reto`, `acido` (bola de ácido desenhada), `arco` (cai em arco até o jogador), `esporo` (flutua atrás do jogador e estoura) | `reto` |
| `projeteis` | quantos tiros saem de uma vez, abertos em leque | 1 |
| `cor_projetil` / `cor_laser` | cor da bola de ácido / do raio (ex.: `"#ff9a3c"`) | do tema |
| `repetir` | quais animações repetem em vez de parar no último quadro: `{ "atacar": true }` | só `andar`, `parado`, `correr`, `fugir`, `dormir`, `fechado`, `escondido`, `trabalhar` |
| `escudo` | `true`: golpes de espada pela frente batem no escudo (magia passa) | `false` |
| `pesado` | `true` no `guarda`: combo de dois cortes, salto de ataque, golpe para cima e não é empurrado | `false` |
| `imune` | `"golpe"`: só magia fere (o Crystal Crawler) | — |
| `ate_parede` | `true` no `investir`: corre em linha reta até bater (Husk Hornhead) | `false` |
| `velocidade_investida` | multiplicador da corrida ou do mergulho | 1 |
| `curva` | `true` no `mergulhar`: o rasante é em curva (Mantis Youth) | `false` |
| `fica` | `true` no `mergulhar`: paira no lugar e só dispara quando o jogador entra no alcance (Squit) | `false` |
| `direto` | `true` no `perseguir`: voa reto para o jogador, sem susto (Aspid Hatchling) | `false` |
| `recua` | `true` no `atirar` de chão: se afasta (ou esquiva) quando o jogador chega perto | `false` |
| `trabalha` | `true` no `atirar`: enquanto não vê ninguém, fica na animação `trabalhar` (o minerador cavando) | `false` |
| `filhote` | no `mae`: a pasta do inimigo que ele solta (precisa estar na lista) | — |
| `voz` | voz sintetizada: `inseto`, `casca`, `guarda`, `voador`, `louva`, `musgo`, `terra`, `cogumelo`, `cristal`, `baldur`, `agua` | pelo nome |
| `substituir` | `true` tira as criaturas desenhadas das áreas em que este inimigo aparece | `substituir_originais` |

**Onde aparece (`regioes`):** aceita três jeitos, que podem ser misturados:

- o **id da área** em `conteudo/portfolio.json`: `inicio`, `humanas`, `matematica`, `linguagens`, `natureza`, `tecnico`, `trajetoria`, `sobre`;
- o **nome do tema**: `cinzaraiz`, `galerias`, `sendas`, `brejo`, `cidadela`, `minas`, `ninho`, `fosso` (vale para todas as áreas com esse tema);
- o **número da seção** no mapa (1 = início).

O comportamento `teto` só funciona em temas com teto (todos menos `cinzaraiz`).

**Comportamentos** (escritos a partir da descrição de cada criatura):

| Nome | Movimento | Exemplo | `alcance` padrão |
|---|---|---|---|
| `andar` | rasteja de um lado para o outro e vira nas paredes e beiradas; não persegue | Crawlid, Durandoo | não reage |
| `vagar` | vagueia devagar, com paradas; ao ver o jogador, ergue os braços (`preparar`) e vai até ele desajeitado (`atacar` em laço) | Husk Dandy | 420 |
| `investir` | patrulha; com o jogador na mesma linha, prepara e dispara correndo (`ate_parede`: só para ao bater) | Mosskin, Husk Hornhead | 440 |
| `guarda` | escudo na frente (`escudo`); estocada rápida e salto para trás (`esquivar`); com `pesado`: combo de dois cortes (`atacar` + `atacar2`), salto de ataque e golpe para cima (`…_cima`); `defender`/`defender_cima` tocam quando o golpe bate no escudo | Husk Sentry, Great Husk Sentry | 520 |
| `duelista` | corre até o jogador, corta na horizontal, recua para manter distância, salta e corta do alto; golpe para cima se ele estiver em cima | Mantis Warrior | 560 |
| `emboscar` | fica escondido no chão (`escondido`, ou o 1º quadro de `surgir`); quando o jogador chega, surge, corre em linha reta e se enterra de novo (`sumir`); com `fugir`, o bichinho de dentro foge ao morrer | Dirtcaver, Moss Charger | 300 |
| `saltitar` | dorme (`dormir`) até ver o jogador (`acordar`); anda em pulinhos e, perto, rola para a frente (`atacar`) | Shrumal Warrior | 420 |
| `perseguir` | voa perto de casa; ao ver o jogador, grita (`alerta`) e persegue sem parar (com `atacar`, dá um bote) | Vengefly, Aspid Hatchling | 540 |
| `quicar` | voa em diagonal e quica nas paredes, no teto e no chão, sem ligar para o jogador | Gruzzer | não reage |
| `mergulhar` | paira, trava a mira (`preparar`) e dispara contra o ponto onde o jogador estava; depois volta a subir | Squit, Mantis Youth | 520 |
| `teto` | pendurado no teto (num fio, se o teto for alto); quando o jogador passa embaixo, guincha, despenca e, com `explodir`, explode ao bater | Belfly | 170 |
| `aranha` | pendurada no teto; desce pelo fio (`descer`) e corre muito rápido no chão, com saltos curtos | Little Weaver | 320 |
| `atirar` | mantém distância e atira (no chão; com `altura_voo`, voando) | Aspid Hunter, Husk Miner, Lance Sentry (a lança voa de ponta e crava na parede) | 560 |
| `mae` | flutua devagar soltando filhotes (`filhote`); ao morrer, estoura (`explodir`) e solta mais dois | Aspid Mother | 560 |
| `rastejar` | anda no chão ou no teto e solta um raio para o lado das costas | Crystal Crawler | — |
| `laser` | anda devagar; ao ver o jogador, para, mira (um fio de aviso) e solta um raio pela cabeça | Crystallised Husk | 640 |
| `concha` | fecha a concha quando o jogador chega perto (`fechar`, `fechado`: nada fere); de longe, abre (`abrir`) e cospe filhotes que rolam ou ácido | Elder Baldur | 720 |
| `ogro` | dorme até ver o jogador; cospe ácido em arco de longe e bate a cabeça no chão de perto (`preparar2`, `atacar2`, `recuperar2`) | Shrumal Ogre | 620 |
| `esporo` | fixo no chão; acorda e solta esporos que flutuam atrás do jogador e estouram | Sporg | 520 |
| `nuvem` | flutua devagar; perto do jogador, infla e solta uma nuvem tóxica em volta (`nuvem`: a animação da nuvem) | Fungoon | 200 |
| `flutuar` | só flutua para cima e para baixo | Uoma | não reage |
| `conjurar` | fica no lugar; ao ver o jogador, some (`sumir`) e reaparece perto dele (`surgir`), prepara (`preparar`) e conjura (`atacar`) um orbe que persegue devagar (use `"projetil_tipo": "esporo"`; o orbe quebra com a espada) | Soul Twister | 640 |
| `pular` | anda pulando; quando vê o jogador, pula na direção dele | — | 340 |
| `parado` | fica no lugar, vira para quem chega perto e, com `atacar`, golpeia | — | 260 |
| `voar` | voa de um lado para o outro, oscilando | — | não reage |

Os inimigos só percebem o jogador com linha de visão (paredes escondem). No modo Passeio eles reagem ao personagem que caminha, mas não machucam.

**Papéis das animações** (`animacoes`):

| Papel | Quando toca |
|---|---|
| `andar` | movimento normal (para voadores, o voo) |
| `parado` | comportamento `parado`, mirando, ou no lugar de `andar` se ela faltar |
| `virar` | uma vez, quando muda de direção |
| `alerta` | uma vez, quando percebe o jogador pela primeira vez (opcional) |
| `preparar` | uma vez, antes do ataque: o "aviso" de que vai atacar (opcional) |
| `atacar` | no ataque: investida, tiro ou bote |
| `recuperar` | uma vez, depois do ataque (opcional) |
| `morrer` | uma vez, ao ser derrotado; o corpo cai e fica no chão alguns segundos (volta em 22 s, fora da tela) |
| `morrer_ar` | enquanto o corpo ainda está no ar (depois toca `morrer`, já no chão) |
| `projetil` / `projetil_fim` | o tiro e o fim do tiro (quebrar, estourar, cair) |
| `projetil_crava` | o tiro que bateu na parede ou no chão e ficou cravado um instante (a lança do Lance Sentry) |
| `correr`, `pular`, `esquivar` | correr longe do jogador, saltar, pular para trás |
| `defender`, `defender_cima` | o golpe bateu no escudo (na frente / em cima) |
| `preparar2`, `atacar2`, `recuperar2` | o segundo ataque (combo, cabeçada no chão) |
| `preparar_cima`, `atacar_cima`, `recuperar_cima` | o ataque para cima |
| `escondido`, `surgir`, `sumir`, `fugir` | emboscada: enterrado, saindo da terra, voltando para a terra, fugindo ao morrer |
| `dormir`, `acordar`, `trabalhar` | antes de ver o jogador |
| `fechar`, `fechado`, `abrir` | a concha do `concha` |
| `descer` | a aranha descendo pelo fio |
| `explodir` | a explosão (Belfly) ou o estouro (Aspid Mother) |
| `ferido` | um instante, quando leva um golpe |
| `nuvem` | a nuvem do `nuvem` |

Um papel pode juntar duas pastas em sequência: `"atacar": ["Attack (Part 1)", "Attack (Part 2)"]`.

- O tamanho na tela usa a **mesma escala de pixels do seu personagem**: se os quadros vieram do mesmo jogo, as proporções entre personagem e inimigos ficam certas. Use `tamanho` só para ajustar.
- Os quadros são alinhados pelos pés (voadores: pelo centro).
- O Guia → Pasta recursos mostra cada inimigo com ✓ (onde foi colocado e quantos quadros cada animação tem) ou ✕ (pasta, subpasta, área ou comportamento errados).

### B) Trocar o desenho das criaturas originais do site

Uma imagem por criatura, com uma linha só de quadros quadrados (o lado do quadro é a altura da imagem):

| Arquivo | Criatura original |
|---|---|
| `besouro.png` | rastejante que patrulha o chão |
| `mosca.png` | voadora que persegue |
| `saltador.png` | pula enquanto anda (tema brejo) |
| `aranha.png` | patrulha rápida (tema ninho) |
| `sentinela.png` | alta, anda devagar (tema cidadela) |
| `pendente.png` | desce do teto (tema ninho) |
| `agua-viva.png` | flutua (tema fosso) |

Opcional: `nome.json` ao lado (ex.: `mosca.json`) com `{ "quadro": [40, 40], "quadros": 2, "fps": 14, "tamanho": 0.9, "olha_esquerda": false }`.

### O índice `recursos/indice.json`

- É **gerado sozinho pelo GitHub** a cada envio que muda algo em `recursos/` (aba **Actions** → "Índice de recursos"). Ele cria um commit "Atualiza recursos/indice.json": antes do próximo envio, faça `git pull`.
- Para gerar no seu computador: `python ferramentas/gerar-indice.py`.
- Não edite à mão. Sem o índice, o site só encontra quadros numerados `1.png`, `2.png`…

## 4. Fundos das áreas — `recursos/fundos/`

O site procura primeiro pelo **id da área** e depois pelo **nome do tema** dela:

| Arquivo | Vale para |
|---|---|
| `inicio`, `humanas`, `matematica`, `linguagens`, `natureza`, `tecnico`, `sobre` | só aquela área (ids de `conteudo/portfolio.json`) |
| `cinzaraiz`, `galerias`, `sendas`, `brejo`, `cidadela`, `minas`, `ninho`, `fosso` | todas as áreas com aquele tema |

- Formatos: `.jpg` `.png` `.webp`.
- Tamanho sugerido: **2400 × 1400 px** (paisagem).
- Vai para o **fundo** (o plano mais distante) de todas as salas da área, visto pelas aberturas da rocha. A rocha, o chão e as plataformas continuam no lugar.

**Opcional:** `ajustes.json`:

```json
{ "cidadela": { "modo": "sobrepor", "opacidade": 0.6, "encaixe": "cobrir", "sujeira": true } }
```

- `modo`: `substituir` (padrão) troca o fundo pintado; `sobrepor` mistura por cima.
- `encaixe`: `cobrir` (padrão) ou `conter`.
- `sujeira`: `false` tira o grão de papel velho por cima.

### Bancos

Os bancos também moram em `fundos/` (`.webp` ou `.png`). Há um na vila, um na **antessala** de cada Guardião (a sala com banco logo antes da arena) e um no salão da Trajetória. Sentar (**▲** ou **E** perto dele) enche a vida e marca o banco: quem cai desperta sentado no último banco. Durante uma luta, o banco que vale é o da antessala, antes da entrada da arena.

| Arquivo | Onde |
|---|---|
| `Town_bench` | vila e Trajetória |
| `Mantis_bench` | Humanas |
| `Pay_bench0012` | Matemática e Técnico |
| `Salubra_bench` | Linguagens |
| `Unn_bench` | Natureza |

Sem a imagem, o banco é desenhado a tinta. A escala é a mesma dos personagens (a dos quadros do seu personagem).

## 5. Efeitos sonoros — `recursos/sons/`

**Nomes curtos** (valem primeiro, se existirem):

| Arquivo | Quando toca |
|---|---|
| `pulo` | ao sair do chão |
| `salto-duplo` | ao bater as asas no ar |
| `pouso` | ao tocar o chão |
| `passo` | a cada passo correndo |
| `golpe` | ao atacar |
| `acerto` | quando o golpe acerta |
| `dano` | quando o personagem é atingido |
| `coleta` | ao pegar um fragmento de luz |
| `avanco` | no avanço rápido |
| `morte` | ao perder ou cair no Fosso |
| `inimigo-morre` | quando uma criatura é derrotada |

**Pacote do personagem:** sem os nomes curtos, o site reconhece estes arquivos em qualquer subpasta de `sons/` (por exemplo `sons/personagem/`):

| Arquivo | Quando toca |
|---|---|
| `hero_jump` | pulo |
| `hero_wings` | salto duplo |
| `hero_land_soft` / `hero_land_hard` | pouso / pouso depois de uma queda longa |
| `hero_dash` / `hero_shade_dash_1` | avanço / avanço com o passo de névoa |
| `hero_damage` | dano |
| `hero_death_v2` | morte |
| `hero_wall_jump` | salto na parede |
| `hero_fireball`, `hero_scream_spell` | faísca, clarão |
| `hero_quake_spell_dash`, `hero_quake_spell_impact` | queda e o impacto dela |
| `hero_super_dash_charge`, `hero_super_dash_burst`, `hero_super_dash_loop` | corrida de cristal |
| `hero_parry` | golpe que bate num escudo, numa concha ou num cristal |
| `hero_unsheath` | ao entrar no modo Jogo |
| `hero_run_footsteps_stone` / `_grass` / `_metal` | passos correndo, em laço (grama em Natureza e Trajetória, metal no Técnico) |
| `hero_wall_slide`, `hero_falling` | deslizar na parede, queda longa (em laço) |

Para usar outro arquivo num evento, crie `sons/sons.json`: `{ "pulo": "personagem/hero_jump.wav", "loop_passos": "personagem/hero_walk_footsteps_stone.wav" }`. Os nomes dos eventos estão na tabela acima e no Guia → Pasta recursos.

**Vozes das criaturas:** são sintetizadas (susto, ataque, tiro, raio, dano, morte, explosão…), com a voz escolhida pelo nome do inimigo ou pelo campo `voz`. Para trocar por arquivos: `sons/inimigos/<pasta do inimigo>/<evento>.wav`, com o evento entre `alerta`, `ataque`, `tiro`, `laser`, `dano`, `bloqueio`, `morte`, `explosao`, `surgir`, `sumir`, `pulo`, `pouso`, `passo`, `asa`, `nuvem`, `esporo`, `pancada`.

Os sons do cenário (vasos e caixas quebrando, lanternas, folhas, borboletas) também são sintetizados.

### Sons dos Guardiões, moradores, larvas e alguns inimigos — `sons/outro/`

Os arquivos que você colocou em `sons/outro/` (em subpastas como `Mantis Enemies/`, `Soul Master/`, `Grimm/`, `Hornet/`, `Elderbug/`, `Iselda/`, `Sly/`, `Grubs/`, `Moss Enemies/`, `UI/`) já estão ligados aos momentos do jogo, pelo nome do arquivo (em qualquer subpasta de `sons/`). Cada momento tem uma lista de arquivos e toca um deles, sorteado. Eles só são lidos quando a criatura está por perto (são `.wav` grandes); antes disso, e sem eles, a voz sintetizada toca no lugar.

| Quem (a pasta da ficha) | Momentos e arquivos |
|---|---|
| `Mantis Lords` (Humanas) | portão `mantis_lords_gate_close` (e `Mantis_Lords_Door_close` ao abrir), saltos `mantis_lord_jump_off_*` e `mantis_lord_misc_jump_*`, chegadas `mantis_lord_land_*`, investida `mantis_lord_horizontal_dash`, subida `mantis_lord_whoosh_to_above`, queda `mantis_lord_down_slash` e `_impact`, foice `mantis_heavy_flyer_projectile_throw`, lança `mantis_sword`, morte `Mantis_Lord_death_01…03` |
| `Soul Master` (Matemática) | raiva `Soul_Master_Angry_01…07`, conjurar `Soul_Master_Cast_01…04`, orbes `mage_lord_summon_projectiles` e `mage_lord_projectile_impact`, aparecer `mage_lord_onscreen_appear`, investida `mage_lord_dash`, queda `mage_lord_strike_prepare` e `_impact`, tonto `Soul_Master_Stun`, queda final `Soul_Master_First_Death_Hit` e `mage_lord_glass_floor_break` |
| `Troupe Master Grimm` (Linguagens, e o morador antes da arena) | grito `grimm_scream`, sumir e surgir `grimm_teleport_out` / `_in`, golpes `Grimm_attack_*`, morcegos `grimm_fireball_cast`, capa `grimm_cape_open_for_cast`, espinhos `grimm_spikes_pt_2_shoot_up` e `_pt_3_shrivel_back`, balão `grimm_balloon_shooting_fireballs_loop`, fim `grimm_explode_into_bats` e `Grimm_long_defeat_03`; como morador: falas `Grimm_talk_*`, estalo `Grimm_click`, despedida `Grimm_parting_voice`, `Grimm_appear` |
| `Hornet` (Técnico) | floreio `Hornet_Fight_Flourish_02`, gritos `Hornet_Fight_Yell_03…09` e `Hornet_Fight_Laugh_*`, pulo `hornet_jump` / `hornet_small_jump`, pouso `hornet_ground_land`, investida `hornet_dash`, agulha `hornet_needle_throw` / `_thow` e `hornet_needle_catch`, esfera `hornet_cast_multiple_attack`, guarda `hornet_parry_prepare` e `hornet_parry`, farpas `hornet_needle_thow_spin`, tonta `Hornet_Fight_Stun_*`, queda `Hornet_Fight_Death_01` |
| `Elderbug` (Ancião), `Iselda` (Cartógrafa), `Sly` (Velho Mestre) | uma voz a cada fala: `Elderbug_01…05` (a primeira conversa começa com `Elderbug_first_call`; a flor, `Elderbug_flower`), `Iselda_Shop_talk_*`, `Sly_talk*`; o Mestre geme caído (`sly_groan_01`), acorda (`Sly_wake_01`, `Sly_wake_talk`) e se curva (`Sly_bow`) |
| `Grub` (larvas) | choro no pote `Grub_sad_idle_*` e `grub_sad_*`, libertada `grub_free_1` / `_2`, aceno na vila `Grub_wave*`, fala `grub_idle_*` |
| `Mosskin`, `Moss Charger`, `Mantis Youth`, `Mantis Warrior`, `Soul Twister` (inimigos) | ataque e morte `Mosskin_attack_*` / `_death_*`; `moss_charger_emerge`, `_charging`, `_return`, `_leafy_explode`; `mantis_flyer_child_awake` / `_charge`; `mantis_heavy_attack*`, `mantis_steps_back`, `mantis_sword`; `mage_lord_onscreen_appear`, `mage_lord_projectile_shoot` / `_charge` |
| `UI` (interface) | banco `ui_save-resources`, mapa grande `ui_map_update`, menu do início `ui_change_selection` (passar o mouse) e `ui_button_confirm` (escolher) |

Para trocar um momento, use `sons/sons.json` com a chave `"Pasta:momento"` e uma lista de arquivos (caminho a partir de `sons/`); `null` deixa o momento em silêncio:

```json
{ "Hornet:grito": ["outro/Hornet/Hornet_Fight_Yell_05.wav"], "Grub:choro": null }
```

Os nomes dos momentos estão em `SONS_DONO`, no fim de `js/05b-sons.js`.

### Sons da abertura

A abertura usa a música `musicas/02 Enter Hallownest` e estes arquivos (todos opcionais; sem eles, ela usa só os sons sintetizados): `mantis_lords_gate_lower_loop` e `mantis_lords_gate_close` (correntes e o baque do livro), `hero_shade_dash_charge_pt_1`, `mage_lord_projectile_charge`, `hero_nail_art_charge_initiate`, `_loop` e `_complete`, `hero_super_dash_charge` (a luz crescendo), `mage_lord_glass_floor_break`, `hero_void_quake_impact` e `hero_fury_charm_burst` (o estouro), `mantis_lord_whoosh_to_above`, `hero_shade_dash_1` e `hero_dash` (as páginas voando), `hero_dream_nail_slash` e `ui_save-resources` (as marcas do selo) e `hero_quake_spell_impact` (o título). Eles ficam nos caminhos de hoje (`sons/outro/…` e `sons/personagem/…`): se mudar um de lugar, a abertura deixa de tocá-lo.

- Formatos: `.ogg` `.mp3` `.wav`.
- Corte o silêncio do começo. `passo` e `golpe` tocam muito: deixe-os com menos de 0,3 s.

## 6. Músicas — `recursos/musicas/`

Com o índice, **toda faixa da pasta entra na lista do player**, com qualquer nome (o número do começo do nome sai do título). Cada uma só baixa quando vai tocar.

Cada área toca uma faixa, escolhida nesta ordem:

1. o arquivo com o id da área (`humanas.mp3`) ou com o nome do tema (`cidadela.mp3`);
2. o que estiver em `musicas/musicas.json`;
3. a faixa de nome parecido com esta tabela:

| Área | Faixa |
|---|---|
| `inicio` | Dirtmouth |
| `humanas` | City of Tears |
| `matematica` | Crystal Peak |
| `linguagens` | Forgotten Crossroads |
| `natureza` | Greenpath |
| `tecnico` | Deepnest |
| `trajetoria` | Fungal Wastes |
| `sobre` | Fog Canyon |

No modo Jogo, a música sempre acompanha a área. Lutas com criaturas comuns não trocam a faixa: só a luta com um Guardião troca (para a faixa do campo `musica` do `Bosses/chefes.json`), e no fim a faixa da área volta de onde parou. Nas salas secretas toca "Dream". Toda troca é cruzada, sem corte: a faixa que sai desce enquanto a outra sobe (3 s entre áreas, 1,8 s ao entrar na luta), e tocar, pausar ou escolher outra faixa no player também sobe e desce o volume em vez de cortar. No Passeio, a música é uma playlist: toca em sequência e não troca sozinha (a não ser que o alfinete "acompanhar área" do player esteja ligado).

**Opcional:** `musicas.json` para escolher as faixas (pelo nome do arquivo, sem extensão, ou pelo título):

```json
{
  "areas": { "humanas": "16 City of Tears", "sobre": "43 Dream" },
  "segredo": "44 Dream (Cello)"
}
```

**Capas:** as imagens de `musicas/` (`.jpg`, `.png` ou `.webp`) viram as capas do player. Uma imagem com o mesmo nome da faixa (`09 Greenpath.jpg`) vai para ela. O arquivo opcional `capas.json` escolhe à mão: a chave é o começo do nome da faixa (vale para todas que começam assim) e `padrao` lista as imagens que se revezam nas outras faixas (sem ele, todas as imagens se revezam):

```json
{ "padrao": ["1.jpg", "2.jpg", "3.jpg", "4.jpg"], "Greenpath": "5.jpg" }
```

Tamanho bom para capa: quadrada, entre 300 e 800 px (imagens maiores também funcionam, só demoram mais para carregar).

**Opcional:** `titulos.json` para os nomes que aparecem no player:

```json
{ "humanas": "Tema da Cidadela", "03 Dirtmouth": "A vila" }
```

- Formatos: `.mp3` `.ogg` `.m4a`.
- Para repetir sem emenda, exporte cortado no ponto de loop.
- A abertura toca `02 Enter Hallownest`. Para trocar, escreva o nome do arquivo em `"abertura": { "musica": "43 Dream" }` no `conteudo/portfolio.json`.

## 7. HUD — `recursos/hud/`

O medidor de luz e as máscaras de vida do modo Jogo. Tudo opcional: sem estes arquivos, o HUD desenha o medidor e as gotas de vida a tinta.

| Arquivo | O que é |
|---|---|
| `hud/alma.png` | o medidor de luz das magias: escurecido quando vazio, ele se enche de baixo para cima com a luz. Uma imagem redonda com fundo transparente (o site acha o círculo sozinho) |
| `hud/mascara/cheia/1.png` | a máscara cheia, parada (sem ela, vale o 1º quadro de `brilho`) |
| `hud/mascara/brilho/1.png, 2.png…` | o brilho que passa pelas máscaras de vez em quando |
| `hud/mascara/cura/1.png, 2.png…` | a máscara se refazendo na cura |
| `hud/mascara/vazia/1.png` | a máscara vazia |
| `hud/mascara/quebrar/1.png, 2.png…` | a máscara quebrando quando o viajante leva dano (termina vazia) |

- Formatos: `.png` `.webp`, com fundo transparente.
- Todos os quadros na **mesma escala**, com a máscara **no meio da imagem**: o site desenha cada quadro centrado no lugar da máscara. Quadros maiores (como os de `quebrar`, com os cacos caindo) só precisam de mais espaço transparente em volta.
- O tamanho na tela sai da altura do quadro de referência (`cheia`, ou o 1º de `brilho`, ou `vazia`).
- Os quadros que estão aqui foram recortados da folha `fundos/PC _ Computer - Hollow Knight - UI - Masks.png`, e `alma.png` é uma cópia de `fundos/Soul_Meter.png`. As imagens originais continuam em `fundos/`.

## 8. Chefes (Guardiões) — `recursos/Bosses/`

Cada matéria termina numa **arena fechada**, depois da câmara do 2º trimestre e de uma **antessala com banco**. No modo Jogo, ao entrar na arena, o portão de trás desce e o Guardião aparece; o portão do outro lado só sobe quando ele cai. A câmera fica presa na arena (tudo cabe na tela) e o minimapa some durante a luta. Quem cai na luta desperta no banco da antessala, antes da entrada, e o Guardião volta ao começo. Vencer libera os poderes da matéria (o campo `jogo.poder_recompensa` em `conteudo/portfolio.json`) e abre o caminho para a terra seguinte. No Passeio nada trava: o Guardião aparece calmo na arena.

Uma pasta por chefe (uma subpasta por animação, quadros `1.png`, `2.png`…), descrita em `Bosses/chefes.json`:

```json
{
  "chefes": [
    {
      "area": "humanas",
      "pasta": "Mantis Lords",
      "nome": "Os Guardiões das Eras",
      "subtitulo": "Guardiões de Humanas",
      "luta": "tribunal",
      "vida": 10,
      "musica": "29 Mantis Lords",
      "olha_esquerda": false,
      "animacoes": { "trono": "Throne Idle", "investida": "Dash", "…": "…" },
      "fps": { "padrao": 14, "investida": 18 },
      "repetir": { "trono": true, "investida": true }
    }
  ]
}
```

| Campo | O que faz |
|---|---|
| `area` | o id da matéria (`humanas`, `matematica`, `linguagens`, `natureza`, `tecnico`) |
| `pasta` | a pasta dentro de `Bosses/` |
| `nome`, `subtitulo` | o nome grande que aparece no começo da luta e o texto pequeno em cima dele |
| `luta` | o jeito de lutar (abaixo). Cada um usa os seus papéis de animação |
| `vida` | quantos golpes de espada ele aguenta (a magia tira 2). No `tribunal`, `vida` é do primeiro juiz e `vida_fase2` de cada um dos outros dois |
| `musica` | a faixa de `musicas/` que toca durante a luta (nome do arquivo, sem a extensão) |
| `olha_esquerda` | `true` se os quadros desenham o chefe virado para a esquerda |
| `animacoes` | papel → subpasta (ou lista de subpastas tocadas em sequência). Começando por `inimigos/`, `Bosses/` ou `NPCs/`, vale o caminho a partir de `recursos/` (o Guardião do Número usa os orbes do Soul Twister assim) |
| `fps`, `repetir` | quadros por segundo e quais papéis tocam em laço (`padrao` vale para os outros) |
| `escala` | aumenta ou diminui o desenho (`1` = a mesma escala do personagem; os Guardiões das Eras usam `1.35` e a Guardiã da Seiva, `2`) |
| `viradas` | papéis cujos quadros olham para o lado contrário dos outros (nos Guardiões das Eras, os da parede: a parede fica à direita no desenho) |
| `ancora` | papel → `[x, y]`, de 0 a 1: o ponto do quadro que fica parado no lugar do chefe (nos da parede, o lado da parede: `[0.93, 0.52]`). Sem ele, vale o meio do quadro |
| `velocidade` | o ritmo da luta inteira: animações, pausas entre os golpes, movimentos e tiros (`1` = normal, `1.3` = 30% mais rápida; os Guardiões das Eras usam `1.3`) |
| `branco` | uma cor (`"#8c99bd"`) para as placas brancas chapadas do corpo; a máscara (branco pequeno e quase redondo) continua branca. Os PNGs não mudam: a cor é trocada ao carregar |
| `filhote` | (`ninhada`) a pasta, no `inimigos.json`, do filhote que ela solta |
| `musica_fase2` | a faixa da segunda metade da luta (troca cruzada quando a luta muda de fase). Os Guardiões das Eras usam `"63 Sisters of Battle"` quando os dois descem juntos |

**Lutas** (o roteiro de cada uma está em `js/08c-chefes.js`):

| `luta` | Como é | Papéis principais |
|---|---|---|
| `tribunal` | três juízes num balcão. Um desce e luta sozinho (investida rente ao chão, queda do alto com a lança, foice atirada da parede); caído, os outros dois descem juntos | `trono`, `levantar`, `gesto`, `sair_trono`, `chegar_investida`, `preparar_investida`, `investida`, `fim_investida`, `sair_investida`, `chegar_queda`, `queda`, `pouso_queda`, `sair_queda`, `chegar_parede`, `pronto_parede`, `arremesso`, `sair_parede`, `morte`, `sair_morte`, `ferido_trono`, `gesto_triplo`, `reverencia`, `foice` (a foice girando: os quadros de `Air Projectile`. Enquanto eles forem só o rastro quase transparente, a foice é desenhada a tinta) |
| `arcano` | some e aparece; solta orbes que perseguem, investe na horizontal e cai do alto com uma onda no chão. Na metade da vida fica tonto e volta mais rápido | `parado`, `teleporte`, `conjurar`, `preparar_investida`, `investida`, `preparar_queda`, `queda`, `impacto`, `atordoar`, `atordoado`, `fugir`, `morte_inicio`, `morte_ar`, `morte`, `orbe_surge`, `orbe`, `orbe_fim` |
| `trupe` | some e reaparece em cena: investida do alto e pelo chão, cortes e um golpe para cima que solta chamas, morcegos de fogo e espinhos no chão. A cada terço da vida, o balão de fogo | `parado`, `reverencia`, `rugido`, `surgir`, `sumir`, `preparar_ar`, `ar`, `preparar_chao`, `chao`, `preparar_corte`, `corte`, `fim_corte`, `preparar_gancho`, `gancho`, `fim_gancho`, `preparar_balao`, `balao`, `preparar_magia`, `magia`, `morcego`, `capa`, `espinho_aviso`, `espinho`, `espinho_volta`, `atordoado`, `explodir`, `morcego_voo` |
| `ninhada` | dorme num canto; acordada, investe contra o jogador e quica entre o chão e o teto. Na metade da vida solta filhotes; ao cair, estoura e solta mais | `dormir`, `acordar`, `voar`, `preparar_investida`, `investida`, `fim_investida`, `subir`, `descer`, `fim_pancada`, `cair`, `tremer`, `borbulhar`, `estourar` |
| `agulha` | rápida: investida, agulha que vai e volta presa num fio, salto com investida do alto, esfera de fios. Na metade da vida também se defende (bater nela nessa hora provoca um contra-ataque) e solta farpas que ficam no ar | `parado`, `floreio`, `preparar_pulo`, `pulo`, `pouso`, `pouso_forte`, `preparar_investida`, `investida`, `fim_investida`, `preparar_ar`, `ar`, `preparar_arremesso`, `arremesso`, `fim_arremesso`, `agulha`, `preparar_esfera`, `esfera`, `bola`, `fim_esfera`, `preparar_contra`, `guarda`, `fim_contra`, `preparar_contragolpe`, `contragolpe`, `fim_contragolpe`, `preparar_farpas`, `farpas`, `fim_farpas`, `farpa`, `farpa_quebra`, `atordoada`, `ferida` |

- Os quadros de cada chefe só carregam quando o jogador chega perto da matéria dele (o site abre mais rápido).
- As caixas saem do desenho de cada quadro, então acompanham cada pose. A que leva golpe é o miolo do desenho (a parte cheia do corpo): rastros de investida, arcos de golpe e lâminas finas ficam de fora. A que machuca é o desenho todo menos o que fica atrás do corpo, então o rastro não fere, mas o arco do golpe na frente fere. As criaturas comuns usam o miolo do quadro que está na tela (a não ser que tenham `caixa` no `inimigos.json`).
- Sem `chefes.json`, ou sem os quadros de um chefe, a passagem daquela matéria fica aberta e os poderes dela valem: o jogo nunca trava por falta de arquivo.
- O que já foi vencido fica guardado no navegador. Para recomeçar a jornada, apague os dados do site no navegador.

## 9. NPCs (moradores) — `recursos/NPCs/`

Os moradores que contam a história, descritos em `NPCs/npcs.json`: id, pasta, nome, animações (como nos chefes) e as **falas**. Os lugares de cada um ficam no código (`js/08d-moradores.js`):

| `id` | Quem é | Onde fica | Falas (`falas`) |
|---|---|---|---|
| `anciao` | o Ancião da vila: conta o começo da história e comenta o progresso | na vila | `primeira`, `comeco`, `progresso`, `larvas`, `fim` |
| `cartografa` | a Cartógrafa: completa o mapa grande (tecla **M**) com todas as terras abertas | na vila | `primeira`, `depois` |
| `mestre` | o Velho Mestre: caído no salão de Humanas; acordado, volta para a vila e explica cada poder novo | Humanas, depois a vila | `tonto`, `vila`, `novo` |
| `encenador` | o Guardião das Vozes: aparece antes da arena de Linguagens, faz a reverência e some | câmara de Linguagens | `encontro` |
| `larva` | uma larva presa num pote na gruta de cada matéria. Dois golpes quebram o pote; libertada, vai morar na vila. As cinco juntas dão uma máscara de vida a mais | grutas, depois a vila | `livre`, `casa` |

- As falas aceitam marcadores trocados na hora: `{vencidos}`, `{total}`, `{proxima}`, `{guardiao}`, `{salas}`, `{totalSalas}`, `{larvas}` e `{poder}`.
- Conversa: **▲** ou **E** perto do morador; **▲**, **E**, espaço ou clique passam para a próxima fala.

---

## Testar no computador

O navegador só lê esta pasta com o site num servidor. Na pasta do projeto:

```bash
python -m http.server 8000
```

Depois abra http://localhost:8000. No GitHub Pages funciona direto.
