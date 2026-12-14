
import express from 'express';

import {
    getProducts,
    getProduct,
    addProduct,
    editProduct,
    removeProduct,
    searchProductList
} from '../controllers/productController.js';

// Create an Express router for product endpoints.
const router = express.Router();

// GET /api/products
// Retrieve all products.
router.get('/', getProducts);

// GET /api/products/search?q=keyword
// Search products.
router.get('/search', searchProductList);

// GET /api/products/:id
// Retrieve one product.
router.get('/:id', getProduct);

// POST /api/products
// Create a product.
router.post('/', addProduct);

// PUT /api/products/:id
// Update a product.
router.put('/:id', editProduct);

// DELETE /api/products/:id
// Delete a product.
router.delete('/:id', removeProduct);

export default router;
