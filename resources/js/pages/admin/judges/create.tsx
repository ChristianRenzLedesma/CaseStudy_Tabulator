import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';
import { useState } from 'react';

interface CreateJudgeProps {
    auth: {
        user: {
            name: string;
            email: string;
        };
    };
    [key: string]: any;
}

export default function CreateJudge() {
    const { props } = usePage<CreateJudgeProps>();
    const { auth } = props;

    const [formData, setFormData] = useState({
        name: '',
        number: '',
        email: '',
        password: '',
        password_confirmation: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        router.post('/admin/judges', formData, {
            onError: (errors) => {
                setErrors(errors);
            },
            onSuccess: () => {
                setFormData({
                    name: '',
                    number: '',
                    email: '',
                    password: '',
                    password_confirmation: ''
                });
            }
        });
    };

    return (
        <>
            <Head title="Create Judge" />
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
                                className="bg-slate-700 text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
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
                            <a
                                href="/admin/reports"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                Reports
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
                                    <h2 className="text-2xl font-bold text-gray-900">Create Judge</h2>
                                </div>
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                                            <span className="text-white text-sm font-medium">
                                                {auth?.user?.name?.charAt(0).toUpperCase() || 'A'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-gray-900">
                                            {auth?.user?.name || 'admin'}
                                        </p>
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
                                        <a href="/admin/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
                                            Dashboard
                                        </a>
                                    </li>
                                    <li className="text-sm text-gray-500">/</li>
                                    <li>
                                        <a href="/admin/judges" className="text-sm text-gray-500 hover:text-gray-700">
                                            Judges
                                        </a>
                                    </li>
                                    <li className="text-sm text-gray-500">/</li>
                                    <li>
                                        <span className="text-sm font-medium text-gray-900">
                                            Create Judge
                                        </span>
                                    </li>
                                </ol>
                            </nav>
                        </div>
                    </div>

                    {/* Main Content */}
                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
                        <div className="max-w-2xl mx-auto">
                            <div className="bg-white shadow rounded-lg">
                                <form onSubmit={handleSubmit} className="space-y-6 p-6">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                            Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            id="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                                                errors.name ? 'border-red-500' : ''
                                            }`}
                                            placeholder="Enter judge's full name"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="number" className="block text-sm font-medium text-gray-700">
                                            Judge Number
                                        </label>
                                        <input
                                            type="number"
                                            name="number"
                                            id="number"
                                            value={formData.number}
                                            onChange={handleChange}
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                                                errors.number ? 'border-red-500' : ''
                                            }`}
                                            placeholder="Enter judge number"
                                        />
                                        {errors.number && (
                                            <p className="mt-1 text-sm text-red-600">{errors.number}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            id="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                                                errors.email ? 'border-red-500' : ''
                                            }`}
                                            placeholder="judge@example.com"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                            Password
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            id="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                                                errors.password ? 'border-red-500' : ''
                                            }`}
                                            placeholder="Enter password"
                                        />
                                        {errors.password && (
                                            <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">
                                            Confirm Password
                                        </label>
                                        <input
                                            type="password"
                                            name="password_confirmation"
                                            id="password_confirmation"
                                            value={formData.password_confirmation}
                                            onChange={handleChange}
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                                                errors.password_confirmation ? 'border-red-500' : ''
                                            }`}
                                            placeholder="Confirm password"
                                        />
                                        {errors.password_confirmation && (
                                            <p className="mt-1 text-sm text-red-600">{errors.password_confirmation}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end space-x-3">
                                        <a
                                            href="/admin/judges"
                                            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                            Cancel
                                        </a>
                                        <button
                                            type="submit"
                                            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                            Create Judge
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
