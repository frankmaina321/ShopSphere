
import express from 'express';

// Import product controller functions.
import {
    getProducts,
    getProduct,
    addProduct,
    editProduct,
    removeProduct,
    searchProductList
} from '../controllers/productController.js';

// Import authentication and administrator authorization middleware.
import {
    protect,
    adminOnly
} from '../middleware/authMiddleware.js';

// Create an Express router for product endpoints.
const router = express.Router();

// GET /api/products
// Public route: Retrieve available products.
router.get('/', getProducts);

// GET /api/products/search?q=keyword
// Public route: Search for products.
router.get('/search', searchProductList);

// GET /api/products/:id
// Public route: Retrieve one product.
router.get('/:id', getProduct);

// POST /api/products
// Protected route: Only administrators can create products.
router.post('/', protect, adminOnly, addProduct);

// PUT /api/products/:id
// Protected route: Only administrators can update products.
router.put('/:id', protect, adminOnly, editProduct);

// DELETE /api/products/:id
// Protected route: Only administrators can delete products.
router.delete('/:id', protect, adminOnly, removeProduct);

// Export the router for use in server.js.
export default router;
