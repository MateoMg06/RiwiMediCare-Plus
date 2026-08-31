/** Sequelize definition for authenticated application users. */
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/** Roles used by the authorization middleware. */
export enum Role {
  ADMIN = 'ADMIN',
  REQUEST_MANAGER = 'REQUEST_MANAGER',
}

/** Persistent columns represented by the User model. */
export interface UserAttributes {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  isActive: boolean;
}

/** User fields whose defaults allow them to be omitted during creation. */
export interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'role' | 'isActive'> {}

/** Sequelize model for authenticated users and role-based access. */
export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public name!: string;
  public email!: string;
  public password!: string;
  public role!: Role;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true, validate: { isEmail: true } },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM(...Object.values(Role)),
      allowNull: false,
      defaultValue: Role.REQUEST_MANAGER,
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: { include: ['password'] } } },
    indexes: [
      { fields: ['role'] },
      { fields: ['is_active'] },
    ],
  },
);

export default User;
