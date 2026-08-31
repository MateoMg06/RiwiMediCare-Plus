export interface CreateInventoryDto {
  warehouseId: number;
  medicationId: number;
  quantity: number;
}

export interface UpdateInventoryDto {
  quantity: number;
}

export interface InventoryQueryDto {
  page: number;
  limit: number;
  warehouseId?: number;
  medicationId?: number;
}
