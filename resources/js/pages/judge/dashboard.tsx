import React from 'react';
import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';
import { useState } from 'react';

interface Category {
    id: number;
    name: string;
    contestant_count: number;
    total_criteria: number;
    scores_given: number;
    total_possible_scores: number;
    completion_percentage: number;
    last_scored_at: string | null;
    created_at: string;
    criteria_breakdown: Array<{
        criteria_name: string;
        criteria_percentage: number;
        score_value: number;
        contestants_scored: number;
        average_score: number;
        last_scored_at: string;
    }>;
}

interface RecentScore {
    id: number;
    contestant_id: number;
    category_id: number;
    criteria_id: number;
    judge_id: number;
    value: number;
    created_at: string;
    contestant_name: string;
    category_name: string;
}

interface JudgeDashboardProps {
    categories: Category[];
    totalContestants: number;
    totalCategories: number;
    totalPossibleScores: number;
    totalScoresGiven: number;
    overallCompletion: number;
    recentScores: RecentScore[];
    allJudges: Array<{
        id: number;
        name: string;
        pin: string;
        total_scores_given: number;
        average_score: number;
        last_scored_at: string | null;
    }>;
    rankings: Array<{
        id: number;
        name: string;
        status: string;
        total_score: number;
        total_raw_scores: number;
        scores_count: number;
    }>;
    auth: {
        user: {
            name: string;
            number: number;
            pin: string;
        };
    };
    [key: string]: any;
}

