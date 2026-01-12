// src/components/OrderForm.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "./OrderForm.css";

export default function OrderForm() {
  const [productsList, setProductsList] = useState([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [items, setItems] = useState([
    { productName: "", quantity: 1 }
  ]);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();  

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  const API_BASE = "http://localhost:5000";

  // Fetch products
  useEffect(() => {
    axios.get(`${API_BASE}/api/products`)
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : (res.data.product || res.data.products || []);
        setProductsList(data);
        if (data.length > 0 && items.length === 1 && !items[0].productName) {
          setItems([{ productName: data[0].Name, quantity: 1 }]);
        }
      })
      .catch(err => {
        console.error("Erreur get products:", err);
      });
  }, []);

  // Handlers
  const handleFormChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddItem = () => {
    setItems(prev => [...prev, { productName: productsList[0]?.Name || "", quantity: 1 }]);
  };

  const handleRemoveItem = (index) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    setItems(prev => {
      const copy = [...prev];
      if (field === "quantity") value = Math.max(1, Number(value || 0));
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    setFile(f || null);
    if (f) {
      setPreviewUrl(URL.createObjectURL(f));
    } else {
      setPreviewUrl(null);
    }
  };

  const validate = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setMessage({ type: "error", text: "Veuillez remplir le nom, téléphone et adresse." });
      return false;
    }
    if (!items.length) {
      setMessage({ type: "error", text: "Ajoutez au moins un produit." });
      return false;
    }
    for (let i = 0; i < items.length; i++) {
      if (!items[i].productName || items[i].productName === "") {
        setMessage({ type: "error", text: `Choisissez un produit pour la ligne ${i + 1}.` });
        return false;
      }
      if (!Number.isInteger(items[i].quantity) || items[i].quantity < 1) {
        setMessage({ type: "error", text: `Quantité invalide à la ligne ${i + 1}.` });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("phone", form.phone);
      formData.append("address", form.address);
      formData.append("items", JSON.stringify(items));
      if (file) formData.append("image", file);

      const res = await axios.post(`${API_BASE}/api/orders`, formData);
      setMessage({ type: "success", text: "🎉 Commande envoyée avec succès ! Nous vous contacterons rapidement." });
      console.log("Réponse serveur:", res.data);

      // Reset form
      setForm({ name: "", phone: "", address: "" });
      setItems([{ productName: productsList[0]?.Name || "", quantity: 1 }]);
      setFile(null);
      setPreviewUrl(null);
    } catch (err) {
      console.error("Erreur envoi commande:", err);
      const text = err?.response?.data?.message || "Erreur serveur, réessayez.";
      setMessage({ type: "error", text });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-form-container">
      {/* Hero Section */}
      <div className="order-hero">
        <div className="order-hero-content">
          <h1 className="order-title">
            <i>Passer Votre Commande</i>
          </h1>
          <p className="order-subtitle">
            Remplissez le formulaire ci-dessous et nous vous préparerons vos délicieux gâteaux avec amour 🍰
          </p>
        </div>
      </div>

      <div className="container order-main-container">
        {message && (
          <div className={`alert-message ${message.type}`}>
            <div className="alert-content">
              <span className="alert-icon">
                {message.type === "success" ? "✅" : "⚠️"}
              </span>
              {message.text}
            </div>
          </div>
        )}

        <div className="order-card">
          <form onSubmit={handleSubmit} className="order-form">
            
            {/* Informations personnelles */}
            <div className="form-section">
              <div className="section-header">
                <span className="section-icon">👤</span>
                <h3>Informations Personnelles</h3>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <div className="form-group">
                    <label className="form-label">Nom complet</label>
                    <input 
                      name="name" 
                      className="form-input" 
                      value={form.name} 
                      onChange={handleFormChange} 
                      placeholder="Votre nom complet"
                      required 
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label className="form-label">Téléphone</label>
                    <input 
                      name="phone" 
                      className="form-input" 
                      value={form.phone} 
                      onChange={handleFormChange} 
                      placeholder="Votre numéro de téléphone"
                      required 
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Adresse de livraison</label>
                <textarea 
                  name="address" 
                  className="form-input" 
                  rows="3"
                  value={form.address} 
                  onChange={handleFormChange} 
                  placeholder="Votre adresse complète pour la livraison"
                  required 
                />
              </div>
            </div>

            {/* Produits commandés */}
            <div className="form-section">
              <div className="section-header">
                <span className="section-icon">🛒</span>
                <h3>Produits Commandés</h3>
              </div>

              {items.map((it, idx) => (
                <div key={idx} className="order-item">
                  <div className="item-row">
                    <div className="product-select">
                      <label className="item-label">Produit</label>
                      <select
                        className="form-input"
                        value={it.productName}
                        onChange={(e) => handleItemChange(idx, "productName", e.target.value)}
                        required
                      >
                        <option value="">-- Choisir un produit --</option>
                        {productsList.map(p => (
                          <option key={p.ProductID} value={p.Name}>{p.Name} - {p.Price} DA</option>
                        ))}
                      </select>
                    </div>

                    <div className="quantity-input">
                      <label className="item-label">Quantité</label>
                      <input
                        type="number"
                        min="1"
                        className="form-input"
                        value={it.quantity}
                        onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                        required
                      />
                    </div>

                    <div className="remove-btn">
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => handleRemoveItem(idx)}
                        disabled={items.length === 1}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <button type="button" className="btn-add-item" onClick={handleAddItem}>
                <span className="btn-icon">+</span>
                Ajouter un autre produit
              </button>
            </div>

            {/* Image upload */}
            <div className="form-section">
              <div className="section-header">
                <span className="section-icon">📷</span>
                <h3>Inspiration Visuelle</h3>
              </div>
              
              <div className="file-upload">
                <label className="file-label">
                  <div className="file-content">
                    <span className="file-icon">📁</span>
                    <div className="file-text">
                      <div className="file-title">Télécharger une image</div>
                      <div className="file-subtitle">Ajoutez une photo d'inspiration pour votre gâteau</div>
                    </div>
                  </div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="file-input" 
                    onChange={handleFileChange} 
                  />
                </label>

                {previewUrl && (
                  <div className="image-preview">
                    <img src={previewUrl} alt="Aperçu" className="preview-image" />
                    <button 
                      type="button" 
                      className="btn-remove-preview"
                      onClick={() => {
                        setFile(null);
                        setPreviewUrl(null);
                      }}
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Submit button */}
            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-submit" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Traitement en cours...
                  </>
                ) : (
                  <>
                    
                    Confirmer la commande
                  </>
                )}
              </button>
              
              <p className="order-note">
                💡 Nous vous contacterons dans les plus brefs délais pour confirmer votre commande
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}