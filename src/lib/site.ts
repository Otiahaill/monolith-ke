export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (process.env.CF_PAGES_URL) return process.env.CF_PAGES_URL.replace(/\/$/, "");
  return "http://localhost:3000";
}
