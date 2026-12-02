import { type FC } from 'react';
import { useIntl } from '@edx/frontend-platform/i18n';
import { Icon } from '@openedx/paragon';
import { BookOpen as BookOpenIcon } from '@openedx/paragon/icons';

import { getBlockTypeLabel } from '@src/generic/block-type-utils';
import { UNIT_TYPE_ICONS_MAP } from '@src/generic/block-type-utils/constants';

interface Props {
  type: keyof typeof UNIT_TYPE_ICONS_MAP;
}

const UnitIcon: FC<Props> = ({ type }) => {
  const intl = useIntl();
  const icon = UNIT_TYPE_ICONS_MAP[type] || BookOpenIcon;

  // Robbo: «Задание», «Текст» for screen readers instead of the raw type «problem», «html».
  return <Icon src={icon} screenReaderText={getBlockTypeLabel(intl, type)} />;
};

export default UnitIcon;
