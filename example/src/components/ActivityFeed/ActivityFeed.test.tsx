import { render, screen } from '@testing-library/react';
import { ActivityFeed } from './ActivityFeed';

describe('ActivityFeed Component', () => {
  it('renders correctly', () => {
    render(<ActivityFeed />);
    expect(screen.getByText('ActivityFeed Component')).toBeInTheDocument();
  });
});
