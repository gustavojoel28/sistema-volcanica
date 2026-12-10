import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Crear un nuevo pedido
router.post('/', async (req, res) => {
  const { clienteId, cantidadSolicitada, precioUnitarioRecarga } = req.body;
  try {
    const nuevoPedido = await prisma.pedido.create({
      data: {
        clienteId: Number(clienteId),
        cantidadSolicitada: Number(cantidadSolicitada),
        precioUnitarioRecarga: Number(precioUnitarioRecarga),
        estado: 'PENDIENTE'
      },
      include: { cliente: true }
    });
    res.status(201).json(nuevoPedido);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear el pedido' });
  }
});

// Obtener todos los pedidos (Para el tablero Kanban)
router.get('/', async (req, res) => {
  try {
    const pedidos = await prisma.pedido.findMany({
      include: { cliente: true },
      orderBy: { fechaCreacion: 'desc' }
    });
    res.json(pedidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener pedidos' });
  }
});

// ACTUALIZAR PEDIDO (Editar cantidad o precio)
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { cantidadSolicitada, precioUnitarioRecarga } = req.body;
  try {
    const pedidoActualizado = await prisma.pedido.update({
      where: { id: Number(id) },
      data: {
        cantidadSolicitada: Number(cantidadSolicitada),
        precioUnitarioRecarga: Number(precioUnitarioRecarga)
      }
    });
    res.json(pedidoActualizado);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el pedido' });
  }
});

// CANCELAR PEDIDO
router.put('/:id/cancelar', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.pedido.update({
      where: { id: Number(id) },
      data: { estado: 'CANCELADO' }
    });
    res.json({ message: 'Pedido cancelado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al cancelar el pedido' });
  }
});

// MOVER A RUTA (Lo usaremos en el siguiente paso)
router.put('/:id/en-ruta', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.pedido.update({
      where: { id: Number(id) },
      data: { estado: 'EN_RUTA' }
    });
    res.json({ message: 'Pedido en ruta' });
  } catch (error) {
    res.status(500).json({ error: 'Error al mover a ruta' });
  }
});

router.put('/:id/completar', async (req, res) => {
  const { id } = req.params;
  const { cantidadEntregada, vaciosDevueltos, envasesNuevosVendidos, metodoPago, pagoId } = req.body;

  try {
    const pedidoActual = await prisma.pedido.findUnique({ where: { id: Number(id) } });
    if (!pedidoActual) return res.status(404).json({ error: 'Pedido no encontrado' });

    // PROTECCIÓN MATEMÁTICA: Forzamos a Number y evitamos NaN (Not a Number)
    const cantEntregada = Number(cantidadEntregada) || 0;
    const vacDevueltos = Number(vaciosDevueltos) || 0;
    const envNuevos = Number(envasesNuevosVendidos) || 0;

    // Extraemos los precios manejando los objetos Decimal de Prisma de forma segura
    const precioRecarga = pedidoActual.precioUnitarioRecarga ? Number(pedidoActual.precioUnitarioRecarga) : 10;
    const precioEnvase = pedidoActual.precioUnitarioEnvase ? Number(pedidoActual.precioUnitarioEnvase) : 30;

    // Cálculos de cierre
    const montoTotal = (cantEntregada * precioRecarga) + (envNuevos * precioEnvase);
    const envasesDejados = cantEntregada - envNuevos;
    const deudaGenerada = envasesDejados - vacDevueltos;

    const resultado = await prisma.$transaction(async (tx) => {
      // A. Actualizar el pedido
      const pedidoCompletado = await tx.pedido.update({
        where: { id: Number(id) },
        data: {
          estado: 'COMPLETADO',
          cantidadEntregada: cantEntregada,
          vaciosDevueltos: vacDevueltos,
          envasesNuevosVendidos: envNuevos,
          montoTotal: montoTotal,
          metodoPago: metodoPago || 'Efectivo',
          fechaCompletado: new Date(),
          // Protegemos el pagoId para que no inserte nulos o indefinidos
          ...(pagoId ? { pagoId: Number(pagoId) } : {}) 
        }
      });

        if (deudaGenerada !== 0) {
            await tx.cliente.update({
            where: { id: pedidoActual.clienteId },
            data: { bidonesPrestados: { increment: deudaGenerada } }
            });
        }
        return pedidoCompletado;
        });

        res.json(resultado);
        
    } catch (error: any) {
        console.error("====== ERROR AL COMPLETAR PEDIDO ======");
        console.error(error);
        res.status(500).json({ 
        error: 'Error al completar el pedido', 
        detalle: error.message 
        });
    }

});  

export default router;