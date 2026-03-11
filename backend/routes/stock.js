const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all transactions
router.get('/transactions', (req, res) => {
  const query = `
    SELECT t.*, p.product_name 
    FROM Stock_Transactions t
    JOIN Products p ON t.product_id = p.product_id
    ORDER BY t.date DESC
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST stock IN
router.post('/stock-in', (req, res) => {
  const { product_id, quantity, user_id } = req.body;
  if (!product_id || !quantity) {
    return res.status(400).json({ message: 'Product ID and quantity are required.' });
  }

  // 1. Insert transaction
  const insertQuery = "INSERT INTO Stock_Transactions (product_id, type, quantity, user_id) VALUES (?, 'IN', ?, ?)";
  db.query(insertQuery, [product_id, quantity, user_id || 1], (err, results) => { // User 1 is default admin
    if (err) return res.status(500).json({ error: err.message });

    // 2. Update product stock
    const updateQuery = 'UPDATE Products SET stock_quantity = stock_quantity + ? WHERE product_id = ?';
    db.query(updateQuery, [quantity, product_id], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json({ message: 'Stock added successfully', transaction_id: results.insertId });
    });
  });
});

// POST stock OUT
router.post('/stock-out', (req, res) => {
  const { product_id, quantity, user_id } = req.body;
  if (!product_id || !quantity) {
    return res.status(400).json({ message: 'Product ID and quantity are required.' });
  }

  // 0. Check if sufficient stock exists
  const checkQuery = 'SELECT stock_quantity FROM Products WHERE product_id = ?';
  db.query(checkQuery, [product_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Product not found' });
    
    if (results[0].stock_quantity < quantity) {
      return res.status(400).json({ message: `Insufficient stock. Only ${results[0].stock_quantity} available.` });
    }

    // 1. Insert transaction
    const insertQuery = "INSERT INTO Stock_Transactions (product_id, type, quantity, user_id) VALUES (?, 'OUT', ?, ?)";
    db.query(insertQuery, [product_id, quantity, user_id || 1], (err2, insertResults) => {
      if (err2) return res.status(500).json({ error: err2.message });

      // 2. Update product stock (decrement)
      const updateQuery = 'UPDATE Products SET stock_quantity = stock_quantity - ? WHERE product_id = ?';
      db.query(updateQuery, [quantity, product_id], (err3) => {
        if (err3) return res.status(500).json({ error: err3.message });
        res.status(201).json({ message: 'Stock removed successfully', transaction_id: insertResults.insertId });
      });
    });
  });
});

// GET low stock report (e.g., items with <= 10 stock)
router.get('/reports/low-stock', (req, res) => {
  const threshold = req.query.threshold || 10;
  const query = 'SELECT * FROM Products WHERE stock_quantity <= ? ORDER BY stock_quantity ASC';
  db.query(query, [threshold], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;
