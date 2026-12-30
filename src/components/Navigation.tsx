import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { ChevronDown, LogOut, Menu, X, Zap } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';

export default function Navigation() {
  const { user, userData, daysRemaining, isTrialActive, daysRemainingInTrial, premiumStatus, isPremium } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    setShowUserMenu(false);
    setShowMobileMenu(false);
    navigate('/');
  };

  const closeMenus = () => {
    setShowUserMenu(false);
    setShowMobileMenu(false);
  };

  const linkClass = 'text-sm font-medium text-zinc-400 transition-colors hover:text-white';

  return (
    <nav aria-label="Main" className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-8">
          <Link to="/" onClick={closeMenus} className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-200 text-sm font-extrabold text-black">V</span>
            <span className="text-lg font-bold tracking-tight text-white">
              Video to Text<span className="text-amber-500">.</span>
            </span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <Link to="/pricing" className={linkClass}>PANKAKA plans</Link>
            {user && <Link to="/dashboard" className={linkClass}>Dashboard</Link>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              {isTrialActive ? (
                <span className="hidden items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 sm:flex">
                  <Zap className="h-3 w-3" aria-hidden="true" /> Trial · {daysRemainingInTrial}d left
                </span>
              ) : isPremium ? (
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400 sm:flex">
                  <Zap className="h-3 w-3" aria-hidden="true" />
                  {premiumStatus === 'CANCELING' ? 'PANKAKA · ending' : 'PANKAKA'} · {userData?.isLifetime ? 'forever' : `${daysRemaining}d`}
                </span>
              ) : (
                <Link to="/pricing" className="hidden rounded-full bg-amber-400 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-black transition-colors hover:bg-amber-300 sm:inline-block">
                  Unlock PANKAKA
                </Link>
              )}

              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={showUserMenu}
                  onClick={() => setShowUserMenu((v) => !v)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-xs font-bold text-black">
                    {user.email?.[0]?.toUpperCase() ?? '?'}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>

                {showUserMenu && (
                  <div role="menu" className="absolute end-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#0C0C0E] shadow-2xl">
                    <div className="border-b border-white/10 px-4 py-3">
                      <p className="text-xs text-zinc-500">Signed in as</p>
                      <p className="truncate text-sm font-semibold text-white">{user.email}</p>
                    </div>
                    <Link role="menuitem" to="/dashboard" onClick={closeMenus} className="block px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/10">Dashboard</Link>
                    <Link role="menuitem" to="/pricing" onClick={closeMenus} className="block px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/10">Plans</Link>
                    <button role="menuitem" type="button" onClick={handleLogout} className="flex w-full items-center gap-2 border-t border-white/10 px-4 py-2.5 text-start text-sm text-red-400 hover:bg-red-500/10">
                      <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-4 md:flex">
              <Link to="/login" className={linkClass}>Log in</Link>
              <Link to="/pricing" className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-black transition-colors hover:bg-amber-300">
                Free trial
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label={showMobileMenu ? 'Close menu' : 'Open menu'}
            aria-expanded={showMobileMenu}
            onClick={() => setShowMobileMenu((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10 md:hidden"
          >
            {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {showMobileMenu && (
        <div className="border-t border-white/10 bg-[#0C0C0E] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <Link to="/pricing" onClick={closeMenus} className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-200 hover:bg-white/10">PANKAKA plans</Link>
            {user ? (
              <Link to="/dashboard" onClick={closeMenus} className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-200 hover:bg-white/10">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" onClick={closeMenus} className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-200 hover:bg-white/10">Log in</Link>
                <Link to="/pricing" onClick={closeMenus} className="mt-2 rounded-lg bg-amber-400 px-3 py-3 text-center text-sm font-extrabold text-black">Start free trial</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
