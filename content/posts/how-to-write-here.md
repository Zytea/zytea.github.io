---
title: How to write here
date: 2026-12-27
kind: Manual
summary: Everything a post can do, once. Only the preview shows it.
draft: true
---

A post is one Markdown file. The name of the file becomes its address. It begins in `drafts`, a folder that only this computer has. Move it to `content/posts`, push, and it is online a minute later. A post with a date in the future waits for that day by itself, but whoever looks into the repo on GitHub can read it before. The same goes for a post that says `draft: true`, like this one: it is kept off the site, not out of the repo.

## Words

Words can be **strong**, *leaning*, ==marked==, ~~taken back~~ or `code`. A [link](https://github.com/Zytea) looks like this, a bare address becomes one too: https://diverse.jp/. A note stands in the margin, and at the end of the page where there is no room for a margin.[^1] 中文里，**强调**和*着重*都没有问题。 A whole post in Chinese wants `lang: zh` in its first lines.

[^1]: Like this one. At the end of the page an arrow leads back.

> A quotation is set large, so keep it short.

Three dashes make a light on a line:

---

## Lists and tables

1. Numbered,
2. with a second line,
   - and a list inside it.

- [x] A task that is done
- [ ] and one that is not

| Planet | Distance | Year |
|:--|--:|--:|
| Mercury | 0.39 au | 88 days |
| Earth | 1 au | 365 days |
| Neptune | 30.1 au | 165 years |

> [!NOTE]
> A box starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`. Words after that become its title.

> [!WARNING] A box with its own title
> The build says what it cannot read, and in which file.

## Code

```python title="kepler.py"
def eccentric(M, e, steps=6):
    """Solve M = E - e sin E."""
    E = M + e * sin(M)
    for _ in range(steps):  # Newton
        E -= (E - e * sin(E) - M) / (1 - e * cos(E))
    return E
```

## Formulas

Write them as in your notes: $e^{i\pi} + 1 = 0$ within a line, or on a line of their own.

$$
\begin{aligned}
\operatorname{Var}(X) &= \E\left[(X - \mu)^2\right] \\
&= \E[X^2] - \left(\sum_{i=1}^{n} x_i\, p_i\right)^2
\end{aligned} \tag{1}
$$

$$ f(x) = \begin{cases} \dfrac{1}{\sqrt{2\pi}}\, e^{-x^2/2} & x \in \R \\ 0 & \text{otherwise} \end{cases} \qquad A = \begin{pmatrix} 1 & \cdots & n \\ \vdots & \ddots & \vdots \\ n & \cdots & n^2 \end{pmatrix} $$

`\R`, `\N`, `\Z` and `\E` are shorthand from `content/settings.mjs`. Add your own there.

## Pictures

A post with pictures is a folder: `content/posts/my-post/index.md`, with the pictures next to it. Then `![What it shows](photo.jpg "The caption")`.

A photo straight from a phone says where it was taken, and what has been pushed once can be read forever. Save it without the place before you push. The build warns you when it finds one.

## Live drawings

Every drawing on this site can be used in a post as well. One in the middle of the text is written like a picture:

![](plate:paths "Light looks for the quickest way to every star. Start it from another one.")

The word after `plate:` is the name of a file in `site/js/plates`. `kit.js` in the same folder explains how to make a new one.

## Covers

The cover of a text makes itself. It shows Jupiter and its four large moons as they stand at nine in the evening of the day in `date`, and the same lights mark the text in the list. The sky behind them comes from `content/skies.mjs`, and the whole page wears its colours.

There are eight skies, and the texts take them in turn. `sky: aurora` in the first lines asks for a certain one: `first-light`, `night`, `gold`, `aurora`, `noon`, `dusk`, `storm` or `violet`.

`cover: moons` puts a live drawing beside the beginning of the text as well, and `cover: photo.jpg` a picture from the folder of the post.

## The first post

Until it is there, the site has no Writing. It comes by itself, but two sentences then want a new word from you: `description` in `content/settings.mjs` can begin with “Things I write”, and `content/pages/credits.md` should say that the posts are your own.
