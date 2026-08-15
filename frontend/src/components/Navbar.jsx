import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-navy-800 text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          🎓 CampusHire
        </Link>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline text-navy-100">
              {user.name} <span className="opacity-70">({user.role})</span>
            </span>
            <button
              onClick={handleLogout}
              className="rounded-md bg-navy-700 px-3 py-1.5 font-medium hover:bg-navy-600 transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
