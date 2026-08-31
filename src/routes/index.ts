/**
 * API route composition.
 *
 * Mounts every domain router under its public resource path.
 */
import { Router } from 'express';
import { authRouter } from './auth.routes';
import clinicRouter from './clinic.routes';
import inventoryRouter from './inventory.routes';
import medicationRouter from './medication.routes';
import seedRouter from './seed.routes';
import supplyRequestRouter from './supply-request.routes';
import { userRouter } from './user.routes';
import warehouseRouter from './warehouse.routes';

/** Main router mounted at the configured API prefix. */
export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/clinics', clinicRouter);
apiRouter.use('/warehouses', warehouseRouter);
apiRouter.use('/medications', medicationRouter);
apiRouter.use('/inventories', inventoryRouter);
apiRouter.use('/supply-requests', supplyRequestRouter);
apiRouter.use('/seed', seedRouter);
