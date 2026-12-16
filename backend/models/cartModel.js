
import db from '../config/db.js';

// Create an active cart or retrieve the customer's existing active cart.
export const getOrCreateActiveCart = async (userId) => {
    await db.execute(
        `INSERT INTO carts (
            user_id,
            cart_status,
            active_user_id
        )
        VALUES (?, 'active', ?)
        ON DUPLICATE KEY UPDATE
            cart_id = LAST_INSERT_ID(cart_id)`,
        [userId, userId]
    );

    const [rows] = await db.execute(
        `SELECT
            cart_id,
            user_id,
            cart_status,
            created_at,
            updated_at
         FROM carts
         WHERE user_id = ?
           AND cart_status = 'active'
         LIMIT 1`,
        [userId]
    );

    return rows[0] || null;
};

// Retrieve an active cart together with its products.
export const getCartByUserId = async (userId) => {
    const cart = await getOrCreateActiveCart(userId);

    if (!cart) {
        return null;
    }

    const [items] = await db.execute(
        `SELECT
            ci.cart_item_id,
            ci.product_id,
            ci.quantity,
            ci.added_at,
            ci.updated_at,
            p.product_name,
            p.description,
            p.sku,
            p.price,
            p.stock_quantity,
            p.product_status,
            (
                SELECT pi.image_url
                FROM product_images pi
                WHERE pi.product_id = p.product_id
                ORDER BY
                    pi.is_primary DESC,
                    pi.display_order ASC,
                    pi.image_id ASC
                LIMIT 1
            ) AS primary_image_url,
            (p.price * ci.quantity) AS item_subtotal
         FROM cart_items ci
         INNER JOIN products p
            ON ci.product_id = p.product_id
         WHERE ci.cart_id = ?
         ORDER BY ci.added_at DESC`,
        [cart.cart_id]
    );

    const totalItems = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const subtotal = items.reduce(
        (total, item) => total + Number(item.item_subtotal),
        0
    );

    return {
        ...cart,
        items,
        total_items: totalItems,
        subtotal: Number(subtotal.toFixed(2))
    };
};

// Add a product to the customer's active cart.
export const addItemToCart = async (userId, productId, quantity) => {
    const [products] = await db.execute(
        `SELECT product_id, product_name, price,
                stock_quantity, product_status
         FROM products
         WHERE product_id = ?
         LIMIT 1`,
        [productId]
    );

    const product = products[0];

    if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
    }

    if (product.product_status !== 'active') {
        throw new Error('PRODUCT_INACTIVE');
    }

    if (product.stock_quantity < quantity) {
        throw new Error('INSUFFICIENT_STOCK');
    }

    const cart = await getOrCreateActiveCart(userId);

    if (!cart) {
        throw new Error('CART_NOT_FOUND');
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [existingItems] = await connection.execute(
            `SELECT cart_item_id, quantity
             FROM cart_items
             WHERE cart_id = ? AND product_id = ?
             FOR UPDATE`,
            [cart.cart_id, productId]
        );

        const existingItem = existingItems[0];

        const newQuantity = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        if (newQuantity > product.stock_quantity) {
            throw new Error('INSUFFICIENT_STOCK');
        }

        if (existingItem) {
            await connection.execute(
                `UPDATE cart_items
                 SET quantity = ?
                 WHERE cart_item_id = ?`,
                [newQuantity, existingItem.cart_item_id]
            );
        } else {
            await connection.execute(
                `INSERT INTO cart_items (
                    cart_id,
                    product_id,
                    quantity
                 )
                 VALUES (?, ?, ?)`,
                [cart.cart_id, productId, quantity]
            );
        }

        await connection.commit();

        return await getCartByUserId(userId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};



// Update the quantity of an existing cart item.
export const updateCartItemQuantity = async (
    userId,
    cartItemId,
    quantity
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [items] = await connection.execute(
            `SELECT
                ci.cart_item_id,
                ci.quantity,
                ci.product_id,
                p.stock_quantity,
                p.product_status
             FROM cart_items ci
             INNER JOIN carts c ON ci.cart_id = c.cart_id
             INNER JOIN products p ON ci.product_id = p.product_id
             WHERE ci.cart_item_id = ?
               AND c.user_id = ?
               AND c.cart_status = 'active'
             FOR UPDATE`,
            [cartItemId, userId]
        );

        const item = items[0];

        if (!item) {
            throw new Error('CART_ITEM_NOT_FOUND');
        }

        if (item.product_status !== 'active') {
            throw new Error('PRODUCT_INACTIVE');
        }

        if (quantity > item.stock_quantity) {
            throw new Error('INSUFFICIENT_STOCK');
        }

        await connection.execute(
            `UPDATE cart_items
             SET quantity = ?
             WHERE cart_item_id = ?`,
            [quantity, cartItemId]
        );

        await connection.commit();

        return await getCartByUserId(userId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// Remove one item from the customer's active cart.
export const removeCartItem = async (userId, cartItemId) => {
    const [result] = await db.execute(
        `DELETE ci
         FROM cart_items ci
         INNER JOIN carts c ON ci.cart_id = c.cart_id
         WHERE ci.cart_item_id = ?
           AND c.user_id = ?
           AND c.cart_status = 'active'`,
        [cartItemId, userId]
    );

    if (result.affectedRows === 0) {
        throw new Error('CART_ITEM_NOT_FOUND');
    }

    return await getCartByUserId(userId);
};

// Remove all items from the customer's active cart.
export const clearCart = async (userId) => {
    const cart = await getOrCreateActiveCart(userId);

    await db.execute(
        `DELETE FROM cart_items
         WHERE cart_id = ?`,
        [cart.cart_id]
    );

    return await getCartByUserId(userId);
};