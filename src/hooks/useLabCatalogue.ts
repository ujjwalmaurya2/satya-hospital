import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { previewCart, useLabCart } from '../lib/labCart';
import { DEFAULT_LAB_CONFIG, labService, type LabConfig, type LabPackage, type LabTest } from '../services/labService';

interface Catalogue {
  tests: LabTest[];
  packages: LabPackage[];
  config: LabConfig;
}

const emptyCatalogue: Catalogue = { tests: [], packages: [], config: DEFAULT_LAB_CONFIG };
let recentCatalogue: { viewerId: string | undefined; data: Catalogue; expiresAt: number } | undefined;

export function useLabCatalogue(reuseRecent = false) {
  const cartApi = useLabCart();
  const viewerId = useAuth().user?.id;
  const [catalogue, setCatalogue] = useState(emptyCatalogue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);

  const load = useCallback(async (allowRecent: boolean) => {
    const ticket = ++request.current;
    setError(null);
    if (allowRecent && recentCatalogue && recentCatalogue.viewerId === viewerId && recentCatalogue.expiresAt > Date.now()) {
      setCatalogue(recentCatalogue.data);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [result, config] = await Promise.all([labService.catalogue(), labService.config()]);
      if (ticket !== request.current) return;
      const data = {
        tests: result.tests.filter(test => test.is_active),
        packages: result.packages.filter(pkg => pkg.is_active),
        config,
      };
      if (reuseRecent) recentCatalogue = { viewerId, data, expiresAt: Date.now() + 30_000 };
      setCatalogue(data);
    } catch (reason) {
      if (ticket === request.current) setError(reason instanceof Error ? reason.message : 'Could not load the test list.');
    } finally {
      if (ticket === request.current) setLoading(false);
    }
  }, [reuseRecent, viewerId]);

  useEffect(() => {
    void load(reuseRecent);
    return () => { request.current++; };
  }, [load, reuseRecent]);

  const { tests, packages, config } = catalogue;
  const preview = useMemo(() => previewCart(cartApi.cart, tests, packages, config.duplicate_test_rule), [cartApi.cart, tests, packages, config]);
  return { ...cartApi, ...catalogue, loading, error, reload: () => { void load(false); }, preview };
}
