import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import 'bootstrap/dist/css/bootstrap.min.css';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Tous"); // catégorie sélectionnée

 const navigate = useNavigate();  
useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/products")
      .then(res => {
        const data = res.data;
        setProducts(data);

        // Extraire catégories uniques
        const cats = [...new Set(data.map(p => p.Category))];
        setCategories(cats);
      })
      .catch(err => console.error("Erreur produits:", err));
  }, []);

  // Filtrer les produits selon la catégorie active
  const filteredProducts =
    activeCategory === "Tous"
      ? products
      : products.filter(p => p.Category === activeCategory);

  return (
    <>
      {/* Hero */}
      <div className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title"><i>Bienvenue chez CakeShop</i></h1>
          <p className="hero-subtitle">
            <strong><i>Des gâteaux faits avec amour, rien que pour vous 🍰</i></strong>
          </p>
          <a href="/order" className="hero-button">
            <strong><i>Commander maintenant</i></strong>
          </a>
        </div>
      </div>

      {/* Titre principal */}
      <h1 className="mt-3 text-center animated-title">
        <strong><i>Notre sélection gourmande</i></strong>
      </h1>

      {/* Menu catégories */}
      <div className="menu-container text-center mt-3">
        <button
          className={`menu-item ${activeCategory === "Tous" ? "active" : ""}`}
          onClick={() => setActiveCategory("Tous")}
        >
          Tous
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`menu-item ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Produits filtrés */}
      <div className="container mt-4">
        <div className="row">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(prod => (
              <div className="col-md-3 mb-4" key={prod.ProductID}>
                <div className="card h-100 shadow-sm">
                  <img
                    src={`http://localhost:5000${prod.ImageURL}`}
                    className="card-img-top"
                    alt={prod.Name}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                  <div className="card-body text-center">
                    <h5 className="card-title">{prod.Name}</h5>
                    <p className="card-text" style={{ color: "#d60b52", fontSize: "18px", fontWeight: "600" }}>
                {prod.Price} DA
              </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center mt-4">Aucun produit trouvé</p>
          )}
        </div>
      </div>
        {/* Section Avantages */}
      <div className="advantages-section">
        <div className="advantages-container">
          <h2 className="advantages-title">
            <strong><i>Pourquoi choisir CakeShop ?</i></strong>
          </h2>
          <div className="advantages-grid">
            <div className="advantage-card">
              <span className="advantage-icon">🚚</span>
              <h5>Livraison rapide</h5>
              <div className="advantage-details">
                <strong><p>Recevez vos gâteaux en un temps record.</p></strong>
              </div>
            </div>
            <div className="advantage-card">
              <span className="advantage-icon">🎁</span>
              <h5>Emballage gratuit</h5>
              <div className="advantage-details">
                <strong><p>Des emballages soignés et élégants, inclus dans chaque commande.</p></strong>
              </div>
            </div>
            <div className="advantage-card">
              <span className="advantage-icon">🍰</span>
              <h5>Fait maison</h5>
              <div className="advantage-details">
                <strong><p>Des recettes artisanales préparées avec des ingrédients frais.</p></strong>
              </div>
            </div>
            <div className="advantage-card">
              <span className="advantage-icon">⭐</span>
              <h5>Satisfaction garantie</h5>
              <div className="advantage-details">
                <strong><p>Nous mettons tout en œuvre pour vous faire plaisir.</p></strong>
              </div>
            </div>
            <div className="advantage-card">
              <span className="advantage-icon">📞</span>
              <h5>Service client</h5>
              <div className="advantage-details">
                <strong><p>Un accompagnement personnalisé et à l'écoute de vos besoins.</p></strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
