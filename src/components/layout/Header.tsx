import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../api/auth.api';

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { username, profileImageUrl, setAuthState } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // ignore
    } finally {
      setAuthState({ isAuthenticated: false, isAdmin: false, username: null, profileImageUrl: null, loading: false });
      navigate('/login');
    }
  };

  return (
    <header className="bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between h-14 shrink-0">
      {/* Left: hamburger */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Breadcrumb placeholder (desktop) */}
      <div className="hidden lg:flex items-center gap-2 text-sm text-gray-400">
        <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span className="text-gray-700 font-medium">AI-HUB</span>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span>관리자 패널</span>
      </div>

      {/* Right: user info + logout */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Admin badge */}
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs bg-indigo-50 text-indigo-600 font-medium px-2.5 py-1 rounded-full border border-indigo-100">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 1l3.09 6.26L22 8.27l-5 4.87 1.18 6.88L12 16.77l-6.18 3.25L7 13.14 2 8.27l6.91-1.01L12 1z" />
          </svg>
          ADMIN
        </span>

        {/* Avatar + name */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full overflow-hidden shadow-sm shrink-0">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt={username ?? 'profile'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                  (e.currentTarget.parentElement as HTMLElement).classList.add(
                    'bg-gradient-to-br', 'from-indigo-400', 'to-violet-500',
                    'flex', 'items-center', 'justify-center',
                  );
                  const span = document.createElement('span');
                  span.className = 'text-white font-semibold text-sm';
                  span.textContent = username?.charAt(0)?.toUpperCase() ?? 'A';
                  e.currentTarget.parentElement?.appendChild(span);
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {username?.charAt(0)?.toUpperCase() ?? 'A'}
                </span>
              </div>
            )}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-800 leading-none">{username}</p>
            <p className="text-xs text-gray-400 mt-0.5">관리자</p>
          </div>
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-200" />

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className="hidden sm:inline">로그아웃</span>
        </button>
      </div>
    </header>
  );
}
