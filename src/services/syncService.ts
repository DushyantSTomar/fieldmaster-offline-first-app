import { executeQuery } from '../database/db';
import { SyncQueueItem } from '../types';
import { mockPushData, mockPullData } from './api';
import NetInfo from '@react-native-community/netinfo';

/**
 * Core synchronization logic for the Offline-First architecture.
 * Handles bi-directional sinking (Push/Pull) between local SQLite and remote APIs.
 *
 * Strategy:
 * 1. Push: Iterates through `sync_queue` table and executes actions (CREATE/UPDATE/DELETE).
 * 2. Pull: Fetches latest data from server and reconciles with local DB (Stubs included).
 */
export const syncData = async () => {
    const state = await NetInfo.fetch();
    if (!state.isConnected) {
        throw new Error('No Internet Connection');
    }

    try {
        // 1. Get Pending Items from Sync Queue
        const pendingItemsResults = await executeQuery('SELECT * FROM sync_queue ORDER BY timestamp ASC');
        const pendingItems: SyncQueueItem[] = [];

        // Helper to convert SQL result to array
        const len = pendingItemsResults.rows.length;
        for (let i = 0; i < len; i++) {
            pendingItems.push(pendingItemsResults.rows.item(i));
        }

        console.log(`[Sync] Found ${pendingItems.length} pending items.`);

        // 2. Process Queue (Push)
        // Processing sequentially to maintain referential integrity (e.g. create client before visit).
        for (const item of pendingItems) {
            try {
                // Fetch the actual record data if it's a create/update
                let recordData = null;
                // Deletes only need ID, but Create/Update need full payload from the actual table
                if (item.action !== 'delete') {
                    const recordResult = await executeQuery(`SELECT * FROM ${item.table_name} WHERE id = ?`, [item.record_id]);
                    if (recordResult.rows.length > 0) {
                        recordData = recordResult.rows.item(0);
                    }
                }

                // Push to API
                await mockPushData(item.table_name, recordData || { id: item.record_id });

                // Remove from Queue on Success
                await executeQuery('DELETE FROM sync_queue WHERE id = ?', [item.id]);

                // Update local status to 'synced'
                if (item.action !== 'delete') {
                    await executeQuery(`UPDATE ${item.table_name} SET sync_status = 'synced' WHERE id = ?`, [item.record_id]);
                }

            } catch (err) {
                console.error(`[Sync] Failed to sync item ${item.id}`, err);
                // Fault Tolerance: Failed items remain in queue to be retried later.
                // We continue to the next item to prevent a single bad record from blocking the pipe.
            }
        }

        // 3. Pull Updates (Simplified)
        // await mockPullData('visits', 'last_timestamp'); 

        console.log('[Sync] Sync Complete');
        return true;
    } catch (error) {
        console.error('[Sync] General Sync Failure', error);
        throw error;
    }
};

/**
 * Adds an operation to the persistent sync queue.
 * Called by Redux Thunks/Services whenever a local mutation event occurs.
 *
 * @param table - Target table name
 * @param id - Record ID
 * @param action - Mutation type ('create' | 'update' | 'delete')
 */
export const addToSyncQueue = async (table: string, id: string, action: 'create' | 'update' | 'delete') => {
    const queueId = Date.now().toString(); // Simple ID
    const timestamp = new Date().toISOString();
    await executeQuery(
        'INSERT INTO sync_queue (id, table_name, record_id, action, timestamp) VALUES (?, ?, ?, ?, ?)',
        [queueId, table, id, action, timestamp]
    );
};
