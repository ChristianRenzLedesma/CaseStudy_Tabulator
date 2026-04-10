import { type SharedData } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [judgePin, setJudgePin] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        router.post('/admin/login', {
            email: adminEmail,
            password: adminPassword
        });
    };

    const handleJudgeLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        router.post('/judge/login', {
            pin: judgePin
        });
    };

    return (
        <>
            <Head title="Login">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>
            <div className="flex min-h-screen flex-col items-center bg-[#FDFDFC] p-6 text-[#1b1b18] lg:justify-center lg:p-8 dark:bg-[#0a0a0a]">
                <div className="flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
                    <main className="flex w-full max-w-4xl flex-col lg:flex-row gap-8">
                        {/* Admin Login Form */}
                        <div className="flex-1 rounded-lg bg-white p-8 text-[13px] leading-[20px] shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:p-12 dark:bg-[#161615] dark:text-[#EDEDEC] dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]">
                            <div className="text-center mb-8">
                                <h1 className="text-2xl font-bold mb-2">Admin Login</h1>
                                <p className="text-[#706f6c] dark:text-[#A1A09A]">Enter your credentials to access admin panel</p>
                            </div>
                            
                            <form onSubmit={handleAdminLogin} className="space-y-6">
                                <div>
                                    <label htmlFor="admin-email" className="block text-sm font-medium mb-2">
                                        Email Address
                                    </label>
                                    <input
                                        id="admin-email"
                                        type="email"
                                        value={adminEmail}
                                        onChange={(e) => setAdminEmail(e.target.value)}
                                        className="w-full px-4 py-3 border border-[#e3e3e0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f53003] focus:border-transparent dark:border-[#3E3E3A] dark:bg-[#1a1a1a]"
                                        placeholder="admin@example.com"
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label htmlFor="admin-password" className="block text-sm font-medium mb-2">
                                        Password
                                    </label>
                                    <input
                                        id="admin-password"
                                        type="password"
                                        value={adminPassword}
                                        onChange={(e) => setAdminPassword(e.target.value)}
                                        className="w-full px-4 py-3 border border-[#e3e3e0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f53003] focus:border-transparent dark:border-[#3E3E3A] dark:bg-[#1a1a1a]"
                                        placeholder="Enter your password"
                                        required
                                    />
                                </div>
                                
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#f53003] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#e02a02] transition-colors disabled:opacity-50 disabled:cursor-not-allowed dark:bg-[#FF4433] dark:hover:bg-[#e02a02]"
                                >
                                    {loading ? 'Signing in...' : 'Sign In as Admin'}
                                </button>
                            </form>
                        </div>

                        {/* Judge Login Form */}
                        <div className="flex-1 rounded-lg bg-white p-8 text-[13px] leading-[20px] shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:p-12 dark:bg-[#161615] dark:text-[#EDEDEC] dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]">
                            <div className="text-center mb-8">
                                <h1 className="text-2xl font-bold mb-2">Judge Login</h1>
                                <p className="text-[#706f6c] dark:text-[#A1A09A]">Enter your PIN to access judge panel</p>
                            </div>
                            
                            <form onSubmit={handleJudgeLogin} className="space-y-6">
                                <div>
                                    <label htmlFor="judge-pin" className="block text-sm font-medium mb-2">
                                        Judge PIN
                                    </label>
                                    <input
                                        id="judge-pin"
                                        type="text"
                                        value={judgePin}
                                        onChange={(e) => setJudgePin(e.target.value)}
                                        className="w-full px-4 py-3 border border-[#e3e3e0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f53003] focus:border-transparent dark:border-[#3E3E3A] dark:bg-[#1a1a1a] text-center text-lg font-mono"
                                        placeholder="Enter 4-digit PIN"
                                        maxLength={4}
                                        pattern="[0-9]{4}"
                                        required
                                    />
                                </div>
                                
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#f53003] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#e02a02] transition-colors disabled:opacity-50 disabled:cursor-not-allowed dark:bg-[#FF4433] dark:hover:bg-[#e02a02]"
                                >
                                    {loading ? 'Signing in...' : 'Sign In as Judge'}
                                </button>
                            </form>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
