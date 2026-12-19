import { describe, expect, it } from 'vitest';
import { validateAndNormalizeBackup } from './exportImport';

describe('Backup validation and deduplication', () => {
  it('rejects malformed JSON, unsupported versions, and invalid profiles', () => {
    expect(() => validateAndNormalizeBackup('not-json')).toThrow('not valid JSON');
    expect(() => validateAndNormalizeBackup(JSON.stringify({ version: 99 }))).toThrow('Unsupported backup version');
    expect(() =>
      validateAndNormalizeBackup(
        JSON.stringify({
          version: 1,
          profile: { username: 'User', journeyStartDate: 'invalid', totalXp: 0 },
        })
      )
    ).toThrow('invalid or corrupted');
  });

  it('deduplicates duplicate records by primary key and normalizes profile', () => {
    const raw = JSON.stringify({
      version: 1,
      profile: {
        lifeId: 'LIFE-ABC123',
        username: 'Alex',
        journeyStartDate: '2026-12-17',
        totalXp: 150,
        shieldsUsedDates: ['2026-12-18', '2026-12-18', 'bad-date'],
      },
      habits: [
        { id: 'h1', title: 'Old' },
        { id: 'h1', title: 'Latest' },
      ],
      daySummaries: [
        { date: '2026-12-17', status: 'full' },
        { date: '2026-12-17', status: 'minimum' },
        { date: 'not-a-date', status: 'full' },
      ],
    });

    const normalized = validateAndNormalizeBackup(raw);
    expect(normalized.profile.id).toBe('default');
    expect(normalized.profile.shieldsUsedDates).toEqual(['2026-12-18']);
    expect(normalized.habits).toHaveLength(1);
    expect(normalized.habits[0].title).toBe('Latest');
    expect(normalized.daySummaries).toHaveLength(1);
    expect(normalized.daySummaries[0].status).toBe('minimum');
  });
});
