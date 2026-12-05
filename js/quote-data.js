// Original romantic statements — not presented as vows or scripture
export const romanticStatements = [
  "Two hearts. One covenant. A lifetime of love.",
  "A beautiful beginning, written by God.",
  "The beauty of becoming one.",
  "Where love is rooted in faith, forever begins.",
  "A moment in time. A promise for eternity.",
  "In your hands, I found a home. In your heart, I found forever.",
  "Every photograph holds a memory. Every memory tells a story.",
  "Through every season, together.",
  "One promise. One purpose. One beautiful journey.",
  "A day that became a lifetime.",
  "Forever looks beautiful on you.",
  "Bound by love. Guided by faith.",
  "The beginning of something eternal.",
  "A love worth remembering.",
  "And so, forever begins."
];

export function randomStatement(excludeIndex = -1) {
  let i = excludeIndex;
  while (i === excludeIndex) {
    i = Math.floor(Math.random() * romanticStatements.length);
  }
  return romanticStatements[i];
}
