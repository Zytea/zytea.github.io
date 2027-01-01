/* All pages: { 'where/index.html': the page }. What stands on them is in content/, how they look in site/css, and the HTML
   comes from the module of its part of the site. */
import { aboutPage } from './about.mjs';
import { astesiaPages } from './astesia.mjs';
import { atlasPages } from './atlas.mjs';
import { creditsPage } from './credits.mjs';
import { front } from './front.mjs';
import { lostPage } from './lost.mjs';
import { nowPage } from './now.mjs';
import { repoPages } from './repos.mjs';
import { signalPage } from './signal.mjs';
import { skyPages } from './sky.mjs';
import { writingPages } from './writing.mjs';

export function everyPage(site) {
  const pages = {
    'index.html': front(site), ...repoPages(site), ...atlasPages(site), ...skyPages(site), ...astesiaPages(site), ...writingPages(site),
    ...nowPage(site), ...signalPage(site)
  };
  const own = { ...pages, ...aboutPage(site), ...lostPage(site) };
  // the credits say on which pages a picture is, so they come last
  return { ...own, ...creditsPage(site, own) };
}
