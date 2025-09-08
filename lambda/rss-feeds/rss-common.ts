import { randomUUID } from "crypto";
import { XMLParser } from "fast-xml-parser";
import { BaseNewsItem } from "./base-news-item";
import { cleanCdata, cleanTitle } from "./utils";

export interface RawRssItem {
  title?: string;
  description?: string;
  link?: string;
  guid?: string | { [k: string]: any };
  pubDate?: string;
  category?: string | string[];
  enclosure?: { url?: string; type?: string; length?: string } | string;
  [k: string]: any;
}

export interface FeedConfig {
  key: string; // identifier
  source: string; // value for BaseNewsItem.source
  envVar: string; // environment variable override name
  defaultUrl: string; // default feed URL
  sanitizeLink?: (link: string | undefined) => string | undefined;
  transformRawItem?: (ri: RawRssItem, base: BaseNewsItem) => BaseNewsItem;
}

const stripOriginParam = (link?: string) =>
  link ? link.split("?origin=rss")[0] : link;

export const FEED_CONFIGS: Record<string, FeedConfig> = {
  HS: {
    key: "HS",
    source: "HS",
    envVar: "HS_FEED_URL",
    defaultUrl: "https://www.hs.fi/rss/tuoreimmat.xml",
  },
  IS: {
    key: "IS",
    source: "IS",
    envVar: "IS_FEED_URL",
    defaultUrl: "http://www.iltasanomat.fi/rss/uutiset.xml",
  },
  ILTALEHTI: {
    key: "ILTALEHTI",
    source: "ILTALEHTI",
    envVar: "ILTALEHTI_FEED_URL",
    defaultUrl: "http://www.iltalehti.fi/rss.xml",
    sanitizeLink: stripOriginParam,
  },
  YLE: {
    key: "YLE",
    source: "YLE",
    envVar: "YLE_FEED_URL",
    defaultUrl:
      "https://feeds.yle.fi/uutiset/v1/majorHeadlines/YLE_UUTISET.rss",
    sanitizeLink: stripOriginParam,
  },
  KAUPPALEHTI: {
    key: "KAUPPALEHTI",
    source: "KAUPPALEHTI",
    envVar: "KAUPPALEHTI_FEED_URL",
    defaultUrl: "https://feeds.kauppalehti.fi/rss/main",
  },
  AAMULEHTI: {
    key: "AAMULEHTI",
    source: "AAMULEHTI",
    envVar: "AAMULEHTI_FEED_URL",
    defaultUrl: "https://www.aamulehti.fi/rss/uutiset.xml",
  },
  DIGITODAY: {
    key: "DIGITODAY",
    source: "DIGITODAY",
    envVar: "DIGITODAY_FEED_URL",
    defaultUrl: "http://www.digitoday.fi/feeds/Digitoday.xml",
  },
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
});

export function parseRssXml(xml: string): RawRssItem[] {
  const parsed = parser.parse(xml);
  const channelItem = parsed?.rss?.channel?.item;
  if (!channelItem) return [];
  if (Array.isArray(channelItem)) return channelItem as RawRssItem[];
  if (typeof channelItem === "object") return [channelItem as RawRssItem];
  return [];
}

function guidValueOf(guid?: RawRssItem["guid"]): string | undefined {
  if (!guid) return undefined;
  if (typeof guid === "string") return guid;
  return (guid as any)["#text"] || undefined;
}

export async function fetchGenericFeed(
  key: string,
  overrideUrl?: string
): Promise<BaseNewsItem[]> {
  const cfg = FEED_CONFIGS[key];
  if (!cfg) throw new Error(`Unknown feed key: ${key}`);
  const FEED_URL = overrideUrl || process.env[cfg.envVar] || cfg.defaultUrl;
  const res = await fetch(FEED_URL, { headers: { "User-Agent": "news-bot" } });
  if (!res.ok) {
    console.error(`Failed to fetch ${key} feed`, res.status, res.statusText);
    return [];
  }
  const xml = await res.text();
  const rawItems = parseRssXml(xml);
  return rawItems.map((ri) => {
    const guidVal = guidValueOf(ri.guid);
    const baseIdSource = (guidVal || ri.link || ri.title || randomUUID()).split(
      "?"
    )[0];
    const categories = Array.isArray(ri.category)
      ? (ri.category as string[])
      : ri.category
      ? [ri.category]
      : [];
    const link = cfg.sanitizeLink ? cfg.sanitizeLink(ri.link) : ri.link;
    const base: BaseNewsItem = {
      id: baseIdSource,
      title: cleanTitle(ri.title),
      description: cleanCdata(ri.description),
      link,
      pubDate: ri.pubDate,
      categories,
      source: cfg.source,
    };
    return cfg.transformRawItem ? cfg.transformRawItem(ri, base) : base;
  });
}
