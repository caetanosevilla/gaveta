// Gera as miniaturas que faltam. Para refazer uma, apague o .jpg e rode de novo.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { parseLinks } from '../links.js';

const root = new URL('../', import.meta.url);
const links = parseLinks(await readFile(new URL('links.csv', root), 'utf8'));
await mkdir(new URL('thumbs/', root), { recursive: true });

const queue = [];
for (const l of links) await access(new URL(l.thumb, root)).catch(() => queue.push(l));
const total = queue.length, failed = [];
console.log(`${links.length} links, ${total} sem miniatura`);

const browser = await chromium.launch({ channel: 'chrome' });
async function shoot(link) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.75, acceptDownloads: false });
  try {
    const page = await context.newPage();
    const res = await page.goto(link.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    if (res && res.status() >= 400) throw new Error(`HTTP ${res.status()}`);
    await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(7000);
    const buf = await page.screenshot({ type: 'jpeg', quality: 74, timeout: 15000 });
    const text = await page.evaluate(() => document.body?.innerText.trim() ?? '');
    if (text.length < 400 && /access denied|forbidden|verify you are human/i.test(text)) throw new Error('o site bloqueou a captura');
    if (buf.length < 4500) throw new Error('a página apareceu em branco');
    await writeFile(new URL(link.thumb, root), buf);
    console.log('ok  ', link.domain, '->', page.url());
  } catch (e) {
    failed.push(`${link.url}\t${e.message.split('\n')[0]}`);
    console.log('erro', link.domain, e.message.split('\n')[0]);
  } finally { await context.close(); }
}
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await shoot(queue.shift()); }));
await browser.close();
console.log(`\n${total - failed.length} geradas, ${failed.length} com erro`);
if (failed.length) console.log(failed.join('\n'));
