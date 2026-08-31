/** Transactional business rules for medication supply requests. */
import {
  CreateSupplyRequestDto,
  SupplyRequestQueryDto,
  UpdateSupplyRequestDto,
} from '../dto/supply-request.dto';
import { Transaction } from 'sequelize';
import errorhandler from '../error/errorHandler';
import { SupplyRequest } from '../models';
import { SupplyRequestStatus } from '../models/SupplyRequest';
import { clinicRepository } from '../repositories/clinic.repository';
import { inventoryRepository } from '../repositories/inventory.repository';
import { medicationRepository } from '../repositories/medication.repository';
import { supplyRequestRepository } from '../repositories/supply-request.repository';
import { warehouseRepository } from '../repositories/warehouse.repository';
import { getPaginationMeta } from '../utils/pagination';

/** Allowed next states for each point in the request lifecycle. */
const transitions: Record<SupplyRequestStatus, SupplyRequestStatus[]> = {
  [SupplyRequestStatus.PENDING]: [SupplyRequestStatus.APPROVED, SupplyRequestStatus.CANCELLED],
  [SupplyRequestStatus.APPROVED]: [SupplyRequestStatus.DISPATCHED, SupplyRequestStatus.CANCELLED],
  [SupplyRequestStatus.DISPATCHED]: [SupplyRequestStatus.DELIVERED],
  [SupplyRequestStatus.DELIVERED]: [],
  [SupplyRequestStatus.CANCELLED]: [],
};

/** Coordinates request history, inventory reservation, and lifecycle changes. */
export class SupplyRequestService {
  /** Creates a pending request and atomically reserves its required stock. */
  async create(input: CreateSupplyRequestDto, requestedById: number) {
    await this.assertReferences(input);
    const id = await supplyRequestRepository.runInTransaction(async (transaction) => {
      const inventory = await inventoryRepository.findByPair(
        input.warehouseId,
        input.medicationId,
        transaction,
        true,
      );
      this.assertStock(inventory?.quantity, input.quantity);
      await inventoryRepository.update(
        inventory!,
        { quantity: inventory!.quantity - input.quantity },
        transaction,
      );
      const request = await supplyRequestRepository.create({ ...input, requestedById }, transaction);
      return request.id;
    });
    return this.getById(id);
  }

  /** Returns filtered request history with pagination metadata. */
  async list(query: SupplyRequestQueryDto, activeOnly = false) {
    const { rows, count } = await supplyRequestRepository.findAll(query, activeOnly);
    return { data: rows, meta: getPaginationMeta(count, query.page, query.limit) };
  }

  /** Returns request history for an existing clinic. */
  async historyByClinic(clinicId: number, query: SupplyRequestQueryDto) {
    if (!(await clinicRepository.findById(clinicId))) {
      throw new errorhandler(404, 'Clínica no encontrada', 'CLINIC_NOT_FOUND');
    }
    return this.list({ ...query, clinicId });
  }

  /** Returns one active request with its associated domain records. */
  async getById(id: number) {
    const request = await supplyRequestRepository.findById(id);
    if (!request) throw new errorhandler(404, 'Solicitud no encontrada', 'REQUEST_NOT_FOUND');
    return request;
  }

  /** Updates a pending request and atomically adjusts its stock reservation. */
  async update(id: number, input: UpdateSupplyRequestDto) {
    await this.assertReferences(input);
    await supplyRequestRepository.runInTransaction(async (transaction) => {
      const request = await this.getForUpdate(id, transaction);
      if (request.status !== SupplyRequestStatus.PENDING) {
        throw new errorhandler(409, 'Solo se puede editar una solicitud pendiente', 'REQUEST_NOT_EDITABLE');
      }

      const targetWarehouseId = input.warehouseId ?? request.warehouseId;
      const targetMedicationId = input.medicationId ?? request.medicationId;
      const targetQuantity = input.quantity ?? request.quantity;
      const oldInventory = await inventoryRepository.findByPair(
        request.warehouseId,
        request.medicationId,
        transaction,
        true,
      );
      if (!oldInventory) {
        throw new errorhandler(409, 'El inventario reservado ya no existe', 'INVENTORY_CONFLICT');
      }

      if (targetWarehouseId === request.warehouseId && targetMedicationId === request.medicationId) {
        const availableWithReservation = oldInventory.quantity + request.quantity;
        this.assertStock(availableWithReservation, targetQuantity);
        await inventoryRepository.update(
          oldInventory,
          { quantity: availableWithReservation - targetQuantity },
          transaction,
        );
      } else {
        const newInventory = await inventoryRepository.findByPair(
          targetWarehouseId,
          targetMedicationId,
          transaction,
          true,
        );
        this.assertStock(newInventory?.quantity, targetQuantity);
        await inventoryRepository.update(
          oldInventory,
          { quantity: oldInventory.quantity + request.quantity },
          transaction,
        );
        await inventoryRepository.update(
          newInventory!,
          { quantity: newInventory!.quantity - targetQuantity },
          transaction,
        );
      }
      await supplyRequestRepository.update(request, input, transaction);
    });
    return this.getById(id);
  }

