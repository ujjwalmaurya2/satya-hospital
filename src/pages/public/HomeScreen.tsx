import { lazy, useSyncExternalStore } from 'react';
import { useHospital } from '../../context/HospitalContext';
import { getNextEligibleOpdDate } from '../../lib/tokens';

const DesktopHome = lazy(() => import('./Home').then(m => ({ default: m.Home })));
const PhoneHome = lazy(() => import('./MobileHome').then(m => ({ default: m.MobileHome })));
const tablet = '(min-width: 768px)';

function subscribe(notify: () => void) {
  const media = matchMedia(tablet);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}

export function HomeScreen() {
  const desktop = useSyncExternalStore(subscribe, () => matchMedia(tablet).matches, () => true);
  const { settings } = useHospital();
  if (desktop) return <DesktopHome />;
  const nextEligibleDate = getNextEligibleOpdDate({
    cutoffTimeStr: settings.onlineCutoffTime,
    operatingDays: settings.operatingDays,
    holidays: settings.holidays,
  });
  return <PhoneHome nextEligibleDate={nextEligibleDate} />;
}
