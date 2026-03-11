const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static frontend files (Better idea: Serve UI from Node directly)
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend')));

// Basic route for testing via API
app.get('/api', (req, res) => {
  res.send('Inventory System API is running');
});

// Import routes (we will create these next)
const productRoutes = require('./routes/products');
const supplierRoutes = require('./routes/suppliers');
const stockRoutes = require('./routes/stock');

// Use routes
app.use('/products', productRoutes);
app.use('/suppliers', supplierRoutes);
app.use('/stock', stockRoutes);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

module.exports = app;
