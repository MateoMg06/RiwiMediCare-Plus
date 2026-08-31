/** Sequelize definition for clinics that receive medication supplies. */
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/** Persistent columns represented by the Clinic model. */
export interface ClinicAttributes {
  id: number;
  name: string;
  nit: string;
  responsibleName: string;
  responsibleEmail: string | null;
  responsiblePhone: string | null;
  address: string | null;
  isActive: boolean;
}

/** Clinic fields whose defaults or nullability allow them to be omitted. */
export interface ClinicCreationAttributes extends Optional<
  ClinicAttributes,
  'id' | 'responsibleEmail' | 'responsiblePhone' | 'address' | 'isActive'
> {}

/** Sequelize model for clinics and their single responsible contact profile. */
export class Clinic extends Model<ClinicAttributes, ClinicCreationAttributes> implements ClinicAttributes {
  public id!: number;
  public name!: string;
  public nit!: string;
  public responsibleName!: string;
  public responsibleEmail!: string | null;
  public responsiblePhone!: string | null;
  public address!: string | null;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Clinic.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    nit: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    responsibleName: { type: DataTypes.STRING(120), allowNull: false, field: 'responsible_name' },
    responsibleEmail: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'responsible_email',
      validate: { isEmail: true },
    },
    responsiblePhone: { type: DataTypes.STRING(30), allowNull: true, field: 'responsible_phone' },
    address: { type: DataTypes.STRING(200), allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    modelName: 'Clinic',
    tableName: 'clinics',
    timestamps: true,
    indexes: [
      { fields: ['is_active'] },
    ],
  },
);

export default Clinic;
