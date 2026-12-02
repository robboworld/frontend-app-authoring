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

  // Robbo: «Задание», «Видео» for screen readers instead of the raw type «problem», «video»; a unit of
  // mixed content («other», «multiple») or a locked one is just «Блок».
  const labelType = ['other', 'multiple', 'lock'].includes(type) ? 'vertical' : type;
  return <Icon src={icon} screenReaderText={getBlockTypeLabel(intl, labelType)} />;
};

export default UnitIcon;
