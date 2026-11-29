# Pasta `conteudo/`

Aqui fica o portfólio em si. O site lê [`portfolio.json`](portfolio.json) e monta tudo a partir dele: a abertura, o início, uma área por matéria (resumida, com o registro completo ao abrir), a lista das atividades, o detalhe de cada atividade, Sobre e Contato.

> Os arquivos do jogo (personagem, inimigos, fontes, sons) ficam em `recursos/`. Os do portfólio (fotos, imagens e arquivos das atividades) ficam aqui.

## O que preencher

Tudo o que está entre colchetes, como `[e-mail]` ou `[ano / semestre]`, aparece destacado no site: é o que ainda falta. As atividades marcadas com `"exemplo": true` são só exemplos de formato e devem ser trocadas pelas reais.

## Uma atividade

```json
{
  "id": "projeto-1",
  "titulo": "Nome da atividade",
  "disciplina": "História",
  "trimestre": 1,
  "tipo": "projeto",
  "data": "",
  "resumo": "Uma frase: aparece na lista da área ao passar o mouse e inteira com o registro aberto.",
  "descricao": "Texto completo.\n\nUma linha em branco separa parágrafos.",
  "imagens": ["conteudo/atividades/projeto-1/capa.webp"],
  "embed": "https://www.canva.com/design/…/view?embed",
  "links": [{ "rotulo": "Ver arquivo", "url": "conteudo/atividades/projeto-1/arquivo.pdf" }],
  "habilidades": ["C3", "H15 – Reconhecer os movimentos sociais…"],
  "tags": ["em grupo"],
  "destaque": true
}
```

- `disciplina`: a matéria dentro da área (História, Química, Probabilidade…). No Técnico, é a **submatéria** (IoT, Banco de Dados…). Pode ser uma lista quando a atividade vale para duas: `["Desenvolvimento de Sistemas", "Programação de Aplicativos"]`.
- `trimestre`: `1`, `2` ou `3`. A lista de cada área se separa por trimestre (um título para cada um) e aparece no detalhe. No modo Jogo, as páginas do 1º trimestre ficam no salão e nas salas em volta dele, as do 2º na câmara e as do 3º na galeria embaixo dela (numa matéria sem 3º trimestre, a galeria fica com o 2º). Sem trimestre, aparece a `data` (`"2025-03"` vira "mar. de 2025").
- `tipo`: `projeto`, `trabalho`, `prova`, `apresentação` ou `outro`.
- `destaque`: aparece primeiro na área, com selo, e em **Destaques**, no menu do início.
- A primeira imagem vira a miniatura da atividade na lista da área (e aparece no detalhe). Sem imagem, a miniatura usa a capa do vídeo do YouTube (se o `embed` for um vídeo) ou o desenho do tipo.
- Imagens também podem ter legenda: `{ "src": "conteudo/…/foto.jpg", "legenda": "…" }`.
- `embed`: o trabalho para ver dentro do site, sem sair da página. Aceita vídeo do YouTube, apresentação do Canva (o endereço de "Incorporar", que termina em `/view?embed`, ou o de visualização), documento ou apresentação do Google Docs, mural do Padlet (`padlet.com/embed/…`) ou um PDF. O detalhe mostra o botão "Assistir aqui" / "Ver a apresentação aqui" / "Ler aqui", e o quadro só carrega quando a pessoa clica. Os links curtos do Canva (`canva.link/…`) não abrem dentro do site: deixe-os em `links`.
- `habilidades`: as competências e habilidades trabalhadas. Começando com o código (`C3`, `H15 – …`), o resumo fechado mostra só os códigos (C3 · H15 · H16) e o texto abre com um clique. Sem código, o resumo diz quantas são.
- `materiais` (lista) e `codigo` (texto, com `\n` nas quebras de linha): para atividades de montagem, como as de Arduino. Aparecem como **Montagem** e **Código** (com o botão Copiar).
- Cada atividade tem endereço próprio, por exemplo `#humanas/projeto-1`. Dá para mandar o link direto.
- Pastas: `conteudo/arquivos/` (o currículo) e `conteudo/atividades/<id>/` (imagens e arquivos de cada atividade). Para imagens grandes, `.webp` ou `.jpg` com até 1600 px de largura deixam o site leve.

## Áreas (matérias)

Cada área tem `id`, `materia`, `titulo_area` (o nome no mapa), `periodo`, `descricao`, `competencias`, `tema` e `atividades`. A ordem do arquivo é a ordem do mapa.

`disciplinas` (opcional) é a lista das matérias dentro da área, na ordem em que aparecem no filtro: acima da lista de atividades, um botão por disciplina mostra só as atividades dela (outro clique volta a todas). No Técnico, use `submaterias` no lugar de `disciplinas`: o filtro e a contagem passam a dizer "submatérias". Uma disciplina que aparece numa atividade e não está na lista entra no fim, sozinha.

