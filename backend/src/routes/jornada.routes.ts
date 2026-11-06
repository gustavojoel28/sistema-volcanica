import { Router } from 'express';
import { iniciarJornada, registrarEntrega, obtenerEstadoJornada } from '../controllers/jornada.controller';

const router = Router();

router.post('/iniciar', iniciarJornada);
router.post('/entrega', registrarEntrega);
router.get('/:id/estado', obtenerEstadoJornada);

export default router;