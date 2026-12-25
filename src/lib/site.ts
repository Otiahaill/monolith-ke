export const PRODUCTION_SITE_URL = "https://monolith-ke.drianotiato.workers.dev";

function cleanUrl(value: string): string {
  return value.replace(/\/$/, "");
}

function isLocalUrl(value: string): boolean {
  return /localhost|127\.0\.0\.1/i.test(value);
}

export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (fromEnv) {
    const cleaned = cleanUrl(fromEnv);
    if (!(process.env.NODE_ENV === "production" && isLocalUrl(cleaned))) {
      return cleaned;
    }
  }
  if (process.env.CF_PAGES_URL) return cleanUrl(process.env.CF_PAGES_URL);
  return PRODUCTION_SITE_URL;
}
