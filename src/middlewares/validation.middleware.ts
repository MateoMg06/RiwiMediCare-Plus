/** Direct validation middleware for body, path, and query data. */
import { NextFunction, Request, Response } from 'express';
import { SupplyRequestStatus } from '../models/SupplyRequest';
import { Role } from '../models/User';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sends a validation error without passing through another layer. */
function validationError(res: Response, message: string): void {
  res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message } });
}

/** Checks that the request contains a JSON object. */
function hasBody(req: Request, res: Response): boolean {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    validationError(res, 'El cuerpo debe ser un objeto JSON');
    return false;
  }
  return true;
}

/** Checks positive integer identifiers. */
function isPositiveInteger(value: unknown): boolean {
  return /^\d+$/.test(String(value)) && Number(value) > 0;
}

/** Checks non-empty text after trimming whitespace. */
function isText(value: unknown, min = 1): value is string {
  return typeof value === 'string' && value.trim().length >= min;
}

/** Keeps only fields accepted by the current endpoint. */
function pickFields(body: Record<string, unknown>, allowed: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(body).filter(([field]) => allowed.includes(field)));
}

/** Validates a standard numeric identifier. */
export function validateId(req: Request, res: Response, next: NextFunction): void {
  if (!isPositiveInteger(req.params.id)) {
    validationError(res, 'El id debe ser un entero positivo');
    return;
  }
  next();
}

/** Validates the clinic identifier used by history routes. */
export function validateClinicId(req: Request, res: Response, next: NextFunction): void {
  if (!isPositiveInteger(req.params.clinicId)) {
    validationError(res, 'clinicId debe ser un entero positivo');
    return;
  }
  next();
}

/** Validates page and limit query values. */
export function validatePaginationQuery(req: Request, res: Response, next: NextFunction): void {
  const { page, limit } = req.query;
  if (page !== undefined && !isPositiveInteger(page)) {
    validationError(res, 'page debe ser un entero mayor que cero');
    return;
  }
  if (limit !== undefined && !isPositiveInteger(limit)) {
    validationError(res, 'limit debe ser un entero mayor que cero');
    return;
  }
  next();
}

/** Validates and normalizes user registration. */
export function validateRegister(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['name', 'email', 'password', 'role']);
  const { name, email, password, role } = req.body;

  if (!isText(name, 2)) {
    validationError(res, 'El nombre debe tener mínimo 2 caracteres');
    return;
  }
  if (typeof email !== 'string' || !emailRegex.test(email.trim())) {
    validationError(res, 'El correo no es válido');
    return;
  }
  if (typeof password !== 'string' || password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    validationError(res, 'La contraseña debe tener 8 caracteres, mayúscula, minúscula y número');
    return;
  }
  if (!Object.values(Role).includes(role)) {
    validationError(res, 'El rol debe ser ADMIN o REQUEST_MANAGER');
    return;
  }

  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
}

/** Validates and normalizes login credentials. */
export function validateLogin(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['email', 'password']);
  const { email, password } = req.body;

  if (typeof email !== 'string' || !emailRegex.test(email.trim()) || typeof password !== 'string') {
    validationError(res, 'Correo y contraseña son obligatorios');
    return;
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

/** Validates a user role change. */
export function validateRole(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['role']);
  if (!Object.values(Role).includes(req.body.role)) {
    validationError(res, 'El rol no es válido');
    return;
  }
  next();
}

