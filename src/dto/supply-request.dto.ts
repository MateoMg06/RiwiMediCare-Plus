import { SupplyRequestStatus } from '../models/SupplyRequest';

export interface CreateSupplyRequestDto {
  clinicId: number;
  medicationId: number;
  warehouseId: number;
  quantity: number;
  status?: SupplyRequestStatus.PENDING;
  notes?: string | null;
}

export type UpdateSupplyRequestDto = Partial<
  Pick<CreateSupplyRequestDto, 'clinicId' | 'medicationId' | 'warehouseId' | 'quantity' | 'notes'>
>;

export interface UpdateSupplyRequestStatusDto {
  status: SupplyRequestStatus;
}

export interface SupplyRequestQueryDto {
  page: number;
  limit: number;
  status?: SupplyRequestStatus;
  clinicId?: number;
  medicationId?: number;
  warehouseId?: number;
}