  /** Applies an allowed state transition and restores stock on cancellation. */
  async updateStatus(id: number, status: SupplyRequestStatus) {
    await supplyRequestRepository.runInTransaction(async (transaction) => {
      const request = await this.getForUpdate(id, transaction);
      if (!transitions[request.status].includes(status)) {
        throw new errorhandler(
          409,
          `No se permite cambiar de ${request.status} a ${status}`,
          'INVALID_STATUS_TRANSITION',
        );
      }
      if (status === SupplyRequestStatus.CANCELLED) {
        await this.restoreInventory(request, transaction);
      }
      await supplyRequestRepository.updateStatus(request, status, transaction);
    });
    return this.getById(id);
  }

  /** Soft-deletes a request and restores stock that has not been dispatched. */
  async delete(id: number): Promise<void> {
    await supplyRequestRepository.runInTransaction(async (transaction) => {
      const request = await this.getForUpdate(id, transaction);
      if ([SupplyRequestStatus.PENDING, SupplyRequestStatus.APPROVED].includes(request.status)) {
        await this.restoreInventory(request, transaction);
      }
      await supplyRequestRepository.deactivate(request, transaction);
    });
  }

  /** Verifies every foreign key supplied by a create or update operation. */
  private async assertReferences(input: UpdateSupplyRequestDto): Promise<void> {
    if (input.clinicId && !(await clinicRepository.findById(input.clinicId))) {
      throw new errorhandler(404, 'Clínica no encontrada', 'CLINIC_NOT_FOUND');
    }
    if (input.medicationId && !(await medicationRepository.findById(input.medicationId))) {
      throw new errorhandler(404, 'Medicamento no encontrado', 'MEDICATION_NOT_FOUND');
    }
    if (input.warehouseId && !(await warehouseRepository.findById(input.warehouseId))) {
      throw new errorhandler(404, 'Almacén no encontrado', 'WAREHOUSE_NOT_FOUND');
    }
  }

  /** Ensures that a warehouse-medication pair exists with sufficient stock. */
  private assertStock(available: number | undefined, requested: number): void {
    if (available === undefined) {
      throw new errorhandler(409, 'No existe inventario para el medicamento en ese almacén', 'NO_INVENTORY');
    }
    if (available < requested) {
      throw new errorhandler(409, 'Inventario insuficiente para la cantidad solicitada', 'INSUFFICIENT_STOCK');
    }
  }

  /** Locks and returns an active request inside the current transaction. */
  private async getForUpdate(id: number, transaction: Transaction) {
    const request = await supplyRequestRepository.findForUpdate(id, transaction);
    if (!request) throw new errorhandler(404, 'Solicitud no encontrada', 'REQUEST_NOT_FOUND');
    return request;
  }

  /** Returns a cancelled or deleted request's reserved quantity to inventory. */
  private async restoreInventory(
    request: SupplyRequest,
    transaction: Transaction,
  ): Promise<void> {
    const inventory = await inventoryRepository.findByPair(
      request.warehouseId,
      request.medicationId,
      transaction,
      true,
    );
    if (!inventory) {
      throw new errorhandler(409, 'No se puede restaurar un inventario inexistente', 'INVENTORY_CONFLICT');
    }
    await inventoryRepository.update(
      inventory,
      { quantity: inventory.quantity + request.quantity },
      transaction,
    );
  }
}

/** Shared supply request service instance. */
export const supplyRequestService = new SupplyRequestService();
export default supplyRequestService;
