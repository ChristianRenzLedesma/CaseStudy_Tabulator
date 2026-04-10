import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { useState } from 'react';

interface DashboardProps {
    totalContestants: number;
    activeContestants: number;
    eliminatedContestants: number;
    categories: Array<{
        name: string;
        total_scores: number;
        avg_score: number;
    }>;
    recentScores: Array<{
        id: number;
        value: number;
        contestant_name: string;
        category_name: string;
        judge_name: string;
        created_at: string;
    }>;
    rankings: Array<{
        name: string;
        status: string;
        total_score: number;
    }>;
    auth: {
        user: {
            name: string;
            email: string;
        };
    };
}

export default function Dashboard() {
    const { props } = usePage<any>();
    console.log('Dashboard props:', props); // Debug log
    
    const { totalContestants = 0, activeContestants = 0, eliminatedContestants = 0, categories = [], recentScores = [], rankings = [], auth } = props;
    const eliminationPercentage = totalContestants > 0 ? Math.round((eliminatedContestants / totalContestants) * 100) : 0;

    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        router.post('/admin/logout');
    };

    const cancelLogout = () => {
        setShowLogoutModal(false);
    };

    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="min-h-screen bg-gray-50 flex">
                {/* Debug: Show if component is rendering */}
                {/* <div className="fixed top-4 right-4 bg-red-500 text-white p-2 rounded z-50">
                    Dashboard Component Loaded
                </div> */}
                {/* Sidebar */}
                <aside className="w-64 bg-slate-800 shadow-lg">
                    <div className="flex items-center h-16 px-6 bg-slate-900">
                        <h1 className="text-xl font-bold text-white">Tabulator Admin</h1>
                    </div>
                    <nav className="mt-6 px-3">
                        <div className="space-y-1">
                            <a
                                href="/admin/dashboard"
                                className="bg-slate-700 text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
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
                                href="#"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Settings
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
                                    <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm text-gray-600">
                                        {new Date().toLocaleDateString()}
                                    </span>
                                    {/* User Info */}
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                                                <span className="text-white text-sm font-medium">
                                                    {auth?.user?.name?.charAt(0) || 'A'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-3 flex items-center space-x-2">
                                            <p className="text-sm font-medium text-gray-900">
                                                {auth?.user?.name || 'admin'}
                                            </p>
                                            <button
                                                onClick={handleLogout}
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
                                        <span className="text-sm font-medium text-gray-900">
                                            Dashboard
                                        </span>
                                    </li>
                                </ol>
                            </nav>
                        </div>
                    </div>

                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-auto">
                    {/* Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {/* Total Contestants */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Total Contestants</h3>
                                    <p className="text-2xl font-bold text-gray-900">{totalContestants}</p>
                                </div>
                            </div>
                        </div>

                        {/* Active Contestants */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Active Contestants</h3>
                                    <p className="text-2xl font-bold text-green-600">{activeContestants}</p>
                                </div>
                            </div>
                        </div>

                        {/* Eliminated Contestants */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-red-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Eliminated</h3>
                                    <p className="text-2xl font-bold text-red-600">{eliminatedContestants}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Results Overview */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Categories Performance */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-lg font-medium text-gray-900">Categories Performance</h2>
                            </div>
                            <div className="p-6">
                                {categories.length > 0 ? (
                                    <div className="space-y-4">
                                        {categories.map((category, index) => (
                                            <div key={index} className="flex items-center justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-sm font-medium text-gray-900">{category.name}</span>
                                                        <span className="text-sm text-gray-500">{category.total_scores || 0} scores</span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                                        <div 
                                                            className="bg-blue-600 h-2 rounded-full" 
                                                            style={{ width: `${category.avg_score ? (category.avg_score / 100 * 100) : 0}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-gray-500">Avg: {Math.round(category.avg_score || 0 * 10) / 10}</span>
                                                </div>
                                          Case_Study  </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-4">No category data available</p>
                                )}
                            </div>
                        </div>

                        {/* Recent Scores */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-lg font-medium text-gray-900">Recent Scores</h2>
                            </div>
                            <div className="p-6">
                                {recentScores.length > 0 ? (
                                    <div className="space-y-3">
                                        {recentScores.map((score) => (
                                            <div key={score.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{score.contestant_name}</p>
                                                    <p className="text-xs text-gray-500">{score.category_name} by {score.judge_name}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-lg font-bold text-blue-600">{score.value}</span>
                                                    <p className="text-xs text-gray-500">{new Date(score.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-4">No recent scores</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Elimination Overview */}
                    <div className="bg-white rounded-lg shadow mb-8">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Elimination Overview</h2>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Elimination Progress */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 mb-2">Elimination Progress</h3>
                                    <div className="relative pt-1">
                                        <div className="flex mb-2 items-center justify-between">
                                            <div>
                                                <span className="text-xs font-semibold inline-block text-red-600">
                                                    Eliminated
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-xs font-semibold inline-block text-red-600">
                                                    {eliminationPercentage}%
                                                </span>
                                            </div>
                                        </div>
                                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-red-200">
                                            <div 
                                                style={{ width: `${eliminationPercentage}%` }}
                                                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-red-500"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Statistics */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 mb-2">Quick Stats</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="text-center p-3 bg-gray-50 rounded">
                                            <p className="text-2xl font-bold text-gray-900">{activeContestants}</p>
                                            <p className="text-xs text-gray-500">Still Active</p>
                                        </div>
                                        <div className="text-center p-3 bg-red-50 rounded">
                                            <p className="text-2xl font-bold text-red-600">{eliminatedContestants}</p>
                                            <p className="text-xs text-gray-500">Eliminated</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Rankings Table */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Current Rankings</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contestant</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Score</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {rankings.length > 0 ? (
                                        rankings.map((ranking, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {index + 1}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {ranking.name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    <span className="font-bold">{ranking.total_score || 0}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {ranking.status === 'active' ? (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                            Active
                                                        </span>
                                                    ) : ranking.status === 'eliminated' ? (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                            Eliminated
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                            {ranking.status}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                                                No ranking data available
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
                </div>
            </div>

            {/* Custom Logout Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
                        <div className="flex items-center mb-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Confirm Logout</h3>
                                <p className="text-sm text-gray-600">Are you sure you want to logout?</p>
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={cancelLogout}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmLogout}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
