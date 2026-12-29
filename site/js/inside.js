/* Repos: what is inside the one you point at. Its live drawing, what it is about, and when it was pushed last. As
   long as nobody points at one they show themselves, one after the other, the newest first. */
import { $, clock, setText, shortDate } from './draw.js';
import { miniature } from './miniature.js';
import { called } from './repos.js';

const TURN = 12;                                          // so long each of them shows itself, in seconds

/* box: the figure in the page. told: { name of the repo: [name of its drawing, one sentence] }, from content/repos */
export function inside(box, told, tree, wake) {
  if (!box) return {};
  const picture = miniature($('canvas', box), wake);
  let list = [], turn = 0, since = 0, here = null;

  function tell(repo) {
    here = repo;
    box.href = repo.page || repo.url;
    setText($('b', box), called(repo));
    setText($('span', box), told[repo.name][1]);
    setText(
      $('i', box),
      `${repo.name}, pushed ${shortDate(Date.parse(repo.pushed))}, ${clock(Date.parse(repo.pushed)).hm}`
    );
  }

  return {
    set(repos) { list = repos.filter(r => told[r.name]); },
    draw(F, L) {
      const P = L.inside, on = P && list.length && Math.abs(F.from('repos')) < .3;
      box.classList.toggle('is-on', !!on && picture.w > 0);               // not before it has its place
      if (!on) return;
      // whose turn it is
      const own = list.includes(tree.hotRepo) && tree.hotRepo;
      if (own) { turn = list.indexOf(own); since = 0; } else if (F.rest < .01 && !F.calm) since += F.dt;
      if (since > TURN) { since = 0; turn++; }
      const next = list[turn % list.length], [drawing] = told[next.name];
      tree.shown = next;
      if (since > TURN * .6) picture.fetch(told[list[(turn + 1) % list.length].name][0]);
      box.style.opacity = picture.draw(F, drawing, [P.w, P.h], L.s).toFixed(3);
      // the old one has gone, so the words can change
      if (picture.name === drawing && here !== next) tell(next);
      const { w } = picture;
      Object.assign(box.style, {
        left: Math.round(P.x + P.w - w) + 'px',
        top: Math.round(P.y) + 'px',
        width: w + 'px'
      });
    }
  };
}
