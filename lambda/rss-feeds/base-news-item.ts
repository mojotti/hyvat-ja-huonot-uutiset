export interface BaseNewsItem {
  id: string;
  title: string;
  description: string;
  link?: string;
  pubDate?: string;
  categories?: string[];
  source: string;
}
