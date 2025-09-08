import { fetchHsNewsFeed, parseHsRssXml } from "../rss-feeds/hs";

const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>HS tuoreimmat</title>
    <item>
      <title>HS Testi otsikko</title>
      <link>https://www.hs.fi/uutiset/art-2000000000001.html</link>
      <description>HS kuvaus.</description>
      <pubDate>Sun, 07 Sep 2025 09:00:00 +0300</pubDate>
      <category>uutiset</category>
      <guid isPermaLink="false">https://www.hs.fi/uutiset/art-2000000000001.html</guid>
    </item>
  </channel>
</rss>`;

describe("parseHsRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseHsRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
  });
});

describe("fetchHsNewsFeed", () => {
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

  it("returns simplified HS item", async () => {
    const items = await fetchHsNewsFeed("https://mocked");
    expect(items[0]).toMatchObject({
      id: "https://www.hs.fi/uutiset/art-2000000000001.html",
      source: "HS",
      categories: ["uutiset"],
    });
  });
});
