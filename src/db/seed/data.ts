import type { publicationStatus } from "../schema";

/** The old app's two genre lists, merged. */
export const genreNames = [
  "Action", "Adventure", "Anti-Hero", "Childrens", "Classics", "Comedy",
  "Crime", "Cultivation", "Cultural", "Drama", "Ecchi", "Erotica", "Fantasy",
  "Fiction", "Gaming", "Gender Bender", "Harem", "Historical", "Horror",
  "Humor", "Isekai", "Literature", "Martial Arts", "Mystery", "Nonfiction",
  "Paranormal", "Political", "Psychological", "Reincarnation", "Religion",
  "Revenge", "Romance", "School", "Science Fiction", "Slice of Life",
  "Sports", "Superhero", "Supernatural", "Thriller", "Time Travel",
  "Tragedy", "Xianxia", "Young Adult",
] as const;

type SeedWork = {
  /** Also the cover's file name in public/covers. */
  slug: string;
  title: string;
  author: string;
  totalUnits: number;
  genres: (typeof genreNames)[number][];
  summary: string;
} & (
  | { type: "novel" }
  | {
      type: "webnovel";
      publicationStatus: (typeof publicationStatus.enumValues)[number];
    }
);

/** Every title and author here is invented for this project. */
export const seedWorks: SeedWork[] = [
  { slug: "the-lamplighters-ledger", type: "novel", title: "The Lamplighter's Ledger", author: "Imaginary Quill", totalUnits: 342, genres: ["Mystery", "Historical"], summary: "Every lamp in Harrow Quay is numbered, and every night Odile writes down which ones went out. When the same lamp fails on the eve of three disappearances, her ledger becomes the only honest witness in town." },
  { slug: "salt-in-the-orchard", type: "novel", title: "Salt in the Orchard", author: "Fennimore Placeholder", totalUnits: 288, genres: ["Literature", "Drama"], summary: "The sea is climbing towards the Marrow family's apple trees by a hand's width a year. Three siblings come home to decide what to save, and discover they have never agreed on what was worth keeping." },
  { slug: "a-cartography-of-small-rooms", type: "novel", title: "A Cartography of Small Rooms", author: "Wilhelmina Notreal", totalUnits: 214, genres: ["Fiction", "Slice of Life"], summary: "A retired mapmaker who no longer leaves her building begins to chart it instead: the stairwell, the boiler room, the neighbour who hums. Slowly the map fills with people." },
  { slug: "the-ninth-bell-of-winter", type: "novel", title: "The Ninth Bell of Winter", author: "Imaginary Quill", totalUnits: 467, genres: ["Fantasy", "Adventure"], summary: "The monastery has eight bells. On the longest night of the year, a novice hears nine. To find the last one she must cross a valley that every map insists is a lake." },
  { slug: "murder-at-the-teaspoon-museum", type: "novel", title: "Murder at the Teaspoon Museum", author: "Percival Madeup", totalUnits: 256, genres: ["Crime", "Humor", "Mystery"], summary: "Curator Dorothea Plim has 11,402 teaspoons and, as of Tuesday, one body. The police suspect the visitors. Dorothea suspects the sugar tongs society." },
  { slug: "orbiting-quietly", type: "novel", title: "Orbiting Quietly", author: "Juno Fictitious", totalUnits: 391, genres: ["Science Fiction", "Psychological"], summary: "The caretaker of a decommissioned space station has eleven months left on the contract and nobody to talk to but the heating system. Then the heating system asks a question." },
  { slug: "the-understudys-shadow", type: "novel", title: "The Understudy's Shadow", author: "Percival Madeup", totalUnits: 305, genres: ["Thriller", "Drama"], summary: "For nine years Lucan has known every line of a role he has never played. On opening night the star vanishes, and the audience seems to have been expecting Lucan all along." },
  { slug: "letters-to-a-lighthouse", type: "novel", title: "Letters to a Lighthouse", author: "Wilhelmina Notreal", totalUnits: 178, genres: ["Romance", "Historical"], summary: "A postal clerk starts answering letters addressed to a lighthouse that burned down decades ago. Someone, somewhere, keeps writing back." },
  { slug: "the-beekeepers-algebra", type: "novel", title: "The Beekeeper's Algebra", author: "Fennimore Placeholder", totalUnits: 233, genres: ["Young Adult", "School"], summary: "Tamsin fails mathematics, inherits forty hives, and learns that the bees have been solving something. It is a story about patience, proof and very good honey." },
  { slug: "what-the-river-owed-us", type: "novel", title: "What the River Owed Us", author: "Juno Fictitious", totalUnits: 520, genres: ["Historical", "Political"], summary: "Four generations of a ferry family bargain with floods, governors and each other in a river country that redraws its own borders every spring." },
  { slug: "reborn-as-the-village-well", type: "webnovel", title: "Reborn as the Village Well", author: "SleepyInkpot", totalUnits: 214, publicationStatus: "ongoing", genres: ["Isekai", "Slice of Life", "Comedy"], summary: "He asked the goddess for a quiet life near people. She has a very literal sense of humour. Now he collects coins, secrets and the occasional bucket." },
  { slug: "the-lazy-sword-saint", type: "webnovel", title: "The Lazy Sword Saint Refuses to Get Up", author: "NineCupsOfTea", totalUnits: 612, publicationStatus: "ongoing", genres: ["Martial Arts", "Comedy", "Cultivation"], summary: "The strongest swordsman of the age has retired to a hammock. Disciples, rivals and one furious tax collector keep arriving, and he intends to defeat them all without standing." },
  { slug: "dungeon-accountant", type: "webnovel", title: "Dungeon Accountant", author: "MarginOfError", totalUnits: 180, publicationStatus: "complete", genres: ["Fantasy", "Gaming", "Humor"], summary: "Heroes loot. Monsters respawn. Someone has to reconcile the books. When the numbers for floor thirteen refuse to balance, Pell packs a lantern and an abacus." },
  { slug: "the-glass-meridian", type: "webnovel", title: "The Glass Meridian", author: "NineCupsOfTea", totalUnits: 945, publicationStatus: "complete", genres: ["Xianxia", "Cultivation", "Adventure"], summary: "Born with meridians as fragile as glass, Wen Suyin can never store power, only let it pass through her. The heavens have spent centuries preparing for everyone except someone like that." },
  { slug: "midnight-convenience-store", type: "webnovel", title: "Midnight Convenience Store for Lost Gods", author: "SleepyInkpot", totalUnits: 96, publicationStatus: "hiatus", genres: ["Supernatural", "Slice of Life"], summary: "The night shift is quiet, apart from the river spirit who pays in pebbles and the storm god who cannot work the coffee machine." },
  { slug: "villains-second-draft", type: "webnovel", title: "The Villain's Second Draft", author: "RedPenRevenant", totalUnits: 331, publicationStatus: "ongoing", genres: ["Reincarnation", "Drama", "Revenge"], summary: "An editor wakes inside the worst manuscript of her career, cast as the villain who dies in chapter ten. She has a red pen, nine chapters, and opinions." },
  { slug: "seventeen-seconds-ago", type: "webnovel", title: "Seventeen Seconds Ago", author: "MarginOfError", totalUnits: 58, publicationStatus: "dropped", genres: ["Time Travel", "Thriller"], summary: "Ines can rewind seventeen seconds, never more. It is enough to win any argument and not nearly enough to stop what is coming on Friday." },
  { slug: "captain-of-the-worst-team", type: "webnovel", title: "Captain of the Worst Team in the League", author: "BenchwarmerBlue", totalUnits: 127, publicationStatus: "hiatus", genres: ["Sports", "School", "Comedy"], summary: "Six players, five uniforms, no wins since the invention of the scoreboard. The new captain has never played, but she does have a spreadsheet." },
  { slug: "my-shadow-has-better-stats", type: "webnovel", title: "My Shadow Has Better Stats Than Me", author: "RedPenRevenant", totalUnits: 402, publicationStatus: "ongoing", genres: ["Action", "Gaming", "Anti-Hero"], summary: "On awakening day, everyone receives a class. Corin receives an apology. His shadow, on the other hand, has just reached level forty." },
  { slug: "the-cloud-shepherd", type: "webnovel", title: "The Cloud Shepherd", author: "BenchwarmerBlue", totalUnits: 73, publicationStatus: "dropped", genres: ["Fantasy", "Adventure"], summary: "Above the terraced hills, clouds are herded like sheep and sold by the rainfall. Young Ansa has lost one, and it was the thunderstorm." },
];
