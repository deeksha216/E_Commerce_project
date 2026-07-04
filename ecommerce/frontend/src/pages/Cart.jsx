import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../api';

export default function Cart() {
  const { items, total, loading, refreshCart, updateQuantity, removeFromCart, clearCartLocal } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const handleCheckout = async () => {
    setError('');
    setCheckingOut(true);
    try {
      await api.post('/orders/checkout');
      clearCartLocal();
      setSuccess(true);
      setTimeout(() => navigate('/orders'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setCheckingOut(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="text-4xl mb-3">✅</div>
        <h2 className="text-xl font-bold text-gray-900">Order placed!</h2>
        <p className="text-sm text-gray-500 mt-1">Redirecting you to your order history…</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

      {error && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-400 text-center py-16">Loading cart…</p>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-sm text-gray-400">Your cart is empty.</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-brand-600 font-medium hover:underline text-sm"
          >
            Continue shopping →
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4"
            >
              <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
                <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
              </div>
              <input
                type="number"
                min={1}
                max={item.stock}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm text-center"
              />
              <span className="font-semibold text-gray-900 w-20 text-right">${item.subtotal.toFixed(2)}</span>
              <button
                onClick={() => removeFromCart(item.productId)}
                className="text-sm text-gray-400 hover:text-red-600"
              >
                Remove
              </button>
            </div>
          ))}

          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
            <span className="font-medium text-gray-700">Total</span>
            <span className="text-xl font-bold text-gray-900">${total.toFixed(2)}</span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={checkingOut}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium rounded-lg py-3 transition"
          >
            {checkingOut ? 'Placing order…' : 'Checkout'}
          </button>
        </div>
      )}
    </div>
  );
}