Cada área aparece **resumida**: o nome, a primeira frase de `descricao`, a contagem de atividades, competências e destaques, e a lista curta das atividades, separada por trimestre (em cada trimestre, até `site.atividades_visiveis`; as outras aparecem como "+ N atividades"). O botão **Abrir registro** mostra a descrição inteira, as competências e o resumo e a miniatura de cada atividade. Clicar numa atividade abre o detalhe completo. Em Sobre, o primeiro parágrafo aparece e o resto abre com **Ler tudo**. O bloco `jogo` guarda o que o modo Jogo usa (texto de abertura da área, chefe, poder, músicas). `poder_recompensa` diz o que vencer o Guardião da matéria libera: um poder (`"garras"`) ou uma lista (`["faisca", "clarao"]`). Os ids dos poderes: `salto_duplo`, `garras`, `corrida`, `nevoa`, `faisca`, `queda`, `clarao` (`avanco` e `reacender` valem desde o começo). Quem é o Guardião de cada matéria fica em `recursos/Bosses/chefes.json`.

Temas disponíveis: `cinzaraiz`, `galerias`, `sendas`, `brejo`, `cidadela`, `minas`, `ninho`, `fosso`. Duas matérias podem usar o mesmo tema: a cor muda sozinha.

## Trajetória (opcional)

O bloco `trajetoria` cria uma área a mais no mapa, depois das matérias: a estrada dos anos. Tem uma linha do tempo (`anos`), `conquistas` (certificados, prêmios, olimpíadas, cursos) e `habilidades` (técnicas e pessoais). Ela aparece resumida, como as matérias, e o registro completo abre com um clique. Sem o bloco, a área não aparece.

```json
"trajetoria": {
  "titulo_area": "A Estrada dos Anos",
  "tema": "brejo",
  "descricao": "Como foi a caminhada do 1º ao 3º ano.",
  "anos": [{ "ano": "1º ano", "periodo": "2024", "titulo": "O que marcou", "texto": "…" }],
  "conquistas": [{ "titulo": "Olimpíada de Matemática", "tipo": "olimpiada", "data": "2025-08", "descricao": "…", "link": "" }],
  "habilidades": { "tecnicas": ["Python", "Git"], "pessoais": ["Trabalho em equipe"] }
}
```

- `tipo` da conquista: `certificado`, `premio`, `olimpiada`, `curso` ou `outro` (muda o desenho).
- As atividades com `"destaque": true` também aparecem em **Destaques**, no menu do início.

## Perfil e contato

`perfil` tem o nome, o título, o `resumo` e os `links` (GitHub, LinkedIn, currículo, versões antigas do portfólio…), que aparecem em Sobre e contato.

O início é um menu: as matérias, a Trajetória e Sobre e contato, na ordem do mapa. Ao passar o mouse num item, a legenda embaixo diz quantas atividades e quais disciplinas há nele; parada, a legenda mostra o `resumo`. Embaixo ficam Destaques, Mapa (o mapa desenhado; some no celular), Jogar e Rever abertura.

`perfil.contato` tem `cidade`, `email` e `formulario`. Com `formulario` (o endereço de um serviço que recebe formulários, como o Formspree: `https://formspree.io/f/…`), Sobre e contato mostra um formulário com nome, e-mail e mensagem, que envia sem sair da página; aí o e-mail só aparece se estiver preenchido. Sem `formulario`, aparece o e-mail com o botão Copiar.

## Segredos (opcional)

No modo Jogo, cada matéria esconde uma sala secreta atrás de uma parede falsa, com uma relíquia. Para deixar um recado seu em alguma delas, acrescente um bloco `segredos` com a chave da área (`vila` para o porão do início, ou o `id` da matéria):

```json
"segredos": {
  "vila": "Uma curiosidade sobre mim que pouca gente sabe.",
  "tecnico": "O primeiro programa que eu escrevi foi…"
}
```

## Abertura

`abertura.falas` são os três textos da abertura de cinema: o primeiro aparece nas correntes, o segundo quando o medalhão do Atlas vai estourar e o terceiro no selo das matérias. `abertura.mostrar` pode ser `sempre`, `uma_vez_por_sessao` ou `nunca`. `abertura.musica` (opcional) é o nome de uma faixa de `recursos/musicas/` para a abertura (sem ele, `02 Enter Hallownest`).

## Compartilhamento

O título, a descrição e a imagem que aparecem quando alguém compartilha o link (WhatsApp, redes) estão no `<head>` do `index.html`, porque esses serviços não rodam JavaScript. Se mudar o nome do portfólio aqui, mude lá também. A imagem é [`compartilhar.png`](compartilhar.png) (1200 × 630).