/** Validates and normalizes clinic data. */
export function validateClinic(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['name', 'nit', 'responsibleName', 'responsibleEmail', 'responsiblePhone', 'address']);
  const { name, nit, responsibleName, responsibleEmail, responsiblePhone, address } = req.body;

  if (req.method === 'PATCH' && Object.keys(req.body).length === 0) {
    validationError(res, 'Debes enviar al menos un campo');
    return;
  }
  if (req.method === 'POST' && (!isText(name, 2) || !isText(nit, 3) || !isText(responsibleName, 2))) {
    validationError(res, 'name, nit y responsibleName son obligatorios');
    return;
  }
  if (name !== undefined && !isText(name, 2)) {
    validationError(res, 'El nombre debe tener mínimo 2 caracteres');
    return;
  }
  if (nit !== undefined && !isText(nit, 3)) {
    validationError(res, 'El NIT debe tener mínimo 3 caracteres');
    return;
  }
  if (responsibleName !== undefined && !isText(responsibleName, 2)) {
    validationError(res, 'El responsable debe tener mínimo 2 caracteres');
    return;
  }
  if (responsibleEmail !== undefined && responsibleEmail !== null && (typeof responsibleEmail !== 'string' || !emailRegex.test(responsibleEmail.trim()))) {
    validationError(res, 'El correo del responsable no es válido');
    return;
  }
  if (responsiblePhone !== undefined && responsiblePhone !== null && !isText(responsiblePhone)) {
    validationError(res, 'El teléfono debe ser texto');
    return;
  }
  if (address !== undefined && address !== null && !isText(address)) {
    validationError(res, 'La dirección debe ser texto');
    return;
  }

  if (typeof name === 'string') req.body.name = name.trim();
  if (typeof nit === 'string') req.body.nit = nit.trim().toUpperCase();
  if (typeof responsibleName === 'string') req.body.responsibleName = responsibleName.trim();
  if (typeof responsibleEmail === 'string') req.body.responsibleEmail = responsibleEmail.trim().toLowerCase();
  if (typeof responsiblePhone === 'string') req.body.responsiblePhone = responsiblePhone.trim();
  if (typeof address === 'string') req.body.address = address.trim();
  next();
}

/** Validates and normalizes warehouse data. */
export function validateWarehouse(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['name', 'location']);
  const { name, location } = req.body;

  if (req.method === 'PATCH' && Object.keys(req.body).length === 0) {
    validationError(res, 'Debes enviar al menos un campo');
    return;
  }
  if (req.method === 'POST' && (!isText(name, 2) || !isText(location, 2))) {
    validationError(res, 'name y location son obligatorios');
    return;
  }
  if (name !== undefined && !isText(name, 2)) {
    validationError(res, 'El nombre debe tener mínimo 2 caracteres');
    return;
  }
  if (location !== undefined && !isText(location, 2)) {
    validationError(res, 'La ubicación debe tener mínimo 2 caracteres');
    return;
  }

  if (typeof name === 'string') req.body.name = name.trim();
  if (typeof location === 'string') req.body.location = location.trim();
  next();
}

/** Validates and normalizes medication data. */
export function validateMedication(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['name', 'code', 'description']);
  const { name, code, description } = req.body;

  if (req.method === 'PATCH' && Object.keys(req.body).length === 0) {
    validationError(res, 'Debes enviar al menos un campo');
    return;
  }
  if (req.method === 'POST' && (!isText(name, 2) || !isText(code, 2))) {
    validationError(res, 'name y code son obligatorios');
    return;
  }
  if (name !== undefined && !isText(name, 2)) {
    validationError(res, 'El nombre debe tener mínimo 2 caracteres');
    return;
  }
  if (code !== undefined && !isText(code, 2)) {
    validationError(res, 'El código debe tener mínimo 2 caracteres');
    return;
  }
  if (description !== undefined && description !== null && typeof description !== 'string') {
    validationError(res, 'La descripción debe ser texto');
    return;
  }

  if (typeof name === 'string') req.body.name = name.trim();
  if (typeof code === 'string') req.body.code = code.trim().toUpperCase();
  if (typeof description === 'string') req.body.description = description.trim();
  next();
}

