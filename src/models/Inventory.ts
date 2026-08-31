/** Sequelize definition for medication stock per warehouse. */
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/** Persistent columns represented by the Inventory model. */
export interface InventoryAttributes {
  id: number;
  warehouseId: number;
  medicationId: number;
  quantity: number;
  isActive: boolean;
}

/** Inventory fields whose defaults allow them to be omitted during creation. */
export interface InventoryCreationAttributes
  extends Optional<InventoryAttributes, 'id' | 'isActive'> {}

/** Sequelize model for the stock of one medication in one warehouse. */
export class Inventory
  extends Model<InventoryAttributes, InventoryCreationAttributes>
  implements InventoryAttributes
{
  public id!: number;
  public warehouseId!: number;
  public medicationId!: number;
  public quantity!: number;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Inventory.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    warehouseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'warehouse_id',
      references: { model: 'warehouses', key: 'id' },
    },
    medicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'medication_id',
      references: { model: 'medications', key: 'id' },
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    modelName: 'Inventory',
    tableName: 'inventories',
    timestamps: true,
    indexes: [
      { unique: true, fields: ['warehouse_id', 'medication_id'] },
      { fields: ['warehouse_id'] },
      { fields: ['medication_id'] },
      { fields: ['is_active'] },
    ],
  },
);

export default Inventory;
