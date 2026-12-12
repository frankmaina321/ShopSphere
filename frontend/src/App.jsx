
// Import React hooks for managing component state and lifecycle.
import { useEffect, useState } from 'react';

// Import Axios for communicating with the backend API.
import axios from 'axios';

// Import icons from Lucide React.
import {
    ShoppingBag,
    Search,
    ShoppingCart,
    UserRound,
    ArrowRight,
    Sparkles,
    Package,
    ShieldCheck,
    Truck
} from 'lucide-react';

// Main ShopSphere application component.
function App() {

    // Store the backend connection status.
    const [apiStatus, setApiStatus] = useState('Checking connection...');

    // Check the backend when the homepage first loads.
    useEffect(() => {

        // Create an asynchronous function to test the API.
        const checkBackend = async () => {
            try {
                // Send a GET request to the backend health endpoint.
                const response = await axios.get('/api/health');

                // Update the status when the connection succeeds.
                setApiStatus(response.data.message);

            } catch (error) {
                // Display a friendly message if the backend is unavailable.
                setApiStatus('Backend connection unavailable.');
            }
        };

        // Execute the backend connection test.
        checkBackend();

    }, []);

    // Render the ShopSphere homepage.
    return (
        <div className="min-h-screen bg-[#f8f7fc] text-[#211d35]">

            {/* Main navigation bar */}
            <nav className="bg-white border-b border-gray-100">

                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

                    {/* ShopSphere brand logo */}
                    <div className="flex items-center gap-2">
                        <div className="bg-[#6c3ce9] text-white p-2 rounded-xl">
                            <ShoppingBag size={25} />
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight">
                            Shop<span className="text-[#6c3ce9]">Sphere</span>
                        </h1>
                    </div>

                    {/* Desktop navigation links */}
                    <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600">
                        <a href="#home" className="hover:text-[#6c3ce9]">
                            Home
                        </a>

                        <a href="#categories" className="hover:text-[#6c3ce9]">
                            Categories
                        </a>

                        <a href="#about" className="hover:text-[#6c3ce9]">
                            About
                        </a>
                    </div>

                    {/* Search, cart and account actions */}
                    <div className="flex items-center gap-4">
                        <button
                            aria-label="Search"
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <Search size={21} />
                        </button>

                        <button
                            aria-label="Shopping cart"
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <ShoppingCart size={21} />
                        </button>

                        <button className="hidden sm:flex items-center gap-2 bg-[#6c3ce9] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#5425c7] transition">
                            <UserRound size={17} />
                            Sign In
                        </button>
                    </div>

                </div>
            </nav>

            {/* Main homepage content */}
            <main>

                {/* Hero section */}
                <section id="home" className="max-w-7xl mx-auto px-6 py-16 md:py-24">

                    <div className="grid md:grid-cols-2 gap-12 items-center">

                        {/* Hero text */}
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

                            <button className="flex items-center gap-3 bg-[#6c3ce9] text-white px-7 py-4 rounded-xl font-bold hover:bg-[#5425c7] transition shadow-lg shadow-purple-200">
                                Explore Products
                                <ArrowRight size={19} />
                            </button>

                        </div>

                        {/* Decorative hero illustration */}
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

                                {/* Decorative background circles */}
                                <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full" />

                                <div className="absolute -bottom-16 -left-12 w-56 h-56 bg-orange-300/20 rounded-full" />

                            </div>

                        </div>

                    </div>
                </section>

                {/* Shopping benefits section */}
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

                {/* Categories placeholder for a future phase */}
                <section id="categories" className="max-w-7xl mx-auto px-6 py-16 text-center">

                    <h2 className="text-3xl font-extrabold mb-4">
                        Explore Our Marketplace
                    </h2>

                    <p className="text-gray-500">
                        Exciting product categories are coming soon.
                    </p>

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

                    {/* Display the backend connection status */}
                    <p className="text-xs text-gray-400 mt-4">
                        API Status: {apiStatus}
                    </p>

                    <p className="text-xs text-gray-500 mt-4">
                        © {new Date().getFullYear()} ShopSphere.
                        All rights reserved.
                    </p>

                </div>

            </footer>

        </div>
    );
}

// Export the application component.
export default App;