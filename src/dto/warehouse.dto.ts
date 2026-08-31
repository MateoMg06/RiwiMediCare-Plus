/** Warehouse request payloads shared by the application layers. */

/** Data required to create a medication warehouse. */
export interface CreateWarehouseDto {
  name: string;
  location: string;
}

/** Fields accepted when partially updating a warehouse. */
export type UpdateWarehouseDto = Partial<CreateWarehouseDto>;
