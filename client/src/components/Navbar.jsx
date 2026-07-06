import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const isOperator = user?.role === 'operator';

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🎫</span>
            <span className="font-bold text-xl text-gray-800">
              HelpDesk
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {isOperator && (
                  <Link
                    to="/dashboard"
                    className="text-gray-600 hover:text-blue-600 flex items-center gap-1"
                  >
                    <span>📊</span>
                    <span>Dashboard</span>
                  </Link>
                )}
                <Link
                  to="/tickets"
                  className="text-gray-600 hover:text-blue-600 flex items-center gap-1"
                >
                  <span>🎫</span>
                  <span>Ticket</span>
                </Link>
                <div className="flex items-center gap-3 ml-4 pl-4 border-l">
                  <div className="text-sm">
                    <span className="text-gray-500">Ciao, </span>
                    <span className="font-medium text-gray-800">{user.name}</span>
                    {isOperator && (
                      <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                        Operatore
                      </span>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-red-600 text-sm"
                  >
                    Esci
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-blue-600"
                >
                  Accedi
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Registrati
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
