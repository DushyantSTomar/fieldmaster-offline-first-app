import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { User } from '../../types';
import { executeQuery } from '../../database/db';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    loading: true, // Start loading to check persistence
    error: null,
};

// Check for existing session
export const checkAuthSession = createAsyncThunk(
    'auth/checkSession',
    async (_, { rejectWithValue }) => {
        try {
            // Check if we have a user in the DB
            const result = await executeQuery('SELECT * FROM users LIMIT 1');
            if (result.rows.length > 0) {
                return result.rows.item(0) as User;
            }
            return null;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials: { email: string }, { rejectWithValue }) => {
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(() => resolve(true), 800));

            if (credentials.email === 'fail@test.com') {
                throw new Error('Invalid credentials');
            }

            const user: User = {
                id: credentials.email, // Use email as unique ID for now
                name: 'Field Executive',
                email: credentials.email,
                token: 'mock-jwt-token',
            };

            // Persist to SQLite
            await executeQuery('DELETE FROM users'); // Clear old session
            await executeQuery(
                'INSERT INTO users (id, name, email, token) VALUES (?, ?, ?, ?)',
                [user.id, user.name, user.email, user.token]
            );

            return user;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const logoutUser = createAsyncThunk(
    'auth/logout',
    async (_, { rejectWithValue }) => {
        try {
            await executeQuery('DELETE FROM users');
            return;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Check Session
            .addCase(checkAuthSession.pending, (state) => {
                state.loading = true;
            })
            .addCase(checkAuthSession.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload) {
                    state.user = action.payload;
                    state.isAuthenticated = true;
                } else {
                    state.isAuthenticated = false;
                }
            })
            .addCase(checkAuthSession.rejected, (state) => {
                state.loading = false;
                state.isAuthenticated = false;
            })
            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.user = action.payload;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Logout
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.isAuthenticated = false;
            });
    },
});

export default authSlice.reducer;
