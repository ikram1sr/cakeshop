import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Dashboard.css';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Formulaire d'édition
  const [editForm, setEditForm] = useState({
    Name: '',
    Category: '',
    Price: '',
    ImageURL: ''
  });

  // Formulaire d’ajout
  const [newProduct, setNewProduct] = useState({
    Name: '',
    Category: '',
    Price: '',
    ImageURL: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      setProducts(response.data);
      setLoading(false);
      const uniqueCats = [...new Set(response.data.map((p) => p.Category))];
      setCategories(uniqueCats);
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
      setLoading(false);
    }
  };

  // 🟢 Ajouter un produit
  const handleAddProduct = async () => {
    try {
      if (!newProduct.Name || !newProduct.Category || !newProduct.Price || !newProduct.ImageURL) {
        alert("Tous les champs sont requis !");
        return;
      }
      
      await axios.post('http://localhost:5000/api/products', newProduct);
      setShowAddForm(false);
      setNewProduct({ Name: '', Category: '', Price: '', ImageURL: '' });
      fetchProducts();
    } catch (error) {
      console.error('Erreur lors de l’ajout du produit:', error);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product.ProductID);
    setEditForm({
      Name: product.Name,
      Category: product.Category,
      Price: product.Price,
      ImageURL: product.ImageURL
    });
  };

  const handleSave = async () => {
    try {
      await axios.put(`http://localhost:5000/api/products/${editingProduct}`, editForm);
      setEditingProduct(null);
      fetchProducts(); // Recharger les produits
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
    }
  };

  const handleCancel = () => {
    setEditingProduct(null);
    setEditForm({
      Name: '',
      Category: '',
      Price: '',
      ImageURL: ''
    });
  };

  const confirmDelete = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/products/${productToDelete.ProductID}`);
      setShowDeleteModal(false);
      setProductToDelete(null);
      fetchProducts(); // Recharger les produits
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Chargement des produits...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="container">
          <div className="admin-nav">
            <div className="admin-title">
              <h1>Administration CakeShop</h1>
              <p>Gestion des produits</p>
            </div>
            <button className="btn-add-product" onClick={() => setShowAddForm(!showAddForm)}>
              {showAddForm ? "✖ Fermer" : "+ Ajouter un produit"}
            </button>
          </div>
        </div>
      </header>

      {/* 🟣 Formulaire d’ajout */}
      {showAddForm && (
  <div className="add-product-form container mt-4 p-4 shadow rounded bg-light">
    <h4 className="text-center text-pink mb-5"><i>Ajouter un nouveau produit 🍰</i></h4>
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("Name", newProduct.Name);
        formData.append("Category", newProduct.Category);
        formData.append("Price", newProduct.Price);
        formData.append("Image", newProduct.Image);

        try {
          await axios.post("http://localhost:5000/api/products", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          alert("Produit ajouté avec succès !");
          setShowAddForm(false);
          setNewProduct({ Name: "", Category: "", Price: "", Image: null });
          fetchProducts();
        } catch (error) {
          console.error("Erreur lors de l’ajout du produit :", error);
          alert("Erreur lors de l’ajout du produit.");
        }
      }}
      encType="multipart/form-data"
    >
      <div className="row g-3">
        <div className="col-md-3">
          <label className="form-label fw-bold text-pink">
                Nom du produit
              </label>
          <input
            type="text"
            placeholder="Nom du produit"
            value={newProduct.Name}
            onChange={(e) => setNewProduct({ ...newProduct, Name: e.target.value })}
            className="form-control"
            required
          />
        </div>
        <div className="col-md-3">
              <label className="form-label fw-bold text-pink">
                Catégorie
              </label>
              <select
                value={newProduct.Category}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, Category: e.target.value })
                }
                className="form-select"
                required
              >
                <option value="">-- Choisir une catégorie --</option>
                {categories.map((cat, index) => (
                  <option key={index} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

        <div className="col-md-2">
          <label className="form-label fw-bold text-pink">
                Prix
              </label>
          <input
            type="number"
            placeholder="Prix (DA)"
            value={newProduct.Price}
            onChange={(e) => setNewProduct({ ...newProduct, Price: e.target.value })}
            className="form-control"
            required
          />
        </div>
        <div className="col-md-3">
          <label className="form-label fw-bold text-pink">
                Image
              </label>
          <input
            type="file"
            accept="image/*"
            className="form-control"
            onChange={(e) => setNewProduct({ ...newProduct, Image: e.target.files[0] })}
            required
          />
        </div>
       <div className="col-md-1">
         <button type="submit" className="btn-add-product">
            Ajouter
         </button>
       </div>
      </div>
    </form>
  </div>
)}
      {/* Tableau des produits */}
      <div className="container admin-container mt-4">
        <div className="products-table-container">
          <div className="table-header">
            <h2>Liste des produits ({products.length})</h2>
          </div>

          <div className="table-responsive">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Prix</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.ProductID}>
                    <td><img src={`http://localhost:5000${product.ImageURL}`} alt={product.Name} className="product-img" /></td>

                    <td>
                      {editingProduct === product.ProductID ? (
                        <input
                          type="text"
                          value={editForm.Name}
                          onChange={(e) => setEditForm({ ...editForm, Name: e.target.value })}
                          className="edit-input"
                        />
                      ) : (
                        product.Name
                      )}
                    </td>

                    <td>
                      {editingProduct === product.ProductID ? (
                        <input
                          type="text"
                          value={editForm.Category}
                          onChange={(e) => setEditForm({ ...editForm, Category: e.target.value })}
                          className="edit-input"
                        />
                      ) : (
                        <span className="category-badge">{product.Category}</span>
                      )}
                    </td>

                    <td>
                      {editingProduct === product.ProductID ? (
                        <input
                          type="number"
                          value={editForm.Price}
                          onChange={(e) => setEditForm({ ...editForm, Price: e.target.value })}
                          className="edit-input"
                        />
                      ) : (
                        `${product.Price} DA`
                      )}
                    </td>

                    <td>{formatDate(product.CreatedAt)}</td>

                    <td>
                      {editingProduct === product.ProductID ? (
                        <>
                          <button className="btn-save" onClick={handleSave}>✅</button>
                          <button className="btn-cancel" onClick={handleCancel}>❌</button>
                        </>
                      ) : (
                        <>
                          <button className="btn-edit" onClick={() => handleEdit(product)}>✏️</button>
                          <button className="btn-delete" onClick={() => confirmDelete(product)}>🗑️</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de suppression */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="delete-modal">
            <h3>Confirmer la suppression</h3>
            <p>Supprimer "{productToDelete?.Name}" ?</p>
            <div className="modal-actions">
              <button className="btn-cancel-delete" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="btn-confirm-delete" onClick={handleDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
