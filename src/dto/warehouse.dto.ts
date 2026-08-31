export interface CreateWarehouseDto {
  name: string;
  location: string;
}

export type UpdateWarehouseDto = Partial<CreateWarehouseDto>;
