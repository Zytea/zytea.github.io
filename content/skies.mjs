/* The skies of the texts. Every text has one as its cover, and the colours of its page come with it. They are given out in this
   order, from the oldest text on, so a text keeps its colours when new ones are written; bright and dark ones take turns. A text
   can also ask for one by its name, in its first lines: "sky: aurora".

   A sky is a grey that leans to two hues, in degrees (0 rose, 60 sand, 120 moss, 180 sea, 240 sky, 300 lilac). light: where its
   light comes from, shade: what it sinks into, dark: words on it are white. All the rest follows from that: skyOf() in
   tools/evenings.mjs */
export default {
  'first-light': { light: 35, shade: 318 },
  night: { light: 238, shade: 262, dark: true },
  gold: { light: 84, shade: 48 },
  aurora: { light: 170, shade: 228, dark: true },
  noon: { light: 95, shade: 246 },
  dusk: { light: 42, shade: 306, dark: true },
  storm: { light: 118, shade: 190 },
  violet: { light: 312, shade: 284, dark: true }
};