export default function JudgeDashboard() {
    const { props } = usePage<JudgeDashboardProps>();
    const { categories, totalContestants, totalCategories, totalPossibleScores, totalScoresGiven, overallCompletion, recentScores, allJudges, rankings, auth } = props;
    const [success, setSuccess] = useState<string | null>(null);

    // Handle success messages from redirects
    React.useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const successMessage = urlParams.get('success');
        if (successMessage) {
            setSuccess(successMessage);
            // Remove the parameter from URL
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, []);

    return (
        <>
            <Head title="Judge Dashboard" />
            <div className="min-h-screen bg-gray-50 flex">
                {/* Sidebar */}
                <aside className="w-64 bg-slate-800 shadow-lg">
                    <div className="flex items-center h-16 px-6 bg-slate-900">
                        <h1 className="text-xl font-bold text-white">Tabulator Judge</h1>
                    </div>
                    <nav className="mt-6 px-3">
                        <div className="space-y-1">
                            <a
                                href="/judge/dashboard"
                                className="bg-slate-700 text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                                Dashboard
                            </a>
                            <a
                                href="/judge/categories"
                                className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-4 py-2 text-sm font-medium rounded-md"
                            >
                                <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                Categories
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
                                    <h2 className="text-2xl font-bold text-gray-900">Judge Dashboard</h2>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm text-gray-600">
                                        {new Date().toLocaleDateString()}
                                    </span>
                                    {/* User Info */}
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                                                <span className="text-white text-sm font-medium">
                                                    {auth?.user?.name?.charAt(0) || 'J'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-3 flex items-center space-x-2">
                                            <p className="text-sm font-medium text-gray-900">
                                                Judge #{auth?.user?.number} - {auth?.user?.name}
                                            </p>
                                            <button
                                                onClick={() => router.post('/logout')}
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
                                            Judge Dashboard
                                        </span>
                                    </li>
                                </ol>
                            </nav>
                        </div>
                    </div>

                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-auto">
                    {/* Success Message */}
                    {success && (
                        <div className="mb-6">
                            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 0l-2 2a1 1 0 001.414 1.414L9 11.414l2.293 2.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-green-800">
                                            {success}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Categories</h3>
                                    <p className="text-2xl font-bold text-blue-600">{totalCategories}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Total Contestants</h3>
                                    <p className="text-2xl font-bold text-green-600">{totalContestants}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Scores Given</h3>
                                    <p className="text-2xl font-bold text-purple-600">{totalScoresGiven}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-orange-100 rounded-lg p-3">
                                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-gray-900">Progress</h3>
                                    <p className="text-2xl font-bold text-orange-600">{overallCompletion}%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Judges Breakdown */}
                    <div className="mb-8">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">All Judges Overview</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {allJudges.map((judge) => (
                                <div key={judge.id} className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-medium text-gray-900">{judge.name}</h3>
                                            <div className="flex items-center space-x-2">
                                                <span className="text-sm font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded">PIN: {judge.pin}</span>
                                                {judge.id === auth.user.number && (
                                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">You</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm text-gray-500">Total Scores</div>
                                            <div className="text-2xl font-bold text-blue-600">{judge.total_scores_given}</div>
                                        </div>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div className="text-center">
                                            <div className="text-sm text-gray-500">Average Score</div>
                                            <div className="text-lg font-medium text-gray-900">{judge.average_score?.toFixed(1) || '0.0'}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-sm text-gray-500">Last Activity</div>
                                            <div className="text-sm text-gray-900">
                                                {judge.last_scored_at ? new Date(judge.last_scored_at).toLocaleDateString() : 'No activity'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Current Rankings */}
                    <div className="mb-8">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Current Rankings</h2>
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <p className="text-sm text-gray-500">Weighted scores based on criteria percentages (300 points = 100%)</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Rank
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Contestant
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Weighted Score
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Raw Score
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Scores Given
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {rankings.map((ranking, index) => (
                                            <tr key={ranking.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                                                            index === 0 ? 'bg-yellow-100 text-yellow-800' :
                                                            index === 1 ? 'bg-gray-100 text-gray-800' :
                                                            index === 2 ? 'bg-orange-100 text-orange-800' :
                                                            'bg-blue-100 text-blue-800'
                                                        }`}>
                                                            {index + 1}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{ranking.name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-blue-600">{ranking.total_score.toFixed(2)}</div>
                                                    <div className="text-xs text-gray-500">/ 300</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{ranking.total_raw_scores}</div>
                                                    <div className="text-xs text-gray-500">{ranking.scores_count} scores</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{ranking.scores_count}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        ranking.status === 'active' ? 'bg-green-100 text-green-800' :
                                                        ranking.status === 'eliminated' ? 'bg-red-100 text-red-800' :
                                                        ranking.status === 'disqualified' ? 'bg-red-100 text-red-800' :
                                                        'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {ranking.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {rankings.length === 0 && (
                                    <div className="text-center py-12">
                                        <p className="text-gray-500">No rankings available yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Categories Grid */}
                    <div className="mb-8">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Competition Categories</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {categories.map((category) => (
                                <div key={category.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
                                    <div className="p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-medium text-gray-900">{category.name}</h3>
                                            <div className="flex-shrink-0">
                                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Contestants:</span>
                                                <span className="font-medium text-gray-900">{category.contestant_count}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Criteria:</span>
                                                <span className="font-medium text-gray-900">{category.total_criteria}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Progress:</span>
                                                <span className="font-medium text-gray-900">{category.completion_percentage}%</span>
                                            </div>
                                            {/* Progress Bar */}
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                                    style={{ width: `${category.completion_percentage}%` }}
                                                />
                                            </div>
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>{category.scores_given} scored</span>
                                                <span>{category.total_possible_scores - category.scores_given} remaining</span>
                                            </div>
                                            {category.last_scored_at && (
                                                <div className="text-xs text-gray-500">
                                                    Last scored: {new Date(category.last_scored_at).toLocaleDateString()}
                                                </div>
                                            )}
                                        </div>

                                        {/* Criteria Breakdown */}
                                        {category.criteria_breakdown && category.criteria_breakdown.length > 0 && (
                                            <div className="mt-4 border-t pt-4">
                                                <h4 className="text-sm font-medium text-gray-700 mb-3">Criteria Breakdown:</h4>
                                                <div className="space-y-2">
                                                    {category.criteria_breakdown.map((criteria, index) => (
                                                        <div key={index} className="bg-gray-50 rounded-lg p-3">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <div>
                                                                    <span className="font-medium text-gray-900">{criteria.criteria_name}</span>
                                                                    <span className="text-gray-500 ml-2">({criteria.criteria_percentage}%)</span>
                                                                </div>
                                                                <div className="text-right">
                                                                    <div className="text-sm">
                                                                        <span className="font-medium text-blue-600">{criteria.average_score?.toFixed(1) || '0.0'}</span>
                                                                        <span className="text-gray-500 ml-1">avg score</span>
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        {criteria.contestants_scored} of {category.contestant_count} contestants
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex justify-between text-xs text-gray-500">
                                                                <span>Last scored: {new Date(criteria.last_scored_at).toLocaleDateString()}</span>
                                                                <span>Progress: {Math.round((criteria.contestants_scored / category.contestant_count) * 100)}%</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-4">
                                            <a
                                                href={`/judge/categories/${category.id}`}
                                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                            >
                                                Score Contestants
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {categories.length === 0 && (
                            <div className="text-center py-12">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No categories available</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Categories will appear here once they are created by administrators.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Recent Scores */}
                    <div className="mb-8">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Your Recent Scores</h2>
                        <div className="bg-white shadow rounded-lg">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-md font-medium text-gray-900">Latest Scoring Activity</h3>
                            </div>
                            <div className="p-6">
                                {recentScores.length > 0 ? (
                                    <div className="space-y-3">
                                        {recentScores.map((score) => (
                                            <div key={score.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{score.contestant_name}</p>
                                                    <p className="text-xs text-gray-500">{score.category_name}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-lg font-bold text-blue-600">{score.value}</span>
                                                    <p className="text-xs text-gray-500">{new Date(score.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No scores yet</h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Start scoring contestants to see your activity here.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    </main>
                </div>
            </div>
        </>
    );
}
