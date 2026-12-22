export function siteOrigin(siteUrl: string) {
  return siteUrl.replace(/\/+$/, "");
}
