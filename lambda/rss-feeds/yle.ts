import { randomUUID } from "crypto";
import { XMLParser } from "fast-xml-parser";
import { BaseNewsItem } from "./base-news-item";
import { cleanCdata, cleanTitle } from "./utils";

interface YleRssRawItem {
  title: string;
  description?: string;
  link?: string;
  guid?: string | { [k: string]: any };
  pubDate?: string;
  category?: string | string[];
  enclosure?: { url?: string; type?: string; length?: string } | string;
}

export interface YleEnrichedItem {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  tags: string[];
  img: {
    url: string | null;
    type: string | null;
    metadata: any;
  };
}

export function parseYleRssXml(xml: string): { rawItems: YleRssRawItem[] } {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
  });
  const parsed = parser.parse(xml);
  const channelItem = parsed?.rss?.channel?.item;
  let rawItems: YleRssRawItem[] = [];
  if (Array.isArray(channelItem)) rawItems = channelItem as YleRssRawItem[];
  else if (channelItem && typeof channelItem === "object")
    rawItems = [channelItem as YleRssRawItem];
  return { rawItems };
}
export async function fetchYleNewsFeed(
  feedUrl?: string
): Promise<BaseNewsItem[]> {
  const FEED_URL =
    feedUrl ||
    process.env.YLE_FEED_URL ||
    "https://feeds.yle.fi/uutiset/v1/majorHeadlines/YLE_UUTISET.rss";
  const res = await fetch(FEED_URL, { headers: { "User-Agent": "news-bot" } });
  if (!res.ok) {
    console.error("Failed to fetch YLE feed", res.status, res.statusText);
    return [];
  }
  const xml = await res.text();
  const { rawItems } = parseYleRssXml(xml);
  return rawItems.map((ri) => {
    const guidValue =
      typeof ri.guid === "object" ? (ri.guid as any)?.["#text"] : ri.guid;
    const baseIdSource = (
      guidValue ||
      ri.link ||
      ri.title ||
      randomUUID()
    ).split("?")[0];
    return {
      id: baseIdSource,
      title: cleanTitle(ri.title),
      description: cleanCdata(ri.description),
      link: ri.link?.split("?origin=rss")[0],
      pubDate: ri.pubDate,
      categories: Array.isArray(ri.category)
        ? (ri.category as string[])
        : ri.category
        ? [ri.category]
        : [],
      source: "YLE",
    } as BaseNewsItem;
  });
}

export async function fetchYleNewsFeedEnriched(
  feedUrl?: string
): Promise<YleEnrichedItem[]> {
  const FEED_URL =
    feedUrl ||
    process.env.YLE_FEED_URL ||
    "https://feeds.yle.fi/uutiset/v1/majorHeadlines/YLE_UUTISET.rss";
  const res = await fetch(FEED_URL, { headers: { "User-Agent": "news-bot" } });
  if (!res.ok) {
    console.error("Failed to fetch YLE feed", res.status, res.statusText);
    return [];
  }
  const xml = await res.text();
  const { rawItems } = parseYleRssXml(xml);
  return rawItems.map((ri) => {
    const categories = Array.isArray(ri.category)
      ? (ri.category as string[])
      : ri.category
      ? [ri.category]
      : [];
    let enclosureUrl: string | null = null;
    let enclosureType: string | null = null;
    let enclosureMeta: any = null;
    if (ri.enclosure && typeof ri.enclosure === "object") {
      enclosureUrl = (ri.enclosure as any).url || null;
      enclosureType = (ri.enclosure as any).type || null;
      enclosureMeta = ri.enclosure;
    }
    const guidValue =
      typeof ri.guid === "object" ? (ri.guid as any)?.["#text"] : ri.guid;
    // Deterministic ID based on guid/link/title (in that order), fallback to random UUID
    // Also strip any query params for deduplication
    const id = (guidValue || ri.link || ri.title).split("?")[0];
    return {
      id,
      title: cleanTitle(ri.title),
      link: (ri.link || "").split("?origin=rss")[0],
      description: cleanCdata(ri.description),
      pubDate: ri.pubDate || "",
      tags: categories,
      img: { url: enclosureUrl, type: enclosureType, metadata: enclosureMeta },
    } as YleEnrichedItem;
  });
}
