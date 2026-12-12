import { lazy, type ComponentType } from 'react';
import { matchPath } from 'react-router-dom';

const routes = new Map<string, () => Promise<unknown>>();
const dynamicRoutes = new Map<string, () => Promise<unknown>>();

/** The route and the intent preloader share the same import. Failed speculative loads can be retried. */
export function lazyRoute<T extends ComponentType<any>>(paths: string | string[], importer: () => Promise<{ default: T }>) {
  let pending: ReturnType<typeof importer> | undefined;
  const load = () => pending ??= importer().catch(error => {
    pending = undefined;
    throw error;
  });
  for (const path of typeof paths === 'string' ? [paths] : paths) {
    (path.includes(':') ? dynamicRoutes : routes).set(path, load);
  }
  return lazy(load);
}

export function preloadRoute(path: string) {
  const load = routes.get(path) ?? [...dynamicRoutes].find(([pattern]) => matchPath(pattern, path))?.[1];
  return load?.().catch(() => {});
}

export function canSpeculate() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return navigator.onLine && !connection?.saveData && !connection?.effectiveType?.endsWith('2g');
}
