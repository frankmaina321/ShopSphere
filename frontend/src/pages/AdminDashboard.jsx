
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { getDashboardStats } from '../services/dashboardService';

const formatKES = (amount) =>
    new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
        maximumFractionDigits: 2
    }).format(Number(amount || 0));

const formatDate = (date) =>
    new Date(date).toLocaleString('en-KE', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-purple-100 text-purple-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
};

const StatCard = ({ title, value, description }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <p className="text-sm text-gray-500">{title}</p>
        <h2 className="text-2xl font-bold text-gray-900 mt-2">
            {value}
        </h2>
        <p className="text-xs text-gray-400 mt-2">{description}</p>
    </div>
);

// Prepare seven calendar days, including days with zero revenue.
const buildRevenueTrend = (records = []) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (6 - index));

        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0')
        ].join('-');

        const record = records.find(
            (item) => String(item.date).slice(0, 10) === dateKey
        );

        return {
            date: dateKey,
            label: date.toLocaleDateString('en-KE', {
                weekday: 'short'
            }),
            revenue: Number(record?.revenue || 0)
        };
    });
};

const AdminDashboard = () => {
    const { user, loading: authLoading } = useAuth();

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await getDashboardStats();
            setStats(response.stats);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load dashboard statistics.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user?.role === 'admin') {
            loadDashboard();
        }
    }, [user, loadDashboard]);

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">
                    Checking administrator access...
                </p>
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    const getStatusCount = (status) => {
        const item = stats?.orderStatuses?.find(
            (entry) => entry.order_status === status
        );

        return Number(item?.total || 0);
    };

    const statusItems = [
        { name: 'Pending', key: 'pending' },
        { name: 'Confirmed', key: 'confirmed' },
        { name: 'Processing', key: 'processing' },
        { name: 'Shipped', key: 'shipped' },
        { name: 'Delivered', key: 'delivered' },
        { name: 'Cancelled', key: 'cancelled' }
    ];

    const totalOrders = Number(stats?.orders?.total_orders || 0);

    const revenueTrend = buildRevenueTrend(stats?.revenueTrend || []);

    const maximumRevenue = Math.max(
        ...revenueTrend.map((day) => day.revenue),
        0
    );

    return (
        <div className="min-h-screen bg-[#f8f7fc]">
            <header className="bg-[#211d35] text-white px-6 py-5">
                <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">
                            ShopSphere Admin
                        </h1>
                        <p className="text-sm text-gray-300 mt-1">
                            Welcome, {user.full_name || user.username || 'Administrator'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            to="/"
                            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20"
                        >
                            Store Home
                        </Link>

                        <Link
                            to="/admin/orders"
                            className="px-4 py-2 rounded-lg bg-[#6c3ce9] hover:bg-[#5425c7]"
                        >
                            Manage Orders
                        </Link>

                        <button
                            onClick={loadDashboard}
                            disabled={loading}
                            className="px-4 py-2 rounded-lg bg-[#ffb547] text-gray-900 font-semibold hover:bg-[#f5a92f] disabled:opacity-50"
                        >
                            {loading ? 'Refreshing...' : 'Refresh'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Dashboard Overview
                    </h2>
                    <p className="text-gray-500 mt-1">
                        Monitor your store performance and activity.
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
                        {error}
                        <button
                            onClick={loadDashboard}
                            className="ml-3 underline font-semibold"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {loading && !stats ? (
                    <div className="bg-white rounded-xl p-10 text-center text-gray-500">
                        Loading dashboard statistics...
                    </div>
                ) : stats ? (
                    <>
                        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            <StatCard
                                title="Successful Revenue"
                                value={formatKES(stats.revenue?.total_revenue)}
                                description="Payments successfully received"
                            />

                            <StatCard
                                title="Total Orders"
                                value={totalOrders}
                                description="All recorded customer orders"
                            />

                            <StatCard
                                title="Average Order Value"
                                value={formatKES(stats.orders?.average_order_value)}
                                description="Excluding cancelled orders"
                            />

                            <StatCard
                                title="Customers"
                                value={Number(stats.customers?.total_customers || 0)}
                                description={`${Number(stats.customers?.new_customers_today || 0)} registered today`}
                            />
                        </section>

                        {/* Seven-day revenue chart */}
                        <section className="bg-white rounded-2xl shadow-sm p-6 mt-8">
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-gray-900">
                                    Seven-Day Revenue Trend
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Daily revenue from successful payments.
                                </p>
                            </div>

                            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-64">
                                {revenueTrend.map((day) => {
                                    const barHeight = maximumRevenue > 0
                                        ? (day.revenue / maximumRevenue) * 100
                                        : 0;

                                    return (
                                        <div
                                            key={day.date}
                                            className="flex flex-col items-center justify-end h-full min-w-0"
                                        >
                                            <span className="text-[10px] sm:text-xs text-gray-600 mb-2 text-center break-all">
                                                {formatKES(day.revenue)}
                                            </span>

                                            <div className="w-full flex items-end justify-center flex-1">
                                                <div
                                                    className="w-full max-w-12 bg-[#6c3ce9] rounded-t-lg hover:bg-[#5425c7] transition-all duration-300"
                                                    style={{
                                                        height: `${barHeight}%`,
                                                        minHeight: day.revenue > 0 ? '6px' : '0'
                                                    }}
                                                    title={`${day.date}: ${formatKES(day.revenue)}`}
                                                />
                                            </div>

                                            <span className="text-xs sm:text-sm font-semibold text-gray-600 mt-3">
                                                {day.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <p className="text-xs text-gray-400 mt-6 border-t pt-4">
                                Only successful payments are included. Pending and failed payments are excluded.
                            </p>
                        </section>

                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                            <div className="bg-white rounded-2xl shadow-sm p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-5">
                                    Order Analytics
                                </h3>

                                <div className="space-y-5">
                                    {statusItems.map((item) => {
                                        const count = getStatusCount(item.key);
                                        const percentage = totalOrders
                                            ? (count / totalOrders) * 100
                                            : 0;

                                        return (
                                            <div key={item.key}>
                                                <div className="flex justify-between text-sm mb-2">
                                                    <span className="text-gray-600">
                                                        {item.name}
                                                    </span>
                                                    <span className="font-semibold text-gray-900">
                                                        {count}
                                                    </span>
                                                </div>

                                                <div className="w-full bg-gray-100 rounded-full h-2.5">
                                                    <div
                                                        className="bg-[#6c3ce9] h-2.5 rounded-full"
                                                        style={{
                                                            width: `${percentage}%`
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-5">
                                    Product Inventory
                                </h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-purple-50 rounded-xl p-5">
                                        <p className="text-sm text-gray-500">
                                            Total Products
                                        </p>
                                        <p className="text-3xl font-bold text-[#6c3ce9] mt-2">
                                            {Number(stats.products?.total_products || 0)}
                                        </p>
                                    </div>

                                    <div className="bg-green-50 rounded-xl p-5">
                                        <p className="text-sm text-gray-500">
                                            Active Products
                                        </p>
                                        <p className="text-3xl font-bold text-green-600 mt-2">
                                            {Number(stats.products?.active_products || 0)}
                                        </p>
                                    </div>

                                    <div className="bg-orange-50 rounded-xl p-5">
                                        <p className="text-sm text-gray-500">
                                            Low Stock (1–5)
                                        </p>
                                        <p className="text-3xl font-bold text-orange-600 mt-2">
                                            {Number(stats.products?.low_stock_products || 0)}
                                        </p>
                                    </div>

                                    <div className="bg-red-50 rounded-xl p-5">
                                        <p className="text-sm text-gray-500">
                                            Out of Stock
                                        </p>
                                        <p className="text-3xl font-bold text-red-600 mt-2">
                                            {Number(stats.products?.out_of_stock_products || 0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white rounded-2xl shadow-sm p-6 mt-8">
                            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                                <h3 className="text-lg font-bold text-gray-900">
                                    Recent Orders
                                </h3>

                                <Link
                                    to="/admin/orders"
                                    className="text-[#6c3ce9] font-semibold text-sm hover:underline"
                                >
                                    View All Orders →
                                </Link>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left min-w-[650px]">
                                    <thead>
                                        <tr className="border-b text-gray-500 text-sm">
                                            <th className="py-3">Order</th>
                                            <th className="py-3">Customer</th>
                                            <th className="py-3">Date</th>
                                            <th className="py-3">Status</th>
                                            <th className="py-3 text-right">Total</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {stats.recentOrders?.length > 0 ? (
                                            stats.recentOrders.map((order) => (
                                                <tr
                                                    key={order.order_id}
                                                    className="border-b last:border-0 text-sm"
                                                >
                                                    <td className="py-4 font-semibold text-gray-900">
                                                        {order.order_number}
                                                    </td>

                                                    <td className="py-4">
                                                        <p className="font-medium text-gray-800">
                                                            {order.full_name}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {order.email}
                                                        </p>
                                                    </td>

                                                    <td className="py-4 text-gray-600">
                                                        {formatDate(order.created_at)}
                                                    </td>

                                                    <td className="py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.order_status] || 'bg-gray-100 text-gray-700'}`}>
                                                            {order.order_status}
                                                        </span>
                                                    </td>

                                                    <td className="py-4 text-right font-semibold text-gray-900">
                                                        {formatKES(order.total_amount)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="5"
                                                    className="py-8 text-center text-gray-500"
                                                >
                                                    No orders have been recorded yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                ) : null}
            </main>
        </div>
    );
};

export default AdminDashboard;
