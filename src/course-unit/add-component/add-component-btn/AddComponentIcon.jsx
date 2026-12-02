import PropTypes from 'prop-types';
import { Icon } from '@openedx/paragon';
import { EditNote as EditNoteIcon } from '@openedx/paragon/icons';

import { COMPONENT_TYPE_ICON_MAP } from '../../../generic/block-type-utils/constants';

const AddComponentIcon = ({ type }) => {
  const icon = COMPONENT_TYPE_ICON_MAP[type] || EditNoteIcon;

  // Robbo: decorative — the button already says «Добавить компонент: Текст»; the reader used to say «html» first.
  return <Icon src={icon} />;
};

AddComponentIcon.propTypes = {
  type: PropTypes.string.isRequired,
};

export default AddComponentIcon;
