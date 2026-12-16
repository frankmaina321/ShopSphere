
import { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';

import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderHistory from './pages/OrderHistory';
import AdminOrders from './pages/AdminOrders';
import AdminDashboard from './pages/AdminDashboard';

import {
    ShoppingBag,
    Search,
    ShoppingCart,
    UserRound,
    ArrowRight,
    Sparkles,
    Package,
    ShieldCheck,
    Truck,
    LogOut
} from 'lucide-react';

import api from './services/api';
import { useAuth } from './context/AuthContext';

import CategoryList from './components/CategoryList';
import ProductList from './components/ProductList';
import ProductDetails from './components/ProductDetails';

import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';

function HomePage() {
    const [apiStatus, setApiStatus] = useState('Checking connection...');

    const { user, isAuthenticated, logout, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const checkBackend = async () => {
            try {
                const response = await api.get('/health');
                setApiStatus(response.data.message);
            } catch {
                setApiStatus('Backend connection unavailable.');
            }
        };

        checkBackend();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-[#f8f7fc] text-[#211d35]">

            {/* Navigation */}
            <nav className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

                    <a href="#home" className="flex items-center gap-2">
                        <div className="bg-[#6c3ce9] text-white p-2 rounded-xl">
                            <ShoppingBag size={25} />
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight">
                            Shop<span className="text-[#6c3ce9]">Sphere</span>
                        </h1>
                    </a>

                    <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600">
                        <a href="#home" className="hover:text-[#6c3ce9]">Home</a>
                        <a href="#categories" className="hover:text-[#6c3ce9]">Categories</a>
                        <a href="#products" className="hover:text-[#6c3ce9]">Products</a>
                        <a href="#about" className="hover:text-[#6c3ce9]">About</a>
                        {user?.role === 'admin' && (
    <Link
        to="/admin/orders"
        className="hover:text-[#6c3ce9]"
    >
        Manage Orders
    </Link>
)}

{user?.role === 'admin' && (
    <Link
        to="/admin/dashboard"
        className="hover:text-[#6c3ce9]"
    >
        Admin Dashboard
    </Link>
)}
                    </div>

                    <div className="flex items-center gap-3">

                        <button
                            aria-label="Search products"
                            onClick={() =>
                                document.getElementById('products')?.scrollIntoView({
                                    behavior: 'smooth'
                                })
                            }
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <Search size={21} />
                        </button>

                        <button
                            aria-label="Shopping cart"
                            onClick={() => {
                                if (!isAuthenticated) {
                                    navigate('/login');
                                } else {
                                    navigate('/cart');
                                }
                            }}
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <ShoppingCart size={21} />
                        </button>

                        {!loading && (
                            isAuthenticated ? (
                                <div className="flex items-center gap-3">

                                    <div className="hidden sm:flex items-center gap-2 text-sm font-semibold">
                                        <UserRound size={18} className="text-[#6c3ce9]" />
                                        <span>
                                            {user?.full_name}
                                        </span>
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2.5 rounded-xl font-semibold hover:bg-red-100 transition"
                                    >
                                        <LogOut size={17} />
                                        Sign Out
                                    </button>

                                </div>
                            ) : (
                                <div className="flex items-center gap-2">

                                    <Link
                                        to="/login"
                                        className="hidden sm:flex items-center gap-2 border border-[#6c3ce9] text-[#6c3ce9] px-4 py-2.5 rounded-xl font-semibold hover:bg-purple-50 transition"
                                    >
                                        <UserRound size={17} />
                                        Sign In
                                    </Link>

                                    <Link
                                        to="/register"
                                        className="flex items-center gap-2 bg-[#6c3ce9] text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-[#5425c7] transition"
                                    >
                                        Create Account
                                    </Link>

                                </div>
                            )
                        )}

                    </div>
                </div>
            </nav>

            <main>

                {/* Hero */}
                <section id="home" className="max-w-7xl mx-auto px-6 py-16 md:py-24">
                    <div className="grid md:grid-cols-2 gap-12 items-center">

                        <div>
                            <div className="inline-flex items-center gap-2 bg-purple-100 text-[#6c3ce9] px-4 py-2 rounded-full text-sm font-bold mb-6">
                                <Sparkles size={16} />
                                Your world of shopping
                            </div>

                            <h2 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
                                Discover more.
                                <span className="block text-[#6c3ce9]">
                                    Shop smarter.
                                </span>
                            </h2>

                            <p className="text-gray-500 text-lg leading-relaxed mb-8 max-w-lg">
                                Explore an exciting marketplace filled with
                                amazing products, great discoveries and
                                everyday essentials.
                            </p>

                            <a
                                href="#products"
                                className="inline-flex items-center gap-3 bg-[#6c3ce9] text-white px-7 py-4 rounded-xl font-bold hover:bg-[#5425c7] transition shadow-lg shadow-purple-200"
                            >
                                Explore Products
                                <ArrowRight size={19} />
                            </a>
                        </div>

                        <div className="relative">
                            <div className="bg-gradient-to-br from-[#6c3ce9] via-[#8e54e9] to-[#ff7043] rounded-[2rem] min-h-[320px] md:min-h-[420px] flex items-center justify-center overflow-hidden">

                                <div className="text-center text-white p-8">
                                    <ShoppingBag
                                        size={110}
                                        strokeWidth={1.3}
                                        className="mx-auto mb-6"
                                    />

                                    <h3 className="text-3xl font-extrabold">
                                        ShopSphere
                                    </h3>

                                    <p className="mt-3 text-white/80">
                                        Everything you love, in one place.
                                    </p>
                                </div>

                                <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full" />
                                <div className="absolute -bottom-16 -left-12 w-56 h-56 bg-orange-300/20 rounded-full" />
                            </div>
                        </div>

                    </div>
                </section>

                {/* Shopping benefits */}
                <section id="about" className="bg-white py-12">
                    <div className="max-w-7xl mx-auto px-6 grid sm:grid-cols-3 gap-8">

                        <div className="flex items-center gap-4">
                            <div className="bg-purple-100 text-[#6c3ce9] p-3 rounded-xl">
                                <Package size={26} />
                            </div>
                            <div>
                                <h3 className="font-bold">Wide Selection</h3>
                                <p className="text-sm text-gray-500">
                                    Products for everyone.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-orange-100 text-[#ff7043] p-3 rounded-xl">
                                <ShieldCheck size={26} />
                            </div>
                            <div>
                                <h3 className="font-bold">Secure Shopping</h3>
                                <p className="text-sm text-gray-500">
                                    A secure shopping experience.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                                <Truck size={26} />
                            </div>
                            <div>
                                <h3 className="font-bold">Order Tracking</h3>
                                <p className="text-sm text-gray-500">
                                    Follow your purchases.
                                </p>
                            </div>
                        </div>

                    </div>
                </section>

                {/* Categories */}
                <section id="categories" className="max-w-7xl mx-auto px-6 py-16">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-extrabold mb-4">
                            Explore Categories
                        </h2>
                        <p className="text-gray-500">
                            Discover products across our shopping categories.
                        </p>
                    </div>

                    <CategoryList />
                </section>

                {/* Products */}
                <section id="products" className="max-w-7xl mx-auto px-6 py-16">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-extrabold mb-4">
                            Featured Products
                        </h2>
                        <p className="text-gray-500">
                            Explore the products available in our marketplace.
                        </p>
                    </div>

                    <ProductList />
                </section>

            </main>

            {/* Footer */}
            <footer className="bg-[#211d35] text-white py-8">
                <div className="max-w-7xl mx-auto px-6 text-center">

                    <h2 className="text-xl font-bold mb-2">
                        ShopSphere
                    </h2>

                    <p className="text-gray-400 text-sm">
                        Discover more. Shop smarter.
                    </p>

                    <p className="text-xs text-gray-400 mt-4">
                        API Status: {apiStatus}
                    </p>

                    <p className="text-xs text-gray-500 mt-4">
                        © {new Date().getFullYear()} ShopSphere. All rights reserved.
                    </p>

                </div>
            </footer>

        </div>
    );
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders/:orderId" element={<OrderConfirmation />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/checkout" element={<Checkout />} />
        </Routes>
    );
}

export default App;
