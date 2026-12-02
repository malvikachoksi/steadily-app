export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function notFound(what = 'Resource') {
  return new HttpError(404, `${what} not found`);
}
