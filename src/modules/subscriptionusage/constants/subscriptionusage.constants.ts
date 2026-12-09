export const SUBSCRIPTION_USAGE_CONSTANTS = {
    COLLECTION_NAME: "subscriptionusages",
    DEFAULT_USERS_COUNT: 1,
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
    DEFAULT_SORT_BY: "updatedAt",
    DEFAULT_SORT_ORDER: "desc",
    RECONCILIATION_BATCH_DEFAULT: 50,
    RECONCILIATION_BATCH_MAX: 500,
    ALLOWED_SORT_FIELDS: [
        "workspacesUsed",
        "activeStickyNotesUsed",
        "storageBytesUsed",
        "updatedAt",
        "createdAt",
    ] as const,
} as const;

/** Start of the current UTC calendar month for monthly-resetting quotas. */
export function getCurrentMonthlyWindowStart(now: Date = new Date()): Date {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
}

/** Returns true when two timestamps fall in the same UTC calendar month. */
export function isSameUtcMonth(a: Date, b: Date): boolean {
    return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
}
