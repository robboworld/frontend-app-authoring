import {
  initializeMocks,
  matchInnerText,
  render,
  screen,
} from '@src/testUtils';

import { ComponentCountSnippet } from '.';

describe('<ComponentCountSnippet>', () => {
  beforeEach(() => {
    initializeMocks();
  });

  it('should render the component', () => {
    render(<ComponentCountSnippet componentData={{ text: 1, video: 2 }} />);
    expect(screen.getByText('3 Total')).toBeInTheDocument();
    expect(screen.getByText(matchInnerText('DIV', 'text1'))).toBeInTheDocument();
    // Robbo: screen readers get the readable type name («Video»), not the block type «video».
    expect(screen.getByText(matchInnerText('DIV', 'Video2'))).toBeInTheDocument();
  });
});
