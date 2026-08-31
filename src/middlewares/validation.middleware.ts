/** Direct validation and normalization middleware for body, path, and query data. */
import { NextFunction, Request, Response } from 'express';
import errorhandler from '../error/errorHandler';
import { SupplyRequestStatus } from '../models/SupplyRequest';
import { Role } from '../models/User';

/** Basic email structure used by account and responsible-contact validation. */
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Creates a uniform validation error. */
const fail = (message: string): errorhandler => new errorhandler(400, message, 'VALIDATION_ERROR');
/** Checks text type and minimum trimmed length. */
const isText = (value: unknown, min = 1): value is string =>
  typeof value === 'string' && value.trim().length >= min;
/** Checks values that must represent positive integer identifiers. */
const isPositiveInteger = (value: unknown): boolean =>
  Number.isInteger(Number(value)) && Number(value) > 0;

/** Rejects missing required fields, unknown fields, and empty PATCH bodies. */
const validateBodyFields = (
  req: Request,
  next: NextFunction,
  allowed: string[],
  required: string[],
): boolean => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    next(fail('El cuerpo debe ser un objeto JSON'));
    return false;
  }
  const keys = Object.keys(req.body);
  if (req.method === 'PATCH' && keys.length === 0) {
    next(fail('Debes enviar al menos un campo'));
    return false;
  }
  const unknown = keys.find((key) => !allowed.includes(key));
  if (unknown) {
    next(fail(`El campo ${unknown} no está permitido`));
    return false;
  }
  const missing = required.find((key) => req.body[key] === undefined);
  if (missing) {
    next(fail(`El campo ${missing} es obligatorio`));
    return false;
  }
  return true;
};

/** Trims optional text fields while preserving null and undefined values. */
const normalizeOptionalText = (req: Request, fields: string[]): void => {
  fields.forEach((field) => {
    if (typeof req.body[field] === 'string') req.body[field] = req.body[field].trim();
  });
};

/** Validates the conventional `id` path parameter. */
export const validateId = (req: Request, _res: Response, next: NextFunction): void => {
  if (!isPositiveInteger(req.params.id)) return next(fail('El id debe ser un entero positivo'));
  next();
};

/** Validates the clinic identifier used by history routes. */
export const validateClinicId = (req: Request, _res: Response, next: NextFunction): void => {
  if (!isPositiveInteger(req.params.clinicId)) {
    return next(fail('clinicId debe ser un entero positivo'));
  }
  next();
};

/** Validates positive page and limit query values. */
export const validatePaginationQuery = (req: Request, _res: Response, next: NextFunction): void => {
  for (const field of ['page', 'limit']) {
    const value = req.query[field];
    if (value !== undefined && (!/^\d+$/.test(String(value)) || Number(value) < 1)) {
      return next(fail(`${field} debe ser un entero mayor que cero`));
    }
  }
  next();
};

/** Validates and normalizes a user-registration body. */
export const validateRegister = (req: Request, _res: Response, next: NextFunction): void => {
  if (!validateBodyFields(req, next, ['name', 'email', 'password', 'role'], ['name', 'email', 'password', 'role'])) return;
  const { name, email, password, role } = req.body;
  if (!isText(name, 2)) return next(fail('El nombre debe tener mínimo 2 caracteres'));
  if (typeof email !== 'string' || !emailRegex.test(email.trim())) return next(fail('El correo no es válido'));
  if (typeof password !== 'string' || password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return next(fail('La contraseña debe tener 8 caracteres, mayúscula, minúscula y número'));
  }
  if (!Object.values(Role).includes(role)) return next(fail('El rol debe ser ADMIN o REQUEST_MANAGER'));
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
};

/** Validates and normalizes login credentials. */
export const validateLogin = (req: Request, _res: Response, next: NextFunction): void => {
  if (!validateBodyFields(req, next, ['email', 'password'], ['email', 'password'])) return;
  const { email, password } = req.body;
  if (typeof email !== 'string' || !emailRegex.test(email.trim()) || typeof password !== 'string') {
    return next(fail('Correo y contraseña son obligatorios'));
  }
  req.body.email = email.trim().toLowerCase();
  next();
};

/** Validates a supported role-change body. */
export const validateRole = (req: Request, _res: Response, next: NextFunction): void => {
  if (!validateBodyFields(req, next, ['role'], ['role'])) return;
  if (!Object.values(Role).includes(req.body.role)) return next(fail('El rol no es válido'));
  next();
};

/** Validates and normalizes clinic create or update data. */
export const validateClinic = (req: Request, _res: Response, next: NextFunction): void => {
  const allowed = ['name', 'nit', 'responsibleName', 'responsibleEmail', 'responsiblePhone', 'address'];
  const required = req.method === 'PATCH' ? [] : ['name', 'nit', 'responsibleName'];
  if (!validateBodyFields(req, next, allowed, required)) return;
  const { name, nit, responsibleName, responsibleEmail, responsiblePhone, address } = req.body;
  if (name !== undefined && !isText(name, 2)) return next(fail('El nombre debe tener mínimo 2 caracteres'));
  if (nit !== undefined && !isText(nit, 3)) return next(fail('El NIT debe tener mínimo 3 caracteres'));
  if (responsibleName !== undefined && !isText(responsibleName, 2)) return next(fail('El responsable debe tener mínimo 2 caracteres'));
  if (responsibleEmail !== undefined && responsibleEmail !== null && (typeof responsibleEmail !== 'string' || !emailRegex.test(responsibleEmail.trim()))) {
    return next(fail('El correo del responsable no es válido'));
  }
  if (responsiblePhone !== undefined && responsiblePhone !== null && !isText(responsiblePhone)) return next(fail('El teléfono debe ser texto'));
  if (address !== undefined && address !== null && !isText(address)) return next(fail('La dirección debe ser texto'));
  normalizeOptionalText(req, allowed);
  if (typeof req.body.nit === 'string') req.body.nit = req.body.nit.toUpperCase();
  if (typeof req.body.responsibleEmail === 'string') req.body.responsibleEmail = req.body.responsibleEmail.toLowerCase();
  next();
};

