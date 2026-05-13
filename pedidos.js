const express = require('express');
const router = express.Router();

const pool = require('../db');


// POST PEDIDO
router.post('/', async (req, res) => {
  try {

    const {
      produto,
      valor,
      cliente_id
    } = req.body;


    // verifica cliente
    const clienteExiste = await pool.query(
      'SELECT * FROM clientes WHERE id = $1',
      [cliente_id]
    );

    if (clienteExiste.rows.length === 0) {
      return res.status(404).json({
        erro: 'Cliente não encontrado'
      });
    }


    const result = await pool.query(
      `
      INSERT INTO pedidos
      (produto, valor, cliente_id)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [produto, valor, cliente_id]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({
      erro: error.message
    });
  }
});


// GET PEDIDOS COM JOIN
router.get('/', async (req, res) => {
  try {

    const result = await pool.query(`
      SELECT
        pedidos.id,
        pedidos.produto,
        pedidos.valor,
        pedidos.status,
        clientes.nome AS cliente
      FROM pedidos
      INNER JOIN clientes
      ON pedidos.cliente_id = clientes.id
      ORDER BY pedidos.id
    `);

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      erro: error.message
    });
  }
});


// UPDATE STATUS
router.put('/:id/status', async (req, res) => {
  try {

    const { id } = req.params;
    const { status } = req.body;

    const statusValidos = [
      'pendente',
      'preparando',
      'entregue'
    ];

    if (!statusValidos.includes(status)) {
      return res.status(400).json({
        erro: 'Status inválido'
      });
    }

    const result = await pool.query(
      `
      UPDATE pedidos
      SET status = $1
      WHERE id = $2
      RETURNING *
      `,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        erro: 'Pedido não encontrado'
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    res.status(500).json({
      erro: error.message
    });
  }
});

module.exports = router;