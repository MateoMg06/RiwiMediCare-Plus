import { Role } from '../models/User';

export interface SeedUserInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface SeedClinicInput {
  name: string;
  nit: string;
  responsibleName: string;
  responsibleEmail?: string | null;
  responsiblePhone?: string | null;
  address?: string | null;
}

export interface SeedWarehouseInput {
  name: string;
  location: string;
}

export interface SeedMedicationInput {
  name: string;
  code: string;
  description?: string | null;
}

export interface SeedInventoryInput {
  warehouseName: string;
  medicationCode: string;
  quantity: number;
}

export interface SeedFileDto {
  users?: SeedUserInput[];
  clinics?: SeedClinicInput[];
  warehouses?: SeedWarehouseInput[];
  medications?: SeedMedicationInput[];
  inventories?: SeedInventoryInput[];
}
