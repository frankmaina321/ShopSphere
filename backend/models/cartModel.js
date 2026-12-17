
import db from '../config/db.js';

// Roll back safely without allowing a rollback failure to hide the original error.
const rollbackSafely = async (connection, originalError) => {
    try {
        await connection.rollback();
    } catch (rollbackError) {
        console.error('Cart transaction rollback failed:', rollbackError);
    }

    throw originalError;
};

// Retrieve the customer's active cart while locking it against concurrent operations.
const getActiveCartForUpdate = async (connection, userId) => {
    const [rows] = await connection.execute(
        `SELECT
            cart_id,
            user_id,
            cart_status,
            created_at,
            updated_at
         FROM carts
         WHERE user_id = ?
           AND cart_status = 'active'
         LIMIT 1
         FOR UPDATE`,
        [userId]
    );

    return rows[0] || null;
};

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

// Add a product to the customer's active cart using transaction-safe stock checks.
export const addItemToCart = async (userId, productId, quantity) => {
    // Ensure an active cart exists before beginning the transaction.
    const cart = await getOrCreateActiveCart(userId);

    if (!cart) {
        throw new Error('CART_NOT_FOUND');
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Lock the active cart first so checkout and cart changes cannot overlap.
        const lockedCart = await getActiveCartForUpdate(
            connection,
            userId
        );

        if (!lockedCart) {
            throw new Error('CART_NOT_FOUND');
        }

        // Lock the product and read its latest stock and status.
        const [products] = await connection.execute(
            `SELECT
                product_id,
                product_name,
                price,
                stock_quantity,
                product_status
             FROM products
             WHERE product_id = ?
             LIMIT 1
             FOR UPDATE`,
            [productId]
        );

        const product = products[0];

        if (!product) {
            throw new Error('PRODUCT_NOT_FOUND');
        }

        if (product.product_status !== 'active') {
            throw new Error('PRODUCT_INACTIVE');
        }

        // Lock the existing cart item, if one exists.
        const [existingItems] = await connection.execute(
            `SELECT cart_item_id, quantity
             FROM cart_items
             WHERE cart_id = ?
               AND product_id = ?
             LIMIT 1
             FOR UPDATE`,
            [lockedCart.cart_id, productId]
        );

        const existingItem = existingItems[0];

        const newQuantity = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        // Validate the combined quantity against the latest locked stock.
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
                [lockedCart.cart_id, productId, quantity]
            );
        }

        await connection.commit();

        // Retrieve the updated cart after the transaction commits.
        return await getCartByUserId(userId);
    } catch (error) {
        return await rollbackSafely(connection, error);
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

        // Lock the customer's active cart before changing its contents.
        const cart = await getActiveCartForUpdate(
            connection,
            userId
        );

        if (!cart) {
            throw new Error('CART_ITEM_NOT_FOUND');
        }

        // Find the requested item within this customer's active cart.
        const [existingItems] = await connection.execute(
            `SELECT cart_item_id, product_id
             FROM cart_items
             WHERE cart_id = ?
               AND cart_item_id = ?
             LIMIT 1
             FOR UPDATE`,
            [cart.cart_id, cartItemId]
        );

        const existingItem = existingItems[0];

        if (!existingItem) {
            throw new Error('CART_ITEM_NOT_FOUND');
        }

        // Lock the product to check its latest status and stock.
        const [products] = await connection.execute(
            `SELECT stock_quantity, product_status
             FROM products
             WHERE product_id = ?
             LIMIT 1
             FOR UPDATE`,
            [existingItem.product_id]
        );

        const product = products[0];

        if (!product || product.product_status !== 'active') {
            throw new Error('PRODUCT_INACTIVE');
        }

        if (quantity > product.stock_quantity) {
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
        return await rollbackSafely(connection, error);
    } finally {
        connection.release();
    }
};

// Remove one item from the customer's active cart.
export const removeCartItem = async (userId, cartItemId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Lock the active cart to coordinate removal with checkout.
        const cart = await getActiveCartForUpdate(
            connection,
            userId
        );

        if (!cart) {
            throw new Error('CART_ITEM_NOT_FOUND');
        }

        const [result] = await connection.execute(
            `DELETE FROM cart_items
             WHERE cart_id = ?
               AND cart_item_id = ?`,
            [cart.cart_id, cartItemId]
        );

        if (result.affectedRows === 0) {
            throw new Error('CART_ITEM_NOT_FOUND');
        }

        await connection.commit();

        return await getCartByUserId(userId);
    } catch (error) {
        return await rollbackSafely(connection, error);
    } finally {
        connection.release();
    }
};

// Remove all items from the customer's active cart.
export const clearCart = async (userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Lock the active cart before deleting its items.
        const cart = await getActiveCartForUpdate(
            connection,
            userId
        );

        if (!cart) {
            await connection.commit();
            return null;
        }

        await connection.execute(
            `DELETE FROM cart_items
             WHERE cart_id = ?`,
            [cart.cart_id]
        );

        await connection.commit();

        return await getCartByUserId(userId);
    } catch (error) {
        return await rollbackSafely(connection, error);
    } finally {
        connection.release();
    }
};
