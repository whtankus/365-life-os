import { describe, expect, it } from 'vitest';
import { buildStarterCourses } from '../data/starterCourses';
import { PLATFORM_CATALOG } from '../services/integrations';
import { suggestFileCategory } from '../services/fileManager';
import { getAndroidUsageAccessStatus } from './androidUsageBridge';

describe('Academy starter courses & Android UsageStats bridge', () => {
  it('seeds all 9 starter subjects with uncompleted lessons', () => {
    const courses = buildStarterCourses();
    const subjects = new Set(courses.map((c) => c.subject));
    expect(courses.length).toBeGreaterThanOrEqual(19);
    expect(subjects.has('Java')).toBe(true);
    expect(subjects.has('Spring Boot')).toBe(true);
    expect(subjects.has('SQL')).toBe(true);
    expect(subjects.has('DSA')).toBe(true);
    expect(subjects.has('Physics')).toBe(true);
    expect(subjects.has('Astronomy')).toBe(true);
    expect(subjects.has('Economics')).toBe(true);
    expect(subjects.has('Psychology')).toBe(true);
    for (const c of courses) {
      expect(c.certificateIssuedAt).toBeUndefined();
      const lessons = c.modules.flatMap((m) => m.lessons);
      expect(lessons.length).toBeGreaterThan(0);
      expect(lessons.every((l) => !l.completed)).toBe(true);
    }
  });

  it('reports web PWA limitation transparently when Android Capacitor plugin is absent', async () => {
    const status = await getAndroidUsageAccessStatus();
    expect(status.available).toBe(false);
    expect(status.permissionGranted).toBe(false);
    expect(status.platform).toBe('web-pwa');
    expect(status.reason.length).toBeGreaterThan(10);
  });

  it('auto-suggests file categories and provides 31 connected platform entries', () => {
    expect(suggestFileCategory('spring-boot-jpa-notes.pdf')).toBe('Java and Spring Boot');
    expect(suggestFileCategory('quantum_wavefunction.md')).toBe('Physics');
    expect(suggestFileCategory('sicilian_defense_games.pgn')).toBe('Chess');
    expect(PLATFORM_CATALOG.length).toBeGreaterThanOrEqual(31);
    const ids = new Set(PLATFORM_CATALOG.map((p) => p.id));
    expect(ids.has('github')).toBe(true);
    expect(ids.has('edclub')).toBe(true);
    expect(ids.has('chess')).toBe(true);
    expect(ids.has('lichess')).toBe(true);
  });
});
