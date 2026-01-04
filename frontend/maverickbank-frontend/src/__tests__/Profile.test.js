import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useNavigate, useLocation } from 'react-router-dom';
import Profile from '../pages/customer/pages/Profile';

const mockedNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockedNavigate,
  useLocation: jest.fn(),
}));

describe('Profile Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders profile details when profile data is passed via location.state', () => {
    const mockProfile = {
      id: 1,
      name: 'John Doe',
      contactNumber: '123-456-7890',
      aadharNumber: '1234-5678-9012',
      address: '123 Main St',
    };
    useLocation.mockReturnValue({
      state: { profile: mockProfile },
    });

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    expect(screen.getByText(/profile details/i)).toBeInTheDocument();
    expect(screen.getByText(/john doe/i)).toBeInTheDocument();
    expect(screen.getByText(/123-456-7890/i)).toBeInTheDocument();
    expect(screen.getByText(/1234-5678-9012/i)).toBeInTheDocument();
    expect(screen.getByText(/123 main st/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /loans/i, level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /transactions/i, level: 3 })).toBeInTheDocument();

  });

  test('renders message and Go Back button when no profile data is found', () => {
    useLocation.mockReturnValue({
      state: undefined,
    });
    localStorage.removeItem('profile');

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/no profile data found\. please login from dashboard/i)
    ).toBeInTheDocument();


    fireEvent.click(screen.getByRole('button', { name: /go back to dashboard/i }));

    expect(mockedNavigate).toHaveBeenCalledWith('/customer');
  });

  test('navigates to correct path when View button clicked', () => {
    const mockProfile = {
      id: 1,
      name: 'John Doe',
      contactNumber: '123-456-7890',
      aadharNumber: '1234-5678-9012',
      address: '123 Main St',
    };

    useLocation.mockReturnValue({
      state: { profile: mockProfile },
    });

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    const viewButtons = screen.getAllByRole('button', { name: /view/i });
    expect(viewButtons.length).toBeGreaterThan(0);

  
    fireEvent.click(viewButtons[0]);

    expect(mockedNavigate).toHaveBeenCalledWith('/customer/loans', { state: { profile: mockProfile } });
  });
});
