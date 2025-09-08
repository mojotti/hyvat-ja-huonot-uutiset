/**
 * Live integration test fetching real RSS feeds.
 * Disabled by default – enable by setting env RUN_RSS_INTEGRATION=1
 * Skips silently if network is unavailable or feed returns non-OK.
 */
import { fetchYleNewsFeed } from "./yle";
import { fetchIltalehtiNewsFeed } from "./iltalehti";
import { fetchHsNewsFeed } from "./hs";
import { fetchIsNewsFeed } from "./is";
import { fetchKauppalehtiNewsFeed } from "./kauppalehti";
import { fetchAamulehtiNewsFeed } from "./aamulehti";
import { fetchDigitodayNewsFeed } from "./digitoday";

const RUN = process.env.RUN_RSS_INTEGRATION === "1";

// Helper to wrap fetchers and not fail build if single feed fails
async function safeFetch<T>(
  fn: () => Promise<T[]>,
  label: string
): Promise<T[] | null> {
  try {
    const items: any[] = await fn();
    if (!Array.isArray(items) || items.length === 0) {
      console.warn(`[integration] ${label}: returned 0 items`);
    } else {
      const sample = items[0];
      console.log(
        `[integration] ${label}: count=${items.length} firstTitle=${sample.title}`
      );
    }
    return items;
  } catch (e: any) {
    console.warn(`[integration] ${label} fetch error:`, e.message || e);
    return null;
  }
}

const feeds: Array<[string, () => Promise<any[]>]> = [
  ["YLE", () => fetchYleNewsFeed()],
  ["ILTALEHTI", () => fetchIltalehtiNewsFeed()],
  ["HS", () => fetchHsNewsFeed()],
  ["IS", () => fetchIsNewsFeed()],
  ["KAUPPALEHTI", () => fetchKauppalehtiNewsFeed()],
  ["AAMULEHTI", () => fetchAamulehtiNewsFeed()],
  ["DIGITODAY", () => fetchDigitodayNewsFeed()],
];

(RUN ? describe : describe.skip)("live RSS integration", () => {
  jest.setTimeout(30000);

  test.each(feeds)(
    "fetch %s feed returns items or at least empty array",
    async (label, fn) => {
      const items = await safeFetch(fn, label);
      expect(items).not.toBeNull();
      if (items && items.length > 0) {
        const first = items[0];
        expect(first.id).toBeTruthy();
        expect(first.title).toBeTruthy();
        expect(first.source).toBe(label);
      }
    }
  );
});
