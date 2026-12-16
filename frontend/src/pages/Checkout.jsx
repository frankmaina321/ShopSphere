import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    MapPin,
    Plus,
    ShoppingBag,
    LoaderCircle,
    PackageCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getCart } from '../services/cartService';
import {
    getAddresses,
    addAddress,
    checkout
} from '../services/orderService';

const formatPrice = (amount) =>
    new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
        maximumFractionDigits: 2
    }).format(Number(amount || 0));

const emptyAddress = {
    recipient_name: '',
    phone_number: '',
    address_line: '',
    city: '',
    county: '',
    postal_code: '',
    country: 'Kenya',
    is_default: false
};

export default function Checkout() {
    const navigate = useNavigate();
    const { loading: authLoading, isAuthenticated } = useAuth();

    const [cart, setCart] = useState(null);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState('');
    const [addressForm, setAddressForm] = useState(emptyAddress);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [orderNotes, setOrderNotes] = useState('');

    const [loading, setLoading] = useState(true);
    const [savingAddress, setSavingAddress] = useState(false);
    const [placingOrder, setPlacingOrder] = useState(false);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const loadCheckoutData = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const [cartResponse, addressResponse] = await Promise.all([
                getCart(),
                getAddresses()
            ]);

            const currentCart = cartResponse.cart;
            const savedAddresses = addressResponse.addresses || [];

            setCart(currentCart);
            setAddresses(savedAddresses);

            const defaultAddress = savedAddresses.find(
                (address) => Number(address.is_default) === 1
            );

            if (defaultAddress) {
                setSelectedAddress(String(defaultAddress.address_id));
            } else if (savedAddresses.length > 0) {
                setSelectedAddress(String(savedAddresses[0].address_id));
            }

            if (savedAddresses.length === 0) {
                setShowAddressForm(true);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load checkout information.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            loadCheckoutData();
        }
    }, [isAuthenticated, loadCheckoutData]);

    const handleAddressChange = (event) => {
        const { name, value, type, checked } = event.target;

        setAddressForm((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSaveAddress = async (event) => {
        event.preventDefault();

        try {
            setSavingAddress(true);
            setError('');
            setMessage('');

            const response = await addAddress(addressForm);
            const newAddress = response.address;

            setAddresses((previous) => [
                newAddress,
                ...previous.map((address) => ({
                    ...address,
                    is_default: newAddress.is_default
                        ? 0
                        : address.is_default
                }))
            ]);

            setSelectedAddress(String(newAddress.address_id));
            setAddressForm(emptyAddress);
            setShowAddressForm(false);
            setMessage('Delivery address saved successfully.');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save delivery address.'
            );
        } finally {
            setSavingAddress(false);
        }
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddress) {
            setError('Please select a delivery address.');
            return;
        }

        try {
            setPlacingOrder(true);
            setError('');
            setMessage('');

            const response = await checkout({
                address_id: Number(selectedAddress),
                order_notes: orderNotes.trim()
            });

            const order = response.order;

            navigate(`/orders/${order.order_id}`, {
                state: { order }
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to place your order. Please try again.'
            );
        } finally {
            setPlacingOrder(false);
        }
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
                <span className="ml-3 text-gray-600">
                    Loading checkout...
                </span>
            </div>
        );
    }

    const items = cart?.items || [];

    if (items.length === 0) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f7fc] px-4 text-center">
                <ShoppingBag size={60} className="mb-5 text-purple-300" />
                <h1 className="text-2xl font-bold text-[#211d35]">
                    Your cart is empty
                </h1>
                <p className="mt-2 text-gray-500">
                    Add products before proceeding to checkout.
                </p>
                <Link
                    to="/"
                    className="mt-6 rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700"
                >
                    Browse Products
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8f7fc]">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
                    <Link to="/" className="text-2xl font-extrabold text-purple-700">
                        ShopSphere
                    </Link>

                    <span className="text-sm font-semibold text-gray-600">
                        Secure Checkout
                    </span>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                    to="/cart"
                    className="mb-6 inline-flex items-center gap-2 font-semibold text-purple-700 hover:text-purple-900"
                >
                    <ArrowLeft size={18} />
                    Back to Cart
                </Link>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#211d35]">
                        Checkout
                    </h1>
                    <p className="mt-2 text-gray-500">
                        Confirm your delivery information and review your order.
                    </p>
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

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <section className="space-y-6 lg:col-span-2">
                        <div className="rounded-2xl bg-white p-6 shadow-sm">
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <MapPin className="text-purple-600" size={23} />
                                    <h2 className="text-xl font-bold text-[#211d35]">
                                        Delivery Address
                                    </h2>
                                </div>

                                {!showAddressForm && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAddressForm(true)}
                                        className="flex items-center gap-1 text-sm font-semibold text-purple-700 hover:text-purple-900"
                                    >
                                        <Plus size={17} />
                                        Add New
                                    </button>
                                )}
                            </div>

                            {addresses.length > 0 && (
                                <div className="space-y-3">
                                    {addresses.map((address) => (
                                        <label
                                            key={address.address_id}
                                            className={`block cursor-pointer rounded-xl border p-4 transition ${
                                                selectedAddress === String(address.address_id)
                                                    ? 'border-purple-500 bg-purple-50'
                                                    : 'border-gray-200 hover:border-purple-300'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <input
                                                    type="radio"
                                                    name="delivery_address"
                                                    value={address.address_id}
                                                    checked={
                                                        selectedAddress === String(address.address_id)
                                                    }
                                                    onChange={(event) =>
                                                        setSelectedAddress(event.target.value)
                                                    }
                                                    className="mt-1 accent-purple-600"
                                                />

                                                <div className="flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-bold text-[#211d35]">
                                                            {address.recipient_name}
                                                        </span>

                                                        {Number(address.is_default) === 1 && (
                                                            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 text-sm text-gray-600">
                                                        {address.phone_number}
                                                    </p>
                                                    <p className="mt-1 text-sm text-gray-600">
                                                        {address.address_line}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        {address.city}, {address.county}, {address.country}
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {showAddressForm && (
                                <form
                                    onSubmit={handleSaveAddress}
                                    className="mt-5 space-y-4 border-t border-gray-100 pt-5"
                                >
                                    <h3 className="text-lg font-bold text-[#211d35]">
                                        New Delivery Address
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {[
                                            {
                                                name: 'recipient_name',
                                                label: 'Recipient Name',
                                                placeholder: 'Full name'
                                            },
                                            {
                                                name: 'phone_number',
                                                label: 'Phone Number',
                                                placeholder: 'e.g. 07XXXXXXXX'
                                            },
                                            {
                                                name: 'address_line',
                                                label: 'Street / Building Address',
                                                placeholder: 'House number, street or estate'
                                            },
                                            {
                                                name: 'city',
                                                label: 'City / Town',
                                                placeholder: 'e.g. Nairobi'
                                            },
                                            {
                                                name: 'county',
                                                label: 'County',
                                                placeholder: 'e.g. Kiambu'
                                            },
                                            {
                                                name: 'postal_code',
                                                label: 'Postal Code (Optional)',
                                                placeholder: 'Postal code'
                                            }
                                        ].map((field) => (
                                            <div key={field.name}>
                                                <label
                                                    htmlFor={field.name}
                                                    className="mb-1.5 block text-sm font-semibold text-gray-700"
                                                >
                                                    {field.label}
                                                </label>

                                                <input
                                                    id={field.name}
                                                    name={field.name}
                                                    type="text"
                                                    value={addressForm[field.name]}
                                                    onChange={handleAddressChange}
                                                    placeholder={field.placeholder}
                                                    required={field.name !== 'postal_code'}
                                                    maxLength={field.name === 'address_line' ? 255 : 120}
                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="country"
                                            className="mb-1.5 block text-sm font-semibold text-gray-700"
                                        >
                                            Country
                                        </label>
                                        <input
                                            id="country"
                                            name="country"
                                            value={addressForm.country}
                                            onChange={handleAddressChange}
                                            required
                                            maxLength={100}
                                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-purple-500"
                                        />
                                    </div>

                                    <label className="flex items-center gap-2 text-sm text-gray-600">
                                        <input
                                            type="checkbox"
                                            name="is_default"
                                            checked={addressForm.is_default}
                                            onChange={handleAddressChange}
                                            className="accent-purple-600"
                                        />
                                        Set as my default delivery address
                                    </label>

                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="submit"
                                            disabled={savingAddress}
                                            className="flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                                        >
                                            {savingAddress && (
                                                <LoaderCircle size={17} className="animate-spin" />
                                            )}
                                            Save Address
                                        </button>

                                        {addresses.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setShowAddressForm(false)}
                                                className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-50"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            )}
                        </div>

                        <div className="rounded-2xl bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-xl font-bold text-[#211d35]">
                                Order Notes
                            </h2>

                            <textarea
                                value={orderNotes}
                                onChange={(event) => setOrderNotes(event.target.value)}
                                maxLength={1000}
                                rows={4}
                                placeholder="Optional delivery instructions..."
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                            />
                            <p className="mt-1 text-right text-xs text-gray-400">
                                {orderNotes.length}/1000 characters
                            </p>
                        </div>
                    </section>

                    <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-[#211d35]">
                            Order Summary
                        </h2>

                        <div className="mt-5 space-y-4">
                            {items.map((item) => (
                                <div
                                    key={item.cart_item_id}
                                    className="flex items-start justify-between gap-3"
                                >
                                    <div className="flex-1">
                                        <p className="font-semibold text-[#211d35]">
                                            {item.product_name}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Quantity: {item.quantity}
                                        </p>
                                    </div>

                                    <span className="font-semibold text-gray-700">
                                        {formatPrice(item.item_subtotal)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="my-5 border-t border-gray-200" />

                        <div className="flex justify-between text-gray-600">
                            <span>Total Items</span>
                            <span>{cart?.total_items || 0}</span>
                        </div>

                        <div className="mt-3 flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span>{formatPrice(cart?.subtotal)}</span>
                        </div>

                        <div className="mt-3 flex justify-between text-gray-600">
                            <span>Delivery Fee</span>
                            <span>Free</span>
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
                            onClick={handlePlaceOrder}
                            disabled={
                                placingOrder ||
                                !selectedAddress ||
                                showAddressForm
                            }
                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {placingOrder ? (
                                <>
                                    <LoaderCircle size={19} className="animate-spin" />
                                    Placing Order...
                                </>
                            ) : (
                                <>
                                    <PackageCheck size={19} />
                                    Place Order
                                </>
                            )}
                        </button>

                        <p className="mt-3 text-center text-xs text-gray-400">
                            Payment is simulated. No real money will be charged.
                        </p>
                    </aside>
                </div>
            </main>
        </div>
    );
}
