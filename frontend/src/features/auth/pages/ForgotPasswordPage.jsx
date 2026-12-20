import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../../services/authApi";



function ForgotPasswordPage() {

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
        const response = await forgotPassword(email);

        setMessage(response.data);
        } catch (error) {
        setError(
            error.response?.data?.message ||
            "Une erreur est survenue. Veuillez réessayer."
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
                Forgot password?
            </h1>

            <p className="mt-2 text-slate-400">
                Enter your email address and we'll send you a reset link.
            </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

            <div>
                <label className="mb-2 block text-sm text-slate-300">
                Email
                </label>

                <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                placeholder="you@example.com"
                />
            </div>

            {message && (
                <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
                {message}
                </p>
            )}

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
                {loading ? "Sending..." : "Send reset link"}
            </button>

            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
            Remember your password?{" "}
            <Link
                to="/login"
                className="font-medium text-blue-400 hover:text-blue-300"
            >
                Back to login
            </Link>
            </p>

        </div>
        </div>
    );
}

export default ForgotPasswordPage;
