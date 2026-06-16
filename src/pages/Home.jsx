import { useTranslation } from 'react-i18next';
import styles from './Home.module.css';

export default function Home({ onNavigate }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'he';

  return (
    <main className={styles.home} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={styles.hero}>
        <div className={styles.heroDecor} aria-hidden>
          <span className={styles.bigCursive}>Aa</span>
        </div>
        <div className={styles.heroText}>
          <h1 className={styles.title}>{t('app.title')}</h1>
          <p className={styles.subtitle}>{t('app.subtitle')}</p>
        </div>
      </div>

      <div className={styles.ornamentDivider}>
        <span className={styles.ornamentLine} />
        <span className={styles.ornamentDot}>✦</span>
        <span className={styles.ornamentLine} />
      </div>

      <p className={styles.chooseLabel}>{t('home.choose_mode')}</p>

      <div className={styles.cards}>
        <button className={`${styles.modeCard} paper-card`} onClick={() => onNavigate('read')}>
          <div className={styles.modeIcon}>
            <span className={styles.modeCursive}>Aa</span>
            <span className={styles.modeArrow}>→</span>
            <span className={styles.modePrint}>Aa</span>
          </div>
          <h2 className={styles.modeTitle}>{t('home.read_title')}</h2>
          <p className={styles.modeDesc}>{t('home.read_desc')}</p>
          <span className={styles.modeBtn}>{t('home.read_title')} →</span>
        </button>

        <button className={`${styles.modeCard} paper-card`} onClick={() => onNavigate('write')}>
          <div className={styles.modeIcon}>
            <svg viewBox="0 0 80 60" className={styles.penSvg} aria-hidden>
              <path
                d="M10,50 C20,30 35,20 50,15 C60,12 68,14 70,20"
                stroke="var(--ink)"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
              <path d="M68,10 L72,22 L62,18 Z" fill="var(--sepia)" />
            </svg>
          </div>
          <h2 className={styles.modeTitle}>{t('home.write_title')}</h2>
          <p className={styles.modeDesc}>{t('home.write_desc')}</p>
          <span className={styles.modeBtn}>{t('home.write_title')} →</span>
        </button>
      </div>
    </main>
  );
}
