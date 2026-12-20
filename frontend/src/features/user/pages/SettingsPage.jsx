import { useEffect, useState } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';

import { getCurrentUser } from '../../../services/authApi';
import ChangePassword from '../components/ChangePassword';

function SettingsPage() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await getCurrentUser();
                setUser(response.data);
            } catch (err) {
                setError('Unable to load account settings.');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    if (loading) {
        return <p className="text-slate-500">Loading settings...</p>;
    }

    if (error || !user) {
        return <p className="text-red-500">{error || 'User not found.'}</p>;
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Settings
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Manage your account security and preferences.
                </p>
            </div>

            {/* Security */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="mb-5 flex items-center gap-3">
                    <ShieldCheck className="text-indigo-600" size={22} />

                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Security
                        </h2>

                        <p className="text-sm text-slate-500">
                            Manage your account password.
                        </p>
                    </div>
                </div>

                {user.hasPassword ? (
                    <ChangePassword />
                ) : (
                    <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">

                        <div className="flex items-center gap-2 text-blue-700">
                            <LockKeyhole size={18} />

                            <h3 className="font-semibold">
                                Google Account
                            </h3>
                        </div>

                        <p className="mt-2 text-sm text-blue-700">
                            You signed in using Google and do not have a local password.
                            You can create one using the password reset process.
                        </p>

                        <button
                            onClick={() => window.location.href = '/forgot-password'}
                            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Set a Password
                        </button>

                    </div>
                )}

            </div>

        </div>
    );
}

export default SettingsPage;
