/** Warehouse catalog business rules and conflict handling. */
import { CreateWarehouseDto, UpdateWarehouseDto } from '../dto/warehouse.dto';
import errorhandler from '../error/errorHandler';
import { warehouseRepository } from '../repositories/warehouse.repository';

/** Coordinates warehouse use cases without performing direct database queries. */
export class WarehouseService {
  /** Creates a warehouse when its name is available. */
  async create(input: CreateWarehouseDto) {
    if (await warehouseRepository.findByName(input.name)) {
      throw new errorhandler(409, 'Ya existe un almacén con ese nombre', 'WAREHOUSE_NAME_IN_USE');
    }
    return warehouseRepository.create(input);
  }

  /** Returns all active warehouses. */
  list() {
    return warehouseRepository.findAll();
  }

  /** Returns an active warehouse or raises a uniform not-found error. */
  async getById(id: number) {
    const warehouse = await warehouseRepository.findById(id);
    if (!warehouse) throw new errorhandler(404, 'Almacén no encontrado', 'WAREHOUSE_NOT_FOUND');
    return warehouse;
  }

  /** Updates an active warehouse while preserving name uniqueness. */
  async update(id: number, input: UpdateWarehouseDto) {
    const warehouse = await this.getById(id);
    if (input.name && input.name !== warehouse.name && await warehouseRepository.findByName(input.name)) {
      throw new errorhandler(409, 'Ya existe un almacén con ese nombre', 'WAREHOUSE_NAME_IN_USE');
    }
    return warehouseRepository.update(warehouse, input);
  }

  /** Soft-deletes an active warehouse. */
  async delete(id: number): Promise<void> {
    await warehouseRepository.deactivate(await this.getById(id));
  }
}

/** Shared warehouse service instance. */
export const warehouseService = new WarehouseService();
export default warehouseService;
