import { Transaction } from 'sequelize';
import { sequelize } from '../config/database';
import { SeedFileDto } from '../dto/seed.dto';
import { Clinic, Inventory, Medication, User, Warehouse } from '../models';

export class SeedRepository {
  import(data: SeedFileDto & { users?: Array<NonNullable<SeedFileDto['users']>[number]> }): Promise<Record<string, number>> {
    return sequelize.transaction(async (transaction) => {
      await this.saveUsers(data, transaction);
      await this.saveClinics(data, transaction);
      await this.saveWarehouses(data, transaction);
      await this.saveMedications(data, transaction);
      await this.saveInventories(data, transaction);
      return {
        users: data.users?.length ?? 0,
        clinics: data.clinics?.length ?? 0,
        warehouses: data.warehouses?.length ?? 0,
        medications: data.medications?.length ?? 0,
        inventories: data.inventories?.length ?? 0,
      };
    });
  }

  private async saveUsers(data: SeedFileDto, transaction: Transaction): Promise<void> {
    for (const user of data.users ?? []) {
      await User.scope('withPassword').upsert({ ...user, isActive: true }, { transaction });
    }
  }

  private async saveClinics(data: SeedFileDto, transaction: Transaction): Promise<void> {
    for (const clinic of data.clinics ?? []) {
      const [record] = await Clinic.findOrCreate({
        where: { nit: clinic.nit },
        defaults: {
          ...clinic,
          responsibleEmail: clinic.responsibleEmail ?? null,
          responsiblePhone: clinic.responsiblePhone ?? null,
          address: clinic.address ?? null,
        },
        transaction,
      });
      await record.update({ ...clinic, isActive: true }, { transaction });
    }
  }

  private async saveWarehouses(data: SeedFileDto, transaction: Transaction): Promise<void> {
    for (const warehouse of data.warehouses ?? []) {
      const [record] = await Warehouse.findOrCreate({ where: { name: warehouse.name }, defaults: warehouse, transaction });
      await record.update({ ...warehouse, isActive: true }, { transaction });
    }
  }

  private async saveMedications(data: SeedFileDto, transaction: Transaction): Promise<void> {
    for (const medication of data.medications ?? []) {
      const [record] = await Medication.findOrCreate({
        where: { code: medication.code },
        defaults: { ...medication, description: medication.description ?? null },
        transaction,
      });
      await record.update({ ...medication, isActive: true }, { transaction });
    }
  }

  private async saveInventories(data: SeedFileDto, transaction: Transaction): Promise<void> {
    for (const item of data.inventories ?? []) {
      const warehouse = await Warehouse.findOne({ where: { name: item.warehouseName }, transaction });
      const medication = await Medication.findOne({ where: { code: item.medicationCode }, transaction });
      if (!warehouse || !medication) throw new Error('SEED_REFERENCE_NOT_FOUND');
      const [inventory] = await Inventory.findOrCreate({
        where: { warehouseId: warehouse.id, medicationId: medication.id },
        defaults: { warehouseId: warehouse.id, medicationId: medication.id, quantity: item.quantity },
        transaction,
      });
      await inventory.update({ quantity: item.quantity, isActive: true }, { transaction });
    }
  }
}

export const seedRepository = new SeedRepository();
