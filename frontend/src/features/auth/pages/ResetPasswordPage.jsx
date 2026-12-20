import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../../../services/authApi";



function ResetPasswordPage() {

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (password !== confirmPassword) {
        setError("Les mots de passe ne correspondent pas.");
        return;
        }

        setLoading(true);

        try {
        const response = await resetPassword(token, password);
        setMessage(response.data);
        } catch (error) {
        setError(
            error.response?.data?.message ||
            "Lien invalide ou expiré. Veuillez demander un nouveau lien."
        );
        } finally {
        setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

            <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white">
                Reset password
            </h1>

            <p className="mt-2 text-slate-400">
                Choose a new password for your DevPulse account.
            </p>
            </div>

            {!token ? (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                Invalid reset link. Please request a new one.
            </p>
            ) : message ? (
            <div className="space-y-5">
                <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
                {message}
                </p>

                <Link
                to="/login"
                className="block w-full rounded-lg bg-blue-600 py-3 text-center font-semibold text-white transition hover:bg-blue-500"
                >
                Back to login
                </Link>
            </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                <label className="mb-2 block text-sm text-slate-300">
                    New password
                </label>

                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                    placeholder="Enter new password"
                />
                </div>

                <div>
                <label className="mb-2 block text-sm text-slate-300">
                    Confirm password
                </label>

                <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                    placeholder="Confirm new password"
                />
                </div>

                {error && (
                <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                </p>
                )}

                <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                {loading ? "Resetting..." : "Reset password"}
                </button>

            </form>
            )}

            {!message && (
            <p className="mt-6 text-center text-sm text-slate-400">
                Remember your password?{" "}
                <Link
                to="/login"
                className="font-medium text-blue-400 hover:text-blue-300"
                >
                Back to login
                </Link>
            </p>
            )}

        </div>
        </div>
    );
}

export default ResetPasswordPage;
