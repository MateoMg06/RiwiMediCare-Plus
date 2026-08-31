import { CreateInventoryDto, InventoryQueryDto, UpdateInventoryDto } from '../dto/inventory.dto';
import errorhandler from '../error/errorHandler';
import { inventoryRepository } from '../repositories/inventory.repository';
import { medicationRepository } from '../repositories/medication.repository';
import { warehouseRepository } from '../repositories/warehouse.repository';
import { getPaginationMeta } from '../utils/pagination';

export class InventoryService {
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

  async list(query: InventoryQueryDto) {
    const { rows, count } = await inventoryRepository.findAll(query);
    return { data: rows, meta: getPaginationMeta(count, query.page, query.limit) };
  }

  async getById(id: number) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) throw new errorhandler(404, 'Inventario no encontrado', 'INVENTORY_NOT_FOUND');
    return inventory;
  }

  async update(id: number, input: UpdateInventoryDto) {
    return inventoryRepository.update(await this.getById(id), input);
  }

  async delete(id: number): Promise<void> {
    await inventoryRepository.deactivate(await this.getById(id));
  }

  private async assertReferences(warehouseId: number, medicationId: number): Promise<void> {
    if (!(await warehouseRepository.findById(warehouseId))) {
      throw new errorhandler(404, 'Almacén no encontrado', 'WAREHOUSE_NOT_FOUND');
    }
    if (!(await medicationRepository.findById(medicationId))) {
      throw new errorhandler(404, 'Medicamento no encontrado', 'MEDICATION_NOT_FOUND');
    }
  }
}

export const inventoryService = new InventoryService();
export default inventoryService;
