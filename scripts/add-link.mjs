// Grava em links.csv o link descrito na issue que disparou o workflow.
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { makeLine, parseLinks } from '../links.js';

const file = new URL('../links.csv', import.meta.url);
const { issue } = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
const field = k => (issue.body ?? '').match(new RegExp(`^${k}:[ \\t]*(.+)$`, 'm'))?.[1];

try {
  const text = (await readFile(file, 'utf8')).trimEnd();
  const l = makeLine({ url: field('url'), name: field('nome'), category: field('categoria'), context: field('contexto') }, parseLinks(text));
  const lines = text.split(/\r?\n/);
  const last = lines.findLastIndex(x => parseLinks('\n' + x)[0]?.category === l.category);
  lines.splice(last < 0 ? lines.length : last + 1, 0, l.line);
  await writeFile(file, lines.join('\n') + '\n');
  console.log('adicionado:', l.line);
} catch (e) {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `erro=${e.message.replace(/\s+/g, ' ')}\n`);
  console.error(e.message);
  process.exitCode = 1;
}
