import { type SharedData } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [judgePin, setJudgePin] = useState('');
    const [loading, setLoading] = useState(false);
    const [loginType, setLoginType] = useState<'admin' | 'judge'>('admin');

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        router.post('/login', {
            email: adminEmail,
            password: adminPassword
        });
    };

    const handleJudgeLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        router.post('/login', {
            email: judgePin,
            password: judgePin
        });
    };

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
                    <div className="max-w-md w-full">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-slate-800 mb-4">Login</h2>
                            <p className="text-slate-600">
                                Select your user type to continue
                            </p>
                        </div>

                        {/* Login Type Toggle */}
                        <div className="mb-8">
                            <div className="inline-flex bg-slate-200 rounded-lg p-1 w-full">
                                <button
                                    onClick={() => setLoginType('admin')}
                                    className={`flex-1 px-6 py-3 rounded-md transition-colors ${
                                        loginType === 'admin' 
                                            ? 'bg-slate-600 text-white shadow-sm' 
                                            : 'text-slate-600 hover:bg-slate-300'
                                    }`}
                                >
                                    Admin Login
                                </button>
                                <button
                                    onClick={() => setLoginType('judge')}
                                    className={`flex-1 px-6 py-3 rounded-md transition-colors ${
                                        loginType === 'judge' 
                                            ? 'bg-slate-600 text-white shadow-sm' 
                                            : 'text-slate-600 hover:bg-slate-300'
                                    }`}
                                >
                                    Judge Login
                                </button>
                            </div>
                        </div>

                        {/* Admin Login Form */}
                        {loginType === 'admin' && (
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="admin-email-right" className="block text-sm font-medium text-slate-700 mb-2">
                                        Email Address
                                    </label>
                                    <input
                                        id="admin-email-right"
                                        type="email"
                                        value={adminEmail}
                                        onChange={(e) => setAdminEmail(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                        placeholder="Enter your email"
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="admin-password-right" className="block text-sm font-medium text-slate-700 mb-2">
                                        Password
                                    </label>
                                    <input
                                        id="admin-password-right"
                                        type="password"
                                        value={adminPassword}
                                        onChange={(e) => setAdminPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                        placeholder="Enter your password"
                                        required
                                    />
                                </div>
                                <button
                                    onClick={handleAdminLogin}
                                    disabled={loading}
                                    className="w-full bg-slate-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                >
                                    {loading ? 'SIGNING IN...' : 'SIGN IN AS ADMIN'}
                                </button>
                            </div>
                        )}

                        {/* Judge Login Form */}
                        {loginType === 'judge' && (
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="judge-pin-right" className="block text-sm font-medium text-slate-700 mb-2">
                                        Judge PIN
                                    </label>
                                    <input
                                        id="judge-pin-right"
                                        type="text"
                                        value={judgePin}
                                        onChange={(e) => setJudgePin(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent text-center text-lg font-mono"
                                        placeholder="Enter 4-digit PIN"
                                        maxLength={4}
                                        pattern="[0-9]{4}"
                                        required
                                    />
                                </div>
                                <button
                                    onClick={handleJudgeLogin}
                                    disabled={loading}
                                    className="w-full bg-slate-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                >
                                    {loading ? 'SIGNING IN...' : 'SIGN IN AS JUDGE'}
                                </button>
                            </div>
                        )}
                    </div>
            </div>
        </>
    );
}

