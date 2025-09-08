import { BaseNewsItem } from "./base-news-item";
import { fetchGenericFeed, parseRssXml, RawRssItem } from "./rss-common";

export function parseKauppalehtiRssXml(xml: string): {
  rawItems: RawRssItem[];
} {
  return { rawItems: parseRssXml(xml) };
}

export async function fetchKauppalehtiNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  return fetchGenericFeed("KAUPPALEHTI", feedUrl);
}
