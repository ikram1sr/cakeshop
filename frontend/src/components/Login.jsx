import { useState , useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Login.css';

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

    useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post("http://localhost:5000/api/login", {
        email: formData.email,
        password: formData.password
      });

      if (res.data.success) {
        // Sauvegarde du token dans localStorage
        localStorage.setItem("token", res.data.token);

        // Redirection
        navigate("/admin/dashboard");
      } else {
        setError(res.data.message || "Identifiants incorrects");
      }
    } catch (err) {
      console.error("Erreur API login:", err);
      setError("Email ou mot de passe invalide");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-content">
        <div className="login-card" data-aos="zoom-in">
          {/* En-tête */}
          <div className="login-header">
            <div className="login-logo">
              <img
                src="/design cake.png"
                alt="Logo CakeShop"
                className="logo-img"
              />
              <h2 className="brand-name">CakeShop</h2>
            </div>
            <h1 className="login-title">Connexion Admin</h1>
            <p className="login-subtitle">Accédez à votre espace administrateur</p>
          </div>

          {/* Affichage erreur */}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group" data-aos="fade-up" data-aos-delay="100">
              <label htmlFor="email" className="form-label">
                <span className="label-icon">📧</span>
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder="votre@email.com"
                required
              />
            </div>

            <div className="form-group" data-aos="fade-up" data-aos-delay="200">
              <label htmlFor="password" className="form-label">
                <span className="label-icon">🔒</span>
                Mot de passe
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Votre mot de passe"
                required
              />
            </div>

            <button
              type="submit"
              className={`login-button ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
              data-aos="fade-up"
              data-aos-delay="300"
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Connexion...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          {/* Lien de retour */}
          <div className="login-footer" data-aos="fade-up" data-aos-delay="400">
            <Link to="/" className="back-link">
              ← Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>

      {/* Éléments décoratifs */}
      <div className="floating-elements">
        <div className="floating-cake">🍰</div>
        <div className="floating-cupcake">🧁</div>
        <div className="floating-donut">🍩</div>
        <div className="floating-cookie">🍪</div>
      </div>
    </div>
  );
}
