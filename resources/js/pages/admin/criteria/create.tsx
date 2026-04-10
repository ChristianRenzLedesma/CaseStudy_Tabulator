import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';
import { useState } from 'react';

interface Category {
    id: number;
    name: string;
    created_at: string;
}

interface CriteriaCreateProps {
    category: Category;
}

export default function CriteriaCreate() {
    const { props } = usePage<any>();
    const { auth } = props as { auth: { user: { name: string } } };
    const { category } = props as CriteriaCreateProps;
    const [formData, setFormData] = useState({
        name: '',
        min_score: 0,
        max_score: 100,
        percentage: 100
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: (name === 'min_score' || name === 'max_score' || name === 'percentage') ? parseFloat(value) || 0 : value
        }));
        
        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        router.post(`/admin/categories/${category.id}/criteria`, formData, {
            onError: (errors) => {
                setErrors(errors);
                setIsSubmitting(false);
            },
            onSuccess: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <>
            <Head title={`Create Criteria - ${category.name}`} />
            <div className="min-h-screen bg-gray-50 flex">
                {/* Sidebar */}
                <aside className="w-64 bg-slate-800 shadow-lg">
                    <div className="flex items-center h-16 px-6 bg-slate-900">
                        <h1 className="text-xl font-bold text-white">Tabulator Admin</h1>
                    </div>
                    <nav className="mt-6 px-3">
                        <div className="space-y-1">
                            <a
                                href="/admin/dashboard"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                                Dashboard
                            </a>
                            <a
                                href="/admin/reports"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                Reports
                            </a>
                            <a
                                href="/admin/categories"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                Categories
                            </a>
                            <a
                                href="/admin/judges"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                                Judges
                            </a>
                            <a
                                href="/admin/contestants"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                Contestants
                            </a>
                        </div>
                    </nav>
                </aside>

                {/* Main Content */}
                <div className="flex-1 flex flex-col">
                    {/* Top Header */}
                    <header className="bg-white shadow-sm border-b border-gray-200">
                        <div className="px-4 sm:px-6 lg:px-8">
                            <div className="flex justify-between items-center h-16">
                                <div className="flex items-center">
                                    <h2 className="text-2xl font-bold text-gray-900">Create Criteria</h2>
                                </div>
                                <div className="flex items-center space-x-4">
                                    {/* User Info */}
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                                                <span className="text-white text-sm font-medium">
                                                    {auth?.user?.name?.charAt(0).toUpperCase() || 'A'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-3 flex items-center space-x-2">
                                            <p className="text-sm font-medium text-gray-900">
                                                {auth?.user?.name || 'admin'}
                                            </p>
                                            <button
                                                onClick={() => {
                                                    if (confirm('Are you sure you want to logout?')) {
                                                        router.post('/admin/logout');
                                                    }
                                                }}
                                                className="text-xs text-slate-600 hover:text-red-600"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Breadcrumbs */}
                    <div className="bg-white border-b border-gray-200">
                        <div className="px-4 sm:px-6 lg:px-8 py-3">
                            <nav className="flex" aria-label="Breadcrumb">
                                <ol className="flex items-center space-x-2">
                                    <li>
                                        <a
                                            href="/admin/dashboard"
                                            className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                                        >
                                            Dashboard
                                        </a>
                                    </li>
                                    <li>
                                        <div className="flex items-center">
                                            <svg className="flex-shrink-0 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                            <a
                                                href="/admin/categories"
                                                className="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                                            >
                                                Categories
                                            </a>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="flex items-center">
                                            <svg className="flex-shrink-0 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                            <a
                                                href={`/admin/categories/${category.id}`}
                                                className="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                                            >
                                                {category.name}
                                            </a>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="flex items-center">
                                            <svg className="flex-shrink-0 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                            <a
                                                href={`/admin/categories/${category.id}/criteria`}
                                                className="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                                            >
                                                Criteria
                                            </a>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="flex items-center">
                                            <svg className="flex-shrink-0 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                            <span className="ml-2 text-sm font-medium text-gray-900">Create</span>
                                        </div>
                                    </li>
                                </ol>
                            </nav>
                        </div>
                    </div>

                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-auto">
                        <div className="max-w-2xl mx-auto">
                            <div className="bg-white shadow rounded-lg">
                                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                    {/* Category Info */}
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <span className="text-sm text-blue-800">
                                                Creating criteria for: <strong>{category.name}</strong>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Criteria Name */}
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                            Criteria Name *
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.name ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                            placeholder="Enter criteria name"
                                            required
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                        )}
                                    </div>

                                    
                                    {/* Minimum Score */}
                                    <div>
                                        <label htmlFor="min_score" className="block text-sm font-medium text-gray-700 mb-2">
                                            Minimum Score *
                                        </label>
                                        <input
                                            type="number"
                                            id="min_score"
                                            name="min_score"
                                            value={formData.min_score}
                                            onChange={handleChange}
                                            min="0"
                                            max="100"
                                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.min_score ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                            placeholder="Enter minimum score (0-100)"
                                            required
                                        />
                                        {errors.min_score && (
                                            <p className="mt-1 text-sm text-red-600">{errors.min_score}</p>
                                        )}
                                        <p className="mt-1 text-sm text-gray-500">
                                            This is the minimum score a contestant can achieve for this criteria.
                                        </p>
                                    </div>

                                    {/* Maximum Score */}
                                    <div>
                                        <label htmlFor="max_score" className="block text-sm font-medium text-gray-700 mb-2">
                                            Maximum Score *
                                        </label>
                                        <input
                                            type="number"
                                            id="max_score"
                                            name="max_score"
                                            value={formData.max_score}
                                            onChange={handleChange}
                                            min="0"
                                            max="100"
                                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.max_score ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                            placeholder="Enter maximum score (0-100)"
                                            required
                                        />
                                        {errors.max_score && (
                                            <p className="mt-1 text-sm text-red-600">{errors.max_score}</p>
                                        )}
                                        <p className="mt-1 text-sm text-gray-500">
                                            This is the maximum score a contestant can achieve for this criteria.
                                        </p>
                                    </div>

                                    {/* Percentage */}
                                    <div>
                                        <label htmlFor="percentage" className="block text-sm font-medium text-gray-700 mb-2">
                                            Percentage (%) *
                                        </label>
                                        <input
                                            type="number"
                                            id="percentage"
                                            name="percentage"
                                            value={formData.percentage}
                                            onChange={handleChange}
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.percentage ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                            placeholder="Enter percentage (0-100)"
                                            required
                                        />
                                        {errors.percentage && (
                                            <p className="mt-1 text-sm text-red-600">{errors.percentage}</p>
                                        )}
                                        <p className="mt-1 text-sm text-gray-500">
                                            This determines how much this criteria contributes to the total category score.
                                        </p>
                                    </div>

                                    {/* Form Actions */}
                                    <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                                        <a
                                            href={`/admin/categories/${category.id}/criteria`}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                                        >
                                            Cancel
                                        </a>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSubmitting ? 'Creating...' : 'Create Criteria'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
