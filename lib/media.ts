import assets from "./media-assets.json";

const urls: Record<string, string> = assets;
const originalPaths = new Map(Object.entries(urls).map(([path, url]) => [url, path]));

export function mediaUrl(path: string): string {
  return urls[path] ?? path;
}

export function originalMediaPath(url: string): string {
  return originalPaths.get(url) ?? url;
}
