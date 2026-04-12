import React, { useState, useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import { usePage, router } from '@inertiajs/react';

interface Contestant {
    id: number;
    name: string;
    number: number;
    category_id: number;
}

interface Criteria {
    id: number;
    name: string;
    min: number;
    max: number;
    percentage: number;
    category_id: number;
}

interface Score {
    contestant_id: number;
    criteria_id: number;
    value: number;
}

interface Category {
    id: number;
    name: string;
}

interface JudgeCategoryShowProps {
    category: Category;
    contestants: Contestant[];
    criteria: Criteria[];
    scores: Record<string, Score>;
    auth: {
        user: {
            name: string;
            number: number;
            pin: string;
        };
    };
    [key: string]: any;
}

export default function JudgeCategoryShow() {
    const { props } = usePage<JudgeCategoryShowProps>();
    const { category, contestants, criteria, scores, auth } = props;
    
    // Local state for form values
    const [localScores, setLocalScores] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState<Record<number, boolean>>({});
    const [submitMessages, setSubmitMessages] = useState<Record<number, string>>({});

    // Initialize local scores from props
    useEffect(() => {
        const initialScores: Record<string, string> = {};
        Object.keys(scores).forEach(key => {
            initialScores[key] = scores[key].value.toString();
        });
        setLocalScores(initialScores);
    }, [scores]);

    const handleScoreChange = (contestantId: number, criteriaId: number, value: string) => {
        const key = `${contestantId}_${criteriaId}`;
        
        // Update local state immediately
        setLocalScores(prev => ({
            ...prev,
            [key]: value
        }));
        
        // Clear any previous submit message for this contestant when user starts typing
        setSubmitMessages(prev => {
            const newMessages = { ...prev };
            delete newMessages[contestantId];
            return newMessages;
        });
    };

    const handleSubmitContestantScores = (contestantId: number) => {
        setIsSubmitting(prev => ({ ...prev, [contestantId]: true }));
        setSubmitMessages(prev => {
            const newMessages = { ...prev };
            delete newMessages[contestantId];
            return newMessages;
        });

        // Collect scores for this specific contestant
        const scoresToSubmit = criteria.map(criterion => {
            const key = `${contestantId}_${criterion.id}`;
            const value = parseFloat(localScores[key]);
            
            if (!isNaN(value) && value >= 0 && value <= 100) {
                return {
                    contestant_id: contestantId,
                    category_id: category.id,
                    criteria_id: criterion.id,
                    value: value
                };
            }
            return null;
        }).filter(Boolean); // Remove null entries

        if (scoresToSubmit.length === 0) {
            setSubmitMessages(prev => ({
                ...prev,
                [contestantId]: 'No valid scores to submit for this contestant.'
            }));
            setIsSubmitting(prev => ({ ...prev, [contestantId]: false }));
            return;
        }

        // Submit scores for this contestant
        const promises = scoresToSubmit.map(score => 
            fetch('/judge/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
                },
                body: JSON.stringify(score)
            })
            .then(response => response.json())
        );

        Promise.all(promises)
            .then(results => {
                const successCount = results.filter(r => r.success).length;
                const errors = results.filter(r => !r.success);
                
                if (successCount === scoresToSubmit.length) {
                    setSubmitMessages(prev => ({
                        ...prev,
                        [contestantId]: 'All scores saved successfully!'
                    }));
                } else if (successCount > 0) {
                    setSubmitMessages(prev => ({
                        ...prev,
                        [contestantId]: `${successCount} of ${scoresToSubmit.length} scores saved successfully.`
                    }));
                    // Log specific errors for debugging
                    errors.forEach(error => {
                        console.error('Score submission error:', error.message);
                    });
                } else {
                    // All submissions failed
                    const errorMessages = errors.map(e => e.message).join('; ');
                    setSubmitMessages(prev => ({
                        ...prev,
                        [contestantId]: `Error: ${errorMessages}`
                    }));
                }
            })
            .catch(error => {
                console.error('Network error saving scores:', error);
                setSubmitMessages(prev => ({
                    ...prev,
                    [contestantId]: 'Network error. Please check your connection and try again.'
                }));
            })
            .finally(() => {
                setIsSubmitting(prev => ({ ...prev, [contestantId]: false }));
            });
    };

    const getScore = (contestantId: number, criteriaId: number): string => {
        const key = `${contestantId}_${criteriaId}`;
        return localScores[key] || '0';
    };

    const getNumericScore = (contestantId: number, criteriaId: number): number => {
        const key = `${contestantId}_${criteriaId}`;
        return parseFloat(localScores[key]) || 0;
    };

    return (
        <>
            <Head title={`Score ${category.name} - Judge Dashboard`} />
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <header className="bg-white shadow-sm border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            <div className="flex items-center">
                                <a
                                    href="/judge/dashboard"
                                    className="text-blue-600 hover:text-blue-800 mr-4"
                                >
                                    <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                    Back to Dashboard
                                </a>
                                <h1 className="text-2xl font-bold text-gray-900">Score {category.name}</h1>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="text-sm text-gray-600">
                                    Judge #{auth.user.number} - {auth.user.name}
                                </div>
                                <button
                                    onClick={() => router.post('/judge/logout')}
                                    className="text-sm text-red-600 hover:text-red-800"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Category Info */}
                    <div className="bg-white shadow rounded-lg mb-6">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">{category.name}</h2>
                            <p className="text-sm text-gray-600 mt-1">
                                {contestants.length} contestants, {criteria.length} criteria
                            </p>
                        </div>
                    </div>

                    {/* Scoring Table */}
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-medium text-gray-900">Scoring Sheet</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Enter scores from 0-100 for each contestant and criteria
                            </p>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Contestant
                                        </th>
                                        {criteria.map((criterion) => (
                                            <th key={criterion.id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                {criterion.name}
                                                <div className="text-xs text-gray-400 normal-case">
                                                    (0-100)
                                                </div>
                                            </th>
                                        ))}
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Total
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {contestants.map((contestant) => {
                                        const totalScore = criteria.reduce((total, criterion) => {
                                            return total + getNumericScore(contestant.id, criterion.id);
                                        }, 0);

                                        return (
                                            <tr key={contestant.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {contestant.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        #{contestant.number}
                                                    </div>
                                                </td>
                                                {criteria.map((criterion) => (
                                                    <td key={criterion.id} className="px-6 py-4 whitespace-nowrap">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            step="0.1"
                                                            value={getScore(contestant.id, criterion.id)}
                                                            onChange={(e) => handleScoreChange(contestant.id, criterion.id, e.target.value)}
                                                            className="w-20 px-2 py-1 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                            placeholder="0"
                                                        />
                                                    </td>
                                                ))}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {(totalScore / criteria.length).toFixed(1)}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Avg
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col space-y-2">
                                                        <button
                                                            onClick={() => handleSubmitContestantScores(contestant.id)}
                                                            disabled={isSubmitting[contestant.id]}
                                                            className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                        >
                                                            {isSubmitting[contestant.id] ? (
                                                                <>
                                                                    <svg className="animate-spin -ml-1 mr-1 h-3 w-3 text-white inline" fill="none" viewBox="0 0 24 24">
                                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                                    </svg>
                                                                    Saving...
                                                                </>
                                                            ) : 'Submit'}
                                                        </button>
                                                        
                                                        {/* Submit Message for this contestant */}
                                                        {submitMessages[contestant.id] && (
                                                            <div className={`text-xs p-1 rounded ${
                                                                submitMessages[contestant.id].includes('Error') || submitMessages[contestant.id].includes('No valid')
                                                                    ? 'bg-red-50 text-red-800 border border-red-200' 
                                                                    : 'bg-green-50 text-green-800 border border-green-200'
                                                            }`}>
                                                                {submitMessages[contestant.id]}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {contestants.length === 0 && (
                            <div className="text-center py-12">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No contestants</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    No contestants have been assigned to this category yet.
                                </p>
                            </div>
                        )}

                        {criteria.length === 0 && (
                            <div className="text-center py-12">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No criteria</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    No criteria have been defined for this category yet.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Instructions */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-blue-800">Scoring Instructions</h3>
                                <div className="mt-2 text-sm text-blue-700">
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>Enter scores from 0-100 for each contestant and criteria</li>
                                        <li>Click the "Submit" button for each contestant to save their scores</li>
                                        <li>The average score is calculated automatically as you type</li>
                                        <li>You can modify scores at any time before submitting for that contestant</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
