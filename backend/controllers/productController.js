
import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts
} from '../models/productModel.js';

// Validate positive product IDs from URL parameters.
const getValidProductId = (value) => {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const id = Number(value);

    return Number.isSafeInteger(id) ? id : null;
};

// Validate category IDs.
const isValidCategoryId = (value) => {
    if (
        typeof value !== 'number' &&
        !(typeof value === 'string' && /^\d+$/.test(value))
    ) {
        return false;
    }

    const id = Number(value);

    return Number.isSafeInteger(id) && id > 0;
};

// Validate prices for MySQL DECIMAL(12,2).
const isValidPrice = (value) => {
    let price;

    if (typeof value === 'number') {
        price = value;

        if (!Number.isFinite(price)) {
            return false;
        }

        // Allow no more than two decimal places.
        if (Math.abs(price * 100 - Math.round(price * 100)) > 0.000001) {
            return false;
        }
    } else if (typeof value === 'string') {
        if (!/^\d+(\.\d{1,2})?$/.test(value)) {
            return false;
        }

        price = Number(value);
    } else {
        return false;
    }

    return price > 0 && price < 10000000000;
};

// Validate stock quantity for MySQL INT UNSIGNED.
const isValidStockQuantity = (value) => {
    const MAX_STOCK = 4294967295;

    if (typeof value === 'number') {
        return (
            Number.isSafeInteger(value) &&
            value >= 0 &&
            value <= MAX_STOCK
        );
    }

    if (typeof value === 'string' && /^\d+$/.test(value)) {
        const quantity = Number(value);

        return (
            Number.isSafeInteger(quantity) &&
            quantity <= MAX_STOCK
        );
    }

    return false;
};

// Validate all product data.
const validateProductData = (data) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Invalid product data.';
    }

    const {
        category_id,
        product_name,
        description,
        sku,
        price,
        stock_quantity,
        product_status
    } = data;

    if (!isValidCategoryId(category_id)) {
        return 'A valid category ID is required.';
    }

    if (
        typeof product_name !== 'string' ||
        !product_name.trim()
    ) {
        return 'Product name is required.';
    }

    if (product_name.trim().length > 180) {
        return 'Product name cannot exceed 180 characters.';
    }

    if (
        description !== undefined &&
        description !== null &&
        typeof description !== 'string'
    ) {
        return 'Description must be text.';
    }

    if (typeof sku !== 'string' || !sku.trim()) {
        return 'Product SKU is required.';
    }

    if (sku.trim().length > 60) {
        return 'Product SKU cannot exceed 60 characters.';
    }

    if (!isValidPrice(price)) {
        return 'Price must be greater than zero, have at most two decimal places, and not exceed the database limit.';
    }

    if (
        stock_quantity !== undefined &&
        !isValidStockQuantity(stock_quantity)
    ) {
        return 'Stock quantity must be a non-negative integer within the database limit.';
    }

    if (
        product_status !== undefined &&
        !['active', 'inactive'].includes(product_status)
    ) {
        return 'Product status must be active or inactive.';
    }

    return null;
};

// Prepare validated product data for database operations.
const prepareProductData = (data) => ({
    category_id: Number(data.category_id),
    product_name: data.product_name.trim(),
    description:
        typeof data.description === 'string' && data.description.trim()
            ? data.description.trim()
            : null,
    sku: data.sku.trim(),
    price: Number(data.price),
    stock_quantity:
        data.stock_quantity === undefined
            ? 0
            : Number(data.stock_quantity),
    product_status: data.product_status || 'active'
});

// Extract MySQL error information safely.
const getDatabaseErrorCode = (error) => {
    return error?.code || error?.original?.code || null;
};

const getDatabaseErrorNumber = (error) => {
    return Number(error?.errno || error?.original?.errno || 0);
};

// Check whether an error is caused by a duplicate SKU.
const isDuplicateEntryError = (error) => {
    return (
        getDatabaseErrorCode(error) === 'ER_DUP_ENTRY' ||
        getDatabaseErrorNumber(error) === 1062
    );
};

// Check whether a category foreign-key reference is invalid.
const isMissingCategoryError = (error) => {
    return (
        [
            'ER_NO_REFERENCED_ROW',
            'ER_NO_REFERENCED_ROW_2'
        ].includes(getDatabaseErrorCode(error)) ||
        [1216, 1452].includes(getDatabaseErrorNumber(error))
    );
};

// Check whether a product is referenced by other records.
const isReferencedRecordError = (error) => {
    return (
        [
            'ER_ROW_IS_REFERENCED',
            'ER_ROW_IS_REFERENCED_2'
        ].includes(getDatabaseErrorCode(error)) ||
        [1217, 1451].includes(getDatabaseErrorNumber(error))
    );
};

// GET /api/products
export const getProducts = async (req, res) => {
    try {
        const products = await getAllProducts();

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        console.error('Get products error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve products.'
        });
    }
};

// GET /api/products/:id
export const getProduct = async (req, res) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const product = await getProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Get product error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve product.'
        });
    }
};

// POST /api/products
export const addProduct = async (req, res) => {
    try {
        const data = req.body || {};
        const validationError = validateProductData(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const product = await createProduct(prepareProductData(data));

        return res.status(201).json({
            success: true,
            message: 'Product created successfully.',
            data: product
        });
    } catch (error) {
        console.error('Create product error:', {
            code: getDatabaseErrorCode(error),
            errno: getDatabaseErrorNumber(error),
            sqlMessage: error.sqlMessage,
            message: error.message
        });

        if (isDuplicateEntryError(error)) {
            return res.status(409).json({
                success: false,
                message: 'This product SKU already exists.'
            });
        }

        if (isMissingCategoryError(error)) {
            return res.status(400).json({
                success: false,
                message: 'The selected category does not exist.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to create product.'
        });
    }
};

// PUT /api/products/:id
export const editProduct = async (req, res) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const data = req.body || {};
        const validationError = validateProductData(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const product = await updateProduct(
            id,
            prepareProductData(data)
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully.',
            data: product
        });
    } catch (error) {
        console.error('Update product error:', {
            code: getDatabaseErrorCode(error),
            errno: getDatabaseErrorNumber(error),
            sqlMessage: error.sqlMessage,
            message: error.message
        });

        if (isDuplicateEntryError(error)) {
            return res.status(409).json({
                success: false,
                message: 'Another product already uses this SKU.'
            });
        }

        if (isMissingCategoryError(error)) {
            return res.status(400).json({
                success: false,
                message: 'The selected category does not exist.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to update product.'
        });
    }
};

// DELETE /api/products/:id
export const removeProduct = async (req, res) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const deleted = await deleteProduct(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product deleted successfully.'
        });
    } catch (error) {
        console.error('Delete product error:', {
            code: getDatabaseErrorCode(error),
            errno: getDatabaseErrorNumber(error),
            message: error.message
        });

        if (isReferencedRecordError(error)) {
            return res.status(409).json({
                success: false,
                message: 'This product cannot be deleted because it is referenced by other records.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to delete product.'
        });
    }
};

// GET /api/products/search?q=keyword
export const searchProductList = async (req, res) => {
    try {
        const searchTerm =
            typeof req.query.q === 'string'
                ? req.query.q.trim()
                : '';

        if (!searchTerm) {
            return res.status(400).json({
                success: false,
                message: 'A search term is required.'
            });
        }

        if (searchTerm.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Search term cannot exceed 100 characters.'
            });
        }

        const products = await searchProducts(searchTerm);

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        console.error('Search products error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to search products.'
        });
    }
};
