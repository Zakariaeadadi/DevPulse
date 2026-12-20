import { Search, LogOut, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../../features/notifications/components/NotificationBell';

function Navbar({searchQuery, setSearchQuery, isSearchOpen, setIsSearchOpen}) {

    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const location = useLocation();
    const isDashboard = location.pathname === '/dashboard';

    const handleLogout = () => {
      logout();
      navigate('/login', { replace: true });
    };

    const handleSearchToggle = () => {
      if (isSearchOpen) {
        setSearchQuery('');
      }

      setIsSearchOpen(!isSearchOpen);
    };

    return (
      <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-8">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Monitoring Dashboard
          </h2>
          <p className="text-sm text-slate-500">
            Welcome to your workspace
          </p>
        </div>

        <div className="flex items-center gap-5">
          {isDashboard && isSearchOpen && (
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <Search size={17} className="text-slate-400" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search endpoints..."
                autoFocus
                className="w-48 bg-transparent px-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-700"
                  title="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {isDashboard && (
            <button
              type="button"
              onClick={handleSearchToggle}
              title="Search endpoints"
              className="text-slate-500 transition hover:text-blue-600"
            >
              {isSearchOpen ? <X size={20} /> : <Search size={20} />}
            </button>
          )}

          <NotificationBell />

          <button
            onClick={() => navigate('/profile')}
            title="My Profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700 transition hover:bg-blue-200"
          >
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>
    );
}

export default Navbar;
