import { getTimelineEpisodeUrls } from "@/app/lib/timelineEpisodes";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const urlsByFilmKey = await getTimelineEpisodeUrls();

  return Response.json(
    { urlsByFilmKey },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
