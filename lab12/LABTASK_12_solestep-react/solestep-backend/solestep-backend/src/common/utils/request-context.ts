import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContextStore {
  requestId: string;
}

/**
 * Holds per-request data (the request id) so that any layer
 * (guard, pipe, service...) can log it without receiving the request object.
 * The store is opened in RequestIdMiddleware.
 */
export const requestContext = new AsyncLocalStorage<RequestContextStore>();

export const getRequestId = (): string | undefined => requestContext.getStore()?.requestId;
