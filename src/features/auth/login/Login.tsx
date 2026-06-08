import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../firebase';
import styles from './Login.module.css';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Removed navigate('/') from here because it causes a race condition with AuthContext's Firestore fetch
      // The useEffect will automatically trigger navigation once AuthContext populates the user.
    } catch (err: any) {
      setError('Failed to sign in. Please check your credentials.');
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <form onSubmit={handleLogin} className={styles.card}>
        <div className={styles.photoPlaceholder}>
          Photo
        </div>
        
        {error && <div className={styles.error}>{error}</div>}

        <input 
          required
          type="email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address" 
          className={styles.input}
        />
        <input 
          required
          type="password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password" 
          className={styles.input}
        />
        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p style={{marginTop: '24px', color: 'var(--text-muted)'}}>
          Don't have an account? <Link to="/register" style={{color: 'var(--accent-green)'}}>Register</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
