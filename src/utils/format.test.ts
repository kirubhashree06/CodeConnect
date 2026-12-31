import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatRelativeDate,
  formatShortDate,
  formatNumber,
  getInitials,
  normalizeRole,
  getRoleLabel,
  getDashboardPathForRole,
  getLanguageColor,
} from './format';

describe('format utilities', () => {
  it('formatNumber abbreviates thousands cleanly', () => {
    assert.equal(formatNumber(0), '0');
    assert.equal(formatNumber(42), '42');
    assert.equal(formatNumber(999), '999');
    assert.equal(formatNumber(1000), '1k');
    assert.equal(formatNumber(1250), '1.3k');
    assert.equal(formatNumber(2000), '2k');
  });

  it('getInitials extracts up to two uppercase initials', () => {
    assert.equal(getInitials('Kavitha Sundaram'), 'KS');
    assert.equal(getInitials('Elena Marie Rostova'), 'EM');
    assert.equal(getInitials('Priya'), 'P');
    assert.equal(getInitials('  single  '), 'S');
    assert.equal(getInitials(''), '');
  });

  it('normalizeRole handles case variations and defaults to DEVELOPER', () => {
    assert.equal(normalizeRole('ADMIN'), 'ADMIN');
    assert.equal(normalizeRole('admin'), 'ADMIN');
    assert.equal(normalizeRole('TEAM_LEADER'), 'TEAM_LEADER');
    assert.equal(normalizeRole('leader'), 'TEAM_LEADER');
    assert.equal(normalizeRole('DEVELOPER'), 'DEVELOPER');
    assert.equal(normalizeRole(null), 'DEVELOPER');
    assert.equal(normalizeRole('unknown'), 'DEVELOPER');
  });

  it('getRoleLabel returns human-readable role names', () => {
    assert.equal(getRoleLabel('ADMIN'), 'Administrator');
    assert.equal(getRoleLabel('TEAM_LEADER'), 'Team Leader');
    assert.equal(getRoleLabel('DEVELOPER'), 'Developer');
  });

  it('getDashboardPathForRole maps each role to its portal path', () => {
    assert.equal(getDashboardPathForRole('ADMIN'), '/admin');
    assert.equal(getDashboardPathForRole('TEAM_LEADER'), '/leader');
    assert.equal(getDashboardPathForRole('DEVELOPER'), '/dashboard');
  });

  it('getLanguageColor returns known brand colors and a fallback', () => {
    assert.equal(getLanguageColor('TypeScript'), '#2563EB');
    assert.equal(getLanguageColor('Python'), '#0284C7');
    assert.equal(getLanguageColor('SQL'), '#7C3AED');
    assert.equal(getLanguageColor('UnknownLang'), '#3B82F6');
  });

  it('formatShortDate formats ISO dates reliably', () => {
    const formatted = formatShortDate('2025-01-15T12:00:00Z');
    assert.match(formatted, /Jan/);
    assert.match(formatted, /15/);
    assert.match(formatted, /2025/);
  });

  it('formatRelativeDate formats recent timestamps properly', () => {
    const nowIso = new Date().toISOString();
    assert.equal(formatRelativeDate(nowIso), 'Just now');

    const tenMinsAgo = new Date(Date.now() - 10 * 60000).toISOString();
    assert.equal(formatRelativeDate(tenMinsAgo), '10m ago');

    const threeHoursAgo = new Date(Date.now() - 3 * 3600000).toISOString();
    assert.equal(formatRelativeDate(threeHoursAgo), '3h ago');

    const yesterday = new Date(Date.now() - 24 * 3600000).toISOString();
    assert.equal(formatRelativeDate(yesterday), 'Yesterday');
  });
});
