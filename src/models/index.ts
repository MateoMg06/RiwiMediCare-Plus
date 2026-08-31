import { Clinic } from './Clinic';
import { Inventory } from './Inventory';
import { Medication } from './Medication';
import { SupplyRequest } from './SupplyRequest';
import { User } from './User';
import { Warehouse } from './Warehouse';

User.hasMany(SupplyRequest, { foreignKey: 'requestedById', as: 'supplyRequests' });
SupplyRequest.belongsTo(User, { foreignKey: 'requestedById', as: 'requestedBy' });

Clinic.hasMany(SupplyRequest, { foreignKey: 'clinicId', as: 'supplyRequests' });
SupplyRequest.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

Warehouse.hasMany(Inventory, { foreignKey: 'warehouseId', as: 'inventories' });
Inventory.belongsTo(Warehouse, { foreignKey: 'warehouseId', as: 'warehouse' });

Medication.hasMany(Inventory, { foreignKey: 'medicationId', as: 'inventories' });
Inventory.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' });

Warehouse.hasMany(SupplyRequest, { foreignKey: 'warehouseId', as: 'supplyRequests' });
SupplyRequest.belongsTo(Warehouse, { foreignKey: 'warehouseId', as: 'warehouse' });

Medication.hasMany(SupplyRequest, { foreignKey: 'medicationId', as: 'supplyRequests' });
SupplyRequest.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' });

export { Clinic, Inventory, Medication, SupplyRequest, User, Warehouse };
