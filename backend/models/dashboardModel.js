
import db from '../config/db.js';

// Retrieve the main dashboard statistics.
export const getDashboardStats = async () => {
    const [
        [orderStats],
        [orderStatuses],
        [customerStats],
        [productStats],
        [revenueStats],
        [recentOrders],
        [revenueTrend]
    ] = await Promise.all([

        // Order totals and average order value.
        db.execute(`
            SELECT
                COUNT(*) AS total_orders,
                COALESCE(
                    SUM(
                        CASE
                            WHEN order_status != 'cancelled'
                            THEN total_amount
                            ELSE 0
                        END
                    ), 0
                ) AS total_order_value,
                COALESCE(
                    AVG(
                        CASE
                            WHEN order_status != 'cancelled'
                            THEN total_amount
                        END
                    ), 0
                ) AS average_order_value
            FROM orders
        `),

        // Orders grouped by status.
        db.execute(`
            SELECT
                order_status,
                COUNT(*) AS total
            FROM orders
            GROUP BY order_status
        `),

        // Customer statistics.
        db.execute(`
            SELECT
                COUNT(*) AS total_customers,
                COALESCE(
                    SUM(
                        CASE
                            WHEN DATE(created_at) = CURDATE()
                            THEN 1
                            ELSE 0
                        END
                    ), 0
                ) AS new_customers_today
            FROM users
            WHERE role = 'customer'
        `),

        // Product inventory statistics.
        db.execute(`
            SELECT
                COUNT(*) AS total_products,
                COALESCE(
                    SUM(
                        CASE
                            WHEN product_status = 'active'
                            THEN 1 ELSE 0
                        END
                    ), 0
                ) AS active_products,
                COALESCE(
                    SUM(
                        CASE
                            WHEN stock_quantity > 0
                            AND stock_quantity <= 5
                            THEN 1 ELSE 0
                        END
                    ), 0
                ) AS low_stock_products,
                COALESCE(
                    SUM(
                        CASE
                            WHEN stock_quantity = 0
                            THEN 1 ELSE 0
                        END
                    ), 0
                ) AS out_of_stock_products
            FROM products
        `),

        // Actual revenue from successful payments.
        db.execute(`
            SELECT
                COALESCE(SUM(amount), 0) AS total_revenue
            FROM payments
            WHERE payment_status = 'successful'
        `),

        // Most recent customer orders.
        db.execute(`
            SELECT
                o.order_id,
                o.order_number,
                o.order_status,
                o.total_amount,
                o.currency,
                o.created_at,
                u.full_name,
                u.email
            FROM orders o
            INNER JOIN users u
                ON o.user_id = u.user_id
            ORDER BY o.created_at DESC
            LIMIT 5
        `),

        // Successful revenue for the last seven days.
        // DATE(created_at) matches the GROUP BY expression.
        db.execute(`
            SELECT
                DATE(created_at) AS date,
                COALESCE(SUM(amount), 0) AS revenue
            FROM payments
            WHERE payment_status = 'successful'
              AND created_at >= CURDATE() - INTERVAL 6 DAY
              AND created_at < CURDATE() + INTERVAL 1 DAY
            GROUP BY DATE(created_at)
            ORDER BY DATE(created_at)
        `)
    ]);

    return {
        orders: orderStats[0],
        orderStatuses,
        customers: customerStats[0],
        products: productStats[0],
        revenue: revenueStats[0],
        recentOrders,
        revenueTrend
    };
};
