import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [status, setStatus] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(d => setStatus({ ok: true, time: d.time }))
      .catch(() => setStatus({ ok: false }));
    loadProducts();
    loadCart();
  }, []);

  function loadProducts() {
    fetch('/api/products').then(r => r.json()).then(setProducts);
  }

  function loadCart() {
    fetch('/api/cart').then(r => r.json()).then(setCart);
  }

  function addProduct(e) {
    e.preventDefault();
    if (!name.trim() || !price) return;
    fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, price: Number(price) })
    }).then(() => {
      setName('');
      setDescription('');
      setPrice('');
      loadProducts();
    });
  }

  function deleteProduct(id) {
    fetch('/api/products/' + id, { method: 'DELETE' }).then(() => {
      loadProducts();
      loadCart();
    });
  }

  function addToCart(productId) {
    fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId })
    }).then(() => loadCart());
  }

  function removeFromCart(id) {
    fetch('/api/cart/' + id, { method: 'DELETE' }).then(() => loadCart());
  }

  const cartTotal = cart.reduce((sum, c) => sum + (c.productId?.price || 0), 0);

  return (
    <div className="wrapper">
      <header className="header">
        <h1>Магазин товаров</h1>
        {status === null ? (
          <span className="badge loading">Загрузка...</span>
        ) : status.ok ? (
          <span className="badge ok">API работает</span>
        ) : (
          <span className="badge err">API недоступен</span>
        )}
      </header>

      <div className="layout">
        <main className="main">
          <section className="section">
            <h2>Добавить товар</h2>
            <form onSubmit={addProduct} className="product-form">
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Название товара" required />
              <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Описание" />
              <input value={price} onChange={e => setPrice(e.target.value)} placeholder="Цена" type="number" min="1" required />
              <button type="submit">Добавить</button>
            </form>
          </section>

          <section className="section">
            <h2>Каталог товаров</h2>
            {products.length === 0 ? (
              <p className="empty">Товаров пока нет</p>
            ) : (
              <div className="product-list">
                {products.map(p => (
                  <div key={p._id} className="product-card">
                    <div className="product-info">
                      <strong>{p.name}</strong>
                      {p.description && <p className="desc">{p.description}</p>}
                      <span className="price">{p.price} руб.</span>
                    </div>
                    <div className="product-actions">
                      <button className="btn-cart" onClick={() => addToCart(p._id)}>В корзину</button>
                      <button className="btn-del" onClick={() => deleteProduct(p._id)}>Удалить</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        <aside className="sidebar">
          <h2>Корзина ({cart.length})</h2>
          {cart.length === 0 ? (
            <p className="empty">Корзина пуста</p>
          ) : (
            <>
              {cart.map(c => (
                <div key={c._id} className="cart-item">
                  <span>{c.productId?.name || 'Удалён'}</span>
                  <span className="cart-price">{c.productId?.price || 0} руб.</span>
                  <button className="btn-remove" onClick={() => removeFromCart(c._id)}>x</button>
                </div>
              ))}
              <div className="cart-total">Итого: {cartTotal} руб.</div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
