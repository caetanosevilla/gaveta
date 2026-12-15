// Gera llms.txt e links.json a partir de links.csv, para uso por agentes.
import { readFile, writeFile } from 'node:fs/promises';
import { parseLinks } from '../links.js';

const SITE = 'https://caetanosevilla.github.io/gaveta/';
const root = new URL('../', import.meta.url);
const raw = await readFile(new URL('links.csv', root), 'utf8');
const links = parseLinks(raw);
const rows = raw.trim().split(/\r?\n/).length - 1;
if (rows !== links.length) throw new Error(`${rows - links.length} linha(s) inválida(s) em links.csv`);

const cats = [...new Set(links.map(l => l.category))];
await writeFile(new URL('llms.txt', root), `# Gaveta

> Base de referências de design com ${links.length} links em ${cats.length} categorias. Cada link traz um contexto: o que é e para que serve como referência.

Como usar: escolha pelo contexto, depois abra o link para confirmar, porque os sites mudam. O contexto é um resumo, não uma fonte para citação. A mesma base em JSON, com a captura de tela de cada página quando existe: ${SITE}links.json

${cats.map(c => `## ${c}\n\n${links.filter(l => l.category === c).map(l => `- [${l.name}](${l.url}): ${l.context || 'Sem contexto.'}`).join('\n')}`).join('\n\n')}
`);

const out = [];
for (const l of links) {
  const shot = await readFile(new URL(l.thumb, root)).then(() => SITE + l.thumb, () => null);
  out.push({ nome: l.name, url: l.url, categoria: l.category, contexto: l.context, captura: shot });
}
await writeFile(new URL('links.json', root), JSON.stringify(out, null, 2) + '\n');
const missing = links.filter(l => !l.context).map(l => l.name);
console.log(`llms.txt e links.json: ${links.length} links` + (missing.length ? `. Sem contexto: ${missing.join(', ')}` : ', todos com contexto'));
