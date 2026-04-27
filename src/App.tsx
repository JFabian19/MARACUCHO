import { useState, useRef } from 'react';
import { ShoppingBag, Search, Plus, Minus, X, MessageCircle } from 'lucide-react';
import { restaurantData } from './data';
import './index.css';

// Types
type CartItem = {
  nombre: string;
  precio: number;
  cantidad: number;
};

function App() {
  const [activeCategory, setActiveCategory] = useState(restaurantData.menu[0].categoria);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Refs for scrolling
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const addToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.nombre === item.nombre);
      if (existing) {
        return prev.map((i) =>
          i.nombre === item.nombre ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { ...item, cantidad: 1 }];
    });
  };

  const updateQuantity = (nombre: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.nombre === nombre) {
          const newQty = i.cantidad + delta;
          return { ...i, cantidad: Math.max(0, newQty) };
        }
        return i;
      }).filter((i) => i.cantidad > 0)
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.cantidad, 0);

  const scrollToCategory = (cat: string) => {
    setActiveCategory(cat);
    const element = categoryRefs.current[cat];
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleCheckout = () => {
    const phone = "51999999999"; // Replace with actual WhatsApp number
    let message = `*Hola, quisiera hacer un pedido de ${restaurantData.informacion_restaurante.nombre}:*\n\n`;
    
    cart.forEach((item) => {
      message += `• ${item.cantidad}x ${item.nombre} - S/ ${(item.precio * item.cantidad).toFixed(2)}\n`;
    });
    
    message += `\n*Total: S/ ${cartTotal.toFixed(2)}*`;
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank');
  };

  // Filter items if there's a search query
  const filteredMenu = restaurantData.menu.map(category => ({
    ...category,
    items: category.items.filter(item => 
      item.nombre.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (item as any).descripcion?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.items.length > 0);

  return (
    <div className="container">
      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <h1 className="app-logo-title text-display">MARACUCHO</h1>
          <span className="app-logo-subtitle text-heading">Fast Food</span>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setIsCartOpen(true)}>
            <ShoppingBag size={20} />
            {cartItemsCount > 0 && (
              <span style={{ position: 'absolute', top: -5, right: -5, background: 'var(--accent-color)', color: 'white', borderRadius: '50%', width: 20, height: 20, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {cartItemsCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Infinity Marquee */}
      <div className="marquee-container">
        <div className="marquee-content">
          <div className="marquee-item">El verdadero sabor maracucho</div>
          <div className="marquee-item">¡Prueba nuestros patacones!</div>
          <div className="marquee-item">Calidad y sabor en cada bocado</div>
          <div className="marquee-item">¡Pide ya tu favorito!</div>
          <div className="marquee-item">El verdadero sabor maracucho</div>
          <div className="marquee-item">¡Prueba nuestros patacones!</div>
          <div className="marquee-item">Calidad y sabor en cada bocado</div>
          <div className="marquee-item">¡Pide ya tu favorito!</div>
        </div>
      </div>

      {/* Hero */}
      <div className="hero-section">
        <div className="hero-badge">
          ¡ABIERTO AHORA!
        </div>
        <p className="hero-title">ESPECIALIDAD DE LA CASA</p>
        <h2 className="hero-main text-heading">SABOR<br/><span style={{color: 'var(--accent-color)'}}>TRADICIONAL</span></h2>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: 'var(--spacing-lg)', position: 'relative' }}>
        <Search size={20} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="¿Qué te apetece hoy? Busca aquí..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: '100%', padding: '14px 16px 14px 48px', borderRadius: 'var(--radius-full)', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }}
        />
      </div>

      {/* Categories Nav */}
      {!searchQuery && (
        <nav className="categories-nav">
          <div className="categories-list no-scrollbar">
            {restaurantData.menu.map((cat) => (
              <button
                key={cat.categoria}
                className={`category-tab ${activeCategory === cat.categoria ? 'active' : ''}`}
                onClick={() => scrollToCategory(cat.categoria)}
              >
                {cat.categoria}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Menu List */}
      <div className="menu-section">
        {filteredMenu.map((cat) => (
          <div 
            key={cat.categoria} 
            ref={(el) => { categoryRefs.current[cat.categoria] = el; }}
            style={{ marginBottom: '2rem' }}
          >
            <h3 className="section-title text-heading">{cat.categoria}</h3>
            <div className="items-grid">
              {cat.items.map((item, idx) => (
                <div key={idx} className="menu-item" onClick={() => addToCart(item)}>
                  <img 
                    src={`https://source.unsplash.com/160x160/?burger,hotdog,fries&sig=${item.nombre.length}`} 
                    alt={item.nombre} 
                    className="item-image"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/160x160/242424/555555?text=Foto';
                    }}
                  />
                  <div className="item-content">
                    <div className="item-header">
                      <h4 className="item-name text-body">{item.nombre}</h4>
                    </div>
                    {(item as any).descripcion && <p className="item-desc">{(item as any).descripcion}</p>}
                    <div className="item-footer">
                      <span className="item-price text-heading">S/ {item.precio.toFixed(2)}</span>
                      <button className="add-btn" onClick={(e) => { e.stopPropagation(); addToCart(item); }}>
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {filteredMenu.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            No se encontraron productos para "{searchQuery}"
          </div>
        )}
      </div>

      {/* Floating Cart Summary */}
      <div className={`cart-summary ${cartItemsCount > 0 ? 'visible' : ''}`}>
        <div className="cart-summary-inner" onClick={() => setIsCartOpen(true)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShoppingBag size={20} />
            <span>Ver mi pedido</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="cart-items-count">{cartItemsCount} {cartItemsCount === 1 ? 'item' : 'items'}</span>
            <span>S/ {cartTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Cart Modal */}
      <div className={`modal-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2 className="modal-title text-heading">Tu Pedido</h2>
            <button className="close-btn" onClick={() => setIsCartOpen(false)}>
              <X size={24} />
            </button>
          </div>
          
          <div className="cart-items-list no-scrollbar">
            {cart.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', margin: 'auto' }}>Tu carrito está vacío</p>
            ) : (
              cart.map((item, idx) => (
                <div key={idx} className="cart-item">
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.nombre}</div>
                    <div className="cart-item-price">S/ {(item.precio * item.cantidad).toFixed(2)}</div>
                  </div>
                  <div className="cart-item-actions">
                    <button className="qty-btn" onClick={() => updateQuantity(item.nombre, -1)}><Minus size={16} /></button>
                    <span className="qty">{item.cantidad}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item.nombre, 1)}><Plus size={16} /></button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="modal-footer">
            <div className="cart-total-row">
              <span>Total</span>
              <span style={{ color: 'var(--accent-color)' }}>S/ {cartTotal.toFixed(2)}</span>
            </div>
            <button 
              className="checkout-btn" 
              onClick={handleCheckout}
              disabled={cart.length === 0}
              style={{ opacity: cart.length === 0 ? 0.5 : 1 }}
            >
              <MessageCircle size={20} />
              Pedir por WhatsApp
            </button>
          </div>
        </div>
      </div>

      {/* FAB WhatsApp */}
      <a 
        href={`https://wa.me/51999999999?text=Hola,%20quisiera%20más%20información`}
        target="_blank" 
        rel="noopener noreferrer" 
        className="fab-whatsapp"
        style={{ bottom: cartItemsCount > 0 ? '80px' : 'var(--spacing-lg)' }}
      >
        <MessageCircle size={32} />
      </a>

    </div>
  );
}

export default App;
