// Lê links.csv. Usado pelo site e pelo gerador de miniaturas.
// Formato: categoria,url,nome (o nome vem por último e pode ter vírgulas).
export function parseLinks(text) {
  return text.replace(/^﻿/, '').split(/\r?\n/).slice(1).flatMap(line => {
    const m = line.match(/^\s*([^,]+?)\s*,\s*(https?:\/\/[^,\s]+)\s*,\s*(.+?)\s*$/);
    if (!m) return [];
    const [, category, url, name] = m;
    return [{ category, url, name, domain: new URL(url).hostname.replace(/^www\./, ''), thumb: `thumbs/${slug(url)}.jpg` }];
  });
}

export const slug = s => s.replace(/^https?:\/\/(www\.)?/, '').normalize('NFD')
  .replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
