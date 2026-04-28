import { render, screen, act } from '@testing-library/react';
import { expect, test, describe, vi } from 'vitest';
import { AuthProvider, AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { useContext, useEffect } from 'react';

// Mock axios
vi.mock('axios');

// Helper component to test context
const TestComponent = () => {
    const { user, login } = useContext(AuthContext);
    return (
        <div>
            <div data-testid="user-status">{user ? user.name : 'Not Logged In'}</div>
            <button onClick={() => login('test@test.com', 'password')}>Login</button>
        </div>
    );
};

describe('AuthContext', () => {
    test('starts with null user', () => {
        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );
        expect(screen.getByTestId('user-status')).toHaveTextContent('Not Logged In');
    });

    test('updates user state on successful login', async () => {
        // Setup mock response
        const mockUser = { name: 'Admin', role: 'Admin', token: 'fake-jwt' };
        axios.post.mockResolvedValueOnce({ data: mockUser });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        // Click login button
        await act(async () => {
            screen.getByText('Login').click();
        });

        // Ensure user status updated
        expect(screen.getByTestId('user-status')).toHaveTextContent('Admin');
    });
});
