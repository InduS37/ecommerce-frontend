import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await API.get('/cart');
      setCart(res.data.cart ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await API.post('/cart/remove', { itemId });
      await fetchCart();
    } catch (err) {
      console.error(err);
      alert('Failed to remove item');
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  return (
    <div className="cart-page">
      <h1>My Cart</h1>
      {loading ? <p>Loading...</p> : (
        cart.length === 0 ? <p>Cart is empty</p> : (
          <div className="cart-list">
            {cart.map(ci => {
              const item = ci.item ?? ci;
              const qty = ci.quantity ?? 1;
              const id = item._id ?? item.id;
              return (
                <div key={id} className="cart-item">
                  <img src={item.image ?? 'https://via.placeholder.com/'} alt={item.name} />
                  <div>
                    <h3>{item.name}</h3>
                    <p>Qty: {qty}</p>
                    <p>Price: ₹{item.price}</p>
                  </div>
                  <button onClick={() => removeFromCart(id)}>Remove</button>
                </div>
              );
            })}
          </div>
        )
      )}
      <button onClick={() => navigate('/dashboard')}>Back to Shop</button>
    </div>
  );
};

export default Cart;
