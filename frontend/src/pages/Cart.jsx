
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    ShoppingBag,
    Trash2,
    Minus,
    Plus,
    LoaderCircle,
    ShoppingCart
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import {
    getCart,
    updateCartItem,
    removeCartItem,
    clearCart
} from '../services/cartService';

const formatPrice = (amount) =>
    new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
        maximumFractionDigits: 2
    }).format(Number(amount || 0));

export default function Cart() {
    const navigate = useNavigate();
    const { loading: authLoading, isAuthenticated } = useAuth();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const loadCart = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await getCart();
            setCart(response.cart);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your shopping cart.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            loadCart();
        }
    }, [isAuthenticated, loadCart]);

    const handleQuantityChange = async (item, change) => {
        const newQuantity = Number(item.quantity) + change;

        if (newQuantity < 1) return;

        if (newQuantity > Number(item.stock_quantity)) {
            setError('Requested quantity exceeds available stock.');
            return;
        }

        try {
            setUpdatingId(item.cart_item_id);
            setError('');
            setMessage('');

            const response = await updateCartItem(
                item.cart_item_id,
                newQuantity
            );

            setCart(response.cart);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update item quantity.'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRemove = async (itemId) => {
        try {
            setUpdatingId(itemId);
            setError('');
            setMessage('');

            const response = await removeCartItem(itemId);
            setCart(response.cart);
            setMessage('Item removed from your cart.');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to remove this item.'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleClearCart = async () => {
        try {
            setLoading(true);
            setError('');
            setMessage('');

            const response = await clearCart();
            setCart(response.cart);
            setMessage('Your cart has been cleared.');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to clear your cart.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (authLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoaderCircle className="animate-spin text-purple-600" size={36} />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoaderCircle className="animate-spin text-purple-600" size={36} />
                <span className="ml-3 text-gray-600">Loading your cart...</span>
            </div>
        );
    }

    const items = cart?.items || [];
    const isEmpty = items.length === 0;

    return (
        <div className="min-h-screen bg-[#f8f7fc]">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
                    <Link to="/" className="text-2xl font-extrabold text-purple-700">
                        ShopSphere
                    </Link>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <ShoppingCart size={19} />
                        <span>Shopping Cart</span>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-[#211d35]">
                            Your Shopping Cart
                        </h1>
                        <p className="mt-2 text-gray-500">
                            {cart?.total_items || 0} item(s) in your cart
                        </p>
                    </div>

                    <Link
                        to="/"
                        className="flex items-center gap-2 rounded-lg border border-purple-200 px-4 py-2 font-semibold text-purple-700 transition hover:bg-purple-50"
                    >
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </Link>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {isEmpty ? (
                    <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
                        <ShoppingBag size={60} className="mx-auto mb-5 text-purple-300" />
                        <h2 className="text-2xl font-bold text-[#211d35]">
                            Your cart is empty
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Explore our products and add something you love.
                        </p>
                        <Link
                            to="/"
                            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-700"
                        >
                            <ShoppingBag size={18} />
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <section className="space-y-4 lg:col-span-2">
                            {items.map((item) => (
                                <article
                                    key={item.cart_item_id}
                                    className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row"
                                >
                                    <img
                                        src={
                                            item.primary_image_url ||
                                            'https://placehold.co/600x600/png'
                                        }
                                        alt={item.product_name}
                                        className="h-32 w-full rounded-xl bg-gray-100 object-cover sm:w-32"
                                    />

                                    <div className="flex flex-1 flex-col justify-between gap-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-[#211d35]">
                                                {item.product_name}
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                SKU: {item.sku || 'N/A'}
                                            </p>
                                            <p className="mt-2 font-semibold text-purple-700">
                                                {formatPrice(item.price)}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center rounded-lg border border-gray-200">
                                                <button
                                                    type="button"
                                                    disabled={
                                                        updatingId === item.cart_item_id ||
                                                        Number(item.quantity) <= 1
                                                    }
                                                    onClick={() => handleQuantityChange(item, -1)}
                                                    className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                                                    aria-label="Decrease quantity"
                                                >
                                                    <Minus size={16} />
                                                </button>

                                                <span className="min-w-10 text-center font-semibold">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        updatingId === item.cart_item_id ||
                                                        Number(item.quantity) >= Number(item.stock_quantity)
                                                    }
                                                    onClick={() => handleQuantityChange(item, 1)}
                                                    className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                                                    aria-label="Increase quantity"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>

                                            <p className="font-bold text-[#211d35]">
                                                {formatPrice(item.item_subtotal)}
                                            </p>

                                            <button
                                                type="button"
                                                disabled={updatingId === item.cart_item_id}
                                                onClick={() => handleRemove(item.cart_item_id)}
                                                className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                                            >
                                                <Trash2 size={16} />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}

                            <button
                                type="button"
                                onClick={handleClearCart}
                                disabled={loading || updatingId !== null}
                                className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                                Clear Cart
                            </button>
                        </section>

                        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
                            <h2 className="text-xl font-bold text-[#211d35]">
                                Order Summary
                            </h2>

                            <div className="mt-6 flex justify-between text-gray-600">
                                <span>Total Items</span>
                                <span>{cart?.total_items || 0}</span>
                            </div>

                            <div className="mt-4 flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>{formatPrice(cart?.subtotal)}</span>
                            </div>

                            <div className="my-5 border-t border-gray-200" />

                            <div className="flex justify-between text-lg font-bold text-[#211d35]">
                                <span>Total</span>
                                <span className="text-purple-700">
                                    {formatPrice(cart?.subtotal)}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleCheckout}
                                disabled={updatingId !== null}
                                className="mt-7 w-full rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Proceed to Checkout
                            </button>

                            <p className="mt-3 text-center text-xs text-gray-400">
                                Review your delivery details before placing your order.
                            </p>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}
