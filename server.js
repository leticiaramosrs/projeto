const express = require('express');
const cors = require('cors');

const clientesRoutes = require('./routes/clientes');
const pedidosRoutes = require('./routes/pedidos');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/clientes', clientesRoutes);
app.use('/pedidos', pedidosRoutes);

app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000');
});