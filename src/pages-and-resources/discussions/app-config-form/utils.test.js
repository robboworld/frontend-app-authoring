/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 * Part of the Robbo Open edX MFE overrides. See NOTICE at repository root.
 */
import { formatRestrictedDates } from './utils';

describe('Russian discussion restriction dates', () => {
  const startDate = '2026-12-18';

  it.each([
    [startDate, '', '', '18.12.2026'],
    [startDate, '09:00', '11:30', '18.12.2026 09:00 — 11:30'],
    ['2027-01-02', '', '', '18.12.2026 — 02.01.2027'],
    ['2027-01-02', '17:00', '', '18.12.2026 17:00 — 02.01.2027 23:59'],
  ])('formats a period ending %s with times %s and %s', (endDate, startTime, endTime, expected) => {
    expect(formatRestrictedDates({
      startDate, endDate, startTime, endTime,
    }, 'ru-RU')).toBe(expected);
  });

  it('hides an incomplete date range', () => {
    expect(formatRestrictedDates({ startDate, endDate: '' }, 'ru')).toBe('');
  });
});
