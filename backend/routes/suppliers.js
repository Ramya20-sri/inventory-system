const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all suppliers
router.get('/', (req, res) => {
  const query = 'SELECT * FROM Suppliers';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST new supplier
router.post('/', (req, res) => {
  const { supplier_name, phone, email, address } = req.body;
  const query = 'INSERT INTO Suppliers (supplier_name, phone, email, address) VALUES (?, ?, ?, ?)';
  db.query(query, [supplier_name, phone, email, address], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Supplier added successfully', id: results.insertId });
  });
});

// PUT update supplier
router.put('/:id', (req, res) => {
  const { supplier_name, phone, email, address } = req.body;
  const query = 'UPDATE Suppliers SET supplier_name = ?, phone = ?, email = ?, address = ? WHERE supplier_id = ?';
  db.query(query, [supplier_name, phone, email, address, req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.affectedRows === 0) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier updated successfully' });
  });
});

// DELETE supplier
router.delete('/:id', (req, res) => {
  const query = 'DELETE FROM Suppliers WHERE supplier_id = ?';
  db.query(query, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.affectedRows === 0) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier deleted successfully' });
  });
});

module.exports = router;
