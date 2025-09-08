import { fetchYleNewsFeedEnriched, parseYleRssXml } from "../rss-feeds/yle";

// Sample minimal YLE-like RSS snippet (truncated and simplified)
const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Yle Uutiset | Pääuutiset</title>
    <item>
      <title>Testiotsikko</title>
      <link>https://yle.fi/a/74-12345678?origin=rss</link>
      <description>Lyhyt kuvaus uutisesta.</description>
      <pubDate>Sun, 07 Sep 2025 05:31:28 +0300</pubDate>
      <category>kategoria1</category>
      <category>kategoria2</category>
      <guid isPermaLink="false">https://yle.fi/a/74-12345678</guid>
      <enclosure url="https://images.cdn.yle.fi/image/upload/example.jpg" type="image/jpeg" length="0" />
    </item>
  </channel>
</rss>`;

describe("parseYleRssXml", () => {
  it("extracts raw items", () => {
    const { rawItems } = parseYleRssXml(sampleRss);
    expect(rawItems).toHaveLength(1);
    const first = rawItems[0] as any;
    expect(first.title).toBe("Testiotsikko");
    expect(first.category).toBeDefined();
  });
});

describe("fetchYleNewsFeedEnriched", () => {
  // Mock global fetch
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

  it("returns enriched structure with expected fields", async () => {
    const enriched = await fetchYleNewsFeedEnriched("https://mocked");
    expect(enriched).toHaveLength(1);
    const item = enriched[0];
    expect(item).toMatchObject({
      id: "https://yle.fi/a/74-12345678",
      title: "Testiotsikko",
      link: "https://yle.fi/a/74-12345678",
      description: "Lyhyt kuvaus uutisesta.",
      pubDate: "Sun, 07 Sep 2025 05:31:28 +0300",
      tags: ["kategoria1", "kategoria2"],
      img: {
        url: "https://images.cdn.yle.fi/image/upload/example.jpg",
        type: "image/jpeg",
      },
    });
    expect(item.img.metadata).toBeTruthy();
  });
});
