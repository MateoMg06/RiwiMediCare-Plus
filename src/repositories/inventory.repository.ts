/** Sequelize queries for inventory persistence and row locking. */
import { Transaction, WhereOptions } from 'sequelize';
import { CreateInventoryDto, InventoryQueryDto, UpdateInventoryDto } from '../dto/inventory.dto';
import { Inventory, Medication, Warehouse } from '../models';

/** Related catalog data returned with inventory reads. */
const includes = [
  { model: Warehouse, as: 'warehouse', attributes: ['id', 'name', 'location'] },
  { model: Medication, as: 'medication', attributes: ['id', 'name', 'code'] },
];

/** Encapsulates all database access for warehouse-medication stock. */
export class InventoryRepository {
  /** Inserts stock for a warehouse-medication pair. */
  create(data: CreateInventoryDto): Promise<Inventory> {
    return Inventory.create(data);
  }

  /** Returns active stock using relation filters and pagination. */
  findAll(query: InventoryQueryDto) {
    const where: WhereOptions = { isActive: true };
    if (query.warehouseId) where.warehouseId = query.warehouseId;
    if (query.medicationId) where.medicationId = query.medicationId;
    return Inventory.findAndCountAll({
      where,
      include: includes,
      limit: query.limit,
      offset: (query.page - 1) * query.limit,
      order: [['updatedAt', 'DESC']],
    });
  }

  /** Finds an active inventory row and includes its catalog records. */
  findById(id: number, transaction?: Transaction): Promise<Inventory | null> {
    return Inventory.findOne({ where: { id, isActive: true }, include: includes, transaction });
  }

  /** Finds a unique stock pair and optionally locks it for an update. */
  findByPair(
    warehouseId: number,
    medicationId: number,
    transaction?: Transaction,
    lock = false,
  ): Promise<Inventory | null> {
    return Inventory.findOne({
      where: { warehouseId, medicationId, isActive: true },
      transaction,
      lock: lock && transaction ? transaction.LOCK.UPDATE : undefined,
    });
  }

  /** Persists an inventory change inside an optional transaction. */
  update(inventory: Inventory, data: UpdateInventoryDto, transaction?: Transaction): Promise<Inventory> {
    return inventory.update(data, { transaction });
  }

  /** Marks an inventory row as inactive instead of deleting it. */
  async deactivate(inventory: Inventory): Promise<void> {
    await inventory.update({ isActive: false });
  }
}

/** Shared inventory repository instance. */
export const inventoryRepository = new InventoryRepository();
export default inventoryRepository;