/** Validates and normalizes warehouse create or update data. */
export const validateWarehouse = (req: Request, _res: Response, next: NextFunction): void => {
  const required = req.method === 'PATCH' ? [] : ['name', 'location'];
  if (!validateBodyFields(req, next, ['name', 'location'], required)) return;
  if (req.body.name !== undefined && !isText(req.body.name, 2)) return next(fail('El nombre debe tener mínimo 2 caracteres'));
  if (req.body.location !== undefined && !isText(req.body.location, 2)) return next(fail('La ubicación debe tener mínimo 2 caracteres'));
  normalizeOptionalText(req, ['name', 'location']);
  next();
};

/** Validates and normalizes medication create or update data. */
export const validateMedication = (req: Request, _res: Response, next: NextFunction): void => {
  const required = req.method === 'PATCH' ? [] : ['name', 'code'];
  if (!validateBodyFields(req, next, ['name', 'code', 'description'], required)) return;
  if (req.body.name !== undefined && !isText(req.body.name, 2)) return next(fail('El nombre debe tener mínimo 2 caracteres'));
  if (req.body.code !== undefined && !isText(req.body.code, 2)) return next(fail('El código debe tener mínimo 2 caracteres'));
  if (req.body.description !== undefined && req.body.description !== null && typeof req.body.description !== 'string') return next(fail('La descripción debe ser texto'));
  normalizeOptionalText(req, ['name', 'code', 'description']);
  if (typeof req.body.code === 'string') req.body.code = req.body.code.toUpperCase();
  next();
};

/** Validates inventory creation or quantity updates. */
export const validateInventory = (req: Request, _res: Response, next: NextFunction): void => {
  const update = req.method === 'PATCH';
  const required = update ? ['quantity'] : ['warehouseId', 'medicationId', 'quantity'];
  const allowed = update ? ['quantity'] : required;
  if (!validateBodyFields(req, next, allowed, required)) return;
  if (!update && (typeof req.body.warehouseId !== 'number' || !isPositiveInteger(req.body.warehouseId))) return next(fail('warehouseId debe ser un entero positivo'));
  if (!update && (typeof req.body.medicationId !== 'number' || !isPositiveInteger(req.body.medicationId))) return next(fail('medicationId debe ser un entero positivo'));
  if (!Number.isInteger(Number(req.body.quantity)) || Number(req.body.quantity) < 0) return next(fail('La cantidad debe ser un entero mayor o igual a cero'));
  req.body.quantity = Number(req.body.quantity);
  next();
};

/** Validates inventory relation filters. */
export const validateInventoryQuery = (req: Request, _res: Response, next: NextFunction): void => {
  for (const field of ['warehouseId', 'medicationId']) {
    if (req.query[field] !== undefined && !isPositiveInteger(req.query[field])) return next(fail(`${field} debe ser un entero positivo`));
  }
  next();
};

/** Validates supply request creation or pending-request updates. */
export const validateSupplyRequest = (req: Request, _res: Response, next: NextFunction): void => {
  const update = req.method === 'PATCH';
  const allowed = update
    ? ['clinicId', 'medicationId', 'warehouseId', 'quantity', 'notes']
    : ['clinicId', 'medicationId', 'warehouseId', 'quantity', 'status', 'notes'];
  const required = update ? [] : ['clinicId', 'medicationId', 'warehouseId', 'quantity'];
  if (!validateBodyFields(req, next, allowed, required)) return;
  for (const field of ['clinicId', 'medicationId', 'warehouseId']) {
    if (req.body[field] !== undefined && (typeof req.body[field] !== 'number' || !isPositiveInteger(req.body[field]))) return next(fail(`${field} debe ser un entero positivo`));
  }
  if (req.body.quantity !== undefined && (!Number.isInteger(Number(req.body.quantity)) || Number(req.body.quantity) <= 0)) return next(fail('La cantidad solicitada debe ser un entero mayor que cero'));
  if (req.body.status !== undefined && req.body.status !== SupplyRequestStatus.PENDING) return next(fail('El estado inicial solo puede ser PENDING'));
  if (req.body.notes !== undefined && req.body.notes !== null && typeof req.body.notes !== 'string') return next(fail('Las notas deben ser texto'));
  if (req.body.quantity !== undefined) req.body.quantity = Number(req.body.quantity);
  normalizeOptionalText(req, ['notes']);
  next();
};

/** Validates a supply request lifecycle status body. */
export const validateSupplyRequestStatus = (req: Request, _res: Response, next: NextFunction): void => {
  if (!validateBodyFields(req, next, ['status'], ['status'])) return;
  if (!Object.values(SupplyRequestStatus).includes(req.body.status)) return next(fail('El estado de la solicitud no es válido'));
  next();
};

/** Validates request-history status and relation filters. */
export const validateSupplyRequestQuery = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.query.status !== undefined && !Object.values(SupplyRequestStatus).includes(req.query.status as SupplyRequestStatus)) return next(fail('El filtro status no es válido'));
  for (const field of ['clinicId', 'medicationId', 'warehouseId']) {
    if (req.query[field] !== undefined && !isPositiveInteger(req.query[field])) return next(fail(`${field} debe ser un entero positivo`));
  }
  next();
};
