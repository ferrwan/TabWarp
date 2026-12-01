const faviconCache = new Map();

export async function getCachedFaviconDataUrl(pageUrl) {
  if (!pageUrl) return "";
  if (faviconCache.has(pageUrl)) return faviconCache.get(pageUrl);

  try {
    const faviconUrl = new URL(chrome.runtime.getURL("/_favicon/"));
    faviconUrl.searchParams.set("pageUrl", pageUrl);
    faviconUrl.searchParams.set("size", "32");

    const response = await fetch(faviconUrl.toString());
    if (!response.ok) return "";

    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }

    const mimeType = response.headers.get("content-type") || "image/png";
    const dataUrl = `data:${mimeType};base64,${btoa(binary)}`;
    faviconCache.set(pageUrl, dataUrl);
    return dataUrl;
  } catch {
    return "";
  }
}
