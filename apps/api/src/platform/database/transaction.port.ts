export const TRANSACTION_PORT = Symbol('TRANSACTION_PORT');

/**
 * Runs work inside a single DB transaction. Nested `run` joins the active tx.
 */
export interface TransactionPort {
  run<T>(work: () => Promise<T>): Promise<T>;
}
