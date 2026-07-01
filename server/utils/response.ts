import { type H3Event, createError, readBody } from 'h3'
import type { ApiSuccess } from '~/types/api'

/** Wrap a payload in the uniform success envelope. */
export function ok<T>(data: T, meta?: Record<string, unknown>): ApiSuccess<T> {
  return meta ? { data, meta } : { data }
}

/** Throw a typed API error (mapped to the ApiError envelope by the error handler). */
export function fail(statusCode: number, code: string, message: string, details?: unknown): never {
  throw createError({
    statusCode,
    statusMessage: message,
    data: { code, message, details },
  })
}

/** Read + parse a JSON body, failing with a 400 on malformed input. */
export async function readJson<T = unknown>(event: H3Event): Promise<T> {
  try {
    return await readBody<T>(event)
  } catch {
    return fail(400, 'INVALID_BODY', 'Request body must be valid JSON')
  }
}
