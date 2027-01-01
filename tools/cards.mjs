/* The pictures for shared links: the top of a page, 1200 by 630. That of the front page is site/root/card.jpg, that of /repos/ is
   site/root/cards/repos.jpg, and a page without one shows that of the front page. So does Now, because it looks different at every hour.
   The build does not need this: the finished pictures are in the repo. It is for a new page, or after a change to how the top of one looks:

     node tools/cards.mjs                all of them
     node tools/cards.mjs home repos     these two

   It needs Node 22 or newer, Chrome, and Python with Pillow.
   If Chrome is not where one looks for it first: CHROME=/path/to/chrome */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from './serve.mjs';
import { buildSite } from './site.mjs';

const OUT = process.env.CARDS_TO || 'site/root', HAND = '.cache/cards', CHROME = [
  process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'
].find(f => f && fs.existsSync(f));
if (!CHROME) throw Error('Chrome is not there. Say where it is: CHROME=/path/to/chrome');

// what is only for somebody who is there stays out of the picture, and what a picture cannot keep true: the day of the last change, the hour
// of a call to Voyager, the newest text
const LOOK = '.top, .news, .sun, .skip, .first .by, .says .links > span, .newest { display: none !important; } span > .is-now { visibility: hidden; } ::view-transition { display: none; }',
  // a picture travels alone: the strip at its foot says where it comes from and who painted her
  STRIP = 34, FOOT = `position: fixed; z-index: 99; inset: 0 0 auto; height: ${STRIP}px; display: flex; justify-content: space-between; align-items: center; padding: 0 24px 1px; font: 550 15px/1 "Mona Sans", sans-serif; color: #fbfbfc; background: #1a2230;`;

async function browser() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-')),
    chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank']),
    address = await new Promise((ok, no) => {
      let said = '';
      chrome.stderr.on('data', d => { said += d; const at = /ws:\/\/\S+/.exec(said); if (at) ok(at[0]); });
      chrome.on('exit', () => no(Error('Chrome did not start: ' + said)));
    }),
    line = new WebSocket(address), waiting = new Map();
  await new Promise((ok, no) => { line.onopen = ok; line.onerror = no; });
  let id = 0, session;
  line.onmessage = m => {
    const { id, result, error } = JSON.parse(m.data), [ok, no] = waiting.get(id) || [];
    waiting.delete(id);
    if (error) no?.(Error(error.message)); else ok?.(result);
  };
  const send = (method, params = {}) => new Promise((ok, no) => {
    waiting.set(++id, [ok, no]);
    line.send(JSON.stringify({ id, method, params, sessionId: session }));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  const js = async expression => {
    const { result, exceptionDetails: wrong } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (wrong) throw Error(wrong.exception?.description || wrong.text);
    return result.value;
  };
  return {
    send, js,
    async open(url) {
      await send('Page.navigate', { url });
      while (await js('document.readyState + location.href') !== 'complete' + url) await new Promise(ok => setTimeout(ok, 100));
    },
    async close() {
      const gone = new Promise(ok => chrome.on('exit', ok));
      chrome.removeAllListeners('exit');
      chrome.on('exit', () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 200 }));
      line.send(JSON.stringify({ id: ++id, method: 'Browser.close' }));
      await Promise.race([gone, new Promise(ok => setTimeout(ok, 3000))]);
    }
  };
}

const { pages, figures, settings } = await buildSite({ out: HAND + '/site', preview: !!process.env.CARDS_TRY }),
  every = Object.keys(pages).filter(f => /^(?:[a-z]+\/)?index\.html$|^repos\/[^/]+\/index\.html$/.test(f)).map(f => f.replace(/\/?index\.html$/, '')),
  names = new Map(every.map(p => [p.replaceAll('/', '-') || 'home', p ? p + '/' : ''])), said = process.argv.slice(2),
  // the top of Now is a clock with today's date, and a picture of that is soon wrong: it shows that of the front page
  wanted = said.length ? said : [...names.keys()].filter(n => n !== 'now'),
  unknown = wanted.find(n => !names.has(n));
if (unknown) throw Error(`There is no page called ${unknown}. There are: ${[...names.keys()].join(', ')}`);
const { address } = await serve(HAND + '/site', 4300), page = await browser(), jobs = [];
try {
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630 - STRIP, deviceScaleFactor: 2, mobile: false });
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const name of wanted) {
    await page.open(address + names.get(name));
    // is there a picture of hers that can be seen up here?
    const hers = await page.js(`(async () => {
      const paintings = ${JSON.stringify([...Object.values(figures.scenes), ...figures.paintings].flatMap(f => f.file.split(' ')))};
      document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(LOOK)} }));
      await document.fonts.ready;
      const later = ms => new Promise(ok => setTimeout(ok, ms)), here = [...document.images].filter(i => { const b = i.getBoundingClientRect(); return b.width && b.top < 900; });
      await Promise.race([Promise.all(here.map(i => i.decode().catch(() => 0))), later(5000)]);        // one that is not to be seen may never come
      await later(1200);
      return [...document.images].some(i => { const b = i.getBoundingClientRect(); return b.top < 570 && b.bottom > 40 && b.width > 60 && (paintings.includes(i.currentSrc.split('/').pop().replace(/(-tiny|-small)?\.avif$/, '')) || i.closest('.her, .lives')); });
    })()`), shoot = async (to, clip) => fs.writeFileSync(`${HAND}/${to}.png`, Buffer.from((await page.send('Page.captureScreenshot', { clip })).data, 'base64'));
    await shoot(name);
    await page.js(`(async () => {
      const foot = document.createElement('p');
      foot.style.cssText = ${JSON.stringify(FOOT)};
      foot.innerHTML = '<span></span><span></span>';
      foot.firstChild.textContent = ${JSON.stringify((settings.address.replace('https://', '') + '/' + names.get(name)).replace(/\/$/, ''))};
      foot.lastChild.textContent = ${JSON.stringify(hers ? `Astesia painted by ${figures.artist}, ${figures.licence}` : '')};
      document.body.replaceChildren(foot);
      scrollTo(0, 0);
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
    })()`);
    await shoot(name + '-foot', { x: 0, y: 0, width: 1200, height: STRIP, scale: 1 });
    jobs.push([`${HAND}/${name}.png`, `${HAND}/${name}-foot.png`, name === 'home' ? `${OUT}/card.jpg` : `${OUT}/cards/${name}.jpg`]);
  }
  fs.mkdirSync(OUT + '/cards', { recursive: true });
  execFileSync(process.env.PYTHON || 'python', ['-c', `
import json, sys
from PIL import Image
for top, foot, to in json.loads(sys.argv[1]):
    card, y = Image.new('RGB', (2400, 1260)), 0
    for part in (Image.open(top), Image.open(foot)):
        card.paste(part.convert('RGB'), (0, y))
        y += part.height
    card.resize((1200, 630), Image.LANCZOS).save(to, quality=84, optimize=True, progressive=True, subsampling=0)
    print(to)`, JSON.stringify(jobs)], { stdio: 'inherit' });
} finally {
  await page.close();
}
process.exit(0);
