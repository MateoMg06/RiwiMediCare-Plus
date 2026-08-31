/** Inventory request and query payloads shared by the application layers. */

/** Data required to register stock for a warehouse-medication pair. */
export interface CreateInventoryDto {
  warehouseId: number;
  medicationId: number;
  quantity: number;
}

/** Mutable stock data for an existing inventory record. */
export interface UpdateInventoryDto {
  quantity: number;
}

/** Supported pagination and relation filters for inventory listings. */
export interface InventoryQueryDto {
  page: number;
  limit: number;
  warehouseId?: number;
  medicationId?: number;
}
