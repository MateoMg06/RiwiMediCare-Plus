/**
 * Controlled application error.
 * Allows services to throw a message together with its HTTP status.
 */
class errorhandler extends Error {
  public estado: number;
  public code: string;
  public details?: unknown;

  constructor(estado: number, message: string, code = 'APP_ERROR', details?: unknown) {
    super(message);
    this.name = 'errorhandler';
    this.estado = estado;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, errorhandler.prototype);
  }
}

export default errorhandler;
