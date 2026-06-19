/**
 * Tenant asset manifest — maps asset keys to bundled resources.
 * In production these would resolve from a CDN with tenant-prefixed paths.
 */
export const ASSET_MANIFEST: Record<string, string> = {
  'global/logo.svg': '/assets/global/logo.svg',
  'global/hero-default.jpg': '/assets/global/hero-default.svg',
  'berlin/logo.svg': '/assets/berlin/logo.svg',
  'berlin/hero-brandenburg.jpg': '/assets/berlin/hero.svg',
  'munich/logo.svg': '/assets/munich/logo.svg',
  'munich/hero-marienplatz.jpg': '/assets/munich/hero.svg',
  'hamburg/logo.svg': '/assets/hamburg/logo.svg',
  'hamburg/hero-harbour.jpg': '/assets/hamburg/hero.svg',
};

export function resolveAssetUrl(assetKey: string): string {
  return ASSET_MANIFEST[assetKey] ?? ASSET_MANIFEST['global/logo.svg'];
}
