
import styles from '../../styles/SharedList.module.css';

const Reports = () => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Reports & Analytics</h1>
          <p className={styles.subtitle}>View procurement insights and spending summaries</p>
        </div>
      </div>
      <div className={styles.section} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-muted)' }}>Charts and Analytics UI will be populated here.</p>
      </div>
    </div>
  );
};

export default Reports;
