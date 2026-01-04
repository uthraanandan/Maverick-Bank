import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Maverick Bank logo', () => {
  render(<App />);
  const logoElement = screen.getByText(/MAVERICK BANK/i, { selector: '.logo' });
  expect(logoElement).toBeInTheDocument();
});
