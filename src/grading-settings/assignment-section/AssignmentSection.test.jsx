/**
 * Modifications Copyright (C) 2026 Robbo. See NOTICE at repository root.
 */
import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react';
import { IntlProvider } from '@edx/frontend-platform/i18n';

import AssignmentSection from '.';
import AssignmentItem from './assignments/AssignmentItem';
import AssignmentTypeName from './assignments/AssignmentTypeName';
import messages from './messages';

const testObj = {};

const defaultAssignments = {
  type: 'Test type',
  minCount: 1,
  dropCount: 1,
  shortLabel: 'TT',
  weight: 100,
  id: 0,
};

const setGradingData = (fn) => {
  testObj.graders = fn({}).graders;
};

const RootWrapper = (props = {}) => (
  <IntlProvider locale="en">
    <AssignmentSection
      handleRemoveAssignment={jest.fn()}
      setShowSavePrompt={jest.fn()}
      graders={[defaultAssignments]}
      setGradingData={jest.fn()}
      courseAssignmentLists={defaultAssignments}
      setShowSuccessAlert={jest.fn()}
      {...props}
    />
  </IntlProvider>
);

describe('<AssignmentSection />', () => {
  it('checking the correct display of titles, labels, descriptions', async () => {
    const { getByText } = render(<RootWrapper />);
    await waitFor(() => {
      expect(getByText(messages.assignmentTypeNameTitle.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.assignmentTypeNameDescription.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.abbreviationTitle.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.abbreviationDescription.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.weightOfTotalGradeTitle.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.weightOfTotalGradeDescription.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.totalNumberTitle.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.totalNumberDescription.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.numberOfDroppableTitle.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.numberOfDroppableDescription.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.assignmentAlertWarningDescription.defaultMessage)).toBeInTheDocument();
      expect(getByText(messages.assignmentDeleteButton.defaultMessage)).toBeInTheDocument();
    });
  });
  it('warns about assignments without components that give points', () => {
    const { getByText, queryByText } = render(
      <RootWrapper
        courseAssignmentLists={{ 'Test type': ['Section - Empty'] }}
        unscoredAssignmentLists={{ 'Test type': ['Section - Empty'] }}
      />,
    );
    expect(getByText(
      'Warning: 1 Test type assignment has no components that give points, so the grade leaves it out:',
    )).toBeInTheDocument();
    expect(getByText('Section - Empty')).toBeInTheDocument();
    expect(queryByText(
      messages.assignmentAlertWarningSuccess.defaultMessage.replace(/{type}/g, 'Test type'),
    )).not.toBeInTheDocument();
  });
  it('shows the counts as matching when every assignment gives points', () => {
    const { getByText } = render(
      <RootWrapper courseAssignmentLists={{ 'Test type': ['Section - Scored'] }} unscoredAssignmentLists={{}} />,
    );
    expect(getByText(
      messages.assignmentAlertWarningSuccess.defaultMessage.replace(/{type}/g, 'Test type'),
    )).toBeInTheDocument();
  });
  describe('groups that cannot get 100%', () => {
    const groupAssignmentCounts = {
      'Test type': {
        everyone: 4,
        groups: [
          { partition: 'Content groups', group: 'A', count: 4 },
          { partition: 'Content groups', group: 'B', count: 3 },
          { partition: 'Content groups', group: null, count: 0 },
        ],
      },
    };
    const renderWithCount = (minCount) =>
      render(
        <RootWrapper
          graders={[{ ...defaultAssignments, minCount, dropCount: 0 }]}
          courseAssignmentLists={{ 'Test type': ['S - 1', 'S - 2', 'S - 3', 'S - 4'] }}
          unscoredAssignmentLists={{}}
          groupAssignmentCounts={groupAssignmentCounts}
        />,
      );

    it('names the groups, their best grade and the total number to set', () => {
      const { getByText, queryByText } = renderWithCount(4);
      expect(getByText(
        'Warning: not every group can get 100% for Test type. Some subsections of this type are hidden from them, '
          + 'and the missing ones up to the total number (4) count as zero:',
      )).toBeInTheDocument();
      expect(getByText('B (Content groups): sees 3 of 4 subsections, at most 75%')).toBeInTheDocument();
      expect(queryByText(/^A \(Content groups\)/)).not.toBeInTheDocument();
      expect(getByText(/set the total number to 3:/)).toBeInTheDocument();
      expect(getByText(
        'Learners in none of the groups of Content groups see 0 of 4 Test type subsections and can get at most 0% '
          + 'for them. If the course has such learners, put them in groups.',
      )).toBeInTheDocument();
      expect(queryByText(
        messages.assignmentAlertWarningSuccess.defaultMessage.replace(/{type}/g, 'Test type'),
      )).not.toBeInTheDocument();
    });
    it('shows the total number as fine for every group once it is the suggested one', () => {
      const { getByText, queryByText } = renderWithCount(3);
      expect(getByText(
        messages.assignmentAlertGroupsSuccess.defaultMessage.replace(/{type}/g, 'Test type'),
      )).toBeInTheDocument();
      expect(queryByText(/not every group can get 100%/)).not.toBeInTheDocument();
      expect(queryByText(
        messages.assignmentAlertWarningUsageTitle.defaultMessage.replace(/{type}/g, 'Test type'),
      )).not.toBeInTheDocument();
    });
  });
  it('checking correct assignment abbreviation value', () => {
    const { getByTestId } = render(<RootWrapper setGradingData={setGradingData} />);
    const assignmentShortLabelInput = getByTestId('assignment-shortLabel-input');
    expect(assignmentShortLabelInput.value).toBe('TT');
    fireEvent.change(assignmentShortLabelInput, { target: { value: '123' } });
    expect(testObj.graders[0].shortLabel).toBe('123');
  });
  it('checking correct assignment weight of total grade value', async () => {
    const { getByTestId } = render(<RootWrapper setGradingData={setGradingData} />);
    await waitFor(() => {
      const assignmentWeightInput = getByTestId('assignment-weight-input');
      expect(assignmentWeightInput.value).toBe('100');
      fireEvent.change(assignmentWeightInput, { target: { value: '123' } });
      expect(testObj.graders[0].weight).toBe(123);
    });
  });
  it('checking correct assignment total number value', async () => {
    const { getByTestId } = render(<RootWrapper setGradingData={setGradingData} />);
    await waitFor(() => {
      const assignmentTotalNumberInput = getByTestId('assignment-minCount-input');
      expect(assignmentTotalNumberInput.value).toBe('1');
      fireEvent.change(assignmentTotalNumberInput, { target: { value: '123' } });
      expect(testObj.graders[0].minCount).toBe(123);
    });
  });
  it('checking correct assignment number of droppable value', async () => {
    const { getByTestId } = render(<RootWrapper setGradingData={setGradingData} />);
    await waitFor(() => {
      const assignmentNumberOfDroppableInput = getByTestId('assignment-dropCount-input');
      expect(assignmentNumberOfDroppableInput.value).toBe('1');
      fireEvent.change(assignmentNumberOfDroppableInput, { target: { value: '2' } });
      expect(testObj.graders[0].dropCount).toBe(2);
    });
  });
  it('checking correct error msg if dropCount have negative number or empty string', async () => {
    const { getByText, getByTestId } = render(<RootWrapper />);
    await waitFor(() => {
      const assignmentNumberOfDroppableInput = getByTestId('assignment-dropCount-input');
      expect(assignmentNumberOfDroppableInput.value).toBe('1');
      fireEvent.change(assignmentNumberOfDroppableInput, { target: { value: '-2' } });
      expect(getByText(messages.numberOfDroppableErrorMessage.defaultMessage)).toBeInTheDocument();
      fireEvent.change(assignmentNumberOfDroppableInput, { target: { value: '' } });
      expect(getByText(messages.numberOfDroppableErrorMessage.defaultMessage)).toBeInTheDocument();
    });
  });
  it('checking correct error msg if minCount have negative number or empty string', async () => {
    const { getByText, getByTestId } = render(<RootWrapper />);
    await waitFor(() => {
      const assignmentMinCountInput = getByTestId('assignment-minCount-input');
      expect(assignmentMinCountInput.value).toBe('1');
      fireEvent.change(assignmentMinCountInput, { target: { value: '-2' } });
      expect(getByText(messages.totalNumberErrorMessage.defaultMessage)).toBeInTheDocument();
      fireEvent.change(assignmentMinCountInput, { target: { value: '' } });
      expect(getByText(messages.totalNumberErrorMessage.defaultMessage)).toBeInTheDocument();
    });
  });
  it('should disable all inputs and delete button when isEditable is false', async () => {
    const { getAllByRole, getByText } = render(<RootWrapper isEditable={false} />);
    await waitFor(() => {
      const inputs = getAllByRole('textbox').concat(getAllByRole('spinbutton'));
      inputs.forEach((input) => expect(input).toBeDisabled());
      const deleteBtn = getByText(messages.assignmentDeleteButton.defaultMessage).closest('button');
      expect(deleteBtn).toBeDisabled();
    });
  });

  it('renders AssignmentItem with default disabled=false when prop is omitted', () => {
    const { getByTestId } = render(
      <IntlProvider locale="en">
        <ul>
          <AssignmentItem
            title="Test"
            descriptions="Test description"
            type="text"
            name="shortLabel"
            className="test-class"
            onChange={jest.fn()}
          />
        </ul>
      </IntlProvider>,
    );
    expect(getByTestId('assignment-shortLabel-input')).not.toBeDisabled();
  });

  it('renders AssignmentTypeName with default disabled=false when prop is omitted', () => {
    const { getByTestId } = render(
      <IntlProvider locale="en">
        <ul>
          <AssignmentTypeName value="Homework" onChange={jest.fn()} />
        </ul>
      </IntlProvider>,
    );
    expect(getByTestId('assignment-type-name-input')).not.toBeDisabled();
  });

  it('checking correct error msg if total weight have negative number', async () => {
    const { getByText, getByTestId } = render(<RootWrapper />);
    await waitFor(() => {
      const assignmentWeightInput = getByTestId('assignment-weight-input');
      expect(assignmentWeightInput.value).toBe('100');
      fireEvent.change(assignmentWeightInput, { target: { value: '-100' } });
      expect(getByText(messages.weightOfTotalGradeErrorMessage.defaultMessage)).toBeInTheDocument();
    });
  });
});
