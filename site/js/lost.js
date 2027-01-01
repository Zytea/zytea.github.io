/* Nobody is at this address: the words in it are looked up in the search, and the best answers stand on the page. */
import { $, setText } from './draw.js';
import { guess } from './search.js';

// she drives only while somebody can see it
const drive = $('.drive');
new IntersectionObserver(all => drive.classList.toggle('is-live', all.at(-1).isIntersecting)).observe(drive);

let path = location.pathname;
try { path = decodeURIComponent(path); } catch {}
const parts = path.replace(/\.\w{2,5}$/, '').split('/').map(p => p.split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1 && w !== 'index'));
guess(parts).then(found => {
  if (!found.length) return;
  const box = $('.maybe');
  setText($('b', box), path);
  for (const { name, to } of found) {
    const a = document.createElement('a'), li = document.createElement('li');
    a.href = to;
    a.textContent = name;
    li.append(a);
    $('ul', box).append(li);
  }
  box.hidden = false;
});
