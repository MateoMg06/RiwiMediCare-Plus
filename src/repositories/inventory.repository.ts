import { Transaction, WhereOptions } from 'sequelize';
import { CreateInventoryDto, InventoryQueryDto, UpdateInventoryDto } from '../dto/inventory.dto';
import { Inventory, Medication, Warehouse } from '../models';

const includes = [
  { model: Warehouse, as: 'warehouse', attributes: ['id', 'name', 'location'] },
  { model: Medication, as: 'medication', attributes: ['id', 'name', 'code'] },
];

export class InventoryRepository {
  create(data: CreateInventoryDto): Promise<Inventory> {
    return Inventory.create(data);
  }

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

  findById(id: number, transaction?: Transaction): Promise<Inventory | null> {
    return Inventory.findOne({ where: { id, isActive: true }, include: includes, transaction });
  }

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

  update(inventory: Inventory, data: UpdateInventoryDto, transaction?: Transaction): Promise<Inventory> {
    return inventory.update(data, { transaction });
  }

  async deactivate(inventory: Inventory): Promise<void> {
    await inventory.update({ isActive: false });
  }
}

export const inventoryRepository = new InventoryRepository();
export default inventoryRepository;
