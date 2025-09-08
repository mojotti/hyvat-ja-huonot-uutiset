import {
  fetchKauppalehtiNewsFeed,
  parseKauppalehtiRssXml,
} from "../rss-feeds/kauppalehti";

const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Kauppalehti</title>
    <item>
      <title>Kauppalehti Testi otsikko</title>
      <link>https://www.kauppalehti.fi/uutiset/kl-test/123</link>
      <description>KL kuvaus.</description>
      <pubDate>Sun, 07 Sep 2025 09:10:00 +0300</pubDate>
      <category>talous</category>
      <guid isPermaLink="false">https://www.kauppalehti.fi/uutiset/kl-test/123</guid>
    </item>
  </channel>
</rss>`;

describe("parseKauppalehtiRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseKauppalehtiRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
  });
});

describe("fetchKauppalehtiNewsFeed", () => {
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

  it("returns simplified Kauppalehti item", async () => {
    const items = await fetchKauppalehtiNewsFeed("https://mocked");
    expect(items[0]).toMatchObject({
      id: "https://www.kauppalehti.fi/uutiset/kl-test/123",
      source: "KAUPPALEHTI",
      categories: ["talous"],
    });
  });
});
