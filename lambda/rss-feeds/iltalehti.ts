import { BaseNewsItem } from "./base-news-item"; // Shared interface
import { fetchGenericFeed, parseRssXml, RawRssItem } from "./rss-common";

export function parseIltalehtiRssXml(xml: string): { rawItems: RawRssItem[] } {
  return { rawItems: parseRssXml(xml) };
}

export async function fetchIltalehtiNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  return fetchGenericFeed("ILTALEHTI", feedUrl);
}
