import { expect, it } from 'vitest';
import { prettyDate } from '../components/patient/PatientUI';

it('displays inbox timestamps as dates and times in the hospital timezone', () => {
  const result = prettyDate('2026-12-13T20:10:00Z', { dateStyle: 'medium', timeStyle: 'short' });
  expect(result).toContain('14 Dec 2026');
  expect(result).toContain('1:40');
});
