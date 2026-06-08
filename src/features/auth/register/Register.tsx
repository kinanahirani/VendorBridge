import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebase';
import styles from './Register.module.css';
import type { UserRole } from '../contexts/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    role: 'Vendor' as UserRole,
    country: '',
    additionalInfo: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 2. Save additional role data in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        country: formData.country,
        additionalInfo: formData.additionalInfo,
        createdAt: new Date().toISOString()
      });

      // 3. Redirect to dashboard
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <form onSubmit={handleRegister} className={styles.card}>
        <div className={styles.photoPlaceholder}>
          Photo
        </div>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.grid}>
          <input required type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First Name" className={styles.input} />
          <input required type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last Name" className={styles.input} />
          <input required type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email Address" className={styles.input} />
          <input required type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Password" className={styles.input} minLength={6} />
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone Number" className={styles.input} />
          <select name="role" value={formData.role} onChange={handleChange} className={styles.input} required>
            <option value="Vendor">Vendor</option>
            <option value="Procurement Officer">Procurement Officer</option>
            <option value="Manager">Manager/Approver</option>
            <option value="Admin">Admin</option>
          </select>
          <input type="text" name="country" value={formData.country} onChange={handleChange} placeholder="Country" className={styles.input} />
        </div>
        
        <textarea 
          name="additionalInfo"
          value={formData.additionalInfo}
          onChange={handleChange}
          placeholder="Additional Information ...." 
          className={styles.textarea}
        ></textarea>
        
        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? 'Registering...' : 'Register'}
        </button>

        <p style={{marginTop: '16px', color: 'var(--text-muted)'}}>
          Already have an account? <Link to="/login" style={{color: 'var(--accent-green)'}}>Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
