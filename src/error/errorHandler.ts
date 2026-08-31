/**
 * Error controlado de la aplicación.
 * Permite lanzar desde los services un mensaje junto con su estado HTTP.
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
