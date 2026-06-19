import { describe, expect, it } from 'vitest';
import { getConfig, buildResolvedConfig } from './get-config';

describe('config-engine', () => {
  it('resolves global defaults for default tenant', () => {
    expect(getConfig<string>('platform.name', 'default')).toBe('Stadtportal');
    expect(getConfig<number>('platform.maxUploadMb', 'default')).toBe(50);
  });

  it('applies tenant overrides over global config', () => {
    expect(getConfig<string>('platform.name', 'berlin')).toBe('Berlin Smart City Portal');
    expect(getConfig<number>('platform.maxUploadMb', 'berlin')).toBe(100);
  });

  it('applies asset-level overrides with highest priority', () => {
    const config = buildResolvedConfig('berlin');
    expect(config.styles).toEqual(
      expect.objectContaining({ '--brand-primary': '#b91c1c' }),
    );
    expect(config.assets).toEqual(
      expect.objectContaining({ heroImage: 'berlin/hero-brandenburg.jpg' }),
    );
  });

  it('deep-merges nested module configuration', () => {
    const modules = getConfig<Record<string, { enabled: boolean; order: number }>>(
      'modules',
      'munich',
    );
    expect(modules.digitalTwin.enabled).toBe(true);
    expect(modules.dashboards.order).toBe(1);
  });

  it('throws for unknown keys without fallback', () => {
    expect(() => getConfig('nonexistent.deep.key', 'default')).toThrow();
  });
});
