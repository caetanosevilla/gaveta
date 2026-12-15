# Gaveta

Referências de design guardadas por categoria. Site estático, sem build.

## Adicionar um link pelo site

Clique em **Adicionar link**, preencha e confirme a issue que abre no GitHub. O workflow
`.github/workflows/links.yml` grava a linha em `links.csv`, gera a miniatura, publica e fecha a issue.
Só issues abertas pelo dono do repositório entram sozinhas; as de outras pessoas ficam como sugestão.

Editar `links.csv` direto no GitHub também gera a miniatura que faltar.

## Adicionar um link pelo computador

1. Acrescente uma linha em `links.csv`: `categoria,url,nome,contexto` (entre aspas duplas o campo que tiver vírgula)
2. Rode `npm install` (só na primeira vez) e `npm run update` para gerar as miniaturas que faltam e os arquivos para agentes (usa o Google Chrome instalado)
3. Faça commit de tudo que mudou

Uma categoria nova vira uma aba sozinha. Sem miniatura, o card mostra o nome do link.
Para refazer uma miniatura, apague o `.jpg` e rode o comando de novo. Também dá para
colocar uma imagem sua no lugar, com o mesmo nome de arquivo.

## Usar com agentes

Aponte o agente para um destes endereços:

- https://caetanosevilla.github.io/gaveta/llms.txt: lista em Markdown, por categoria, com o contexto de cada link
- https://caetanosevilla.github.io/gaveta/links.json: os mesmos dados em JSON, com a captura de tela de cada página

Os dois são gerados de `links.csv`. Não edite à mão.

O contexto tem duas partes: o que é e para que serve como referência.

## Rodar no computador

    npm install
    npm run dev

Abra http://localhost:4173

## Créditos

A seleção inicial de links veio do [Re–mind](https://re-mind.danilocampos.cc/), de Danilo Campos.
Fonte: Instrument Sans (SIL Open Font License, em `fonts/OFL.txt`).
