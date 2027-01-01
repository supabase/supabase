/**
 * For data that describes the database's structure, which rarely changes. Every dashboard action
 * that changes it has to invalidate the query, or the old value stays on screen for this long.
 */
export const SCHEMA_DATA_STALE_TIME = 5 * 60 * 1000
