class ApiError extends Error {
  // `field` names the form input the message belongs to, so the page can show it there.
  constructor(statusCode, message = "Something went wrong", field) {
    super(message);

    this.statusCode = statusCode;
    this.message = message;
    this.success = false;
    this.field = field;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;