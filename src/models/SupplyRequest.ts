/** Sequelize definition for transactional medication supply requests. */
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/** Supported states in the supply request lifecycle. */
export enum SupplyRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DISPATCHED = 'DISPATCHED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

/** Persistent columns represented by the SupplyRequest model. */
export interface SupplyRequestAttributes {
  id: number;
  clinicId: number;
  medicationId: number;
  warehouseId: number;
  requestedById: number;
  quantity: number;
  status: SupplyRequestStatus;
  notes: string | null;
  isActive: boolean;
}

/** Supply request fields whose defaults or nullability allow them to be omitted. */
export interface SupplyRequestCreationAttributes extends Optional<
  SupplyRequestAttributes,
  'id' | 'status' | 'notes' | 'isActive'
> {}

/** Sequelize model for a clinic's medication supply request. */
export class SupplyRequest
  extends Model<SupplyRequestAttributes, SupplyRequestCreationAttributes>
  implements SupplyRequestAttributes
{
  public id!: number;
  public clinicId!: number;
  public medicationId!: number;
  public warehouseId!: number;
  public requestedById!: number;
  public quantity!: number;
  public status!: SupplyRequestStatus;
  public notes!: string | null;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SupplyRequest.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    clinicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'clinic_id',
      references: { model: 'clinics', key: 'id' },
    },
    medicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'medication_id',
      references: { model: 'medications', key: 'id' },
    },
    warehouseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'warehouse_id',
      references: { model: 'warehouses', key: 'id' },
    },
    requestedById: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'requested_by_id',
      references: { model: 'users', key: 'id' },
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    status: {
      type: DataTypes.ENUM(...Object.values(SupplyRequestStatus)),
      allowNull: false,
      defaultValue: SupplyRequestStatus.PENDING,
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    modelName: 'SupplyRequest',
    tableName: 'supply_requests',
    timestamps: true,
    indexes: [
      { fields: ['clinic_id'] },
      { fields: ['medication_id'] },
      { fields: ['warehouse_id'] },
      { fields: ['requested_by_id'] },
      { fields: ['status'] },
      { fields: ['is_active'] },
    ],
  },
);

export default SupplyRequest;
