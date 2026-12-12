import { describe, expect, it, vi } from 'vitest';
import { lazyRoute, preloadRoute } from '../lib/routePreload';

describe('route preloading', () => {
  it('shares an import across aliases and overlapping navigation', async () => {
    const importer = vi.fn(async () => ({ default: () => null }));
    lazyRoute(['/test-pathology', '/test-departments'], importer);
    await Promise.all([preloadRoute('/test-pathology'), preloadRoute('/test-departments')]);
    expect(importer).toHaveBeenCalledTimes(1);
  });

  it('retries a speculative import that failed', async () => {
    const importer = vi.fn(async () => ({ default: () => null }));
    importer.mockRejectedValueOnce(new Error('Offline'));
    lazyRoute('/test-booking/:reference', importer);
    await preloadRoute('/test-booking/example');
    await preloadRoute('/test-booking/example');
    expect(importer).toHaveBeenCalledTimes(2);
  });
});
