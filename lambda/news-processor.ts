import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  TranslateClient,
  TranslateTextCommand,
} from "@aws-sdk/client-translate";
import {
  ComprehendClient,
  DetectSentimentCommand,
} from "@aws-sdk/client-comprehend";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
} from "@aws-sdk/lib-dynamodb";
import { fetchYleNewsFeed } from "./rss-feeds/yle";
import { fetchHsNewsFeed } from "./rss-feeds/hs";
import { fetchIsNewsFeed } from "./rss-feeds/is";
import { fetchIltalehtiNewsFeed } from "./rss-feeds/iltalehti";
import { fetchAamulehtiNewsFeed } from "./rss-feeds/aamulehti";
import { fetchKauppalehtiNewsFeed } from "./rss-feeds/kauppalehti";
import { fetchDigitodayNewsFeed } from "./rss-feeds/digitoday";
import { BaseNewsItem } from "./rss-feeds/base-news-item";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const translate = new TranslateClient({});
const comprehend = new ComprehendClient({});

const TABLE_NAME = process.env.TABLE_NAME!;

interface ProcessedNewsItem extends BaseNewsItem {
  translatedTitle: string;
  translatedDescription: string;
  sentiment: string;
  positiveScore: number;
  negativeScore: number;
  neutralScore: number;
  mixedScore: number;
  ttl: number;
  createdAt: string;
}

export const handler = async () => {
  // All feed fetchers (include specialized YLE + generic-based others)
  const feedFetchers: { name: string; fn: () => Promise<BaseNewsItem[]> }[] = [
    { name: "YLE", fn: fetchYleNewsFeed },
    { name: "HS", fn: fetchHsNewsFeed },
    { name: "IS", fn: fetchIsNewsFeed },
    { name: "ILTALEHTI", fn: fetchIltalehtiNewsFeed },
    { name: "AAMULEHTI", fn: fetchAamulehtiNewsFeed },
    { name: "KAUPPALEHTI", fn: fetchKauppalehtiNewsFeed },
    { name: "DIGITODAY", fn: fetchDigitodayNewsFeed },
  ];

  // Fetch all feeds in parallel and tolerate failures.
  const fetchResults = await Promise.allSettled(
    feedFetchers.map((f) => f.fn())
  );

  const perFeed: Record<string, { fetched: number; error?: string }> = {};
  const allItems: BaseNewsItem[] = [];
  fetchResults.forEach((res, idx) => {
    const { name } = feedFetchers[idx];
    if (res.status === "fulfilled") {
      perFeed[name] = { fetched: res.value.length };
      allItems.push(...res.value);
    } else {
      perFeed[name] = {
        fetched: 0,
        error: res.reason?.message || String(res.reason),
      };
      console.error(`Feed ${name} failed`, res.reason);
    }
  });

  // Deduplicate across feeds by id (first occurrence wins)
  const uniqueMap = new Map<string, BaseNewsItem>();
  for (const item of allItems) {
    if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
  }
  const uniqueItems = Array.from(uniqueMap.values());

  const now = Date.now();
  const ttlSeconds = Math.floor((now + 24 * 60 * 60 * 1000) / 1000); // 24h TTL
  let processedCount = 0;
  let skippedExistingCount = 0;

  for (const item of uniqueItems) {
    // Deduplication in DynamoDB
    const existing = await ddb.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { id: item.id },
      })
    );
    if (existing.Item) {
      skippedExistingCount++;
      continue;
    }

    // Translate title & description (independently, but sequential to stay under TPS limits)
    const [translatedTitleRes, translatedDescriptionRes] = await Promise.all([
      translate.send(
        new TranslateTextCommand({
          Text: item.title,
          SourceLanguageCode: "fi",
          TargetLanguageCode: "en",
        })
      ),
      translate.send(
        new TranslateTextCommand({
          Text: item.description,
          SourceLanguageCode: "fi",
          TargetLanguageCode: "en",
        })
      ),
    ]);

    const sentimentRes = await comprehend.send(
      new DetectSentimentCommand({
        Text: translatedDescriptionRes.TranslatedText || "",
        LanguageCode: "en",
      })
    );

    const processed: ProcessedNewsItem = {
      id: item.id,
      title: item.title,
      description: item.description,
      link: item.link,
      pubDate: item.pubDate,
      categories: item.categories,
      source: item.source,
      translatedTitle: translatedTitleRes.TranslatedText || "",
      translatedDescription: translatedDescriptionRes.TranslatedText || "",
      sentiment: sentimentRes.Sentiment || "NEUTRAL",
      positiveScore: sentimentRes.SentimentScore?.Positive ?? 0,
      negativeScore: sentimentRes.SentimentScore?.Negative ?? 0,
      neutralScore: sentimentRes.SentimentScore?.Neutral ?? 0,
      mixedScore: sentimentRes.SentimentScore?.Mixed ?? 0,
      ttl: ttlSeconds,
      createdAt: new Date(now).toISOString(),
    };

    await ddb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: processed,
      })
    );
    processedCount++;
  }

  const feedsSucceeded = Object.values(perFeed).filter((f) => !f.error).length;
  const feedsFailed = Object.values(perFeed).filter((f) => f.error).length;

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: "Processed news items from multiple feeds",
      feedsAttempted: feedFetchers.length,
      feedsSucceeded,
      feedsFailed,
      perFeed,
      totalFetchedItems: allItems.length,
      uniqueItems: uniqueItems.length,
      processedCount,
      skippedExistingCount,
    }),
  };
};
