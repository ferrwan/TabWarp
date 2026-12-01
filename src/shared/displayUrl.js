// URL shown under a tab's title. Kept nearly in full (path, query, hash) so
// tabs on the same site can be told apart by their paths, with small
// readability tweaks. Returns "" when there's nothing useful to show.
export function displayUrl(rawUrl) {
  if (!rawUrl) return "";
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return "";
  }

  // Potentially huge and unreadable
  if (url.protocol === "data:" || url.protocol === "blob:") return "";

  let text = rawUrl;
  if (url.protocol === "http:" || url.protocol === "https:") {
    // Scheme and www. are on nearly every tab; drop them to save room
    text = text.replace(/^https?:\/\/(www\.)?/i, "");
    // "example.com/" -> "example.com"
    if (url.pathname === "/" && !url.search && !url.hash) text = text.replace(/\/$/, "");
  }

  // "/wiki/H%C3%A0_N%E1%BB%99i" -> "/wiki/Hà_Nội"; malformed encoding stays as-is
  try {
    return decodeURI(text);
  } catch {
    return text;
  }
}
