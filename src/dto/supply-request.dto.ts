/** Supply request payloads shared by controllers, services, and repositories. */
import { SupplyRequestStatus } from '../models/SupplyRequest';

/** Data required to request medication stock for a clinic. */
export interface CreateSupplyRequestDto {
  clinicId: number;
  medicationId: number;
  warehouseId: number;
  quantity: number;
  status?: SupplyRequestStatus.PENDING;
  notes?: string | null;
}

/** Fields that administrators may change while a request is pending. */
export type UpdateSupplyRequestDto = Partial<
  Pick<CreateSupplyRequestDto, 'clinicId' | 'medicationId' | 'warehouseId' | 'quantity' | 'notes'>
>;

/** Payload used to advance or cancel a supply request. */
export interface UpdateSupplyRequestStatusDto {
  status: SupplyRequestStatus;
}

/** Supported pagination and relation filters for request history. */
export interface SupplyRequestQueryDto {
  page: number;
  limit: number;
  status?: SupplyRequestStatus;
  clinicId?: number;
  medicationId?: number;
  warehouseId?: number;
}
