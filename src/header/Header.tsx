import { useEffect, useRef } from 'react';
import { StudioHeader } from '@edx/frontend-component-header';
import { getConfig } from '@edx/frontend-platform';
import { getAuthenticatedUser } from '@edx/frontend-platform/auth';
import { useIntl } from '@edx/frontend-platform/i18n';
import { type Container, useToggle } from '@openedx/paragon';

import '../robbo-frontend-chrome/studio-header.css';
import { ROBBO_STACK_PROFILE } from '../robbo-frontend-chrome/stackProfile';
import { SearchModal } from '../search-modal';
import {
  useContentMenuItems,
  useLibrarySettingsMenuItems,
  useLibraryToolsMenuItems,
  useSettingMenuItems,
  useToolsMenuItems,
} from './hooks';
import messages from './messages';
import RobboHeaderExtras from './RobboHeaderExtras';

type ContainerPropsType = Omit<React.ComponentProps<typeof Container>, 'children'>;

interface HeaderProps {
  contextId?: string;
  number?: string;
  org?: string;
  title?: string;
  isHiddenMainMenu?: boolean;
  isLibrary?: boolean;
  containerProps?: ContainerPropsType;
  readOnly?: boolean;
}

const Header = ({
  contextId = '',
  org = '',
  number = '',
  title = '',
  isHiddenMainMenu = false,
  isLibrary = false,
  containerProps = {},
  readOnly = false,
}: HeaderProps) => {
  const intl = useIntl();

  const [isShowSearchModalOpen, openSearchModal, closeSearchModal] = useToggle(false);

  const meiliSearchEnabled = [true, 'true'].includes(getConfig().MEILISEARCH_ENABLED);

  const contentMenuItems = useContentMenuItems(contextId);
  const settingMenuItems = useSettingMenuItems(contextId);
  const toolsMenuItems = useToolsMenuItems(contextId);
  const libraryToolsMenuItems = useLibraryToolsMenuItems(contextId);
  const libraryToolsSettingsItems = useLibrarySettingsMenuItems(contextId, readOnly);
  let mainMenuDropdowns = !isLibrary ?
    [
      {
        id: `${intl.formatMessage(messages['header.links.content'])}-dropdown-menu`,
        buttonTitle: intl.formatMessage(messages['header.links.content']),
        items: contentMenuItems,
      },
      {
        id: `${intl.formatMessage(messages['header.links.settings'])}-dropdown-menu`,
        buttonTitle: intl.formatMessage(messages['header.links.settings']),
        items: settingMenuItems,
      },
      {
        id: `${intl.formatMessage(messages['header.links.tools'])}-dropdown-menu`,
        buttonTitle: intl.formatMessage(messages['header.links.tools']),
        items: toolsMenuItems,
      },
    ] :
    [{
      id: `${intl.formatMessage(messages['header.links.tools'])}-dropdown-menu`,
      buttonTitle: intl.formatMessage(messages['header.links.tools']),
      items: libraryToolsMenuItems,
    }];

  // Include settings menu only if user is allowed to see them.
  if (isLibrary && libraryToolsSettingsItems.length > 0) {
    mainMenuDropdowns = [
      {
        id: `${intl.formatMessage(messages['header.links.settings'])}-dropdown-menu`,
        buttonTitle: intl.formatMessage(messages['header.links.settings']),
        items: libraryToolsSettingsItems,
      },
      ...mainMenuDropdowns,
    ];
  }

  // Hide dropdowns whose items were all filtered out by permissions.
  mainMenuDropdowns = mainMenuDropdowns.filter((dropdown) => dropdown.items.length > 0);

  // Admin-only stack profile letter (O / S / C) left of the logo — drawn in studio-header.css.
  const stackShellClassName = ['robbo-stack-shell', `robbo-stack-shell--${ROBBO_STACK_PROFILE}`];
  if (getAuthenticatedUser()?.administrator) {
    stackShellClassName.push('robbo-stack-shell--admin');
  }

  // Robbo buttons before the user menu of the package header (RobboHeaderExtras.tsx).
  const stackShellRef = useRef<HTMLDivElement>(null);

  // Robbo: the package's Studio header writes the narrow-screen menu button label as the literal «Menu»
  // (no prop or plugin slot). Relabel that text node in the site language whenever the button is rendered.
  const mobileMenuLabel = intl.formatMessage(messages.robboMobileMenu);
  useEffect(() => {
    const shell = stackShellRef.current;
    if (!shell) {
      return undefined;
    }
    const relabel = () => {
      shell.querySelectorAll('[data-testid="mobile-menu-button"]').forEach((button) => {
        button.childNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && node.nodeValue === 'Menu') {
            // eslint-disable-next-line no-param-reassign
            node.nodeValue = mobileMenuLabel;
          }
        });
      });
    };
    relabel();
    // childList only: changing the text node does not trigger the observer again.
    const observer = new MutationObserver(relabel);
    observer.observe(shell, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [mobileMenuLabel]);

  const getOutlineLink = () => {
    if (isLibrary) {
      return `/library/${contextId}`;
    }
    return `/course/${contextId}`;
  };

  return (
    <>
      <div className={stackShellClassName.join(' ')} ref={stackShellRef}>
        <StudioHeader
          org={org}
          number={number}
          title={title}
          isHiddenMainMenu={isHiddenMainMenu}
          mainMenuDropdowns={mainMenuDropdowns}
          outlineLink={getOutlineLink()}
          searchButtonAction={meiliSearchEnabled ? openSearchModal : undefined}
          containerProps={containerProps}
          // TODO: remove isNewHomePage prop once StudioHeader drops support for it (https://github.com/openedx/frontend-app-authoring/issues/3086)
          isNewHomePage={true}
        />
        <RobboHeaderExtras shellRef={stackShellRef} />
      </div>
      {meiliSearchEnabled && (
        <SearchModal
          isOpen={isShowSearchModalOpen}
          courseId={isLibrary ? undefined : contextId}
          onClose={closeSearchModal}
        />
      )}
    </>
  );
};

export default Header;
