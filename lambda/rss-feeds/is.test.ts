import { fetchIsNewsFeed, parseIsRssXml } from "../rss-feeds/is";

const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>IS Uutiset</title>
    <item>
      <title>IS Testi otsikko</title>
      <link>https://www.is.fi/uutiset/art-2000000000002.html</link>
      <description>IS kuvaus.</description>
      <pubDate>Sun, 07 Sep 2025 09:05:00 +0300</pubDate>
      <category>uutiset</category>
      <guid isPermaLink="false">https://www.is.fi/uutiset/art-2000000000002.html</guid>
    </item>
  </channel>
</rss>`;

describe("parseIsRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseIsRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
  });
});

describe("fetchIsNewsFeed", () => {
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

  it("returns simplified IS item", async () => {
    const items = await fetchIsNewsFeed("https://mocked");
    expect(items[0]).toMatchObject({
      id: "https://www.is.fi/uutiset/art-2000000000002.html",
      source: "IS",
      categories: ["uutiset"],
    });
  });
});
