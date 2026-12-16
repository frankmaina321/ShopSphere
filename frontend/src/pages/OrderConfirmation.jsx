import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Package, ShoppingBag, ArrowLeft } from 'lucide-react';

import { getOrderDetails } from '../services/orderService';

function OrderConfirmation() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        const loadOrder = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await getOrderDetails(orderId);

                if (active) {
                    setOrder(response.order);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load this order. Please try again.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadOrder();

        return () => {
            active = false;
        };
    }, [orderId]);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: order?.currency || 'KES'
        }).format(Number(amount || 0));

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-600">Loading your order...</p>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
                <p className="text-red-600 mb-4">
                    {error || 'Order not found.'}
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="bg-blue-700 text-white px-6 py-3 rounded-lg"
                >
                    Return to Home
                </button>
            </div>
        );
    }

    const items = order.items || [];
    const address = order.address || order;

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-4xl mx-auto">

                <div className="bg-white rounded-2xl shadow-sm p-8 text-center mb-6">
                    <CheckCircle
                        size={64}
                        className="text-green-600 mx-auto mb-4"
                    />

                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Order Placed Successfully!
                    </h1>

                    <p className="text-gray-600">
                        Thank you for shopping with ShopSphere.
                    </p>

                    <p className="text-sm text-gray-500 mt-4">
                        Order Number
                    </p>

                    <p className="text-xl font-bold text-blue-800">
                        {order.order_number}
                    </p>

                    <div className="mt-5 inline-block bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-semibold">
                        Order Status: {order.order_status}
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Package className="text-blue-700" />
                        Order Items
                    </h2>

                    {items.length === 0 ? (
                        <p className="text-gray-500">
                            No order items were found.
                        </p>
                    ) : (
                        <div className="divide-y">
                            {items.map((item) => (
                                <div
                                    key={item.order_item_id}
                                    className="py-4 flex justify-between gap-4"
                                >
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {item.product_name}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Quantity: {item.quantity}
                                        </p>
                                    </div>

                                    <p className="font-semibold text-gray-800">
                                        {formatCurrency(item.subtotal)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="font-bold text-lg mb-3">
                            Delivery Address
                        </h2>

                        <p className="font-semibold">
                            {address.recipient_name || 'Customer'}
                        </p>
                        <p className="text-gray-600">
                            {address.phone_number}
                        </p>
                        <p className="text-gray-600">
                            {address.address_line}
                        </p>
                        <p className="text-gray-600">
                            {[address.city, address.county, address.country]
                                .filter(Boolean)
                                .join(', ')}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="font-bold text-lg mb-3">
                            Payment Information
                        </h2>

                        <p className="text-gray-600">
                            Payment Method: Simulated
                        </p>
                        <p className="text-yellow-700 font-semibold mt-2">
                            Payment Status: Pending
                        </p>
                        <p className="text-xs text-gray-500 mt-3">
                            This is a demonstration checkout. No real payment
                            has been charged.
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <h2 className="text-xl font-bold mb-4">
                        Order Summary
                    </h2>

                    <div className="flex justify-between py-2 text-gray-600">
                        <span>Subtotal</span>
                        <span>{formatCurrency(order.subtotal)}</span>
                    </div>

                    <div className="flex justify-between py-2 text-gray-600">
                        <span>Delivery Fee</span>
                        <span>{formatCurrency(order.delivery_fee)}</span>
                    </div>

                    <div className="border-t mt-3 pt-4 flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span className="text-blue-800">
                            {formatCurrency(order.total_amount)}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3 justify-center">
                    <Link
                        to="/"
                        className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2"
                    >
                        <ShoppingBag size={18} />
                        Continue Shopping
                    </Link>

                    <Link
                        to="/orders"
                        className="border border-gray-300 hover:bg-gray-100 text-gray-700 px-6 py-3 rounded-lg flex items-center gap-2"
                    >
                        View My Orders
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default OrderConfirmation;