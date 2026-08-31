import { CreateWarehouseDto, UpdateWarehouseDto } from '../dto/warehouse.dto';
import errorhandler from '../error/errorHandler';
import { warehouseRepository } from '../repositories/warehouse.repository';

export class WarehouseService {
  async create(input: CreateWarehouseDto) {
    if (await warehouseRepository.findByName(input.name)) {
      throw new errorhandler(409, 'Ya existe un almacén con ese nombre', 'WAREHOUSE_NAME_IN_USE');
    }
    return warehouseRepository.create(input);
  }

  list() {
    return warehouseRepository.findAll();
  }

  async getById(id: number) {
    const warehouse = await warehouseRepository.findById(id);
    if (!warehouse) throw new errorhandler(404, 'Almacén no encontrado', 'WAREHOUSE_NOT_FOUND');
    return warehouse;
  }

  async update(id: number, input: UpdateWarehouseDto) {
    const warehouse = await this.getById(id);
    if (input.name && input.name !== warehouse.name && await warehouseRepository.findByName(input.name)) {
      throw new errorhandler(409, 'Ya existe un almacén con ese nombre', 'WAREHOUSE_NAME_IN_USE');
    }
    return warehouseRepository.update(warehouse, input);
  }

  async delete(id: number): Promise<void> {
    await warehouseRepository.deactivate(await this.getById(id));
  }
}

export const warehouseService = new WarehouseService();
export default warehouseService;
