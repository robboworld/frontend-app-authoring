/**
 * Modifications Copyright (C) 2026 Robbo. See NOTICE at repository root.
 * Robbo: optional "create from archive" — fields are prefilled from an OLX
 * export, and the archive is imported into the new course after creation.
 * Robbo: extra components (Kinescope, SCORM…) are ticked here and go to the
 * «Advanced Module List» of the new course; the offer comes from Studio home
 * (robbo_new_course_modules in the CMS).
 */
import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { useIntl } from '@edx/frontend-platform/i18n';
import {
  Button,
  Dropdown,
  Form,
  useCheckboxSetValues,
} from '@openedx/paragon';
import { FileUpload as FileUploadIcon } from '@openedx/paragon/icons';

import { CreateOrRerunCourseForm } from '../../generic/create-or-rerun-course';
import { getStudioHomeData } from '../data/selectors';
import { readCourseArchive } from './readCourseArchive';
import messages from './messages';

const emptyCourseData = {
  displayName: '',
  org: '',
  number: '',
  run: '',
};

const CreateNewCourseForm = ({ handleOnClickCancel }) => {
  const intl = useIntl();
  const fileInputRef = useRef(null);
  const [initialNewCourseData, setInitialNewCourseData] = useState(emptyCourseData);
  const [archiveFile, setArchiveFile] = useState(null);
  const [isReadingArchive, setReadingArchive] = useState(false);
  const [archiveError, setArchiveError] = useState('');
  const { robboNewCourseModules: offeredModules = [] } = useSelector(getStudioHomeData) || {};
  const [advancedModules, { add: addModule, remove: removeModule }] = useCheckboxSetValues([]);
  // A course from an archive gets the component list of the archive, so the choice is hidden then.
  const showModules = !archiveFile && offeredModules.length > 0;

  const handleArchiveChange = async (event) => {
    const file = event.target.files?.[0];
    // allow choosing the same file again after "Remove"
    // eslint-disable-next-line no-param-reassign
    event.target.value = '';
    if (!file) {
      return;
    }
    setArchiveError('');
    setReadingArchive(true);
    const info = await readCourseArchive(file);
    setReadingArchive(false);
    if (!info) {
      setArchiveFile(null);
      setArchiveError(intl.formatMessage(messages.archiveReadError));
      return;
    }
    setArchiveFile(file);
    setInitialNewCourseData({
      displayName: info.displayName,
      org: info.org,
      number: info.number,
      run: info.run,
    });
  };

  const handleArchiveRemove = () => {
    setArchiveFile(null);
    setArchiveError('');
    setInitialNewCourseData({ ...emptyCourseData });
  };

  const handleModuleChange = (event) => {
    if (event.target.checked) {
      addModule(event.target.value);
    } else {
      removeModule(event.target.value);
    }
  };

  const selectedNames = offeredModules
    .filter(({ type }) => advancedModules.includes(type))
    .map(({ displayName }) => displayName)
    .join(', ');

  // One field however many components there are: the toggle shows the choice, checkboxes are in the menu.
  // Not a Form.Group: its label would follow the checkbox group, which mounts only with the open menu.
  const modulesField = showModules && (
    <div className="form-group-custom create-course-modules">
      <Form.Label id="create-course-modules-label" htmlFor="create-course-modules-toggle">
        {intl.formatMessage(messages.modulesLabel)}
      </Form.Label>
      <Dropdown autoClose="outside" className="create-course-modules__dropdown">
        <Dropdown.Toggle
          as="button"
          type="button"
          id="create-course-modules-toggle"
          className="form-control create-course-modules__toggle"
          aria-labelledby="create-course-modules-label create-course-modules-toggle"
          aria-describedby="create-course-modules-help"
          title={selectedNames || undefined}
        >
          <span className={selectedNames ? 'create-course-modules__value' : 'create-course-modules__value is-empty'}>
            {selectedNames || intl.formatMessage(messages.modulesNone)}
          </span>
        </Dropdown.Toggle>
        <Dropdown.Menu className="create-course-modules__menu">
          <Form.CheckboxSet
            name="advancedModules"
            className="create-course-modules__list"
            value={advancedModules}
            onChange={handleModuleChange}
            aria-labelledby="create-course-modules-label"
          >
            {offeredModules.map(({ type, displayName }) => (
              <Form.Checkbox key={type} value={type}>{displayName}</Form.Checkbox>
            ))}
          </Form.CheckboxSet>
          <p className="create-course-modules__note">{intl.formatMessage(messages.modulesAlwaysNote)}</p>
        </Dropdown.Menu>
      </Dropdown>
      <Form.Text id="create-course-modules-help">{intl.formatMessage(messages.modulesHelpText)}</Form.Text>
    </div>
  );

  return (
    <div className="mb-4.5" data-testid="create-course-form">
      <CreateOrRerunCourseForm
        title={intl.formatMessage(messages.createNewCourse)}
        initialValues={initialNewCourseData}
        onClickCancel={handleOnClickCancel}
        importFile={archiveFile}
        extraFields={modulesField || null}
        extraCourseData={showModules ? { advancedModules } : {}}
        isCreateNewCourse
      >
        <Form.Group className="form-group-custom create-course-archive">
          <Form.Label as="span">{intl.formatMessage(messages.archiveLabel)}</Form.Label>
          <div className="create-course-archive__row">
            <Button
              variant="outline-primary"
              iconBefore={FileUploadIcon}
              onClick={() => fileInputRef.current?.click()}
              disabled={isReadingArchive}
            >
              {intl.formatMessage(isReadingArchive ? messages.archiveReading : messages.archiveChoose)}
            </Button>
            {archiveFile && (
              <>
                <span className="create-course-archive__name">
                  {intl.formatMessage(messages.archiveChosen, { fileName: archiveFile.name })}
                </span>
                <Button variant="link" size="sm" onClick={handleArchiveRemove}>
                  {intl.formatMessage(messages.archiveRemove)}
                </Button>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".tar.gz,.tgz,application/gzip,application/x-gzip"
              className="d-none"
              aria-label={intl.formatMessage(messages.archiveChoose)}
              onChange={handleArchiveChange}
            />
          </div>
          <Form.Text>
            {intl.formatMessage(archiveFile ? messages.archiveChosenHelpText : messages.archiveHelpText)}
          </Form.Text>
          {archiveError && (
            <Form.Control.Feedback type="invalid" hasIcon={false}>
              {archiveError}
            </Form.Control.Feedback>
          )}
        </Form.Group>
      </CreateOrRerunCourseForm>
    </div>
  );
};

CreateNewCourseForm.propTypes = {
  handleOnClickCancel: PropTypes.func.isRequired,
};

export default CreateNewCourseForm;