/** Validates inventory creation or quantity updates. */
export function validateInventory(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  const allowed = req.method === 'PATCH' ? ['quantity'] : ['warehouseId', 'medicationId', 'quantity'];
  req.body = pickFields(req.body, allowed);
  const { warehouseId, medicationId, quantity } = req.body;

  if (req.method === 'POST' && (!isPositiveInteger(warehouseId) || !isPositiveInteger(medicationId))) {
    validationError(res, 'warehouseId y medicationId deben ser enteros positivos');
    return;
  }
  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
    validationError(res, 'La cantidad debe ser un entero mayor o igual a cero');
    return;
  }

  req.body.quantity = Number(quantity);
  next();
}

/** Validates inventory relation filters. */
export function validateInventoryQuery(req: Request, res: Response, next: NextFunction): void {
  const { warehouseId, medicationId } = req.query;
  if (warehouseId !== undefined && !isPositiveInteger(warehouseId)) {
    validationError(res, 'warehouseId debe ser un entero positivo');
    return;
  }
  if (medicationId !== undefined && !isPositiveInteger(medicationId)) {
    validationError(res, 'medicationId debe ser un entero positivo');
    return;
  }
  next();
}

/** Validates supply request creation or pending-request updates. */
export function validateSupplyRequest(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  const allowed = req.method === 'PATCH'
    ? ['clinicId', 'medicationId', 'warehouseId', 'quantity', 'notes']
    : ['clinicId', 'medicationId', 'warehouseId', 'quantity', 'status', 'notes'];
  req.body = pickFields(req.body, allowed);
  const { clinicId, medicationId, warehouseId, quantity, status, notes } = req.body;

  if (req.method === 'PATCH' && Object.keys(req.body).length === 0) {
    validationError(res, 'Debes enviar al menos un campo');
    return;
  }
  if (req.method === 'POST' && (!isPositiveInteger(clinicId) || !isPositiveInteger(medicationId) || !isPositiveInteger(warehouseId))) {
    validationError(res, 'clinicId, medicationId y warehouseId deben ser enteros positivos');
    return;
  }
  for (const [field, value] of Object.entries({ clinicId, medicationId, warehouseId })) {
    if (value !== undefined && !isPositiveInteger(value)) {
      validationError(res, `${field} debe ser un entero positivo`);
      return;
    }
  }
  if (req.method === 'POST' && quantity === undefined) {
    validationError(res, 'quantity es obligatorio');
    return;
  }
  if (quantity !== undefined && (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0)) {
    validationError(res, 'La cantidad solicitada debe ser un entero mayor que cero');
    return;
  }
  if (status !== undefined && status !== SupplyRequestStatus.PENDING) {
    validationError(res, 'El estado inicial solo puede ser PENDING');
    return;
  }
  if (notes !== undefined && notes !== null && typeof notes !== 'string') {
    validationError(res, 'Las notas deben ser texto');
    return;
  }

  if (quantity !== undefined) req.body.quantity = Number(quantity);
  if (typeof notes === 'string') req.body.notes = notes.trim();
  next();
}

/** Validates a supply request lifecycle status. */
export function validateSupplyRequestStatus(req: Request, res: Response, next: NextFunction): void {
  if (!hasBody(req, res)) return;
  req.body = pickFields(req.body, ['status']);
  if (!Object.values(SupplyRequestStatus).includes(req.body.status)) {
    validationError(res, 'El estado de la solicitud no es válido');
    return;
  }
  next();
}

/** Validates request-history status and relation filters. */
export function validateSupplyRequestQuery(req: Request, res: Response, next: NextFunction): void {
  const { status, clinicId, medicationId, warehouseId } = req.query;

  if (status !== undefined && !Object.values(SupplyRequestStatus).includes(status as SupplyRequestStatus)) {
    validationError(res, 'El filtro status no es válido');
    return;
  }
  for (const [field, value] of Object.entries({ clinicId, medicationId, warehouseId })) {
    if (value !== undefined && !isPositiveInteger(value)) {
      validationError(res, `${field} debe ser un entero positivo`);
      return;
    }
  }
  next();
}
