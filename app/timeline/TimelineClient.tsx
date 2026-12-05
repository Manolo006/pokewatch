"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { get, ref, set } from "firebase/database";
import AuthHeaderActions from "@/app/components/AuthHeaderActions";
import { useAuth } from "@/app/components/AuthProvider";
import LanguageText from "@/app/components/LanguageText";
import { allSeasons, getEpisodesForSeason, getSeasonByNumber } from "@/app/data/pokemonCatalog";
import { timelinePlacements, type TimelineEpisodeUrls } from "@/app/data/timelineMovies";
import { db } from "@/app/lib/firebase";
import { getUIText } from "@/app/lib/uiLanguage";
import { useUILanguage } from "@/app/lib/useUILanguage";

import logoImg from "@/public/logo.png";
import f1Img from "@/public/film/f1.webp";
import f2Img from "@/public/film/f2.jpg";
import f3Img from "@/public/film/f3.jpg";
import f4Img from "@/public/film/f4.jpg";
import f5Img from "@/public/film/f5.jpg";
import f6Img from "@/public/film/f6.jpg";
import f7Img from "@/public/film/f7.jpg";
import f8Img from "@/public/film/f8.png";
import f9Img from "@/public/film/f9.jpg";
import f10Img from "@/public/film/f10.jpg";
import f11Img from "@/public/film/f11.jpg";
import f12Img from "@/public/film/f12.png";
import f13Img from "@/public/film/f13.png";
import f14Img from "@/public/film/f14.jpg";
import f15Img from "@/public/film/f15.png";
import f16Img from "@/public/film/f16.png";

import epS11E48Img from "@/public/timeline-episodes/s11e48.jpg";
import epS12E29Img from "@/public/timeline-episodes/s12e29.jpg";
import epS12E30Img from "@/public/timeline-episodes/s12e30.jpg";
import epS13E14Img from "@/public/timeline-episodes/s13e14.jpg";
import epS13E22Img from "@/public/timeline-episodes/s13e22.jpg";
import epS17E35Img from "@/public/timeline-episodes/s17e35.jpg";
import epS17E46Img from "@/public/timeline-episodes/s17e46.jpg";
import epS18E28Img from "@/public/timeline-episodes/s18e28.jpg";
import epS18E37Img from "@/public/timeline-episodes/s18e37.jpg";
import epS19E29Img from "@/public/timeline-episodes/s19e29.jpg";
import epS19E32Img from "@/public/timeline-episodes/s19e32.jpg";

const FILM_IMAGE_BY_BASE: Record<string, string> = {
  f1: f1Img.src,
  f2: f2Img.src,
  f3: f3Img.src,
  f4: f4Img.src,
  f5: f5Img.src,
  f6: f6Img.src,
  f7: f7Img.src,
  f8: f8Img.src,
  f9: f9Img.src,
  f10: f10Img.src,
  f11: f11Img.src,
  f12: f12Img.src,
  f13: f13Img.src,
  f14: f14Img.src,
  f15: f15Img.src,
  f16: f16Img.src,
};

const LOCAL_EPISODE_THUMBNAIL_BY_CODE: Record<string, string> = {
  S11E48: epS11E48Img.src,
  S12E29: epS12E29Img.src,
  S12E30: epS12E30Img.src,
  S13E14: epS13E14Img.src,
  S13E22: epS13E22Img.src,
  S17E35: epS17E35Img.src,
  S17E46: epS17E46Img.src,
  S18E28: epS18E28Img.src,
  S18E37: epS18E37Img.src,
  S19E29: epS19E29Img.src,
  S19E32: epS19E32Img.src,
};

const EP_IMG =
  "https://pokenerd.altervista.org/wp-content/uploads/2018/03/222-Il-pokemon-misterioso.mkv_snapshot_11.40.png";

