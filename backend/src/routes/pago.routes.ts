import { Router } from 'express';
import { registrarPago, obtenerPagosRecientes } from '../controllers/pago.controller';

const router = Router();

router.post('/', registrarPago);
router.get('/', obtenerPagosRecientes);

export default router;