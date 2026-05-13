const express = require('express');
const router = express.Router();

const pool = require('../db');


// POST CLIENTE
router.post('/', async (req, res) => {
  try {
    const { nome, email } = req.body;

    const result = await pool.query(
      'INSERT INTO clientes (nome, email) VALUES ($1, $2) RETURNING *',
      [nome, email]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});


// GET CLIENTES
router.get('/', async (req, res) => {
  try {

    const result = await pool.query(
      'SELECT * FROM clientes ORDER BY id'
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});


// PUT CLIENTE
router.put('/:id', async (req, res) => {
  try {

    const { id } = req.params;
    const { nome, email } = req.body;

    const result = await pool.query(
      `
      UPDATE clientes
      SET nome = $1,
          email = $2
      WHERE id = $3
      RETURNING *
      `,
      [nome, email, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        erro: 'Cliente não encontrado'
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});


// DELETE CLIENTE
router.delete('/:id', async (req, res) => {
  try {

    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM clientes WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        erro: 'Cliente não encontrado'
      });
    }

    res.json({
      mensagem: 'Cliente removido com sucesso'
    });

  } catch (error) {

    // erro de foreign key
    if (error.code === '23503') {
      return res.status(400).json({
        erro: 'Cliente possui pedidos vinculados'
      });
    }

    res.status(500).json({
      erro: error.message
    });
  }
});

module.exports = router;