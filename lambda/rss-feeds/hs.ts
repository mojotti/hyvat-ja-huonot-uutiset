import { BaseNewsItem } from "./base-news-item";
import { fetchGenericFeed, parseRssXml, RawRssItem } from "./rss-common";

export function parseHsRssXml(xml: string): { rawItems: RawRssItem[] } {
  return { rawItems: parseRssXml(xml) };
}

export async function fetchHsNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  return fetchGenericFeed("HS", feedUrl);
}
