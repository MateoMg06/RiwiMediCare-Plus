import { CreateWarehouseDto, UpdateWarehouseDto } from '../dto/warehouse.dto';
import { Warehouse } from '../models';

export class WarehouseRepository {
  create(data: CreateWarehouseDto): Promise<Warehouse> {
    return Warehouse.create(data);
  }

  findAll(): Promise<Warehouse[]> {
    return Warehouse.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  }

  findById(id: number): Promise<Warehouse | null> {
    return Warehouse.findOne({ where: { id, isActive: true } });
  }

  findByName(name: string): Promise<Warehouse | null> {
    return Warehouse.findOne({ where: { name } });
  }

  update(warehouse: Warehouse, data: UpdateWarehouseDto): Promise<Warehouse> {
    return warehouse.update(data);
  }

  async deactivate(warehouse: Warehouse): Promise<void> {
    await warehouse.update({ isActive: false });
  }
}

export const warehouseRepository = new WarehouseRepository();
export default warehouseRepository;
