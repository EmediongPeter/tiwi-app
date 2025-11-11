import SwapInterface from '@/components/swap/swap-interface';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.title}>TIWI Protocol</h1>
          <p className={styles.subtitle}>Swap anytime, anywhere.</p>
        </div>
        <SwapInterface />
      </main>
    </div>
  );
}
