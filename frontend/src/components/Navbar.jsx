import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Fingerprint, Search, UserPlus, LogOut, Menu, X, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="bg-brand-600 text-white p-2 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 shadow-md">
              <Fingerprint size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-900 to-indigo-800">
              TogetherAgain
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/search" className={`font-medium flex items-center gap-1 transition-colors ${location.pathname === '/search' ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'}`}>
                  <Search size={18} /> Search Matches
                </Link>
                <Link to="/dashboard" className={`font-medium transition-colors ${location.pathname === '/dashboard' ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'}`}>
                  Dashboard
                </Link>
                <Link to="/family" className={`font-medium flex items-center gap-1 transition-colors ${location.pathname === '/family' ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'}`}>
                  <Shield size={18} /> My Family
                </Link>
                <Link to="/report" className={`font-medium flex items-center gap-1 transition-colors ${location.pathname === '/report' ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'}`}>
                  <UserPlus size={18} /> Report Missing
                </Link>
                <div className="border-l border-slate-300 h-6 mx-2"></div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col text-right">
                    <span className="text-sm font-semibold text-slate-800 leading-tight">{user.name}</span>
                    <span className="text-xs text-brand-600 font-medium">{user.role}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors focus:outline-none"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-brand-600 font-medium hover:text-brand-800 transition-colors">
                  Sign in
                </Link>
                <Link to="/register" className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-full font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-500 hover:text-slate-700 p-2 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-md"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 py-2 shadow-lg absolute w-full left-0 z-40 px-4">
          <div className="flex flex-col space-y-3 pb-3">
            {user ? (
              <>
                <Link to="/search" onClick={closeMenu} className={`block px-3 py-2 rounded-md font-medium flex items-center gap-2 ${location.pathname === '/search' ? 'bg-brand-50 text-brand-600' : 'text-slate-700 hover:bg-slate-50'}`}>
                  <Search size={18} /> Search Matches
                </Link>
                <Link to="/dashboard" onClick={closeMenu} className={`block px-3 py-2 rounded-md font-medium ${location.pathname === '/dashboard' ? 'bg-brand-50 text-brand-600' : 'text-slate-700 hover:bg-slate-50'}`}>
                  Dashboard
                </Link>
                <Link to="/family" onClick={closeMenu} className={`block px-3 py-2 rounded-md font-medium flex items-center gap-2 ${location.pathname === '/family' ? 'bg-brand-50 text-brand-600' : 'text-slate-700 hover:bg-slate-50'}`}>
                  <Shield size={18} /> My Family
                </Link>
                <Link to="/report" onClick={closeMenu} className={`block px-3 py-2 rounded-md font-medium flex items-center gap-2 ${location.pathname === '/report' ? 'bg-brand-50 text-brand-600' : 'text-slate-700 hover:bg-slate-50'}`}>
                  <UserPlus size={18} /> Report Missing
                </Link>
                <div className="border-t border-slate-200 pt-3 mt-3 px-3">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">{user.name}</div>
                      <div className="text-xs text-brand-600 font-semibold">{user.role}</div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-red-600 bg-red-50 hover:bg-red-100 font-medium transition-colors"
                  >
                    <LogOut size={18} /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div className="border-t border-slate-200 mt-2 pt-4 flex flex-col gap-2">
                <Link to="/login" onClick={closeMenu} className="block text-center w-full px-4 py-2 border border-brand-600 text-brand-600 rounded-lg font-medium hover:bg-brand-50">
                  Sign in
                </Link>
                <Link to="/register" onClick={closeMenu} className="block text-center w-full bg-brand-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-brand-700 shadow-sm">
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
