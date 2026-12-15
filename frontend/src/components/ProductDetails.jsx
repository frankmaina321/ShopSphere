
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Package,
    ShoppingBag,
    Truck,
    ShieldCheck
} from 'lucide-react';

import { getProductById } from '../services/productService';

function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [selectedImage, setSelectedImage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await getProductById(id);

                if (response.success && response.data) {
                    const productData = response.data;
                    setProduct(productData);

                    setSelectedImage(
                        productData.primary_image_url ||
                        productData.images?.[0]?.image_url ||
                        ''
                    );
                } else {
                    setError('Product not found.');
                }
            } catch (err) {
                setError('Unable to load product details.');
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f7fc]">
                <p className="text-gray-500">Loading product details...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8f7fc] px-6">
                <Package size={64} className="text-gray-300 mb-4" />

                <h2 className="text-2xl font-bold text-[#211d35]">
                    {error || 'Product not found.'}
                </h2>

                <Link
                    to="/"
                    className="mt-6 bg-[#6c3ce9] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#5425c7] transition"
                >
                    Back to Shopping
                </Link>
            </div>
        );
    }

    const images = product.images?.length
        ? product.images
        : product.primary_image_url
            ? [{ image_url: product.primary_image_url }]
            : [];

    return (
        <div className="min-h-screen bg-[#f8f7fc] text-[#211d35]">
            <header className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 py-5">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-[#6c3ce9] font-semibold transition"
                    >
                        <ArrowLeft size={19} />
                        Back to Shopping
                    </Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid lg:grid-cols-2 gap-12 items-start">

                    {/* Product Images */}
                    <section>
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm h-[420px] flex items-center justify-center overflow-hidden">
                            {selectedImage ? (
                                <img
                                    src={selectedImage}
                                    alt={product.product_name}
                                    className="w-full h-full object-contain p-8"
                                />
                            ) : (
                                <Package
                                    size={100}
                                    className="text-[#6c3ce9]"
                                />
                            )}
                        </div>

                        {images.length > 1 && (
                            <div className="grid grid-cols-4 gap-4 mt-5">
                                {images.map((image, index) => (
                                    <button
                                        key={image.image_id || index}
                                        type="button"
                                        onClick={() => setSelectedImage(image.image_url)}
                                        className={`h-24 bg-white rounded-xl border-2 overflow-hidden ${
                                            selectedImage === image.image_url
                                                ? 'border-[#6c3ce9]'
                                                : 'border-gray-100'
                                        }`}
                                    >
                                        <img
                                            src={image.image_url}
                                            alt={`${product.product_name} ${index + 1}`}
                                            className="w-full h-full object-contain p-2"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Product Information */}
                    <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                        <p className="text-sm font-bold uppercase tracking-wide text-[#6c3ce9] mb-3">
                            {product.category_name || 'Product'}
                        </p>

                        <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
                            {product.product_name}
                        </h1>

                        <p className="text-3xl font-extrabold text-[#6c3ce9] mt-6">
                            KES {Number(product.price).toLocaleString('en-KE', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </p>

                        <div className="mt-8 border-t border-gray-100 pt-6">
                            <h2 className="text-lg font-bold mb-3">
                                Product Description
                            </h2>

                            <p className="text-gray-500 leading-relaxed whitespace-pre-line">
                                {product.description || 'No description available.'}
                            </p>
                        </div>

                        <div className="mt-8 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">SKU</span>
                                <span className="font-semibold">{product.sku}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">Availability</span>

                                <span className={`font-semibold ${
                                    Number(product.stock_quantity) > 0
                                        ? 'text-green-600'
                                        : 'text-red-500'
                                }`}>
                                    {Number(product.stock_quantity) > 0
                                        ? 'In Stock'
                                        : 'Out of Stock'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">Quantity Available</span>
                                <span className="font-semibold">
                                    {product.stock_quantity}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100 space-y-4">
                            <div className="flex items-center gap-3 text-gray-600">
                                <Truck className="text-[#6c3ce9]" size={21} />
                                <span className="text-sm">Order delivery information coming soon.</span>
                            </div>

                            <div className="flex items-center gap-3 text-gray-600">
                                <ShieldCheck className="text-[#6c3ce9]" size={21} />
                                <span className="text-sm">ShopSphere marketplace.</span>
                            </div>
                        </div>

                        <Link
                            to="/"
                            className="mt-8 flex items-center justify-center gap-2 w-full bg-[#6c3ce9] hover:bg-[#5425c7] text-white font-bold py-4 rounded-xl transition"
                        >
                            <ShoppingBag size={19} />
                            Continue Shopping
                        </Link>
                    </section>

                </div>
            </main>
        </div>
    );
}

export default ProductDetails;
