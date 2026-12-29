---
title: How to write here
date: 2026-12-27
kind: Manual
summary: Everything a post can do, once. Only the preview shows it.
draft: true
---

A post is one Markdown file. The name of the file becomes its address. It begins in `private/drafts`, which only this computer has. Move it to `content/posts`, push, and it is online a minute later. A post with a date in the future waits for that day by itself, but whoever looks into the repo on GitHub can read it before. The same goes for a post that says `draft: true`, like this one: it is kept off the site, not out of the repo.

## Words

Words can be **strong**, *leaning*, ==marked==, ~~taken back~~ or `code`. A [link](https://github.com/Zytea) looks like this, a bare address becomes one too: https://diverse.jp/. A note goes to the bottom of the page.[^1] 中文和**强调。**也没有问题。 A whole post in Chinese wants `lang: zh` in its first lines.

[^1]: Like this one. The arrow leads back.

> A quotation is set large, so keep it short.

Three dashes make a star:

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

![](plate:kepler "Five solids between six planets. Turn them.")

The word after `plate:` is the name of a file in `site/js/plates`. `kit.js` in the same folder explains how to make a new one.

## Covers

`cover: gaitian` in the first lines puts a live drawing beside the text, and it also shows up in the list of posts. `cover: photo.jpg` takes a picture from the folder of the post. Without a cover the text stands alone.

## The first post

Until it is there, the site has no Writing. It comes by itself, but two sentences then want a new word from you: `description` in `content/settings.mjs` can begin with “Things I write”, and `content/pages/credits.md` should say that the posts are your own.
