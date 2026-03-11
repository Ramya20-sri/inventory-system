const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all products (with supplier names)
router.get('/', (req, res) => {
  const query = `
    SELECT p.*, s.supplier_name 
    FROM Products p 
    LEFT JOIN Suppliers s ON p.supplier_id = s.supplier_id
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET single product
router.get('/:id', (req, res) => {
  const query = 'SELECT * FROM Products WHERE product_id = ?';
  db.query(query, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Product not found' });
    res.json(results[0]);
  });
});

// POST new product
router.post('/', (req, res) => {
  const { product_name, category, price, supplier_id, stock_quantity } = req.body;
  const parsedSupplierId = supplier_id ? supplier_id : null;
  const parsedStock = stock_quantity ? parseInt(stock_quantity) : 0;
  
  const query = 'INSERT INTO Products (product_name, category, price, supplier_id, stock_quantity) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [product_name, category, price, parsedSupplierId, parsedStock], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Product added successfully', id: results.insertId });
  });
});

// PUT update product
router.put('/:id', (req, res) => {
  const { product_name, category, price, supplier_id, stock_quantity } = req.body;
  const parsedSupplierId = supplier_id ? supplier_id : null;
  const parsedStock = stock_quantity ? parseInt(stock_quantity) : 0;

  const query = 'UPDATE Products SET product_name = ?, category = ?, price = ?, supplier_id = ?, stock_quantity = ? WHERE product_id = ?';
  db.query(query, [product_name, category, price, parsedSupplierId, parsedStock, req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product updated successfully' });
  });
});

// DELETE product
router.delete('/:id', (req, res) => {
  const query = 'DELETE FROM Products WHERE product_id = ?';
  db.query(query, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  });
});

module.exports = router;
