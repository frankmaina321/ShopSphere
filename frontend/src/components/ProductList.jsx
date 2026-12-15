
import { useEffect, useState } from 'react';
import {
    Package,
    ShoppingBag,
    Search,
    X,
    Eye
} from 'lucide-react';

import { Link } from 'react-router-dom';

import { getProducts, searchProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';

function ProductList() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const [productResponse, categoryResponse] = await Promise.all([
                    getProducts(),
                    getCategories()
                ]);

                if (productResponse.success) {
                    setProducts(productResponse.data);
                } else {
                    setError('Unable to load products.');
                }

                if (categoryResponse.success) {
                    setCategories(categoryResponse.data);
                }
            } catch (err) {
                setError('Could not connect to load marketplace data.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleSearch = async (value) => {
        setSearchTerm(value);

        if (!value.trim()) {
            try {
                setLoading(true);
                setError('');

                const response = await getProducts();

                if (response.success) {
                    setProducts(response.data);
                }
            } catch (err) {
                setError('Unable to reload products.');
            } finally {
                setLoading(false);
            }

            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await searchProducts(value);

            if (response.success) {
                setProducts(response.data);
            } else {
                setError('Unable to search products.');
            }
        } catch (err) {
            setError('Product search failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = async () => {
        setSearchTerm('');
        setSelectedCategory('');

        try {
            setLoading(true);
            setError('');

            const response = await getProducts();

            if (response.success) {
                setProducts(response.data);
            } else {
                setError('Unable to reload products.');
            }
        } catch (err) {
            setError('Unable to reload products.');
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = products.filter((product) => {
        return (
            !selectedCategory ||
            String(product.category_id) === selectedCategory
        );
    });

    if (loading && products.length === 0) {
        return (
            <p className="text-center py-8 text-gray-500">
                Loading products...
            </p>
        );
    }

    return (
        <div>
            {/* Search and category filters */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
                <div className="flex flex-col md:flex-row gap-4">

                    <div className="relative flex-1">
                        <Search
                            size={20}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) => handleSearch(event.target.value)}
                            placeholder="Search products by name or SKU..."
                            className="w-full border border-gray-200 rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-500"
                        />
                    </div>

                    <select
                        value={selectedCategory}
                        onChange={(event) => setSelectedCategory(event.target.value)}
                        className="border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-500"
                    >
                        <option value="">All Categories</option>

                        {categories.map((category) => (
                            <option
                                key={category.category_id}
                                value={category.category_id}
                            >
                                {category.category_name}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-3 rounded-xl transition"
                    >
                        <X size={18} />
                        Clear
                    </button>

                </div>
            </div>

            {error && (
                <p className="text-center py-6 text-red-500">
                    {error}
                </p>
            )}

            {loading && (
                <p className="text-center py-6 text-gray-500">
                    Updating products...
                </p>
            )}

            {!loading && !error && filteredProducts.length === 0 && (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                    <Package
                        size={48}
                        className="mx-auto text-gray-300 mb-4"
                    />

                    <h3 className="text-xl font-bold text-[#211d35]">
                        No matching products found
                    </h3>

                    <p className="text-gray-500 mt-2">
                        Try another search term or category.
                    </p>
                </div>
            )}

            {/* Product cards */}
            {!error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {filteredProducts.map((product) => (
                        <article
                            key={product.product_id}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition duration-300"
                        >

                            {/* Product Image */}
                            <div className="h-56 bg-purple-50 flex items-center justify-center overflow-hidden">
                                {product.primary_image_url ? (
                                    <img
                                        src={product.primary_image_url}
                                        alt={product.product_name}
                                        className="w-full h-full object-contain p-4"
                                        loading="lazy"
                                        onError={(event) => {
                                            event.currentTarget.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <Package
                                        size={64}
                                        className="text-[#6c3ce9]"
                                    />
                                )}
                            </div>

                            {/* Product Information */}
                            <div className="p-5">

                                <p className="text-xs font-semibold uppercase tracking-wide text-purple-600 mb-2">
                                    {product.category_name}
                                </p>

                                <h3 className="text-lg font-bold text-[#211d35]">
                                    {product.product_name}
                                </h3>

                                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                                    {product.description || 'No description available.'}
                                </p>

                                <p className="text-xl font-extrabold text-[#6c3ce9] mt-4">
                                    KES {Number(product.price).toLocaleString('en-KE', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </p>

                                {/* Stock and Status */}
                                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">

                                    <span className="text-sm text-gray-500">
                                        Stock: {product.stock_quantity}
                                    </span>

                                    <span className={`flex items-center gap-1 text-sm font-medium ${
                                        Number(product.stock_quantity) > 0
                                            ? 'text-green-600'
                                            : 'text-red-500'
                                    }`}>
                                        <ShoppingBag size={16} />
                                        {Number(product.stock_quantity) > 0
                                            ? 'In Stock'
                                            : 'Out of Stock'}
                                    </span>

                                </div>

                                {/* View Details Button */}
                                <Link
                                    to={`/products/${product.product_id}`}
                                    className="mt-5 flex items-center justify-center gap-2 w-full bg-[#6c3ce9] hover:bg-[#5425c7] text-white font-bold py-3 rounded-xl transition"
                                >
                                    <Eye size={18} />
                                    View Details
                                </Link>

                            </div>
                        </article>
                    ))}

                </div>
            )}
        </div>
    );
}

export default ProductList;
