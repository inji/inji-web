import {render} from '@testing-library/react';
import '@testing-library/jest-dom';
import {ReloadIcon} from '../../../../components/Common/Icons/ReloadIcon';

describe('ReloadIcon Component', () => {
  const defaultProps = {
    testId: 'icon-reload'
  };

  const renderReloadIcon = (props = {}) => {
    return render(<ReloadIcon {...defaultProps} {...props} />);
  };

  it('matches snapshot with default props (non-gradient)', () => {
    const { asFragment } = renderReloadIcon();
    expect(asFragment()).toMatchSnapshot();
  });

  it('matches snapshot with gradient version', () => {
    const { asFragment } = renderReloadIcon({ gradient: true });
    expect(asFragment()).toMatchSnapshot();
  });
});
