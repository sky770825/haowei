/**
 * 環境變數集中讀取：本機用 .env，正式環境由 Secret Manager 注入。
 * 勿在程式碼中硬編碼 localhost / API URL。
 */
export const config = {
  apiBaseUrl:
    (import.meta.env.VITE_API_BASE_URL as string | undefined) || "",
} as const;
