import { BaseNewsItem } from "./base-news-item";
import { fetchGenericFeed, parseRssXml, RawRssItem } from "./rss-common";

export function parseDigitodayRssXml(xml: string): { rawItems: RawRssItem[] } {
  return { rawItems: parseRssXml(xml) };
}

export async function fetchDigitodayNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  return fetchGenericFeed("DIGITODAY", feedUrl);
}
