/** Validation and normalization rules for administrator seed uploads. */
import { SeedFileDto } from '../dto/seed.dto';
import errorhandler from '../error/errorHandler';
import { Role } from '../models/User';
import seedRepository from '../repositories/seed.repository';
import { hashPassword } from '../utils/password';

/** Narrows an unknown value to a non-array object. */
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
/** Checks whether an unknown value is a non-empty string. */
const isString = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

/** Coordinates secure parsing, validation, normalization, and seed persistence. */
export class SeedService {
  /** Parses and imports an in-memory JSON upload as one database transaction. */
  async import(file?: Express.Multer.File) {
    if (!file) throw new errorhandler(400, 'Debes adjuntar un archivo en el campo file', 'FILE_REQUIRED');
    let data: unknown;
    try {
      data = JSON.parse(file.buffer.toString('utf8'));
    } catch {
      throw new errorhandler(400, 'El archivo no contiene JSON válido', 'INVALID_JSON');
    }
    if (!isObject(data)) throw new errorhandler(400, 'La raíz del JSON debe ser un objeto', 'INVALID_SEED');
    const seed = data as unknown as SeedFileDto;
    this.validate(seed);
    if (seed.users) {
      seed.users = await Promise.all(seed.users.map(async (user) => ({
        ...user,
        email: user.email.trim().toLowerCase(),
        password: await hashPassword(user.password),
      })));
    }
    try {
      return await seedRepository.import(seed);
    } catch (error) {
      if (error instanceof Error && error.message === 'SEED_REFERENCE_NOT_FOUND') {
        throw new errorhandler(400, 'Cada inventario debe referenciar un almacén y medicamento del JSON o existentes', 'INVALID_SEED_REFERENCE');
      }
      throw error;
    }
  }

  /** Validates every supported collection before any database write occurs. */
  private validate(seed: SeedFileDto): void {
    const collections = ['users', 'clinics', 'warehouses', 'medications', 'inventories'] as const;
    if (!collections.some((name) => Array.isArray(seed[name]) && seed[name]!.length > 0)) {
      throw new errorhandler(400, 'El JSON debe contener al menos una colección con datos', 'EMPTY_SEED');
    }
    for (const name of collections) {
      if (seed[name] !== undefined && !Array.isArray(seed[name])) {
        throw new errorhandler(400, `${name} debe ser un arreglo`, 'INVALID_SEED');
      }
    }
    for (const user of seed.users ?? []) {
      if (!isObject(user) || !isString(user.name) || !isString(user.email) || !isString(user.password) || !Object.values(Role).includes(user.role)) {
        throw new errorhandler(400, 'Hay un usuario inválido en el archivo', 'INVALID_SEED_USER');
      }
    }
    for (const clinic of seed.clinics ?? []) {
      if (!isObject(clinic) || !isString(clinic.name) || !isString(clinic.nit) || !isString(clinic.responsibleName)) {
        throw new errorhandler(400, 'Hay una clínica inválida en el archivo', 'INVALID_SEED_CLINIC');
      }
    }
    for (const warehouse of seed.warehouses ?? []) {
      if (!isObject(warehouse) || !isString(warehouse.name) || !isString(warehouse.location)) {
        throw new errorhandler(400, 'Hay un almacén inválido en el archivo', 'INVALID_SEED_WAREHOUSE');
      }
    }
    for (const medication of seed.medications ?? []) {
      if (!isObject(medication) || !isString(medication.name) || !isString(medication.code)) {
        throw new errorhandler(400, 'Hay un medicamento inválido en el archivo', 'INVALID_SEED_MEDICATION');
      }
    }
    for (const inventory of seed.inventories ?? []) {
      if (!isObject(inventory) || !isString(inventory.warehouseName) || !isString(inventory.medicationCode) || !Number.isInteger(inventory.quantity) || inventory.quantity < 0) {
        throw new errorhandler(400, 'Hay un inventario inválido en el archivo', 'INVALID_SEED_INVENTORY');
      }
    }
  }
}

/** Shared seed import service instance. */
export const seedService = new SeedService();
export default seedService;
