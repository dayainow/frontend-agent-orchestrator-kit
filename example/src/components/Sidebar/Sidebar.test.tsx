import { render, screen } from '@testing-library/react';
import { Sidebar } from './Sidebar';

describe('Sidebar Component', () => {
  it('renders correctly', () => {
    render(<Sidebar />);
    expect(screen.getByText('Sidebar Component')).toBeInTheDocument();
  });
});
