
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ShoppingBag,
    UserRound,
    Mail,
    Phone,
    Lock,
    ArrowRight
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone_number: '',
        password: '',
        confirmPassword: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (formData.password.length < 12) {
            setError('Password must contain at least 12 characters.');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            await register({
                full_name: formData.full_name.trim(),
                email: formData.email.trim(),
                phone_number: formData.phone_number.trim() || null,
                password: formData.password
            });

            navigate('/');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to create your account. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f7fc] flex items-center justify-center px-4 py-12">

            <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl p-8 md:p-10">

                <Link to="/" className="flex justify-center items-center gap-2 mb-8">
                    <div className="bg-[#6c3ce9] text-white p-3 rounded-xl">
                        <ShoppingBag size={27} />
                    </div>

                    <h1 className="text-2xl font-extrabold">
                        Shop<span className="text-[#6c3ce9]">Sphere</span>
                    </h1>
                </Link>

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-[#211d35]">
                        Create Account
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Join ShopSphere and start exploring.
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm mb-5">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Full Name
                        </label>

                        <div className="relative">
                            <UserRound
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                                maxLength={120}
                                autoComplete="name"
                                className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#6c3ce9] focus:ring-2 focus:ring-purple-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                maxLength={254}
                                autoComplete="email"
                                className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#6c3ce9] focus:ring-2 focus:ring-purple-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Phone Number <span className="text-gray-400 font-normal">(Optional)</span>
                        </label>

                        <div className="relative">
                            <Phone
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="tel"
                                name="phone_number"
                                value={formData.phone_number}
                                onChange={handleChange}
                                placeholder="Enter your phone number"
                                maxLength={20}
                                autoComplete="tel"
                                className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#6c3ce9] focus:ring-2 focus:ring-purple-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Password
                        </label>

                        <div className="relative">
                            <Lock
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="At least 12 characters"
                                required
                                minLength={12}
                                maxLength={128}
                                autoComplete="new-password"
                                className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#6c3ce9] focus:ring-2 focus:ring-purple-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Confirm Password
                        </label>

                        <div className="relative">
                            <Lock
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
                                required
                                maxLength={128}
                                autoComplete="new-password"
                                className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#6c3ce9] focus:ring-2 focus:ring-purple-100"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-[#6c3ce9] text-white py-3.5 rounded-xl font-bold hover:bg-[#5425c7] transition disabled:opacity-60"
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                        {!loading && <ArrowRight size={19} />}
                    </button>

                </form>

                <p className="text-center text-gray-500 text-sm mt-7">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="text-[#6c3ce9] font-bold hover:underline"
                    >
                        Sign In
                    </Link>
                </p>

                <div className="text-center mt-6">
                    <Link
                        to="/"
                        className="text-sm text-gray-400 hover:text-[#6c3ce9]"
                    >
                        ← Back to shopping
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default Register;
