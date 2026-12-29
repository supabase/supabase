// Because {} !== {} in JS, we need a shared object instances for comparison

export const EMPTY_OBJ = {}

export const EMPTY_ARR = []

/**
 * Guards against a non-array API payload without widening the element type: `Array.isArray` alone
 * narrows a readonly array to `any[]`.
 */
export const arrayOrEmpty = <T>(value: ReadonlyArray<T> | null | undefined): ReadonlyArray<T> =>
  Array.isArray(value) ? value : EMPTY_ARR

export function noop() {}
