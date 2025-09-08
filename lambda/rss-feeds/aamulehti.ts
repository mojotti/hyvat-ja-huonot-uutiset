import { BaseNewsItem } from "./base-news-item";
import { fetchGenericFeed, parseRssXml, RawRssItem } from "./rss-common";

export function parseAamulehtiRssXml(xml: string): { rawItems: RawRssItem[] } {
  return { rawItems: parseRssXml(xml) };
}

export async function fetchAamulehtiNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  return fetchGenericFeed("AAMULEHTI", feedUrl);
}
