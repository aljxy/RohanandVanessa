// Centralized scripture library — King James Version
export const scriptures = [
  {
    id: "mark-10-9",
    reference: "Mark 10:9",
    translation: "KJV",
    text: "What therefore God hath joined together, let not man put asunder.",
    excerpt: false,
    theme: "marriage",
    placement: ["invitation", "sacred-covenant"]
  },
  {
    id: "1cor-13-13",
    reference: "1 Corinthians 13:13",
    translation: "KJV",
    text: "And now abideth faith, hope, charity, these three; but the greatest of these is charity.",
    excerpt: false,
    theme: "love",
    placement: ["hero"]
  },
  {
    id: "eph-5-25",
    reference: "Ephesians 5:25",
    translation: "KJV",
    text: "Husbands, love your wives, even as Christ also loved the church, and gave himself for it.",
    excerpt: false,
    theme: "groom",
    placement: ["groom"]
  },
  {
    id: "prov-31-10",
    reference: "Proverbs 31:10",
    translation: "KJV",
    text: "Who can find a virtuous woman? for her price is far above rubies.",
    excerpt: false,
    theme: "bride",
    placement: ["bride"]
  },
  {
    id: "gen-2-24",
    reference: "Genesis 2:24",
    translation: "KJV",
    text: "And they shall be one flesh.",
    excerpt: true,
    theme: "marriage",
    placement: ["sacred-covenant"]
  },
  {
    id: "eccl-4-9",
    reference: "Ecclesiastes 4:9",
    translation: "KJV",
    text: "Two are better than one; because they have a good reward for their labour.",
    excerpt: false,
    theme: "companionship",
    placement: ["newlyweds"]
  },
  {
    id: "1cor-16-14",
    reference: "1 Corinthians 16:14",
    translation: "KJV",
    text: "Let all your things be done with charity.",
    excerpt: false,
    theme: "foundation",
    placement: ["family"]
  },
  {
    id: "1cor-13-7",
    reference: "1 Corinthians 13:7",
    translation: "KJV",
    text: "Beareth all things, believeth all things, hopeth all things, endureth all things.",
    excerpt: false,
    theme: "enduring-love",
    placement: ["ceremony"]
  },
  {
    id: "eccl-4-12",
    reference: "Ecclesiastes 4:12",
    translation: "KJV",
    text: "A threefold cord is not quickly broken.",
    excerpt: true,
    theme: "unity",
    placement: ["wedding-party"]
  },
  {
    id: "1cor-13-4",
    reference: "1 Corinthians 13:4",
    translation: "KJV",
    text: "Charity suffereth long, and is kind.",
    excerpt: true,
    theme: "nature-of-love",
    placement: ["celebration"]
  },
  {
    id: "1cor-13-8",
    reference: "1 Corinthians 13:8",
    translation: "KJV",
    text: "Charity never faileth.",
    excerpt: true,
    theme: "everlasting-love",
    placement: ["forever"]
  }
];

export const scripturesById = Object.fromEntries(scriptures.map(s => [s.id, s]));

export function getScripture(id) {
  return scripturesById[id];
}
