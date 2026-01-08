import { open, QuickSQLiteConnection } from 'react-native-quick-sqlite';
import { CREATE_TABLES_QUERIES, TABLES } from './schema';

const DB_NAME = 'FieldSales.sqlite';

let db: QuickSQLiteConnection | null = null;

/**
 * Singleton database connection accessor.
 * Ensures we don't open multiple connections to the SQLite file.
 */
export const getDB = (): QuickSQLiteConnection => {
    if (!db) {
        db = open({ name: DB_NAME });
    }
    return db;
};

/**
 * Initializes the local SQLite database.
 * Run at app startup to ensure all tables exist and are up to date.
 * Includes idempotent schema creation and basic migration steps.
 */
export const initDatabase = async (): Promise<void> => {
    try {
        const database = getDB();

        // Execute all create table queries
        for (const query of CREATE_TABLES_QUERIES) {
            await database.execute(query);
        }

        // Migration: ensure signature exists
        // TODO: Move to a proper migration system (e.g. numbered files) for production scaling.
        try {
            await database.execute(`ALTER TABLE ${TABLES.VISITS} ADD COLUMN signature TEXT;`);
        } catch (e) {
            // Ignore if exists
        }

        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Failed to initialize database:', error);
        throw error;
    }
};

export const executeQuery = async (query: string, params: any[] = []): Promise<any> => {
    try {
        const database = getDB();
        const result = await database.execute(query, params);
        return result;
    } catch (error) {
        console.error(`Query execution failed: ${query}`, error);
        throw error;
    }
};