const getYouTubeThumbnailFromUrl = (youtubeUrl?: string | null) => {
  if (!youtubeUrl) return null;

  try {
    const parsedUrl = new URL(youtubeUrl);
    let videoId: string | null = null;

    if (parsedUrl.hostname.includes("youtu.be")) {
      videoId = parsedUrl.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (parsedUrl.hostname.includes("youtube.com")) {
      videoId = parsedUrl.searchParams.get("v");
      if (!videoId && parsedUrl.pathname.includes("/embed/")) {
        videoId = parsedUrl.pathname.split("/embed/")[1]?.split("/")[0] ?? null;
      }
    }

    if (!videoId) return null;
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  } catch {
    return null;
  }
};

type WatchedBySeason = Record<number, Record<number, boolean>>;

const WATCHED_STORAGE_PREFIX = "pokewatch-watched-season-";
const WATCHED_FILMS_STORAGE_KEY = "pokewatch-watched-films";

const normalizeWatchedBySeason = (value: unknown): WatchedBySeason => {
  if (!value || typeof value !== "object") return {};

  const result: WatchedBySeason = {};

  Object.entries(value as Record<string, unknown>).forEach(([seasonKey, seasonValue]) => {
    const seasonNumber = Number(seasonKey);
    if (!Number.isInteger(seasonNumber) || seasonNumber <= 0 || !seasonValue || typeof seasonValue !== "object") return;

    const byEpisode: Record<number, boolean> = {};
    Object.entries(seasonValue as Record<string, unknown>).forEach(([episodeKey, watched]) => {
      const episodeNumber = Number(episodeKey);
      if (!Number.isInteger(episodeNumber) || episodeNumber <= 0) return;
      byEpisode[episodeNumber] = Boolean(watched);
    });

    result[seasonNumber] = byEpisode;
  });

  return result;
};

const normalizeWatchedFilms = (value: unknown): Record<string, boolean> => {
  if (!value || typeof value !== "object") return {};

  const normalized: Record<string, boolean> = {};
  Object.entries(value as Record<string, unknown>).forEach(([filmKey, watched]) => {
    normalized[filmKey] = Boolean(watched);
  });
  return normalized;
};

const getLocalWatchedBySeason = (): WatchedBySeason => {
  if (typeof window === "undefined") return {};

  const result: WatchedBySeason = {};

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key || !key.startsWith(WATCHED_STORAGE_PREFIX)) continue;

    const seasonNumber = Number(key.replace(WATCHED_STORAGE_PREFIX, ""));
    if (!Number.isInteger(seasonNumber) || seasonNumber <= 0) continue;

    const raw = window.localStorage.getItem(key);
    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const byEpisode: Record<number, boolean> = {};

      Object.entries(parsed).forEach(([episodeKey, watched]) => {
        const episodeNumber = Number(episodeKey);
        if (!Number.isInteger(episodeNumber) || episodeNumber <= 0) return;
        byEpisode[episodeNumber] = Boolean(watched);
      });

      result[seasonNumber] = byEpisode;
    } catch {
      // ignore invalid local storage values
    }
  }

  return result;
};

const getLocalWatchedFilms = (): Record<string, boolean> => {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(WATCHED_FILMS_STORAGE_KEY);
    if (!raw) return {};
    return normalizeWatchedFilms(JSON.parse(raw));
  } catch {
    return {};
  }
};

const formatSeasonEpisode = (season: number, episode: number) =>
  `S${season}E${String(episode).padStart(2, "0")}`;

type TimelineClientProps = {
  initialEpisodeUrlsByFilmKey: Record<string, TimelineEpisodeUrls>;
};

