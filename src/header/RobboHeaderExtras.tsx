/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Part of the Robbo Open edX MFE overrides. See NOTICE at repository root.
 */
import { type RefObject, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { getConfig } from '@edx/frontend-platform';
import { getAuthenticatedUser } from '@edx/frontend-platform/auth';
import { useIntl } from '@edx/frontend-platform/i18n';

import messages from './messages';
import { useRobboHeaderSlot } from './robboHeaderSlot';
import RobboNotificationsBell from './robboNotificationsBell';
import { useLmsCourseUrl } from './robboPlatformSwitch';
import { findUserMenuToggle, type RobboWhatsNewState, useRobboUserMenuWhatsNew } from './robboUserMenuWhatsNew';
import RobboWhatsNew from './robboWhatsNew';

interface RobboHeaderExtrasProps {
  shellRef: RefObject<HTMLElement>;
}

// Before the user menu: «Что нового», the notifications bell and, for platform staff, the «LMS» pill —
// the way back from Studio, as the «Студия» pill in LMS headers. Styles: robbo-frontend-chrome/studio-header.css.
const RobboHeaderExtras = ({ shellRef }: RobboHeaderExtrasProps) => {
  const intl = useIntl();
  const slot = useRobboHeaderSlot(shellRef);
  // «Что нового» as a user menu item with a dot on its button, if chosen in account settings.
  const [whatsNew, setWhatsNew] = useState<RobboWhatsNewState | null>(null);
  const profileToggle = useCallback(() => findUserMenuToggle(shellRef.current), [shellRef]);
  useRobboUserMenuWhatsNew(shellRef, whatsNew, intl.formatMessage(messages['header.robbo.whatsNew']));
  const lmsUrl: string = getConfig().LMS_BASE_URL || '';
  // Same audience as the LMS «Студия» pill: superuser / global staff (`administrator` in JWT).
  const showLmsLink = Boolean(lmsUrl && getAuthenticatedUser()?.administrator);
  // On a course page the pill opens the same section of the course in LMS; the small «home» badge
  // on it keeps the old way to the LMS main page (robboPlatformSwitch.ts).
  const lmsCourseUrl = useLmsCourseUrl(showLmsLink ? lmsUrl : '');
  if (!slot) {
    return null;
  }
  const lmsHomeLabel = intl.formatMessage(messages['header.robbo.lms.home']);
  return createPortal(
    <>
      <RobboWhatsNew profileToggle={profileToggle} onChange={setWhatsNew} />
      <RobboNotificationsBell />
      {showLmsLink && (
        <span className="robbo-header-lms-link">
          <a
            className="robbo-header-lms-link__btn"
            href={lmsCourseUrl || lmsUrl}
            aria-label={intl.formatMessage(
              messages[lmsCourseUrl ? 'header.robbo.lms.courseAria' : 'header.robbo.lms.aria'],
            )}
          >
            {intl.formatMessage(messages['header.robbo.lms'])}
          </a>
          {lmsCourseUrl && (
            <a
              className="robbo-header-platform-home"
              href={lmsUrl}
              aria-label={lmsHomeLabel}
              title={lmsHomeLabel}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
                <path
                  d="M2 7.5 8 2l6 5.5M4 6v8h3v-4h2v4h3V6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}
        </span>
      )}
    </>,
    slot,
  );
};

export default RobboHeaderExtras;
