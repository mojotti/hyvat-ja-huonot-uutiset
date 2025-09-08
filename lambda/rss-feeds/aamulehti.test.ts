import {
  fetchAamulehtiNewsFeed,
  parseAamulehtiRssXml,
} from "../rss-feeds/aamulehti";

const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Aamulehti</title>
    <item>
      <title>Aamulehti Testi otsikko</title>
      <link>https://www.aamulehti.fi/uutiset/aa-test/456</link>
      <description>AL kuvaus.</description>
      <pubDate>Sun, 07 Sep 2025 09:15:00 +0300</pubDate>
      <category>pirkanmaa</category>
      <guid isPermaLink="false">https://www.aamulehti.fi/uutiset/aa-test/456</guid>
    </item>
  </channel>
</rss>`;

describe("parseAamulehtiRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseAamulehtiRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
  });
});

describe("fetchAamulehtiNewsFeed", () => {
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

  it("returns simplified Aamulehti item", async () => {
    const items = await fetchAamulehtiNewsFeed("https://mocked");
    expect(items[0]).toMatchObject({
      id: "https://www.aamulehti.fi/uutiset/aa-test/456",
      source: "AAMULEHTI",
      categories: ["pirkanmaa"],
    });
  });
});
