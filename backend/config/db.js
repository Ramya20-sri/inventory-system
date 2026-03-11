const mysql = require('mysql');

const db = mysql.createPool({
  connectionLimit: 10,
  host: 'localhost',
  user: 'root',
  password: '', // Assuming default XAMPP/WAMP configuration
  database: 'inventory_system'
});

console.log('MySQL Connection Pool created.');

module.exports = db;
