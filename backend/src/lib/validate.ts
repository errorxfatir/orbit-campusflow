import type { ZodType } from 'zod'

/** Parse untrusted input and surface Zod issues through the error handler. */
export function parse<T>(schema: ZodType<T>, value: unknown): T {
  return schema.parse(value)
}
