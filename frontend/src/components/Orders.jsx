import { useEffect, useState } from "react";
import axios from "axios";
import "./Order.css"; 

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filtrer les commandes quand searchTerm change
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredOrders(orders);
    } else {
      const filtered = orders.filter(order =>
        order.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.Phone.includes(searchTerm) ||
        order.Address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.Total.toString().includes(searchTerm) ||
        (order.items && order.items.some(item => 
          item.ProductID.toString().includes(searchTerm)
        ))
      );
      setFilteredOrders(filtered);
    }
  }, [searchTerm, orders]);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/orders");
      setOrders(res.data);
      setFilteredOrders(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Erreur chargement des commandes:", err);
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("fr-FR");
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Chargement des commandes...</p>
      </div>
    );
  }

  return (
    <div className="orders-management">
      <div className="container admin-container">
        <div className="orders-table-container">
          <div className="table-header">
            <h2>Liste des commandes ({filteredOrders.length})</h2>
            <div className="table-actions">
              <input 
                type="text" 
                placeholder="Rechercher une commande..." 
                className="search-input"
                value={searchTerm}
                onChange={handleSearch}
              />
              
            </div>
          </div>

          {/* Indicateur de recherche */}
          {searchTerm && (
            <div className="search-indicator">
              <p>
                Recherche : "<strong>{searchTerm}</strong>" - 
                {filteredOrders.length} résultat{filteredOrders.length !== 1 ? 's' : ''} trouvé{filteredOrders.length !== 1 ? 's' : ''}
                <button 
                  className="btn-clear-search"
                  onClick={() => setSearchTerm("")}
                >
                  ✕ Effacer
                </button>
              </p>
            </div>
          )}

          <div className="table-responsive">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Client</th>
                  <th>Téléphone</th>
                  <th>Adresse</th>
                  <th>Total</th>
                  <th>Produits</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.OrderID} className="order-row">
                    
                    {/* IMAGE DE LA COMMANDE */}
                    <td className="order-image">
                      {order.Image ? (
                        <img
                          src={`http://localhost:5000${order.Image}`}
                          className="order-img"
                          alt="Commande"
                        />
                      ) : (
                        <span className="no-image">—</span>
                      )}
                    </td>

                    {/* INFOS CLIENT */}
                    <td className="order-customer">
                      <strong>{order.Name}</strong>
                    </td>
                    <td className="order-phone">{order.Phone}</td>
                    <td className="order-address">{order.Address}</td>

                    {/* TOTAL */}
                    <td className="order-total">
                      <strong>{order.Total} DA</strong>
                    </td>

                    {/* ITEMS */}
                    <td className="order-items">
                      {order.items && order.items.length > 0 ? (
                        <div className="items-list">
                          {order.items.map((item) => (
                            <div key={item.OrderItemID} className="item-badge">
                              <span className="item-name">Produit #{item.ProductID}</span>
                              <span className="item-details">
                                Qté: {item.Quantity} • {item.UnitPrice} DA
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="no-items">—</span>
                      )}
                    </td>

                    {/* DATE */}
                    <td className="order-date">
                      {formatDate(order.OrderDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && searchTerm && (
            <div className="no-results">
              <p>Aucune commande ne correspond à votre recherche "<strong>{searchTerm}</strong>"</p>
              <button 
                className="btn-clear-search-large"
                onClick={() => setSearchTerm("")}
              >
                Afficher toutes les commandes
              </button>
            </div>
          )}

          {filteredOrders.length === 0 && !searchTerm && (
            <div className="no-orders">
              <p>Aucune commande trouvée</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}