/** Sequelize queries for warehouse persistence. */
import { CreateWarehouseDto, UpdateWarehouseDto } from '../dto/warehouse.dto';
import { Warehouse } from '../models';

/** Encapsulates all database access for warehouses. */
export class WarehouseRepository {
  /** Inserts a new warehouse. */
  create(data: CreateWarehouseDto): Promise<Warehouse> {
    return Warehouse.create(data);
  }

  /** Returns active warehouses ordered by name. */
  findAll(): Promise<Warehouse[]> {
    return Warehouse.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  }

  /** Finds one active warehouse by primary key. */
  findById(id: number): Promise<Warehouse | null> {
    return Warehouse.findOne({ where: { id, isActive: true } });
  }

  /** Finds a warehouse by its unique name, including inactive rows. */
  findByName(name: string): Promise<Warehouse | null> {
    return Warehouse.findOne({ where: { name } });
  }

  /** Persists a partial warehouse update. */
  update(warehouse: Warehouse, data: UpdateWarehouseDto): Promise<Warehouse> {
    return warehouse.update(data);
  }

  /** Marks a warehouse as inactive instead of deleting its row. */
  async deactivate(warehouse: Warehouse): Promise<void> {
    await warehouse.update({ isActive: false });
  }
}

/** Shared warehouse repository instance. */
export const warehouseRepository = new WarehouseRepository();
export default warehouseRepository;
