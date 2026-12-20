import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getCurrentUser, updateUsername, deleteCurrentUser } from "../../../services/authApi";

function ProfilePage() {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();
  const { logout } = useAuth();
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getCurrentUser();
        setUser(response.data);
      } catch (error) {
        setError(
            error.response?.data?.message ||
            "Impossible de charger les informations du profil.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleUpdateUsername = async (e) => {
    e.preventDefault();

    try {
        setUpdating(true);
        setError("");
        setSuccess("");

        const response = await updateUsername(newUsername);

        setUser(response.data);
        setEditing(false);
        setSuccess("Username updated successfully!");
    } catch (error) {
        setError(
        error.response?.data?.message ||
        "Failed to update username."
        );
    } finally {
        setUpdating(false);
    }
    };

  const handleDeleteAccount = async () => {

    const confirmed = window.confirm("Are you sure you want to delete your account? This action cannot be undone.");

    if (!confirmed) return;

    try {
        setDeleting(true);

        await deleteCurrentUser();

        logout();
        navigate("/login", { replace: true });
    } catch (error) {
        console.error("Error deleting account:", error);
        setError(
            error.response?.data?.message ||
            "Failed to delete your account. Please try again."
        );
        setDeleting(false);
    }
    };

  if (loading) {
    return <p className="text-slate-500">Loading profile...</p>;
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        My Profile
      </h1>

      <p className="mb-8 text-slate-500">
        Manage your account information.
      </p>

      {success && (
        <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
        </p>
        )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
            {user.username?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {user.username}
            </h2>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <hr className="mb-6 border-slate-200" />

        <div className="space-y-5">
          <div>
            <p className="text-sm text-slate-500">Username</p>

            {editing ? (
                <form onSubmit={handleUpdateUsername} className="mt-2 flex gap-2">
                <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    minLength={3}
                    maxLength={20}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />

                <button
                    type="submit"
                    disabled={updating}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {updating ? "Saving..." : "Save"}
                </button>

                <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-lg border border-slate-300 px-4 py-2"
                >
                    Cancel
                </button>
                </form>
            ) : (
                <div className="flex items-center justify-between">
                <p className="font-medium text-slate-800">{user.username}</p>

                <button
                    onClick={() => {
                    setNewUsername(user.username);
                    setEditing(true);
                    setError("");
                    setSuccess("");
                    }}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                    Edit
                </button>
                </div>
            )}
            </div>

          <div>
            <p className="text-sm text-slate-500">Email address</p>
            <p className="font-medium text-slate-800">{user.email}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Account created</p>
            <p className="font-medium text-slate-800">
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="mb-2 text-lg font-semibold text-red-600">
                Danger Zone
            </h3>

            <p className="mb-4 text-sm text-slate-500">
                Deleting your account will permanently remove your data.
            </p>

            <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
            >
                {deleting ? "Deleting..." : "Delete My Account"}
            </button>
            </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
