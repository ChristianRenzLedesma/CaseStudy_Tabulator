import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';
import { useState } from 'react';

interface Score {
    id: number;
    contestant_name: string;
    category_name: string;
    judge_name: string;
    value: number;
    created_at: string;
}

interface ContestantScore {
    contestant_name: string;
    status: string;
    total_score: number;
    scores: Score[];
}

interface CategorySummary {
    name: string;
    criteria_count: number;
    total_scores: number;
    average_score: number;
    max_score: number;
    min_score: number;
    has_scores: boolean;
}

interface ScoreSummary {
    total_scores_given: number;
    average_score: number;
    highest_score: number;
    lowest_score: number;
    overall_average: number;
    recent_scores: any[];
}

interface ReportsIndexProps {
    contestantScores: ContestantScore[];
    categorySummaries: CategorySummary[];
    scoreSummary: ScoreSummary;
    totalContestants: number;
    activeContestants: number;
    eliminatedContestants: number;
    disqualifiedContestants: number;
    totalScores: number;
    averageScore: number;
}

export default function ReportsIndex() {
    const { props } = usePage<any>();
    const { auth } = props as { auth: { user: { name: string } } };
    const { contestantScores, categorySummaries, scoreSummary, totalContestants, activeContestants, eliminatedContestants, disqualifiedContestants, totalScores, averageScore } = props as ReportsIndexProps;
    const [selectedTab, setSelectedTab] = useState<'overview' | 'contestants' | 'categories'>('overview');

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'eliminated':
                return 'text-red-600 bg-red-100';
            case 'disqualified':
                return 'text-orange-600 bg-orange-100';
            default:
                return 'text-green-600 bg-green-100';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'eliminated':
                return 'Eliminated';
            case 'disqualified':
                return 'Disqualified';
            default:
                return 'Active';
        }
    };

    return (
        <>
            <Head title="Reports" />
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
                                className="bg-slate-700 text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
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
                                    <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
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
                                            <span className="ml-2 text-sm font-medium text-gray-900">Reports</span>
                                        </div>
                                    </li>
                                </ol>
                            </nav>
                        </div>
                    </div>

                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-auto">
                        {/* Tabs */}
                        <div className="border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8">
                                <button
                                    onClick={() => setSelectedTab('overview')}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                        selectedTab === 'overview'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    Overview
                                </button>
                                <button
                                    onClick={() => setSelectedTab('contestants')}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                        selectedTab === 'contestants'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    Contestants
                                </button>
                                <button
                                    onClick={() => setSelectedTab('categories')}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                        selectedTab === 'categories'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    Categories
                                </button>
                            </nav>
                        </div>

                        {/* Tab Content */}
                        {selectedTab === 'overview' && (
                            <div className="py-6">
                                {/* Stats Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                    <div className="bg-white overflow-hidden shadow rounded-lg">
                                        <div className="p-5">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="ml-5 w-0 flex-1">
                                                    <dl>
                                                        <dt className="text-sm font-medium text-gray-500 truncate">Total Contestants</dt>
                                                        <dd className="text-lg font-medium text-gray-900">{totalContestants}</dd>
                                                    </dl>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white overflow-hidden shadow rounded-lg">
                                        <div className="p-5">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="ml-5 w-0 flex-1">
                                                    <dl>
                                                        <dt className="text-sm font-medium text-gray-500 truncate">Active Contestants</dt>
                                                        <dd className="text-lg font-medium text-gray-900">{activeContestants}</dd>
                                                    </dl>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white overflow-hidden shadow rounded-lg">
                                        <div className="p-5">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="ml-5 w-0 flex-1">
                                                    <dl>
                                                        <dt className="text-sm font-medium text-gray-500 truncate">Eliminated</dt>
                                                        <dd className="text-lg font-medium text-gray-900">{eliminatedContestants}</dd>
                                                    </dl>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white overflow-hidden shadow rounded-lg">
                                        <div className="p-5">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <div className="w-8 h-8 bg-orange-500 rounded-md flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="ml-5 w-0 flex-1">
                                                    <dl>
                                                        <dt className="text-sm font-medium text-gray-500 truncate">Disqualified</dt>
                                                        <dd className="text-lg font-medium text-gray-900">{disqualifiedContestants}</dd>
                                                    </dl>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Score Summary */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="bg-white shadow rounded-lg">
                                        <div className="px-6 py-4 border-b border-gray-200">
                                            <h3 className="text-lg font-medium text-gray-900">Score Summary</h3>
                                        </div>
                                        <div className="p-6">
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-gray-500">Total Scores Given</span>
                                                    <span className="text-lg font-bold text-gray-900">{scoreSummary.total_scores_given}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-gray-500">Overall Average</span>
                                                    <span className="text-lg font-bold text-blue-600">{scoreSummary.overall_average ? scoreSummary.overall_average.toFixed(2) : '0.00'}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-gray-500">Highest Score</span>
                                                    <span className="text-lg font-bold text-green-600">{scoreSummary.highest_score || '0'}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-gray-500">Lowest Score</span>
                                                    <span className="text-lg font-bold text-red-600">{scoreSummary.lowest_score || '0'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white shadow rounded-lg">
                                        <div className="px-6 py-4 border-b border-gray-200">
                                            <h3 className="text-lg font-medium text-gray-900">Top Contestants</h3>
                                        </div>
                                        <div className="p-6">
                                            <div className="space-y-3">
                                                {contestantScores.slice(0, 5).map((contestant, index) => (
                                                    <div key={contestant.contestant_name} className="flex items-center justify-between">
                                                        <div className="flex items-center space-x-3">
                                                            <div className="flex-shrink-0">
                                                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                                    <span className="text-blue-600 text-sm font-medium">{index + 1}</span>
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-gray-900">{contestant.contestant_name}</p>
                                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contestant.status)}`}>
                                                                    {getStatusText(contestant.status)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-lg font-bold text-gray-900">{contestant.total_score}</span>
                                                            <p className="text-xs text-gray-500">points</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Recent Scores */}
                                <div className="bg-white shadow rounded-lg">
                                    <div className="px-6 py-4 border-b border-gray-200">
                                        <h3 className="text-lg font-medium text-gray-900">Recent Scores</h3>
                                    </div>
                                    <div className="p-6">
                                        {scoreSummary.recent_scores && scoreSummary.recent_scores.length > 0 ? (
                                            <div className="space-y-3">
                                                {scoreSummary.recent_scores.map((score, index) => (
                                                    <div key={score.id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
                        )}

                        {selectedTab === 'contestants' && (
                            <div className="py-6">
                                <div className="bg-white shadow rounded-lg">
                                    <div className="px-6 py-4 border-b border-gray-200">
                                        <h3 className="text-lg font-medium text-gray-900">Contestant Scores</h3>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contestant</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Score</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Scores Given</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {contestantScores.map((contestant) => (
                                                    <tr key={contestant.contestant_name}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            {contestant.contestant_name}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contestant.status)}`}>
                                                                {getStatusText(contestant.status)}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            <span className="text-lg font-bold text-blue-600">{contestant.total_score}</span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {contestant.scores.length}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'categories' && (
                            <div className="py-6">
                                <div className="bg-white shadow rounded-lg">
                                    <div className="px-6 py-4 border-b border-gray-200">
                                        <h3 className="text-lg font-medium text-gray-900">Category Performance</h3>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Criteria</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Scores</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Score</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Max Score</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min Score</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {categorySummaries.map((category) => (
                                                    <tr key={category.name}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            {category.name}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                {category.criteria_count}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {category.has_scores ? category.total_scores : (
                                                                <span className="text-gray-400 italic">No scores yet</span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {category.has_scores ? (
                                                                <span className="text-lg font-bold text-blue-600">{category.average_score.toFixed(2)}</span>
                                                            ) : (
                                                                <span className="text-gray-400 italic">-</span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {category.has_scores ? (
                                                                <span className="text-green-600 font-medium">{category.max_score}</span>
                                                            ) : (
                                                                <span className="text-gray-400 italic">-</span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {category.has_scores ? (
                                                                <span className="text-red-600 font-medium">{category.min_score}</span>
                                                            ) : (
                                                                <span className="text-gray-400 italic">-</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    );
}
