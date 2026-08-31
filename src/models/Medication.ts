/** Sequelize definition for the normalized medication catalog. */
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/** Persistent columns represented by the Medication model. */
export interface MedicationAttributes {
  id: number;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
}

/** Medication fields whose defaults or nullability allow them to be omitted. */
export interface MedicationCreationAttributes
  extends Optional<MedicationAttributes, 'id' | 'description' | 'isActive'> {}

/** Sequelize model for the medication catalog. */
export class Medication
  extends Model<MedicationAttributes, MedicationCreationAttributes>
  implements MedicationAttributes
{
  public id!: number;
  public name!: string;
  public code!: string;
  public description!: string | null;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Medication.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    modelName: 'Medication',
    tableName: 'medications',
    timestamps: true,
    indexes: [
      { fields: ['name'] },
      { fields: ['is_active'] },
    ],
  },
);

export default Medication;
