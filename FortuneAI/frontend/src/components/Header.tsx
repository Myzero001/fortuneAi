import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, User, History } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleLoginButton } from './GoogleLoginButton';

const HamburgerIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const Header: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu
  const [userMenuOpen, setUserMenuOpen] = useState(false); // desktop user dropdown

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMenuOpen(false);
    try {
      await logout();
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const navLinkClass = 'text-gray-700 hover:text-primary transition font-medium';

  return (
    <header className="bg-white shadow-md sticky top-0 z-20">
      <div className="relative max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="text-xl sm:text-2xl font-bold text-primary hover:text-secondary transition"
        >
          🔮 Fortune AI
        </Link>

        {/* Desktop nav — centered */}
        <nav className="hidden md:flex items-center gap-6 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Link to="/" className={navLinkClass}>
            Home
          </Link>
          {user && (
            <Link to="/history" className={`${navLinkClass} flex items-center gap-2`}>
              <History size={18} />
              History
            </Link>
          )}
        </nav>

        {/* Desktop auth — right */}
        <div className="hidden md:flex items-center">
          {loading ? (
            <div className="h-10 w-28 rounded-lg bg-gray-100 animate-pulse" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-secondary transition max-w-[12rem]"
              >
                <User size={18} className="shrink-0" />
                <span className="truncate">{user.displayName || user.email || 'User'}</span>
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg p-2 z-10">
                  {user.email && (
                    <p className="px-4 py-2 text-sm text-gray-500 truncate border-b border-gray-100 mb-1">
                      {user.email}
                    </p>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded transition"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <GoogleLoginButton />
          )}
        </div>

        {/* Mobile menu toggle */}
        {!loading && (
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="md:hidden p-2 -mr-2 text-gray-700 hover:text-primary transition"
          >
            {menuOpen ? <CloseIcon /> : <HamburgerIcon />}
          </button>
        )}
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && !loading && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
          >
            Home
          </Link>
          {user && (
            <Link
              to="/history"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              <History size={18} />
              History
            </Link>
          )}

          <div className="pt-2 border-t border-gray-100 mt-2">
            {user ? (
              <>
                {user.email && (
                  <p className="px-3 py-1 text-sm text-gray-500 truncate">{user.email}</p>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <GoogleLoginButton className="w-full justify-center" />
            )}
          </div>
        </div>
      )}
    </header>
  );
};
