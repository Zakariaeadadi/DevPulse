import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { resendVerificationEmail } from "../../../services/authApi";


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, '');


function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const successMessage = location.state?.message;

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState(false);
  const [showResend, setShowResend] = useState(false);

  useEffect(() => {
    if (successMessage) {
      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }

    if (new URLSearchParams(location.search).get('googleError') === 'true') {
      setError('La connexion Google a échoué. Veuillez réessayer.');
    }
  }, [successMessage, navigate, location.pathname, location.search]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({ ...formData, [name]: value });

    if (name === "email") {
      setResendMessage("");
      setResendError(false);
      setShowResend(false);
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResendMessage("");
    setShowResend(false);

    try {
      await login(formData);
      navigate("/dashboard");
    } catch (error) {
      if (error.response?.status === 403) {
        setError(
          "Veuillez vérifier votre adresse email avant de vous connecter."
        );
        setShowResend(true);
      } else if (error.response?.status === 401) {
        setError("Email ou mot de passe incorrect.");
      } else {
        setError("Une erreur est survenue. Veuillez réessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    setResendLoading(true);
    setResendMessage("");
    setResendError(false);

    try {
      await resendVerificationEmail(formData.email);

      setResendMessage(
        "Un nouvel email de vérification a été envoyé."
      );
    } catch (error) {
      setResendError(true);
      setResendMessage(
        error.response?.data?.message ||
          "Impossible d'envoyer l'email. Veuillez réessayer."
      );
    } finally {
      setResendLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${BACKEND_URL}/oauth2/authorization/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

        {successMessage && (
          <p className="mb-4 text-sm text-green-400">
            {successMessage}
          </p>
        )}

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">
            Welcome back
          </h1>

          <p className="mt-2 text-slate-400">
            Start monitoring your APIs with DevPulse.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              placeholder="Enter your password"
            />
          </div>


          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {showResend && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleResendEmail}
                disabled={resendLoading || !formData.email.trim()}
                className="text-sm font-medium text-blue-400 hover:text-blue-300 disabled:opacity-50"
              >
                {resendLoading
                  ? "Sending..."
                  : "Resend verification email"}
              </button>

              {resendMessage && (
                <p
                  className={`text-sm ${
                    resendError ? "text-red-400" : "text-green-400"
                  }`}
                >
                  {resendMessage}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || resendLoading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

        </form>

        <div className="mt-5">
          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-900 px-3 text-sm text-slate-400">
                Or continue with
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 font-semibold text-white transition hover:bg-slate-700"
          >
            Continue with Google
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-blue-400 hover:text-blue-300"
          >
            Create an account
          </Link>
        </p>

      </div>
    </div>
  );
}

export default LoginPage;