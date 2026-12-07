import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Moon, Sun, ChevronDown, Sparkles, LogOut, User, Settings } from 'lucide-react';
import { toggleTheme, logout } from '../redux/userSlice';
import { logoutUser } from '../features/login';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';

const NavBar = () => {
  const dispatch = useDispatch();
  const { userData, theme } = useSelector((state) => state.user);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const handleSignOut = async () => {
    setIsUserMenuOpen(false);
    try {
      await logoutUser();
    } catch (e) {
      console.error("Backend logout error:", e);
    }
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Firebase signOut error:", e);
    }
    dispatch(logout());
  };

  // Close dropdown menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Format user name & initials
  const displayName = userData?.name || userData?.displayName || userData?.user?.name || 'Ayush Sahu';
  const displayEmail = userData?.email || userData?.user?.email || 'ayush@vertexai.io';
  
  const getInitials = (name) => {
    if (!name) return 'AS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="h-16 w-full bg-[#0e0f14] border-b border-white/[0.08] px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3 cursor-pointer group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight font-sans">
          VertexAI
        </span>
      </div>

      {/* Right Navigation Actions */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle Button */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer focus:outline-none"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Moon className="w-5 h-5 transition-transform hover:-rotate-12" />
          ) : (
            <Sun className="w-5 h-5 text-amber-400 transition-transform hover:rotate-45" />
          )}
        </button>

        {/* User Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2.5 p-1.5 pl-2 rounded-full hover:bg-white/[0.06] transition-all cursor-pointer focus:outline-none"
          >
            {/* User Avatar Circle */}
            <div className="w-8 h-8 rounded-full bg-white text-[#0e0f14] font-bold text-xs flex items-center justify-center tracking-wider shadow-sm">
              {getInitials(displayName)}
            </div>
            
            {/* User Name */}
            <span className="text-sm font-medium text-white max-w-[130px] truncate hidden sm:inline-block">
              {displayName}
            </span>

            {/* Dropdown Chevron Arrow */}
            <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* User Dropdown Menu */}
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#16171d] border border-white/[0.1] rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2.5 border-b border-white/[0.08]">
                <p className="text-sm font-semibold text-white truncate">{displayName}</p>
                <p className="text-xs text-zinc-400 truncate">{displayEmail}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => setIsUserMenuOpen(false)}
                  className="w-full px-4 py-2 text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-zinc-400" />
                  Account Profile
                </button>
                <button
                  onClick={() => setIsUserMenuOpen(false)}
                  className="w-full px-4 py-2 text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-zinc-400" />
                  Settings
                </button>
              </div>

              <div className="border-t border-white/[0.08] pt-1 mt-1">
                <button
                  onClick={handleSignOut}
                  className="w-full px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