export default function TimelineClient({ initialEpisodeUrlsByFilmKey }: TimelineClientProps) {
  const { user } = useAuth();
  const language = useUILanguage();
  const [watchedBySeason, setWatchedBySeason] = useState<WatchedBySeason>({});
  const [watchedFilmsByKey, setWatchedFilmsByKey] = useState<Record<string, boolean>>({});

  const seasonEpisodeCountBySeason = useMemo(() => {
    const map: Record<number, number> = {};
    const seasonNumbers = [...new Set(allSeasons.map((season) => season.season))].sort((a, b) => a - b);

    seasonNumbers.forEach((seasonNumber) => {
      const season = getSeasonByNumber(seasonNumber);
      map[seasonNumber] = season ? getEpisodesForSeason(season).length : 0;
    });

    return map;
  }, []);

  const getAbsoluteEpisodeIndex = useCallback(
    (seasonNumber: number, episodeNumber: number) => {
      const orderedSeasonNumbers = Object.keys(seasonEpisodeCountBySeason)
        .map(Number)
        .sort((a, b) => a - b);

      let offset = 0;
      for (const currentSeason of orderedSeasonNumbers) {
        if (currentSeason === seasonNumber) {
          return offset + episodeNumber;
        }
        if (currentSeason > seasonNumber) break;
        offset += seasonEpisodeCountBySeason[currentSeason] ?? 0;
      }

      return seasonNumber * 1000 + episodeNumber;
    },
    [seasonEpisodeCountBySeason]
  );

  const toggleFilmWatched = (filmKey: string) => {
    setWatchedFilmsByKey((current) => {
      const next = {
        ...current,
        [filmKey]: !current[filmKey],
      };

      if (typeof window !== "undefined") {
        window.localStorage.setItem(WATCHED_FILMS_STORAGE_KEY, JSON.stringify(next));
      }

      if (user?.uid && db) {
        void set(ref(db, `users/${user.uid}/watchedFilms`), next).catch(() => {
          // ignore db sync failures when offline
        });
      }

      return next;
    });
  };

  useEffect(() => {
    let isMounted = true;

    const loadWatchedState = async () => {
      const localWatched = getLocalWatchedBySeason();
      const localWatchedFilms = getLocalWatchedFilms();
      let resolvedWatched = localWatched;
      let resolvedWatchedFilms = localWatchedFilms;

      if (user?.uid && db) {
        try {
          const [episodesSnap, filmsSnap] = await Promise.all([
            get(ref(db, `users/${user.uid}/watchedBySeason`)),
            get(ref(db, `users/${user.uid}/watchedFilms`)),
          ]);

          const dbWatched = normalizeWatchedBySeason(episodesSnap.val());
          const hasDbProgress = Object.keys(dbWatched).length > 0;
          resolvedWatched = hasDbProgress ? dbWatched : localWatched;

          const dbWatchedFilms = normalizeWatchedFilms(filmsSnap.val());
          const hasDbFilms = Object.keys(dbWatchedFilms).length > 0;
          resolvedWatchedFilms = hasDbFilms ? dbWatchedFilms : localWatchedFilms;
        } catch {
          // fallback to local watched data only
        }
      }

      if (!isMounted) return;
      setWatchedBySeason(resolvedWatched);
      setWatchedFilmsByKey(resolvedWatchedFilms);
    };

    void loadWatchedState();

    return () => {
      isMounted = false;
    };
  }, [user?.uid]);

  const visible = timelinePlacements;

  const progressToNextFilm = useMemo(() => {
    const anchors = timelinePlacements
      .map((item) => {
        const resolved = initialEpisodeUrlsByFilmKey[item.key];
        const beforeSeason = resolved?.beforeSeason ?? item.beforeSeason;
        const beforeEpisode = resolved?.beforeEpisode ?? item.beforeEpisodeNumber;

        return {
          title: item.filmTitle,
          absoluteBefore: getAbsoluteEpisodeIndex(beforeSeason, beforeEpisode),
        };
      })
      .sort((a, b) => a.absoluteBefore - b.absoluteBefore);

    if (anchors.length === 0) return null;

    let lastWatchedAbsolute = 0;
    Object.entries(watchedBySeason).forEach(([seasonKey, episodes]) => {
      const seasonNumber = Number(seasonKey);
      Object.entries(episodes).forEach(([episodeKey, watched]) => {
        if (!watched) return;
        const absolute = getAbsoluteEpisodeIndex(seasonNumber, Number(episodeKey));
        if (absolute > lastWatchedAbsolute) lastWatchedAbsolute = absolute;
      });
    });

    const nextAnchor = anchors.find((anchor) => anchor.absoluteBefore > lastWatchedAbsolute);
    if (!nextAnchor) return null;

    const previousAnchor = [...anchors].reverse().find((anchor) => anchor.absoluteBefore <= lastWatchedAbsolute);
    const segmentStart = (previousAnchor?.absoluteBefore ?? 0) + 1;
    const segmentEnd = nextAnchor.absoluteBefore;
    const totalEpisodes = Math.max(1, segmentEnd - segmentStart + 1);

    let watchedEpisodesInSegment = 0;
    Object.entries(watchedBySeason).forEach(([seasonKey, episodes]) => {
      const seasonNumber = Number(seasonKey);
      Object.entries(episodes).forEach(([episodeKey, watched]) => {
        if (!watched) return;
        const absolute = getAbsoluteEpisodeIndex(seasonNumber, Number(episodeKey));
        if (absolute >= segmentStart && absolute <= segmentEnd) watchedEpisodesInSegment += 1;
      });
    });

    return {
      nextFilmTitle: nextAnchor.title,
      remainingEpisodes: Math.max(0, segmentEnd - lastWatchedAbsolute),
      watchedEpisodesInSegment,
      totalEpisodes,
    };
  }, [initialEpisodeUrlsByFilmKey, getAbsoluteEpisodeIndex, watchedBySeason]);

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1500px] flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-8 sm:py-4">
          <div className="flex items-center gap-2.5 sm:gap-4">
            <Link href="/" aria-label="Vai alla home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoImg.src} alt="PokéWatch" width={180} height={42} className="h-auto w-[122px] sm:w-[180px]" />
            </Link>
            <span className="rounded bg-yellow-400 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-black">
              <LanguageText textKey="animeBadge" />
            </span>
          </div>

          <nav className="mobile-top-nav order-3 flex w-full items-center gap-4 overflow-x-auto whitespace-nowrap text-[11px] text-white/80 sm:order-none sm:w-auto sm:gap-6 sm:text-sm">
            <Link href="/" className="hover:text-white">
              <LanguageText textKey="home" />
            </Link>
            <Link href="/" className="hover:text-white">
              <LanguageText textKey="seriesTv" />
            </Link>
            <Link href="/timeline" className="text-white font-semibold">
              <LanguageText textKey="timeline" />
            </Link>
          </nav>

          <AuthHeaderActions />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-8 sm:px-8">
        <section className="rounded-2xl border border-white/10 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-transparent p-5">
          <h1 className="text-2xl font-black sm:text-4xl">{getUIText("timelineFilmsTitle", language)}</h1>
          <p className="mt-2 text-sm text-white/75">Timeline visuale episodio → film → episodio.</p>

          {progressToNextFilm ? (
            <div className="mt-4 rounded-lg border border-white/10 bg-black/30 p-3">
              <p className="text-xs font-semibold text-cyan-100">
                Prossimo film: {progressToNextFilm.nextFilmTitle} · mancano {progressToNextFilm.remainingEpisodes} episodi
              </p>
              <p className="mt-1 text-[11px] text-white/65">
                {progressToNextFilm.watchedEpisodesInSegment}/{progressToNextFilm.totalEpisodes} episodi nel tratto corrente
              </p>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-white/10 bg-[#141414] p-4 sm:p-6">
          {visible.length > 0 ? (
            <div className="overflow-x-auto pb-2">
              <div className="relative h-[760px] w-max min-w-[3000px] px-6 py-16 sm:h-[820px] sm:min-w-[3800px] sm:px-10">
                <div className="absolute left-0 right-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-[#424850]" />

                <div className="relative flex items-center gap-10 sm:gap-4">
                  {visible.map((item) => {
                    const resolvedUrls = initialEpisodeUrlsByFilmKey[item.key];
                    const beforeSeason = resolvedUrls?.beforeSeason ?? item.beforeSeason;
                    const beforeEpisodeNum = resolvedUrls?.beforeEpisode ?? item.beforeEpisodeNumber;
                    const afterSeason = resolvedUrls?.afterSeason ?? item.afterSeason;
                    const afterEpisodeNum = resolvedUrls?.afterEpisode ?? item.afterEpisodeNumber;

                    const beforeCode = formatSeasonEpisode(beforeSeason, beforeEpisodeNum);
                    const afterCode = formatSeasonEpisode(afterSeason, afterEpisodeNum);

                    const beforeThumbnailSrc =
                      getYouTubeThumbnailFromUrl(resolvedUrls?.beforeEpisodeYoutubeUrl) ??
                      LOCAL_EPISODE_THUMBNAIL_BY_CODE[beforeCode] ??
                      EP_IMG;
                    const afterThumbnailSrc =
                      getYouTubeThumbnailFromUrl(resolvedUrls?.afterEpisodeYoutubeUrl) ??
                      LOCAL_EPISODE_THUMBNAIL_BY_CODE[afterCode] ??
                      EP_IMG;

                    const beforeLabel = `${beforeCode} • ${
                      resolvedUrls?.beforeEpisodeTitle ?? item.beforeEpisode
                    }`;
                    const afterLabel = `${afterCode} • ${
                      resolvedUrls?.afterEpisodeTitle ?? item.afterEpisode
                    }`;

                    const isBeforeWatched = Boolean(watchedBySeason[beforeSeason]?.[beforeEpisodeNum]);
                    const isAfterWatched = Boolean(watchedBySeason[afterSeason]?.[afterEpisodeNum]);
                    const filmImageSrc = FILM_IMAGE_BY_BASE[item.filmImageBase] ?? null;

                    return (
                      <div key={item.key} className="relative h-[640px] w-[520px] shrink-0">
                        <div className="absolute left-1/2 bottom-[calc(50%+20px)] flex -translate-x-1/2 items-end justify-center gap-7 sm:gap-10">
                          <div className="relative w-[220px]">
                            <Link
                              href={`/stagione/${beforeSeason}`}
                              className={`block rounded-xl border p-2 shadow-lg shadow-black/35 transition hover:border-white/40 ${
                                isBeforeWatched ? "border-sky-400/30 bg-sky-500/15" : "border-white/15 bg-[#1b1b1b]"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={beforeThumbnailSrc}
                                alt={beforeLabel}
                                className="h-28 w-full rounded-lg object-cover"
                                loading="lazy"
                                onError={(event) => {
                                  const localFallback = LOCAL_EPISODE_THUMBNAIL_BY_CODE[beforeCode];
                                  if (localFallback && event.currentTarget.src !== localFallback) {
                                    event.currentTarget.src = localFallback;
                                    return;
                                  }
                                  event.currentTarget.src = EP_IMG;
                                }}
                              />
                              <p className="mt-1.5 line-clamp-2 text-[10px] text-white/90">{beforeLabel}</p>
                            </Link>
                            <div className="pointer-events-none absolute bottom-[-24px] left-1/2 h-6 w-[2px] -translate-x-1/2 bg-[#424850]" />
                            <div className="pointer-events-none absolute bottom-[-32px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-[#696f79] bg-[#424850] shadow-[0_0_0_3px_rgba(20,20,20,0.9)]" />
                          </div>

                          <div className="relative w-[210px]">
                            <Link
                              href={`/stagione/${afterSeason}`}
                              className={`block rounded-xl border p-2 shadow-lg shadow-black/35 transition hover:border-white/40 ${
                                isAfterWatched ? "border-sky-400/30 bg-sky-500/15" : "border-white/15 bg-[#1b1b1b]"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={afterThumbnailSrc}
                                alt={afterLabel}
                                className="h-28 w-full rounded-lg object-cover"
                                loading="lazy"
                                onError={(event) => {
                                  const localFallback = LOCAL_EPISODE_THUMBNAIL_BY_CODE[afterCode];
                                  if (localFallback && event.currentTarget.src !== localFallback) {
                                    event.currentTarget.src = localFallback;
                                    return;
                                  }
                                  event.currentTarget.src = EP_IMG;
                                }}
                              />
                              <p className="mt-1.5 line-clamp-2 text-[10px] text-white/90">{afterLabel}</p>
                            </Link>
                            <div className="pointer-events-none absolute bottom-[-24px] left-1/2 h-6 w-[2px] -translate-x-1/2 bg-[#424850]" />
                            <div className="pointer-events-none absolute bottom-[-32px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-[#696f79] bg-[#424850] shadow-[0_0_0_3px_rgba(20,20,20,0.9)]" />
                          </div>
                        </div>

                        <div className="absolute left-1/2 top-[calc(50%+56px)] flex -translate-x-1/2 justify-center">
                          <div className="relative w-[250px] sm:w-[260px]">
                            <div className="pointer-events-none absolute left-1/2 top-[-24px] h-6 w-[2px] -translate-x-1/2 bg-[#424850]" />
                            <div className="pointer-events-none absolute left-1/2 top-[-32px] h-4 w-4 -translate-x-1/2 rounded-full border border-[#696f79] bg-[#424850] shadow-[0_0_0_3px_rgba(20,20,20,0.9)]" />

                            <div
                              className={`rounded-xl border p-2 shadow-lg shadow-black/35 ${
                                Boolean(watchedFilmsByKey[item.key]) ? "border-cyan-300/50 bg-cyan-500/10" : "border-white/15 bg-[#1b1b1b]"
                              }`}
                            >
                              <div className="flex h-[190px] items-center justify-center overflow-hidden rounded-lg bg-black/30 sm:h-[210px]">
                                {filmImageSrc ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={filmImageSrc}
                                    alt={item.filmTitle}
                                    className="max-h-full max-w-full h-auto w-auto object-contain"
                                    loading="lazy"
                                  />
                                ) : (
                                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-zinc-900 to-black p-4 text-center">
                                    <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                                      {item.era}
                                    </span>
                                    <p className="mt-2 text-xs font-bold text-white/85">{item.filmTitle}</p>
                                  </div>
                                )}
                              </div>
                              <p className="mt-2 line-clamp-2 px-1 text-center text-xs font-semibold leading-tight text-white">
                                {item.filmTitle}
                              </p>
                              <button
                                type="button"
                                onClick={() => toggleFilmWatched(item.key)}
                                className={`mt-2 w-full rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                                  Boolean(watchedFilmsByKey[item.key])
                                    ? "border-cyan-300/60 bg-cyan-500/20 text-cyan-100"
                                    : "border-white/20 bg-white/5 text-white/75 hover:bg-white/10"
                                }`}
                              >
                                {Boolean(watchedFilmsByKey[item.key]) ? "Film visto ✓" : "Segna film visto"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-white/65">
              {getUIText("noItemsFilter", language)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
