
import { useEffect, useState } from 'react';
import { getCategories } from '../services/categoryService';

function CategoryList() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const response = await getCategories();

                if (response.success) {
                    setCategories(response.data);
                } else {
                    setError('Unable to load categories.');
                }
            } catch (err) {
                setError('Could not connect to load categories.');
            } finally {
                setLoading(false);
            }
        };

        loadCategories();
    }, []);

    if (loading) {
        return <p className="text-center py-8 text-gray-500">
            Loading categories...
        </p>;
    }

    if (error) {
        return <p className="text-center py-8 text-red-500">
            {error}
        </p>;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {categories.length === 0 ? (
                <p className="col-span-full text-center text-gray-500">
                    No categories available yet.
                </p>
            ) : (
                categories.map((category) => (
                    <div
                        key={category.category_id}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition"
                    >
                        <h3 className="text-xl font-bold text-[#211d35]">
                            {category.category_name}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            {category.description || 'Explore this category.'}
                        </p>
                    </div>
                ))
            )}
        </div>
    );
}

export default CategoryList;
