import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const [itemsRes, cartRes] = await Promise.all([
          API.get("/items", { headers: { Authorization: `Bearer ${token}` } }),
          API.get("/cart", { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        setItems(itemsRes.data);
        setCart(cartRes.data.cart || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const addToCart = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await API.post(
        "/cart/add",
        { itemId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const res = await API.get("/cart", { headers: { Authorization: `Bearer ${token}` } });
      setCart(res.data.cart || []);
    } catch (err) {
      console.error("Add to cart error:", err);
    }
  };

  const removeFromCart = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await API.post(
        "/cart/remove",
        { itemId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const res = await API.get("/cart", { headers: { Authorization: `Bearer ${token}` } });
      setCart(res.data.cart || []);
    } catch (err) {
      console.error("Remove from cart error:", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard"><h2>Loading...</h2></div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="items-section">
        {items.map((item) => (
          <div key={item._id} className="item-card">
            <img
              src={item.image || `https://source.unsplash.com/150x150/?${item.category}`}
              alt={item.name}
            />
            <h4>{item.name}</h4>
            <p>₹{item.price}</p>
            <p>{item.category}</p>
            <button onClick={() => addToCart(item._id)}>Add to Cart</button>
          </div>
        ))}
      </div>

      <h2>Cart Items</h2>
      <div className="cart-section">
        {cart.length > 0 ? (
          cart.map((ci) => (
            <div key={ci.item._id} className="cart-item">
              <img
                src={ci.item.image || `https://source.unsplash.com/80x80/?${ci.item.category}`}
                alt={ci.item.name}
              />
              <div>
                <h4>{ci.item.name}</h4>
                <p>Qty: {ci.quantity}</p>
              </div>
              <p>₹{ci.item.price * ci.quantity}</p>
              <button onClick={() => removeFromCart(ci.item._id)}>Remove</button>
            </div>
          ))
        ) : (
          <p>Your cart is empty.</p>
        )}
      </div>

      <button className="logout-btn" onClick={logout}>
        Logout
      </button>
    </div>
  );
};

export default Dashboard;

