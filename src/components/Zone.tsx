import styles from '../styles/board.module.css';

interface ZoneProps {
  label: string;
  count: number;
}

export function Zone({ label, count }: ZoneProps) {
  return (
    <div className={styles.zone}>
      <span className={styles.zoneLabel}>{label}</span>
      <div className={styles.zonePile}>
        <span className={styles.zoneCount}>{count}</span>
      </div>
    </div>
  );
}
