import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { Visit } from '../../types';
import { executeQuery } from '../../database/db';
import { TABLES } from '../../database/schema';
import { logoutUser } from './authSlice';

interface VisitsState {
    visits: Visit[];
    loading: boolean;
    error: string | null;
}

const initialState: VisitsState = {
    visits: [],
    loading: false,
    error: null,
};

// Fetch visits joined with client data
/**
 * Thunk to retrieve all visits from the local SQLite database for specific user.
 * Performs a LEFT JOIN with the Clients table to populate `client_name` and `client_address`
 * for the UI list views.
 */
export const fetchVisits = createAsyncThunk(
    'visits/fetchVisits',
    async (userId: string, { rejectWithValue }) => {
        try {
            const query = `
                SELECT v.*, c.name as client_name, c.address as client_address
                FROM ${TABLES.VISITS} v
                LEFT JOIN ${TABLES.CLIENTS} c ON v.client_id = c.id
                WHERE v.user_id = ?
                ORDER BY v.scheduled_at ASC
            `;
            const result = await executeQuery(query, [userId]);
            const visits: Visit[] = [];
            for (let i = 0; i < result.rows.length; i++) {
                visits.push(result.rows.item(i));
            }
            return visits;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

// Add new visit
/**
 * Transactional Thunk to persist a new Visit.
 *
 * Workflow:
 * 1. Insert/Update Client record (Upsert).
 * 2. Insert/Update Visit record with `sync_status = 'pending'`.
 * 3. Save Photo metadata if present.
 * 4. Updates Redux state immediately for a responsive UI (Offline-First).
 *
 * Note: We do not wait for network sync here. The `SyncService` handles that separately.
 */
export const addNewVisit = createAsyncThunk(
    'visits/addNewVisit',
    async (payload: { visit: Partial<Visit>; clientName: string; clientAddress: string; signature?: string; photo?: string; userId: string }, { rejectWithValue }) => {
        try {
            const visitId = payload.visit.id || Date.now().toString();
            const clientId = payload.visit.client_id || `c_${Date.now()}`; // Generate new client ID
            const now = new Date().toISOString();

            // 1. Insert/Update Client
            await executeQuery(
                `INSERT OR REPLACE INTO ${TABLES.CLIENTS} (id, name, address, created_at, updated_at, sync_status)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [clientId, payload.clientName, payload.clientAddress, now, now, 'pending']
            );

            // 2. Insert/Update Visit linked to client
            await executeQuery(
                `INSERT OR REPLACE INTO ${TABLES.VISITS} (id, client_id, user_id, scheduled_at, purpose, notes, status, signature, created_at, updated_at, sync_status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    visitId,
                    clientId,
                    payload.userId,
                    payload.visit.scheduled_at || now,
                    payload.visit.purpose || '',
                    payload.visit.notes || '',
                    payload.visit.status || 'pending',
                    payload.signature || null,
                    now,
                    now,
                    'pending'
                ]
            );

            // 3. Save Photo if exists
            if (payload.photo) {
                const photoId = Date.now().toString();
                await executeQuery(
                    `INSERT OR REPLACE INTO ${TABLES.VISIT_PHOTOS} (id, visit_id, local_path, created_at, sync_status)
                     VALUES (?, ?, ?, ?, ?)`,
                    [photoId, visitId, payload.photo, now, 'pending']
                );
            }

            // Return combined data for Redux state
            return {
                ...payload.visit,
                id: visitId,
                client_id: clientId,
                user_id: payload.userId,
                client_name: payload.clientName,
                client_address: payload.clientAddress,
                signature: payload.signature,
                status: payload.visit.status || 'pending'
            } as Visit & { client_name: string; client_address: string };
        } catch (error: any) {
            console.error('addNewVisit error:', error);
            return rejectWithValue(error.message);
        }
    }
);

const visitsSlice = createSlice({
    name: 'visits',
    initialState,
    reducers: {
        updateVisitStatus: (state, action: PayloadAction<{ id: string; status: Visit['status'] }>) => {
            const visit = state.visits.find(v => v.id === action.payload.id);
            if (visit) {
                visit.status = action.payload.status;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchVisits.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchVisits.fulfilled, (state, action) => {
                state.loading = false;
                state.visits = action.payload;
            })
            .addCase(fetchVisits.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(addNewVisit.fulfilled, (state, action) => {
                const index = state.visits.findIndex(v => v.id === action.payload.id);
                if (index !== -1) {
                    // Update existing
                    state.visits[index] = action.payload;
                } else {
                    // Add new
                    state.visits.push(action.payload);
                }
            })
            // Clear visits on logout
            .addCase(logoutUser.fulfilled, (state) => {
                state.visits = [];
                state.loading = false;
                state.error = null;
            });
    }
});

export const { updateVisitStatus } = visitsSlice.actions;
export default visitsSlice.reducer;
