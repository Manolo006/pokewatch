import { getSeasonPlaylistUrl } from "@/app/data/seasonPlaylists";
import { timelinePlacements, type TimelineEpisodeUrls } from "@/app/data/timelineMovies";
import { getYouTubePlaylistVideos } from "@/app/lib/youtubePlaylist";

export async function getTimelineEpisodeUrls(): Promise<Record<string, TimelineEpisodeUrls>> {
  const seasonNumbers = [
    ...new Set(
      timelinePlacements.flatMap((item) => [item.beforeSeason, item.afterSeason])
    ),
  ];

  const videosBySeason = new Map<number, Awaited<ReturnType<typeof getYouTubePlaylistVideos>>>();

  await Promise.all(
    seasonNumbers.map(async (season) => {
      const playlistUrl = getSeasonPlaylistUrl(season);
      if (!playlistUrl) {
        videosBySeason.set(season, []);
        return;
      }

      const videos = await getYouTubePlaylistVideos(playlistUrl, 500, "it");
      videosBySeason.set(season, videos);
    })
  );

  const urlsByFilmKey: Record<string, TimelineEpisodeUrls> = {};

  timelinePlacements.forEach((item) => {
    const beforeSeasonVideos = videosBySeason.get(item.beforeSeason) ?? [];
    const afterSeasonVideos = videosBySeason.get(item.afterSeason) ?? [];
    const beforeVideo = beforeSeasonVideos[item.beforeEpisodeNumber - 1];
    const afterVideo = afterSeasonVideos[item.afterEpisodeNumber - 1];

    urlsByFilmKey[item.key] = {
      beforeSeason: item.beforeSeason,
      beforeEpisode: item.beforeEpisodeNumber,
      beforeEpisodeTitle: beforeVideo?.title ?? item.beforeEpisode ?? null,
      beforeEpisodeYoutubeUrl: beforeVideo?.youtubeUrl ?? null,
      afterSeason: item.afterSeason,
      afterEpisode: item.afterEpisodeNumber,
      afterEpisodeTitle: afterVideo?.title ?? item.afterEpisode ?? null,
      afterEpisodeYoutubeUrl: afterVideo?.youtubeUrl ?? null,
    };
  });

  return urlsByFilmKey;
}
