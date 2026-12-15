
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Mail, Lock, ArrowRight } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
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
        setLoading(true);

        try {
            await login(formData);
            navigate('/');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to log in. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f7fc] flex items-center justify-center px-4 py-12">

            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 md:p-10">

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
                        Welcome Back
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Sign in to continue shopping.
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm mb-5">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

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
                                placeholder="Enter your password"
                                required
                                maxLength={128}
                                autoComplete="current-password"
                                className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#6c3ce9] focus:ring-2 focus:ring-purple-100"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-[#6c3ce9] text-white py-3.5 rounded-xl font-bold hover:bg-[#5425c7] transition disabled:opacity-60"
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                        {!loading && <ArrowRight size={19} />}
                    </button>

                </form>

                <p className="text-center text-gray-500 text-sm mt-7">
                    Don't have an account?{' '}
                    <Link
                        to="/register"
                        className="text-[#6c3ce9] font-bold hover:underline"
                    >
                        Create Account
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

export default Login;
