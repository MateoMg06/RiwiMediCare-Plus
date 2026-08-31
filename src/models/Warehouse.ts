/** Sequelize definition for medication storage locations. */
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/** Persistent columns represented by the Warehouse model. */
export interface WarehouseAttributes {
  id: number;
  name: string;
  location: string;
  isActive: boolean;
}

/** Warehouse fields whose defaults allow them to be omitted during creation. */
export interface WarehouseCreationAttributes
  extends Optional<WarehouseAttributes, 'id' | 'isActive'> {}

/** Sequelize model for medication storage locations. */
export class Warehouse
  extends Model<WarehouseAttributes, WarehouseCreationAttributes>
  implements WarehouseAttributes
{
  public id!: number;
  public name!: string;
  public location!: string;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Warehouse.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    location: { type: DataTypes.STRING(200), allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    modelName: 'Warehouse',
    tableName: 'warehouses',
    timestamps: true,
    indexes: [
      { fields: ['is_active'] },
    ],
  },
);

export default Warehouse;
