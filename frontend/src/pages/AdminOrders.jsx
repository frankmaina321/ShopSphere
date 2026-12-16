
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
    Package,
    RefreshCw,
    Eye,
    Search,
    ShoppingBag,
    X,
    Save
} from 'lucide-react';

import {
    getAdminOrders,
    getAdminOrderDetails,
    updateAdminOrderStatus
} from '../services/adminOrderService';

import { useAuth } from '../context/AuthContext';

const ORDER_STATUSES = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
];

function AdminOrders() {
    const { user, loading: authLoading } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState('');

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await getAdminOrders();
            setOrders(response.orders || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load orders. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading && user?.role === 'admin') {
            loadOrders();
        }
    }, [authLoading, user]);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                String(order.order_number || '').toLowerCase().includes(searchText) ||
                String(order.full_name || '').toLowerCase().includes(searchText) ||
                String(order.email || '').toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === 'all' ||
                order.order_status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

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

    const openOrderDetails = async (orderId) => {
        try {
            setDetailsLoading(true);
            setMessage('');

            const response = await getAdminOrderDetails(orderId);

            setSelectedOrder(response.order);
            setNewStatus(response.order.order_status);
        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'Unable to load order details.'
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleStatusUpdate = async () => {
        if (!selectedOrder || !newStatus) return;

        try {
            setUpdating(true);
            setMessage('');

            await updateAdminOrderStatus(
                selectedOrder.order_id,
                newStatus
            );

            setSelectedOrder((previous) => ({
                ...previous,
                order_status: newStatus
            }));

            await loadOrders();

            setMessage('Order status updated successfully.');
        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'Unable to update order status.'
            );
        } finally {
            setUpdating(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Checking administrator access...</p>
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-7xl mx-auto">

                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Order Management
                        </h1>
                        <p className="text-gray-500 mt-1">
                            View customer orders and manage their statuses.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <Link
                            to="/"
                            className="bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-lg hover:bg-gray-100"
                        >
                            Store Home
                        </Link>

                        <button
                            onClick={loadOrders}
                            disabled={loading}
                            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
                        >
                            <RefreshCw size={18} />
                            Refresh
                        </button>
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-xl border p-5">
                        <p className="text-gray-500 text-sm">Total Orders</p>
                        <p className="text-3xl font-bold mt-2">{orders.length}</p>
                    </div>

                    <div className="bg-white rounded-xl border p-5">
                        <p className="text-gray-500 text-sm">Pending Orders</p>
                        <p className="text-3xl font-bold text-yellow-600 mt-2">
                            {orders.filter((o) => o.order_status === 'pending').length}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl border p-5">
                        <p className="text-gray-500 text-sm">Delivered Orders</p>
                        <p className="text-3xl font-bold text-green-600 mt-2">
                            {orders.filter((o) => o.order_status === 'delivered').length}
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6">
                    <div className="grid md:grid-cols-2 gap-4">

                        <div className="relative">
                            <Search
                                size={19}
                                className="absolute left-3 top-3.5 text-gray-400"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search order number, customer or email..."
                                className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">All Statuses</option>
                            {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </option>
                            ))}
                        </select>

                    </div>
                </div>

                {loading ? (
                    <div className="bg-white rounded-xl p-10 text-center">
                        <p className="text-gray-500">Loading customer orders...</p>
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
                ) : filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center">
                        <Package size={60} className="mx-auto text-gray-300 mb-4" />
                        <h2 className="text-xl font-bold text-gray-800">
                            No Orders Found
                        </h2>
                        <p className="text-gray-500 mt-2">
                            Try changing your search or status filter.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {filteredOrders.map((order) => (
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
                                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize ${statusStyle(order.order_status)}`}>
                                            {order.order_status}
                                        </span>
                                        <p className="font-bold text-xl text-blue-800 mt-2">
                                            {formatCurrency(order.total_amount, order.currency)}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-t pt-4 flex flex-wrap justify-between items-center gap-4">
                                    <div className="text-sm text-gray-600">
                                        <p className="font-semibold text-gray-800">
                                            {order.full_name}
                                        </p>
                                        <p>{order.email}</p>
                                    </div>

                                    <button
                                        onClick={() => openOrderDetails(order.order_id)}
                                        className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-lg"
                                    >
                                        <Eye size={17} />
                                        View and Manage
                                    </button>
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
                        ← Back to Store
                    </Link>
                </div>

            </div>

            {(detailsLoading || selectedOrder) && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center border-b p-5">
                            <h2 className="text-xl font-bold">
                                Order Details
                            </h2>
                            <button
                                onClick={() => {
                                    setSelectedOrder(null);
                                    setMessage('');
                                }}
                                className="text-gray-500 hover:text-red-600"
                                aria-label="Close order details"
                            >
                                <X size={23} />
                            </button>
                        </div>

                        {detailsLoading ? (
                            <div className="p-10 text-center text-gray-500">
                                Loading order details...
                            </div>
                        ) : selectedOrder && (
                            <div className="p-6 space-y-6">

                                <div>
                                    <p className="text-sm text-gray-500">Order Number</p>
                                    <p className="font-bold text-lg">
                                        {selectedOrder.order_number}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {formatDate(selectedOrder.created_at)}
                                    </p>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Customer</p>
                                        <p className="font-semibold">{selectedOrder.full_name}</p>
                                        <p className="text-sm text-gray-600">{selectedOrder.email}</p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Delivery Address</p>
                                        <p className="font-semibold">{selectedOrder.recipient_name || 'Not available'}</p>
                                        <p className="text-sm text-gray-600">
                                            {selectedOrder.address_line || ''}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {[selectedOrder.city, selectedOrder.county, selectedOrder.country]
                                                .filter(Boolean)
                                                .join(', ')}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {selectedOrder.phone_number || ''}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-bold mb-3">Order Items</h3>
                                    <div className="space-y-3">
                                        {selectedOrder.items?.map((item) => (
                                            <div
                                                key={item.order_item_id}
                                                className="flex justify-between gap-4 border-b pb-3"
                                            >
                                                <div>
                                                    <p className="font-medium">{item.product_name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        Quantity: {item.quantity}
                                                    </p>
                                                </div>
                                                <p className="font-semibold">
                                                    {formatCurrency(item.subtotal, selectedOrder.currency)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(selectedOrder.subtotal, selectedOrder.currency)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Delivery</span>
                                        <span>{formatCurrency(selectedOrder.delivery_fee, selectedOrder.currency)}</span>
                                    </div>
                                    <div className="flex justify-between border-t pt-2 font-bold text-lg">
                                        <span>Total</span>
                                        <span>{formatCurrency(selectedOrder.total_amount, selectedOrder.currency)}</span>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-bold mb-3">Payment Information</h3>
                                    {selectedOrder.payments?.length ? (
                                        selectedOrder.payments.map((payment) => (
                                            <div
                                                key={payment.payment_id}
                                                className="border rounded-lg p-3 mb-2 text-sm"
                                            >
                                                <p>
                                                    Method: <strong>{payment.payment_method}</strong>
                                                </p>
                                                <p>
                                                    Payment status: <strong className="capitalize">{payment.payment_status}</strong>
                                                </p>
                                                <p>
                                                    Amount: <strong>{formatCurrency(payment.amount, payment.currency)}</strong>
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500">
                                            No payment records found.
                                        </p>
                                    )}
                                </div>

                                <div className="border-t pt-5">
                                    <h3 className="font-bold mb-3">Update Order Status</h3>

                                    <div className="flex flex-wrap gap-3">
                                        <select
                                            value={newStatus}
                                            onChange={(e) => setNewStatus(e.target.value)}
                                            className="flex-1 min-w-[180px] border border-gray-300 rounded-lg px-4 py-3"
                                        >
                                            {ORDER_STATUSES.map((status) => (
                                                <option key={status} value={status}>
                                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            onClick={handleStatusUpdate}
                                            disabled={updating || newStatus === selectedOrder.order_status}
                                            className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
                                        >
                                            <Save size={17} />
                                            {updating ? 'Saving...' : 'Save Status'}
                                        </button>
                                    </div>

                                    {message && (
                                        <p className="text-sm mt-3 text-blue-700">
                                            {message}
                                        </p>
                                    )}
                                </div>

                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;
