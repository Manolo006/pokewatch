import { getTimelineEpisodeUrls } from "@/app/lib/timelineEpisodes";
import TimelineClient from "./TimelineClient";

export default async function TimelineFilmPage() {
  const urlsByFilmKey = await getTimelineEpisodeUrls();
  return <TimelineClient initialEpisodeUrlsByFilmKey={urlsByFilmKey} />;
}
