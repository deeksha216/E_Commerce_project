import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-lg font-bold text-brand-700">
          🛍️ ShopEasy
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-gray-600 hover:text-brand-600">
            Shop
          </Link>
          {user && (
            <Link to="/orders" className="text-gray-600 hover:text-brand-600">
              My Orders
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className="text-gray-600 hover:text-brand-600 font-medium">
              Admin
            </Link>
          )}
          {user && (
            <Link to="/cart" className="relative text-gray-600 hover:text-brand-600">
              Cart
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-brand-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <button
              onClick={handleLogout}
              className="text-gray-500 hover:text-red-600 border border-gray-300 rounded-lg px-3 py-1.5"
            >
              Log out
            </button>
          ) : (
            <Link
              to="/login"
              className="bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-3 py-1.5"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
