/** JSON seed-file structures used by validation and persistence layers. */
import { Role } from '../models/User';

/** User record accepted by the seed importer. */
export interface SeedUserInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

/** Clinic record accepted by the seed importer. */
export interface SeedClinicInput {
  name: string;
  nit: string;
  responsibleName: string;
  responsibleEmail?: string | null;
  responsiblePhone?: string | null;
  address?: string | null;
}

/** Warehouse record accepted by the seed importer. */
export interface SeedWarehouseInput {
  name: string;
  location: string;
}

/** Medication record accepted by the seed importer. */
export interface SeedMedicationInput {
  name: string;
  code: string;
  description?: string | null;
}

/** Inventory record resolved through warehouse name and medication code. */
export interface SeedInventoryInput {
  warehouseName: string;
  medicationCode: string;
  quantity: number;
}

/** Root structure of an uploaded seed JSON document. */
export interface SeedFileDto {
  users?: SeedUserInput[];
  clinics?: SeedClinicInput[];
  warehouses?: SeedWarehouseInput[];
  medications?: SeedMedicationInput[];
  inventories?: SeedInventoryInput[];
}
