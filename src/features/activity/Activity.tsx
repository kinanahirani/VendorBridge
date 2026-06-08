
import styles from '../../styles/SharedList.module.css';

const Activity = () => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Activity Logs</h1>
          <p className={styles.subtitle}>Timeline of all procurement updates</p>
        </div>
      </div>
      <div className={styles.section} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-muted)' }}>Activity feed and notification history will appear here.</p>
      </div>
    </div>
  );
};

export default Activity;
