import { render, screen } from '@testing-library/react';
import { StatCard } from './StatCard';

describe('StatCard Component', () => {
  it('renders correctly', () => {
    render(<StatCard />);
    expect(screen.getByText('StatCard Component')).toBeInTheDocument();
  });
});
