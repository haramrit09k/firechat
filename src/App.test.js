import { render, screen } from '@testing-library/react';
import App from './App';

test('renders sign in button', () => {
  render(<App />);
  const button = screen.getByText(/sign in with google/i);
  expect(button).toBeInTheDocument();
});
