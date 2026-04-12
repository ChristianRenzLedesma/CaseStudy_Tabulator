import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { useState } from 'react';

interface DashboardProps {
    totalContestants: number;
    activeContestants: number;
    eliminatedContestants: number;
    disqualifiedContestants: number;
    eliminatedList: Array<{
        id: number;
        name: string;
        status: string;
        updated_at: string;
    }>;
    disqualifiedList: Array<{
        id: number;
        name: string;
        status: string;
        updated_at: string;
    }>;
    categories: Array<{
        name: string;
        total_scores: number;
        avg_score: number;
    }>;
    recentScores: {
        data: Array<{
            id: number;
            value: number;
            contestant_name: string;
            category_name: string;
            judge_name: string;
            created_at: string;
        }>;
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    rankings: Array<{
        id: number;
        name: string;
        status: string;
        total_score: number;
        category_breakdown: Record<string, {
            total_score: number;
            total_percentage: number;
            weighted_score: number;
            judges: string[];
            criteria: Array<{
                name: string;
                percentage: number;
                score: number;
                weighted_score: number;
                judge: string;
            }>;
        }>;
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
    
    const { totalContestants = 0, activeContestants = 0, eliminatedContestants = 0, disqualifiedContestants = 0, eliminatedList = [], disqualifiedList = [], categories = [], recentScores = [], rankings = [], auth } = props;
    
    // State for rankings pagination and filtering
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedJudge, setSelectedJudge] = useState('all');
    const [expandedRankings, setExpandedRankings] = useState<Set<number>>(new Set());
    const [sortBy, setSortBy] = useState<'rank' | 'name' | 'score'>('rank');
    
    // Extract unique categories and judges from rankings
    const allCategories = Array.from(new Set(
        rankings.flatMap((r: any) => Object.keys(r.category_breakdown || {}))
    )).sort();
    
    const allJudges = Array.from(new Set(
        rankings.flatMap((r: any) => 
            Object.values(r.category_breakdown || {}).flatMap((cb: any) => cb.judges || [])
        )
    )).sort();
    // Filter and sort rankings
    const filteredRankings = rankings.filter((ranking: any) => {
        const matchesSearch = ranking.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || Object.keys(ranking.category_breakdown || {}).includes(selectedCategory);
        const matchesJudge = selectedJudge === 'all' || 
            Object.values(ranking.category_breakdown || {}).some((cb: any) => cb.judges?.includes(selectedJudge));
        return matchesSearch && matchesCategory && matchesJudge;
    });

    const sortedRankings = [...filteredRankings].sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'score':
                return b.total_score - a.total_score;
            case 'rank':
            default:
                return b.total_score - a.total_score; // Default sort by score (rank)
        }
    });

    // Pagination
    const totalPages = Math.ceil(sortedRankings.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedRankings = sortedRankings.slice(startIndex, startIndex + itemsPerPage);

    // Toggle expanded state for ranking details
    const toggleExpanded = (rankingId: number) => {
        setExpandedRankings(prev => {
            const newSet = new Set(prev);
            if (newSet.has(rankingId)) {
                newSet.delete(rankingId);
            } else {
                newSet.add(rankingId);
            }
            return newSet;
        });
    };

    const eliminationPercentage = totalContestants > 0 ? Math.round((eliminatedContestants / totalContestants) * 100) : 0;

    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        router.post('/logout');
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
                                                    <span className="text-xs text-gray-500">Avg: {Math.round((category.avg_score || 0) * 10) / 10}</span>
                                                </div>
                                            </div>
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
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-medium text-gray-900">Recent Scores</h2>
                                    <span className="text-sm text-gray-500">
                                        Showing {recentScores.data.length} of {recentScores.total} scores
                                    </span>
                                </div>
                            </div>
                            <div className="p-6">
                                {recentScores.data.length > 0 ? (
                                    <div className="space-y-3">
                                        {recentScores.data.map((score) => (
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
                                
                                {/* Pagination Controls */}
                                {recentScores.last_page > 1 && (
                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="text-sm text-gray-500">
                                            Page {recentScores.current_page} of {recentScores.last_page}
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => router.get('/admin/dashboard', { recent_page: Math.max(1, recentScores.current_page - 1) })}
                                                disabled={recentScores.current_page === 1}
                                                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Previous
                                            </button>
                                            
                                            <div className="flex items-center space-x-1">
                                                {Array.from({ length: Math.min(5, recentScores.last_page) }, (_, i) => {
                                                    let pageNum;
                                                    if (recentScores.last_page <= 5) {
                                                        pageNum = i + 1;
                                                    } else if (recentScores.current_page <= 3) {
                                                        pageNum = i + 1;
                                                    } else if (recentScores.current_page >= recentScores.last_page - 2) {
                                                        pageNum = recentScores.last_page - 4 + i;
                                                    } else {
                                                        pageNum = recentScores.current_page - 2 + i;
                                                    }
                                                    
                                                    return (
                                                        <button
                                                            key={pageNum}
                                                            onClick={() => router.get('/admin/dashboard', { recent_page: pageNum })}
                                                            className={`px-3 py-1 text-sm border rounded-md ${
                                                                pageNum === recentScores.current_page
                                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                                    : 'border-gray-300 hover:bg-gray-100'
                                                            }`}
                                                        >
                                                            {pageNum}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            
                                            <button
                                                onClick={() => router.get('/admin/dashboard', { recent_page: Math.min(recentScores.last_page, recentScores.current_page + 1) })}
                                                disabled={recentScores.current_page === recentScores.last_page}
                                                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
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
                                        <div className="text-center p-3 bg-orange-50 rounded">
                                            <p className="text-2xl font-bold text-orange-600">{disqualifiedContestants}</p>
                                            <p className="text-xs text-gray-500">Disqualified</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Recent Eliminations & Disqualifications */}
                                <div className="mt-6">
                                    <h3 className="text-sm font-medium text-gray-700 mb-4">Recent Actions</h3>
                                    <div className="space-y-4">
                                        {/* Eliminated Contestants */}
                                        {eliminatedList.length > 0 && (
                                            <div>
                                                <h4 className="text-xs font-medium text-red-600 mb-2">Recently Eliminated</h4>
                                                <div className="space-y-2">
                                                    {eliminatedList.slice(0, 3).map((contestant: any) => (
                                                        <div key={contestant.id} className="flex items-center justify-between p-2 bg-red-50 rounded">
                                                            <span className="text-sm font-medium text-gray-900">{contestant.name}</span>
                                                            <span className="text-xs text-gray-500">
                                                                {new Date(contestant.updated_at).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Disqualified Contestants */}
                                        {disqualifiedList.length > 0 && (
                                            <div>
                                                <h4 className="text-xs font-medium text-orange-600 mb-2">Recently Disqualified</h4>
                                                <div className="space-y-2">
                                                    {disqualifiedList.slice(0, 3).map((contestant: any) => (
                                                        <div key={contestant.id} className="flex items-center justify-between p-2 bg-orange-50 rounded">
                                                            <span className="text-sm font-medium text-gray-900">{contestant.name}</span>
                                                            <span className="text-xs text-gray-500">
                                                                {new Date(contestant.updated_at).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {eliminatedList.length === 0 && disqualifiedList.length === 0 && (
                                            <p className="text-sm text-gray-500 text-center py-4">No eliminations or disqualifications yet</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Rankings Table */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-medium text-gray-900">Current Rankings</h2>
                                    <p className="text-xs text-gray-500 mt-1">Weighted scores based on criteria percentages (300 points = 100%)</p>
                                </div>
                                <span className="text-sm text-gray-500">
                                    Showing {paginatedRankings.length} of {filteredRankings.length} contestants
                                </span>
                            </div>
                        </div>
                        
                        {/* Filtering Controls */}
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                {/* Search */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Search Contestant</label>
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        placeholder="Search by name..."
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                
                                {/* Category Filter */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Filter by Category</label>
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => {
                                            setSelectedCategory(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="all">All Categories</option>
                                        {allCategories.map((cat: string) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                                
                                {/* Judge Filter */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Filter by Judge</label>
                                    <select
                                        value={selectedJudge}
                                        onChange={(e) => {
                                            setSelectedJudge(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="all">All Judges</option>
                                        {allJudges.map((judge: string) => (
                                            <option key={judge} value={judge}>{judge}</option>
                                        ))}
                                    </select>
                                </div>
                                
                                {/* Sort */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Sort By</label>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as any)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="rank">Rank (Score)</option>
                                        <option value="name">Name</option>
                                        <option value="score">Score</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            {paginatedRankings.length > 0 ? (
                                <div className="divide-y divide-gray-200">
                                    {paginatedRankings.map((ranking, index) => {
                                        const actualRank = sortedRankings.findIndex(r => r.id === ranking.id) + 1;
                                        const isExpanded = expandedRankings.has(ranking.id);
                                        
                                        return (
                                            <div key={ranking.id} className="p-6">
                                                {/* Contestant Header */}
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold">
                                                            {actualRank}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-lg font-medium text-gray-900">{ranking.name}</h3>
                                                            <div className="flex items-center space-x-2">
                                                                <span className="text-2xl font-bold text-blue-600">{ranking.total_score.toFixed(2)}</span>
                                                                <span className="text-sm text-gray-500">weighted score / 300</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                        {/* Status Badge */}
                                                        {ranking.status === 'active' ? (
                                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                                Active
                                                            </span>
                                                        ) : ranking.status === 'eliminated' ? (
                                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                                Eliminated
                                                            </span>
                                                        ) : (
                                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                                {ranking.status}
                                                            </span>
                                                        )}
                                                        
                                                        {/* Expand/Collapse Button */}
                                                        {Object.keys(ranking.category_breakdown || {}).length > 0 && (
                                                            <button
                                                                onClick={() => toggleExpanded(ranking.id)}
                                                                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                                                            >
                                                                {isExpanded ? (
                                                                    <>
                                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                                                        </svg>
                                                                        Hide Details
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                                        </svg>
                                                                        Show Details
                                                                    </>
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Category Breakdown - Collapsible */}
                                                {isExpanded && Object.keys(ranking.category_breakdown || {}).length > 0 && (
                                                    <div className="space-y-4 border-t pt-4">
                                                        <h4 className="text-sm font-medium text-gray-700">Score Breakdown by Category:</h4>
                                                        {Object.entries(ranking.category_breakdown).map(([categoryName, categoryData]) => (
                                                            <div key={categoryName} className="bg-gray-50 rounded-lg p-4">
                                                                <div className="flex items-center justify-between mb-3">
                                                                    <h5 className="font-medium text-gray-900">{categoryName}</h5>
                                                                    <div className="flex items-center space-x-4">
                                                                        <span className="text-sm font-medium text-blue-600">{categoryData.weighted_score.toFixed(2)} weighted points</span>
                                                                        <span className="text-sm text-gray-500">{categoryData.total_percentage}% total</span>
                                                                    </div>
                                                                </div>
                                                                
                                                                {/* Judges */}
                                                                <div className="mb-3">
                                                                    <span className="text-xs text-gray-500">Judges: </span>
                                                                    <span className="text-xs text-gray-700">{categoryData.judges.join(', ')}</span>
                                                                </div>

                                                                {/* Criteria Details */}
                                                                <div className="space-y-2">
                                                                    <span className="text-xs text-gray-500">Criteria Breakdown:</span>
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                        {categoryData.criteria.map((criteria: any, idx: number) => (
                                                                            <div key={idx} className="flex items-center justify-between text-xs bg-white p-2 rounded border">
                                                                                <div>
                                                                                    <span className="font-medium text-gray-700">{criteria.name}</span>
                                                                                    <span className="text-gray-500 ml-2">({criteria.percentage}%)</span>
                                                                                </div>
                                                                                <div className="text-right">
                                                                                    <div>
                                                                                        <span className="font-medium text-blue-600">{criteria.weighted_score.toFixed(2)}</span>
                                                                                        <span className="text-gray-500 ml-1">/ {criteria.percentage}</span>
                                                                                    </div>
                                                                                    <div className="text-gray-500">
                                                                                        {criteria.score} by {criteria.judge}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="p-8 text-center text-gray-500">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <h3 className="mt-2 text-sm font-medium text-gray-900">No ranking data available</h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Rankings will appear once judges start scoring contestants.
                                    </p>
                                </div>
                            )}
                            
                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm text-gray-700">
                                                Page {currentPage} of {totalPages}
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                ({filteredRankings.length} total contestants)
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-center space-x-2">
                                            {/* Items per page */}
                                            <select
                                                value={itemsPerPage}
                                                onChange={(e) => {
                                                    setItemsPerPage(Number(e.target.value));
                                                    setCurrentPage(1);
                                                }}
                                                className="text-sm border border-gray-300 rounded px-2 py-1"
                                            >
                                                <option value={5}>5 per page</option>
                                                <option value={10}>10 per page</option>
                                                <option value={20}>20 per page</option>
                                                <option value={50}>50 per page</option>
                                            </select>
                                            
                                            {/* Page navigation */}
                                            <button
                                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                                disabled={currentPage === 1}
                                                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Previous
                                            </button>
                                            
                                            {/* Page numbers */}
                                            <div className="flex items-center space-x-1">
                                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                    let pageNum;
                                                    if (totalPages <= 5) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage <= 3) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage >= totalPages - 2) {
                                                        pageNum = totalPages - 4 + i;
                                                    } else {
                                                        pageNum = currentPage - 2 + i;
                                                    }
                                                    
                                                    return (
                                                        <button
                                                            key={pageNum}
                                                            onClick={() => setCurrentPage(pageNum)}
                                                            className={`px-3 py-1 text-sm border rounded-md ${
                                                                pageNum === currentPage
                                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                                    : 'border-gray-300 hover:bg-gray-100'
                                                            }`}
                                                        >
                                                            {pageNum}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            
                                            <button
                                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                                disabled={currentPage === totalPages}
                                                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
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
