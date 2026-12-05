export type TimelineEra = "Original" | "Advanced" | "DiamondPearl" | "XY";

export type FilmTimelineBlock = {
  key: string;
  filmTitle: string;
  era: TimelineEra;
  beforeSeason: number;
  beforeEpisodeNumber: number;
  beforeEpisode: string;
  afterSeason: number;
  afterEpisodeNumber: number;
  afterEpisode: string;
  filmImageBase: string;
};

export type TimelineEpisodeUrls = {
  beforeSeason: number;
  beforeEpisode: number;
  beforeEpisodeTitle: string | null;
  beforeEpisodeYoutubeUrl: string | null;
  afterSeason: number;
  afterEpisode: number;
  afterEpisodeTitle: string | null;
  afterEpisodeYoutubeUrl: string | null;
};

export const timelinePlacements: FilmTimelineBlock[] = [
  {
    key: "mewtwo",
    filmTitle: "Mewtwo Strikes Back",
    era: "Original",
    beforeSeason: 2,
    beforeEpisodeNumber: 13,
    beforeEpisode: "La Grande onda",
    afterSeason: 2,
    afterEpisodeNumber: 14,
    afterEpisode: "Insidia Verde",
    filmImageBase: "f1",
  },
  {
    key: "film2",
    filmTitle: "Pokémon 2 - La forza di 1",
    era: "Original",
    beforeSeason: 2,
    beforeEpisodeNumber: 60,
    beforeEpisode: "Un nuovo sfidante",
    afterSeason: 3,
    afterEpisodeNumber: 1,
    afterEpisode: "L’alga curativa",
    filmImageBase: "f2",
  },
  {
    key: "unown",
    filmTitle: "L'incantesimo degli Unown",
    era: "Original",
    beforeSeason: 3,
    beforeEpisodeNumber: 38,
    beforeEpisode: "Ride bene chi ride ultimo",
    afterSeason: 3,
    afterEpisodeNumber: 39,
    afterEpisode: "Ma che bel castello",
    filmImageBase: "f3",
  },
  {
    key: "pokemon4ever",
    filmTitle: "Pokémon 4Ever",
    era: "Original",
    beforeSeason: 4,
    beforeEpisodeNumber: 43,
    beforeEpisode: "Un nuovo inizio",
    afterSeason: 4,
    afterEpisodeNumber: 44,
    afterEpisode: "Un amico ritrovato",
    filmImageBase: "f4",
  },
  {
    key: "heroes",
    filmTitle: "Pokémon Heroes",
    era: "Original",
    beforeSeason: 5,
    beforeEpisodeNumber: 38,
    beforeEpisode: "Un nuovo piano",
    afterSeason: 5,
    afterEpisodeNumber: 39,
    afterEpisode: "La ricercatrice",
    filmImageBase: "f5",
  },
  {
    key: "jirachi",
    filmTitle: "Jirachi Wish Maker",
    era: "Advanced",
    beforeSeason: 6,
    beforeEpisodeNumber: 32,
    beforeEpisode: "Il relitto",
    afterSeason: 6,
    afterEpisodeNumber: 39,
    afterEpisode: "Una gara pazzesca",
    filmImageBase: "f6",
  },
  {
    key: "deoxys",
    filmTitle: "Destiny Deoxys",
    era: "Advanced",
    beforeSeason: 7,
    beforeEpisodeNumber: 46,
    beforeEpisode: "Cinema per tutti",
    afterSeason: 7,
    afterEpisodeNumber: 50,
    afterEpisode: "Il negozio di Pokémelle",
    filmImageBase: "f7",
  },
  {
    key: "lucario",
    filmTitle: "Lucario e il mistero di Mew",
    era: "Advanced",
    beforeSeason: 8,
    beforeEpisodeNumber: 41,
    beforeEpisode: "Fascino e mistero sul Monte Luna",
    afterSeason: 9,
    afterEpisodeNumber: 3,
    afterEpisode: "La farmacia",
    filmImageBase: "f8",
  },
  {
    key: "manaphy",
    filmTitle: "Pokémon Ranger e il Tempio del Mare",
    era: "Advanced",
    beforeSeason: 9,
    beforeEpisodeNumber: 38,
    beforeEpisode: "I dispetti di Aipom",
    afterSeason: 9,
    afterEpisodeNumber: 39,
    afterEpisode: "Comici per un giorno",
    filmImageBase: "f9",
  },
  {
    key: "darkrai",
    filmTitle: "L'ascesa di Darkrai",
    era: "DiamondPearl",
    beforeSeason: 10,
    beforeEpisodeNumber: 38,
    beforeEpisode: "La famiglia cresce",
    afterSeason: 10,
    afterEpisodeNumber: 49,
    afterEpisode: "La gara di doppia performance",
    filmImageBase: "f10",
  },
  {
    key: "giratina",
    filmTitle: "Giratina e il Guerriero dei cieli",
    era: "DiamondPearl",
    beforeSeason: 11,
    beforeEpisodeNumber: 33,
    beforeEpisode: "Combattere la paura con la paura!",
    afterSeason: 11,
    afterEpisodeNumber: 48,
    afterEpisode: "Dare una mano al nemico",
    filmImageBase: "f11",
  },
  {
    key: "arceus",
    filmTitle: "Arceus e il Gioiello della Vita",
    era: "DiamondPearl",
    beforeSeason: 12,
    beforeEpisodeNumber: 29,
    beforeEpisode: "Salviamo la foresta",
    afterSeason: 12,
    afterEpisodeNumber: 30,
    afterEpisode: "Una nuova gara",
    filmImageBase: "f12",
  },
  {
    key: "zoroark",
    filmTitle: "Il Re delle Illusioni: Zoroark",
    era: "DiamondPearl",
    beforeSeason: 13,
    beforeEpisodeNumber: 14,
    beforeEpisode: "L’alba di un giorno regale",
    afterSeason: 13,
    afterEpisodeNumber: 22,
    afterEpisode: "L’ottava meraviglia del mondo di Sinnoh",
    filmImageBase: "f13",
  },
  {
    key: "diancie",
    filmTitle: "Diancie e il Bozzolo della Distruzione",
    era: "XY",
    beforeSeason: 17,
    beforeEpisodeNumber: 35,
    beforeEpisode: "Lotte Aeree",
    afterSeason: 17,
    afterEpisodeNumber: 46,
    afterEpisode: "Sognando un futuro da Performer Pokémon",
    filmImageBase: "f14",
  },
  {
    key: "hoopa",
    filmTitle: "Hoopa e lo scontro epocale",
    era: "XY",
    beforeSeason: 18,
    beforeEpisodeNumber: 28,
    beforeEpisode: "Un decollo difficile",
    afterSeason: 18,
    afterEpisodeNumber: 37,
    afterEpisode: "Una foto leggendaria",
    filmImageBase: "f15",
  },
  {
    key: "volcanion",
    filmTitle: "Volcanion e la meraviglia meccanica",
    era: "XY",
    beforeSeason: 19,
    beforeEpisodeNumber: 29,
    beforeEpisode: "Il ghiaccio si è rotto!",
    afterSeason: 19,
    afterEpisodeNumber: 32,
    afterEpisode: "Una lega a parte!",
    filmImageBase: "f16",
  },
];
