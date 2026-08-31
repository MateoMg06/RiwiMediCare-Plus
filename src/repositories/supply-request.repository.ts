import { Op, Transaction, WhereOptions } from 'sequelize';
import {
  CreateSupplyRequestDto,
  SupplyRequestQueryDto,
  UpdateSupplyRequestDto,
} from '../dto/supply-request.dto';
import { Clinic, Medication, SupplyRequest, User, Warehouse } from '../models';
import { SupplyRequestStatus } from '../models/SupplyRequest';
import { sequelize } from '../config/database';

const includes = [
  { model: Clinic, as: 'clinic', attributes: ['id', 'name', 'nit'] },
  { model: Medication, as: 'medication', attributes: ['id', 'name', 'code'] },
  { model: Warehouse, as: 'warehouse', attributes: ['id', 'name', 'location'] },
  { model: User, as: 'requestedBy', attributes: ['id', 'name', 'email'] },
];

export class SupplyRequestRepository {
  runInTransaction<T>(work: (transaction: Transaction) => Promise<T>): Promise<T> {
    return sequelize.transaction(work);
  }

  create(
    data: CreateSupplyRequestDto & { requestedById: number },
    transaction: Transaction,
  ): Promise<SupplyRequest> {
    return SupplyRequest.create(
      {
        ...data,
        status: SupplyRequestStatus.PENDING,
        notes: data.notes ?? null,
      },
      { transaction },
    );
  }

  findById(id: number, transaction?: Transaction): Promise<SupplyRequest | null> {
    return SupplyRequest.findOne({
      where: { id, isActive: true },
      include: includes,
      transaction,
    });
  }

  findForUpdate(id: number, transaction: Transaction): Promise<SupplyRequest | null> {
    return SupplyRequest.findOne({
      where: { id, isActive: true },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
  }

  findAll(query: SupplyRequestQueryDto, activeOnly = false) {
    const where: WhereOptions = { isActive: true };
    if (query.status) where.status = query.status;
    if (query.clinicId) where.clinicId = query.clinicId;
    if (query.medicationId) where.medicationId = query.medicationId;
    if (query.warehouseId) where.warehouseId = query.warehouseId;
    if (activeOnly) {
      where.status = { [Op.in]: [
        SupplyRequestStatus.PENDING,
        SupplyRequestStatus.APPROVED,
        SupplyRequestStatus.DISPATCHED,
      ] };
    }
    return SupplyRequest.findAndCountAll({
      where,
      include: includes,
      distinct: true,
      limit: query.limit,
      offset: (query.page - 1) * query.limit,
      order: [['createdAt', 'DESC']],
    });
  }

  update(
    request: SupplyRequest,
    data: UpdateSupplyRequestDto,
    transaction: Transaction,
  ): Promise<SupplyRequest> {
    return request.update(data, { transaction });
  }

  updateStatus(
    request: SupplyRequest,
    status: SupplyRequestStatus,
    transaction: Transaction,
  ): Promise<SupplyRequest> {
    return request.update({ status }, { transaction });
  }

  async deactivate(request: SupplyRequest, transaction: Transaction): Promise<void> {
    await request.update({ isActive: false }, { transaction });
  }
}

export const supplyRequestRepository = new SupplyRequestRepository();
export default supplyRequestRepository;
