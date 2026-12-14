import articlesData from './seoArticlesData.json';

export interface SeoArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  tags: string[];
  content: {
    heading: string;
    body: string;
  }[];
  faqs: {
    q: string;
    a: string;
  }[];
}

export const FIXNOTE_SEO_ARTICLES: SeoArticle[] = articlesData;
