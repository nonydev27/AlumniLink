export class ApiError extends Error {
  constructor({ type, message, status = null, code = type }) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.status = status;
    this.code = code;
  }
}
