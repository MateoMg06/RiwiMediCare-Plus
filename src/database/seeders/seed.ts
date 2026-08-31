/**
 * RiwiMediCare Plus Data Seeder
 * ---------------------------
 * Populates the database with users, clinics, warehouses,
 * medications, and inventories ready for API testing.
 *
 * Run: npm run db:seed
 */

import { sequelize } from '../../config/database';
import { env } from '../../config/env';
import { Clinic, Inventory, Medication, User, Warehouse } from '../../models';
import { Role } from '../../models/User';
import { hashPassword } from '../../utils/password';

/** Creates idempotent development records for manual API verification. */
async function seed(): Promise<void> {
  try {
    console.log('Iniciando sincronización de la base de datos...');
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('✓ Base de datos sincronizada');

    // Create the accounts used to verify both authorization roles.
    console.log('\nCreando usuarios...');
    const [admin] = await User.scope('withPassword').findOrCreate({
      where: { email: env.ADMIN_EMAIL },
      defaults: {
        name: env.ADMIN_NAME,
        email: env.ADMIN_EMAIL,
        password: await hashPassword(env.ADMIN_PASSWORD),
        role: Role.ADMIN,
        isActive: true,
      },
    });
    const [manager] = await User.scope('withPassword').findOrCreate({
      where: { email: 'manager@riwimedicare.com' },
      defaults: {
        name: 'Gestor de Solicitudes',
        email: 'manager@riwimedicare.com',
        password: await hashPassword('Manager123*'),
        role: Role.REQUEST_MANAGER,
        isActive: true,
      },
    });
    console.log(`✓ 2 usuarios disponibles (IDs: ${admin.id}, ${manager.id})`);

    // Create clinics with atomic responsible-contact fields.
    console.log('\nCreando clínicas...');
    const [clinicNorth] = await Clinic.findOrCreate({
      where: { nit: '901001001-1' },
      defaults: {
        name: 'Clínica Riwi Norte',
        nit: '901001001-1',
        responsibleName: 'Laura Gómez',
        responsibleEmail: 'laura@riwimedicare.com',
        responsiblePhone: '3001234567',
        address: 'Calle 80 # 45-20',
      },
    });
    const [clinicCenter] = await Clinic.findOrCreate({
      where: { nit: '901002002-2' },
      defaults: {
        name: 'Centro Médico Riwi',
        nit: '901002002-2',
        responsibleName: 'Carlos Pérez',
        responsibleEmail: 'carlos@riwimedicare.com',
        responsiblePhone: '3017654321',
        address: 'Carrera 50 # 30-10',
      },
    });
    console.log(`✓ 2 clínicas disponibles (IDs: ${clinicNorth.id}, ${clinicCenter.id})`);

    // Create the warehouses referenced by initial stock records.
    console.log('\nCreando almacenes...');
    const [mainWarehouse] = await Warehouse.findOrCreate({
      where: { name: 'Almacén Central' },
      defaults: { name: 'Almacén Central', location: 'Bogotá' },
    });
    const [northWarehouse] = await Warehouse.findOrCreate({
      where: { name: 'Almacén Norte' },
      defaults: { name: 'Almacén Norte', location: 'Medellín' },
    });
    console.log(`✓ 2 almacenes disponibles (IDs: ${mainWarehouse.id}, ${northWarehouse.id})`);

    // Create the normalized medication catalog.
    console.log('\nCreando medicamentos...');
    const [acetaminophen] = await Medication.findOrCreate({
      where: { code: 'MED-001' },
      defaults: { name: 'Acetaminofén 500 mg', code: 'MED-001', description: 'Tabletas analgésicas' },
    });
    const [amoxicillin] = await Medication.findOrCreate({
      where: { code: 'MED-002' },
      defaults: { name: 'Amoxicilina 500 mg', code: 'MED-002', description: 'Cápsulas antibióticas' },
    });
    const [saline] = await Medication.findOrCreate({
      where: { code: 'MED-003' },
      defaults: { name: 'Solución salina 500 ml', code: 'MED-003', description: 'Solución intravenosa' },
    });
    console.log('✓ 3 medicamentos disponibles');

    // Create unique warehouse-medication stock pairs.
    console.log('\nCreando inventarios...');
    const inventories = [
      { warehouseId: mainWarehouse.id, medicationId: acetaminophen.id, quantity: 500 },
      { warehouseId: mainWarehouse.id, medicationId: amoxicillin.id, quantity: 250 },
      { warehouseId: mainWarehouse.id, medicationId: saline.id, quantity: 150 },
      { warehouseId: northWarehouse.id, medicationId: acetaminophen.id, quantity: 300 },
      { warehouseId: northWarehouse.id, medicationId: saline.id, quantity: 100 },
    ];
    for (const inventory of inventories) {
      await Inventory.findOrCreate({
        where: { warehouseId: inventory.warehouseId, medicationId: inventory.medicationId },
        defaults: inventory,
      });
    }
    console.log('✓ 5 inventarios disponibles');

    console.log('\n✅ Seeder completado exitosamente');
    console.log(`ADMIN: ${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD}`);
    console.log('REQUEST_MANAGER: manager@riwimedicare.com / Manager123*');
  } catch (error) {
    console.error('❌ Error en el seeder:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

void seed();
