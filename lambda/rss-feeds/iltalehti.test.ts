import {
  fetchIltalehtiNewsFeed,
  parseIltalehtiRssXml,
} from "../rss-feeds/iltalehti";

// Sample minimal Iltalehti-like RSS snippet (simplified)
const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Iltalehti - Etusivu</title>
    <item>
      <title>Testiotsikko IL</title>
      <link>https://www.iltalehti.fi/uutiset/a/1234567890abcdef</link>
      <description>Lyhyt kuvaus Iltalehden uutisesta.</description>
      <pubDate>Sun, 07 Sep 2025 08:15:00 +0300</pubDate>
      <category>uutiset</category>
      <guid isPermaLink="false">https://www.iltalehti.fi/uutiset/a/1234567890abcdef</guid>
    </item>
  </channel>
</rss>`;

describe("parseIltalehtiRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseIltalehtiRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
    const first = rawItems[0] as any;
    expect(first.title).toBe("Testiotsikko IL");
    expect(first.category).toBeDefined();
  });
});

describe("fetchIltalehtiNewsFeed", () => {
  const originalFetch = global.fetch;
  beforeAll(() => {
    // @ts-ignore
    global.fetch = jest.fn(async () => ({
      ok: true,
      text: async () => sampleRss,
    }));
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("returns simplified structure with expected fields", async () => {
    const items = await fetchIltalehtiNewsFeed("https://mocked");
    expect(items).toHaveLength(1);
    const item = items[0];
    expect(item).toMatchObject({
      id: "https://www.iltalehti.fi/uutiset/a/1234567890abcdef",
      title: "Testiotsikko IL",
      link: "https://www.iltalehti.fi/uutiset/a/1234567890abcdef",
      description: "Lyhyt kuvaus Iltalehden uutisesta.",
      pubDate: "Sun, 07 Sep 2025 08:15:00 +0300",
      categories: ["uutiset"],
      source: "ILTALEHTI",
    });
  });
});
