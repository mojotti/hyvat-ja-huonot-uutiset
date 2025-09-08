import { BaseNewsItem } from "./base-news-item";
import { fetchGenericFeed, parseRssXml, RawRssItem } from "./rss-common";

export function parseIsRssXml(xml: string): { rawItems: RawRssItem[] } {
  return { rawItems: parseRssXml(xml) };
}

export async function fetchIsNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  return fetchGenericFeed("IS", feedUrl);
}
