// Lê e valida links.csv. Usado pelo site, pelas miniaturas e pelos arquivos para agentes.
// Formato: categoria,url,nome,contexto. Campo com vírgula ou aspas vai entre aspas duplas.
const splitLine = line => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)]
  .map(m => (m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]).trim());
const quote = s => /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;

export function parseLinks(text) {
  return text.replace(/^﻿/, '').split(/\r?\n/).slice(1).flatMap(line => {
    const [category, url, name, context = ''] = splitLine(line);
    if (!category || !name || !/^https?:\/\//.test(url) || !URL.canParse(url)) return [];
    return [{ category, url, name, context, domain: new URL(url).hostname.replace(/^www\./, ''), thumb: `thumbs/${slug(url)}.jpg` }];
  });
}

// Valida um link novo e devolve a linha para o CSV.
export function makeLine({ category, url, name, context }, links) {
  const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  [category, url, name, context] = [category, url, name, context].map(clean);
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'https://' + url;
  let u;
  try { u = new URL(url); } catch { throw new Error('Esse endereço não parece válido.'); }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw new Error('Esse endereço não parece válido.');
  if (!name) throw new Error('Falta o nome.');
  if (!category) throw new Error('Falta a categoria.');
  if (context.length < 30) throw new Error('Escreva um contexto um pouco maior: o que é e para que serve.');
  url = u.href;
  const same = links.find(l => slug(l.url) === slug(url));
  if (same) throw new Error(`Esse link já está no site, em ${same.category}.`);
  return { category, url, name, context, line: [category, url, name, context].map(quote).join(',') };
}

export const slug = s => s.replace(/^https?:\/\/(www\.)?/, '').normalize('NFD')
  .replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
