
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag, Eye, RefreshCw } from 'lucide-react';

import { getOrderHistory } from '../services/orderService';

function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await getOrderHistory();
            setOrders(response.orders || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your orders. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const formatCurrency = (amount, currency = 'KES') =>
        new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency
        }).format(Number(amount || 0));

    const formatDate = (date) =>
        date
            ? new Date(date).toLocaleString('en-KE', {
                dateStyle: 'medium',
                timeStyle: 'short'
            })
            : 'Date unavailable';

    const statusStyle = (status) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800',
            confirmed: 'bg-blue-100 text-blue-800',
            processing: 'bg-purple-100 text-purple-800',
            shipped: 'bg-indigo-100 text-indigo-800',
            delivered: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800'
        };

        return styles[status] || 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-6xl mx-auto">

                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            My Orders
                        </h1>
                        <p className="text-gray-500 mt-1">
                            View and track your ShopSphere orders.
                        </p>
                    </div>

                    <button
                        onClick={loadOrders}
                        disabled={loading}
                        className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
                    >
                        <RefreshCw size={18} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="bg-white rounded-xl p-10 text-center">
                        <p className="text-gray-500">Loading your orders...</p>
                    </div>
                ) : error ? (
                    <div className="bg-white rounded-xl p-10 text-center">
                        <p className="text-red-600 mb-4">{error}</p>
                        <button
                            onClick={loadOrders}
                            className="bg-blue-700 text-white px-6 py-3 rounded-lg"
                        >
                            Try Again
                        </button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                        <Package
                            size={64}
                            className="mx-auto text-gray-300 mb-4"
                        />

                        <h2 className="text-xl font-bold text-gray-800 mb-2">
                            No Orders Yet
                        </h2>

                        <p className="text-gray-500 mb-6">
                            Your orders will appear here after checkout.
                        </p>

                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg"
                        >
                            <ShoppingBag size={18} />
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {orders.map((order) => (
                            <div
                                key={order.order_id}
                                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
                            >
                                <div className="flex flex-wrap justify-between gap-4 mb-5">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Order Number
                                        </p>

                                        <h2 className="font-bold text-lg text-gray-900">
                                            {order.order_number}
                                        </h2>

                                        <p className="text-sm text-gray-500 mt-1">
                                            {formatDate(order.created_at)}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize ${statusStyle(order.order_status)}`}
                                        >
                                            {order.order_status}
                                        </span>

                                        <p className="font-bold text-xl text-blue-800 mt-2">
                                            {formatCurrency(
                                                order.total_amount,
                                                order.currency
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-t pt-4 flex flex-wrap justify-between items-center gap-3">
                                    <div className="text-sm text-gray-600">
                                        <p>
                                            Subtotal:{' '}
                                            {formatCurrency(
                                                order.subtotal,
                                                order.currency
                                            )}
                                        </p>

                                        <p>
                                            Delivery:{' '}
                                            {formatCurrency(
                                                order.delivery_fee,
                                                order.currency
                                            )}
                                        </p>
                                    </div>

                                    <Link
                                        to={`/orders/${order.order_id}`}
                                        className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-lg"
                                    >
                                        <Eye size={17} />
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-8">
                    <Link
                        to="/"
                        className="text-blue-700 hover:text-blue-900 font-medium"
                    >
                        ← Continue Shopping
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default OrderHistory;
