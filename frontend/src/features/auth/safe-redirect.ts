/** Only pages of this site may follow sign-in. Anything else is dropped. */
export function safeRedirect(value: string | null | undefined): string {
  if (!value) return "";
  try {
    const url = new URL(value, "http://same.site");
    const local = value.startsWith("/") && url.origin === "http://same.site";
    return local ? url.pathname + url.search + url.hash : "";
  } catch {
    return "";
  }
}
