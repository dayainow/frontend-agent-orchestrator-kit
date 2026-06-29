import { render, screen } from '@testing-library/react';
import { Header } from './Header';

describe('Header Component', () => {
  it('renders correctly', () => {
    render(<Header />);
    expect(screen.getByText('Header Component')).toBeInTheDocument();
  });
});
