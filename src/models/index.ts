/**
 * Sequelize model registry and association configuration.
 *
 * Associations are declared in both directions so repositories can include
 * related records through stable aliases.
 */
import { Clinic } from './Clinic';
import { Inventory } from './Inventory';
import { Medication } from './Medication';
import { SupplyRequest } from './SupplyRequest';
import { User } from './User';
import { Warehouse } from './Warehouse';

/** A user creates many supply requests; each request records its creator. */
User.hasMany(SupplyRequest, { foreignKey: 'requestedById', as: 'supplyRequests' });
SupplyRequest.belongsTo(User, { foreignKey: 'requestedById', as: 'requestedBy' });

/** A clinic owns the history of supply requests created for it. */
Clinic.hasMany(SupplyRequest, { foreignKey: 'clinicId', as: 'supplyRequests' });
SupplyRequest.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

/** A warehouse has one inventory row for each stocked medication. */
Warehouse.hasMany(Inventory, { foreignKey: 'warehouseId', as: 'inventories' });
Inventory.belongsTo(Warehouse, { foreignKey: 'warehouseId', as: 'warehouse' });

/** A medication can be stocked in multiple warehouses. */
Medication.hasMany(Inventory, { foreignKey: 'medicationId', as: 'inventories' });
Inventory.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' });

/** A warehouse fulfills many supply requests. */
Warehouse.hasMany(SupplyRequest, { foreignKey: 'warehouseId', as: 'supplyRequests' });
SupplyRequest.belongsTo(Warehouse, { foreignKey: 'warehouseId', as: 'warehouse' });

/** A medication can appear in many supply requests. */
Medication.hasMany(SupplyRequest, { foreignKey: 'medicationId', as: 'supplyRequests' });
SupplyRequest.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' });

export { Clinic, Inventory, Medication, SupplyRequest, User, Warehouse };
