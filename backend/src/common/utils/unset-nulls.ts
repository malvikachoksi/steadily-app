// null in a PATCH body clears the field; Mongoose unsets a path set to undefined
export function unsetNulls<T extends Record<string, unknown>>(input: T) {
  return Object.fromEntries(Object.entries(input).map(([k, v]) => [k, v === null ? undefined : v]));
}
