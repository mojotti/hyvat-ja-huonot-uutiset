import {
  fetchDigitodayNewsFeed,
  parseDigitodayRssXml,
} from "../rss-feeds/digitoday";

const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Digitoday</title>
    <item>
      <title>Digitoday Testi otsikko</title>
      <link>https://www.digitoday.fi/uutiset/dt-test/101112</link>
      <description>DT kuvaus.</description>
      <pubDate>Sun, 07 Sep 2025 09:25:00 +0300</pubDate>
      <category>teknologia</category>
      <guid isPermaLink="false">https://www.digitoday.fi/uutiset/dt-test/101112</guid>
    </item>
  </channel>
</rss>`;

describe("parseDigitodayRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseDigitodayRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
  });
});

describe("fetchDigitodayNewsFeed", () => {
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

  it("returns simplified Digitoday item", async () => {
    const items = await fetchDigitodayNewsFeed("https://mocked");
    expect(items[0]).toMatchObject({
      id: "https://www.digitoday.fi/uutiset/dt-test/101112",
      source: "DIGITODAY",
      categories: ["teknologia"],
    });
  });
});
