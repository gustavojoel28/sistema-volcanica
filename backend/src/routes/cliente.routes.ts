import { Router } from 'express';
import { getClientes, createCliente, updateCliente, deleteCliente } from '../controllers/cliente.controller';

const router = Router();

router.get('/', getClientes);
router.post('/', createCliente);
router.delete('/:id', deleteCliente);
router.put('/:id', updateCliente);
export default router;