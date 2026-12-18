/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Part of the Robbo Open edX MFE overrides. See NOTICE at repository root.
 *
 * «LMS» pill on a course page: the same section of the course in LMS. Same rules as
 * `lms/djangoapps/courseware/robbo_platform_switch.py` (openedx-platform) — keep in sync.
 */
import { useEffect, useMemo, useState } from 'react';

const COURSE_KEY_RE = /course-v1:[^/?#+]+\+[^/?#+]+\+[^/?#+]+/;
const BLOCK_KEY_RE = /block-v1:([^/?#+]+)\+([^/?#+]+)\+([^/?#+]+)\+type@[^/?#+]+\+block@[^/?#]+/g;

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value || '');
  } catch {
    return value || '';
  }
};

// Keys keep `:`, `+` and `@` in paths, as Open edX writes them.
const encodeKey = (key: string): string =>
  encodeURIComponent(key)
    .replace(/%3A/g, ':').replace(/%2B/g, '+').replace(/%40/g, '@');

const join = (root: string, path: string): string => `${String(root || '').replace(/\/$/, '')}${path}`;

export const courseKeyOfBlock = (blockKey: string): string | null => {
  const match = new RegExp(`^${BLOCK_KEY_RE.source}$`).exec(blockKey || '');
  return match ? `course-v1:${match[1]}+${match[2]}+${match[3]}` : null;
};

/** `?a=1&b=2` → pairs; `+` stays `+` (course keys carry it unencoded). */
const queryParams = (search: string): [string, string][] =>
  String(search || '')
    .replace(/^\?/, '')
    .split('&')
    .filter(Boolean)
    .map((part) => {
      const [name, ...rest] = part.split('=');
      return [safeDecode(name), safeDecode(rest.join('='))];
    });

/**
 * LMS page for the course section open in Studio, or `null` when the page is not about a course
 * (Studio home, libraries…).
 */
export const lmsUrlForStudioPath = (rawPath: string, search: string, lmsRoot: string): string | null => {
  if (!lmsRoot) {
    return null;
  }
  const path = safeDecode(rawPath);
  let blocks = Array.from(path.matchAll(BLOCK_KEY_RE), (m) => m[0]);
  let courseKey = (COURSE_KEY_RE.exec(path) || [])[0] || null;
  if (!courseKey && blocks.length) {
    courseKey = courseKeyOfBlock(blocks[0]);
  }
  const params = queryParams(search);
  if (!courseKey) {
    params.some(([, value]) => {
      courseKey = (COURSE_KEY_RE.exec(value) || [])[0] || courseKeyOfBlock(value);
      return Boolean(courseKey);
    });
  }
  if (!courseKey) {
    return null;
  }
  blocks = blocks.filter((b) => courseKeyOfBlock(b) === courseKey);
  const show = (params.find(([name]) => name === 'show') || [])[1] || '';
  if (!blocks.length && courseKeyOfBlock(show) === courseKey) {
    blocks = [show];
  }
  const key = encodeKey(courseKey);
  if (blocks.length) {
    return join(lmsRoot, `/courses/${key}/jump_to/${encodeKey(blocks[blocks.length - 1])}`);
  }
  if (/\/settings\/details(\/|$)/.test(path)) {
    return join(lmsRoot, `/courses/${key}/about`);
  }
  if (/\/settings\/grading(\/|$)/.test(path)) {
    return join(lmsRoot, `/courses/${key}/progress`);
  }
  if (/\/course_team(\/|$)/.test(path)) {
    return join(lmsRoot, `/courses/${key}/instructor#view-membership`);
  }
  if (/\/pages-and-resources\/discussion/.test(path)) {
    return join(lmsRoot, `/courses/${key}/discussion/forum/`);
  }
  return join(lmsRoot, `/courses/${key}/course/`);
};

const LOCATION_EVENT = 'robbo:locationchange';

declare global {
  interface Window {
    robboHistoryWatched?: boolean;
  }
}

/** SPA navigations (`history.pushState`) do not fire `popstate`: announce them once per page. */
const watchHistory = () => {
  if (window.robboHistoryWatched) {
    return;
  }
  window.robboHistoryWatched = true;
  (['pushState', 'replaceState'] as const).forEach((method) => {
    const original = window.history[method];
    window.history[method] = function robboHistory(this: History, ...args: Parameters<History['pushState']>) {
      const result = original.apply(this, args);
      window.dispatchEvent(new Event(LOCATION_EVENT));
      return result;
    };
  });
};

const readLocation = () => ({ path: window.location.pathname, search: window.location.search });

/** LMS URL for this page's course section (`null` off a course), kept current across SPA navigation. */
export const useLmsCourseUrl = (lmsRoot: string): string | null => {
  const [location, setLocation] = useState(readLocation);
  useEffect(() => {
    watchHistory();
    const onChange = () => setLocation(readLocation());
    window.addEventListener('popstate', onChange);
    window.addEventListener(LOCATION_EVENT, onChange);
    return () => {
      window.removeEventListener('popstate', onChange);
      window.removeEventListener(LOCATION_EVENT, onChange);
    };
  }, []);
  return useMemo(
    () => lmsUrlForStudioPath(location.path, location.search, lmsRoot),
    [location.path, location.search, lmsRoot],
  );
};
