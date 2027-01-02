export function expectNotImplemented(body: {
  errors: { extensions: { code: string } }[];
}) {
  expect(body.errors[0]?.extensions.code).toBe('NOT_IMPLEMENTED');
  expect(JSON.stringify(body)).not.toContain('stacktrace');
}

export function expectValidationError(
  body: {
    errors: {
      extensions: { code: string; originalError: { message: string[] } };
    }[];
  },
  message: string,
) {
  expect(body.errors[0]?.extensions.code).toBe('BAD_REQUEST');
  expect(body.errors[0]?.extensions.originalError.message).toContain(message);
  expect(JSON.stringify(body)).not.toContain('stacktrace');
}
