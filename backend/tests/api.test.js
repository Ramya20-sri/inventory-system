const request = require('supertest');
const app = require('../server');
const db = require('../config/db');

// Mock the mysql database connection completely
jest.mock('../config/db', () => ({
  query: jest.fn(),
  connect: jest.fn()
}));

describe('Inventory System APIs', () => {

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /products', () => {
    it('should return a list of products', async () => {
      const mockProducts = [
        { product_id: 1, product_name: 'Test Product 1', stock_quantity: 10 },
        { product_id: 2, product_name: 'Test Product 2', stock_quantity: 5 }
      ];
      
      db.query.mockImplementation((query, callback) => {
        callback(null, mockProducts);
      });

      const response = await request(app).get('/products');
      
      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      expect(response.body[0].product_name).toBe('Test Product 1');
    });
  });

  describe('POST /products', () => {
    it('should add a new product', async () => {
      const newProduct = {
        product_name: 'New Product',
        category: 'Electronics',
        price: 99.99,
        supplier_id: 1,
        stock_quantity: 20
      };

      db.query.mockImplementation((query, params, callback) => {
        callback(null, { insertId: 3 });
      });

      const response = await request(app).post('/products').send(newProduct);

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('Product added successfully');
      expect(response.body.id).toBe(3);
    });
  });

  describe('GET /suppliers', () => {
    it('should return all suppliers', async () => {
      const mockSuppliers = [{ supplier_id: 1, supplier_name: 'Vendor A' }];
      db.query.mockImplementation((query, callback) => {
        callback(null, mockSuppliers);
      });

      const response = await request(app).get('/suppliers');
      expect(response.status).toBe(200);
      expect(response.body[0].supplier_name).toBe('Vendor A');
    });
  });

});
