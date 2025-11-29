import { useState, useEffect } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

// Fix Telegram type
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initDataUnsafe: {
          user?: { id: number; username?: string };
        };
      };
    };
  }
}

function App() {
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [order, setOrder] = useState<any>(null);

  const userId = window.Telegram?.WebApp.initDataUnsafe.user?.id || 'guest';

  useEffect(() => {
    axios.get('http://localhost:3000/api/products').then(r => setProducts(r.data));
  }, []);

  const checkout = async () => {
    const res = await axios.post('http://localhost:3000/api/order/create', {
      cart,
      userId
    });
    setOrder(res.data);
    setCart([]);
  };

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h1>My TON Shop</h1>

      {!order ? (
        <>
          <div style={{ display: 'grid', gap: 15 }}>
            {products.map(p => (
              <div key={p._id} style={{ border: '1px solid #ddd', padding: 15, borderRadius: 10 }}>
                <h3>{p.name}</h3>
                <p>{p.price} TON</p>
                <button onClick={() => setCart([...cart, p])}>Add to Cart</button>
              </div>
            ))}
          </div>

          {cart.length > 0 && (
            <div style={{ marginTop: 30, padding: 20, background: '#f0f8ff', borderRadius: 10 }}>
              <h3>Cart ({cart.length} items)</h3>
              <p>Total: {cart.reduce((s, p) => s + p.price, 0)} TON</p>
              <button onClick={checkout} style={{ background: '#0066ff', color: 'white', padding: 15 }}>
                Pay with TON
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <h2>Order #{order.orderId}</h2>
          <p>Send exactly <strong>{order.totalTON} TON</strong></p>
          <p>Comment: <code>{order.orderId}</code></p>
          
          <div style={{ margin: '30px 0', padding: 20, background: '#fff', borderRadius: 12 }}>
            <QRCodeSVG value={order.tonUri} size={280} />
          </div>
          
          <p>Payment will be auto-detected in ~15 seconds</p>
          <p>Use /track {order.orderId} in bot</p>
        </div>
      )}
    </div>
  );
}

export default App;