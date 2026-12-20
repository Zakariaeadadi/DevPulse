import { useState } from 'react';
import { changePassword } from '../../../services/authApi';
import { LockKeyhole } from 'lucide-react';

function ChangePassword() {

    const [form, setForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (form.newPassword !== form.confirmPassword) {
            setError('New passwords do not match.');
            return;
        }

        if (form.newPassword.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        try {
            setLoading(true);

            await changePassword({
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            });

            setSuccess('Password changed successfully!');

            setForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to change password.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
                <LockKeyhole className="text-indigo-600" size={22} />

                <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                        Change Password
                    </h2>
                    <p className="text-sm text-slate-500">
                        Update your account password.
                    </p>
                </div>
            </div>

            {error && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </p>
            )}

            {success && (
                <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {success}
                </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

                {[
                    { name: 'currentPassword', label: 'Current Password' },
                    { name: 'newPassword', label: 'New Password' },
                    { name: 'confirmPassword', label: 'Confirm New Password' },
                ].map((field) => (
                    <div key={field.name}>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            {field.label}
                        </label>

                        <input
                            type="password"
                            name={field.name}
                            value={form[field.name]}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                ))}

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                    {loading ? 'Updating...' : 'Update Password'}
                </button>

            </form>
        </div>
    );
}

export default ChangePassword;
