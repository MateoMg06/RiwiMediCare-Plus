/** Inventory business rules for unique stock records and valid references. */
import { CreateInventoryDto, InventoryQueryDto, UpdateInventoryDto } from '../dto/inventory.dto';
import errorhandler from '../error/errorHandler';
import { inventoryRepository } from '../repositories/inventory.repository';
import { medicationRepository } from '../repositories/medication.repository';
import { warehouseRepository } from '../repositories/warehouse.repository';
import { getPaginationMeta } from '../utils/pagination';

/** Coordinates inventory use cases without performing direct database queries. */
export class InventoryService {
  /** Creates stock after validating both foreign keys and pair uniqueness. */
  async create(input: CreateInventoryDto) {
    await this.assertReferences(input.warehouseId, input.medicationId);
    if (await inventoryRepository.findByPair(input.warehouseId, input.medicationId)) {
      throw new errorhandler(
        409,
        'Ya existe inventario para ese medicamento en el almacén',
        'INVENTORY_ALREADY_EXISTS',
      );
    }
    return inventoryRepository.create(input);
  }

  /** Returns filtered inventory records with pagination metadata. */
  async list(query: InventoryQueryDto) {
    const { rows, count } = await inventoryRepository.findAll(query);
    return { data: rows, meta: getPaginationMeta(count, query.page, query.limit) };
  }

  /** Returns an active inventory record or raises a not-found error. */
  async getById(id: number) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) throw new errorhandler(404, 'Inventario no encontrado', 'INVENTORY_NOT_FOUND');
    return inventory;
  }

  /** Replaces the available quantity of an active inventory record. */
  async update(id: number, input: UpdateInventoryDto) {
    return inventoryRepository.update(await this.getById(id), input);
  }

  /** Soft-deletes an active inventory record. */
  async delete(id: number): Promise<void> {
    await inventoryRepository.deactivate(await this.getById(id));
  }

  /** Verifies that the referenced active warehouse and medication exist. */
  private async assertReferences(warehouseId: number, medicationId: number): Promise<void> {
    if (!(await warehouseRepository.findById(warehouseId))) {
      throw new errorhandler(404, 'Almacén no encontrado', 'WAREHOUSE_NOT_FOUND');
    }
    if (!(await medicationRepository.findById(medicationId))) {
      throw new errorhandler(404, 'Medicamento no encontrado', 'MEDICATION_NOT_FOUND');
    }
  }
}

/** Shared inventory service instance. */
export const inventoryService = new InventoryService();
export default inventoryService;
