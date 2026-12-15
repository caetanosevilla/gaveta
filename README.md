# Gaveta

Referências de design guardadas por categoria. Site estático, sem build.

## Adicionar um link

1. Acrescente uma linha em `links.csv`: `categoria,url,nome`
2. Rode `npm install` (só na primeira vez) e `npm run thumbs` para gerar só as miniaturas que faltam (usa o Google Chrome instalado)
3. Faça commit de `links.csv` e da nova imagem em `thumbs/`

Uma categoria nova vira uma aba sozinha. Sem miniatura, o card mostra o nome do link.
Para refazer uma miniatura, apague o `.jpg` e rode o comando de novo. Também dá para
colocar uma imagem sua no lugar, com o mesmo nome de arquivo.

## Rodar no computador

    npm install
    npm run dev

Abra http://localhost:4173

## Créditos

A seleção inicial de links veio do [Re–mind](https://re-mind.danilocampos.cc/), de Danilo Campos.
Fonte: Instrument Sans (SIL Open Font License, em `fonts/OFL.txt`).
