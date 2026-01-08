import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { executeQuery } from '../../database/db';
import { TABLES } from '../../database/schema';

interface ThemeState {
    isDark: boolean;
    loading: boolean;
}

const initialState: ThemeState = {
    isDark: false,
    loading: true,
};

// Async Thunk to load theme from SQLite
/**
 * Loads the persisted user preference for Theme Mode.
 * Defaults to 'Light' if no setting is found in the database.
 */
export const loadTheme = createAsyncThunk(
    'theme/load',
    async () => {
        try {
            const results = await executeQuery(
                `SELECT value FROM ${TABLES.SETTINGS} WHERE key = ?`,
                ['theme_mode']
            );

            if (results.rows && results.rows.length > 0) {
                const value = results.rows.item(0).value;
                return value === 'dark';
            }
            return false; // Default to light
        } catch (error) {
            console.error('Failed to load theme:', error);
            return false;
        }
    }
);

// Async Thunk to toggle and save theme
/**
 * Toggles the theme mode and persists the choice to SQLite.
 * Designed to work with Optimistic Updates in the reducer to ensure instant UI feedback.
 */
export const toggleTheme = createAsyncThunk(
    'theme/toggle',
    async (isDark: boolean) => {
        try {
            const value = isDark ? 'dark' : 'light';
            await executeQuery(
                `INSERT OR REPLACE INTO ${TABLES.SETTINGS} (key, value) VALUES (?, ?)`,
                ['theme_mode', value]
            );
            return isDark;
        } catch (error) {
            console.error('Failed to save theme:', error);
            return isDark; // Optimistic update
        }
    }
);

const themeSlice = createSlice({
    name: 'theme',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(loadTheme.fulfilled, (state, action) => {
                state.isDark = action.payload;
                state.loading = false;
            })
            .addCase(loadTheme.rejected, (state) => {
                state.loading = false; // Ensure app loads even if theme fails
            })
            /**
             * Optimistic Update:
             * Immediately update the UI state when the action is dispatched (pending),
             * before the database write completes. This eliminates perceived lag.
             */
            .addCase(toggleTheme.pending, (state, action) => {
                console.log('[themeSlice] Optimistic update. isDark:', action.meta.arg);
                state.isDark = action.meta.arg;
            })
            .addCase(toggleTheme.rejected, (state, action) => {
                // Revert if DB write fails (optional, but good practice)
                state.isDark = !action.meta.arg;
                console.error('Failed to save theme, reverting state.');
            });
    },
});

export const themeReducer = themeSlice.reducer;
