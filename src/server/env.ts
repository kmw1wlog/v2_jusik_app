import { z } from "zod";

const envSchema = z.object({
  KIS_APP_KEY: z.string().optional(),
  KIS_APP_SECRET: z.string().optional(),
  KIS_BASE_URL: z.string().url().optional(),
  NAVER_CLIENT_ID: z.string().optional(),
  NAVER_CLIENT_SECRET: z.string().optional(),
  NAVER_SEARCH_BASE_URL: z.string().url().default("https://openapi.naver.com/v1/search"),
  OPENDART_API_KEY: z.string().optional(),
  OPENDART_BASE_URL: z.string().url().default("https://opendart.fss.or.kr/api"),
  COMMUNITY_NAVER_FINANCE_BOARD_URL_TEMPLATE: z.string().default("https://finance.naver.com/item/board.naver?code={code}"),
  COMMUNITY_NAVER_FINANCE_NEWS_URL_TEMPLATE: z.string().default("https://finance.naver.com/item/news.naver?code={code}"),
  COMMUNITY_REDDIT_SEARCH_URL_TEMPLATE: z.string().default("https://www.reddit.com/search/?q={query}&type=link"),
  COMMUNITY_X_SEARCH_URL_TEMPLATE: z.string().default("https://x.com/search?q={query}&src=typed_query&f=live"),
  COMMUNITY_GOOGLE_NEWS_SEARCH_URL_TEMPLATE: z.string().default("https://news.google.com/search?q={query}&hl=ko&gl=KR&ceid=KR:ko"),
  QWEN_API_KEY: z.string().optional(),
  QWEN_BASE_URL: z.string().url().optional(),
  QWEN_MODEL: z.string().default("qwen-plus")
});

export const env = envSchema.parse(process.env);

export function providerEnabled(keys: Array<keyof typeof env>) {
  return keys.every((key) => Boolean(env[key]));
}
