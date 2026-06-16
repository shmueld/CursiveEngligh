import { useTranslation } from 'react-i18next';
import styles from './Header.module.css';

export default function Header({ page, onNavigate }) {
  const { t, i18n } = useTranslation();

  function toggleLang() {
    i18n.changeLanguage(i18n.language === 'en' ? 'he' : 'en');
  }

  const isRTL = i18n.language === 'he';

  return (
    <header className={styles.header} dir={isRTL ? 'rtl' : 'ltr'}>
      <button className={styles.logo} onClick={() => onNavigate('home')}>
        <span className={styles.logoText}>{t('app.title')}</span>
      </button>

      <nav className={styles.nav}>
        {page !== 'home' && (
          <>
            <button
              className={`${styles.navBtn} ${page === 'read' ? styles.active : ''}`}
              onClick={() => onNavigate('read')}
            >
              {t('nav.read')}
            </button>
            <button
              className={`${styles.navBtn} ${page === 'write' ? styles.active : ''}`}
              onClick={() => onNavigate('write')}
            >
              {t('nav.write')}
            </button>
          </>
        )}
        <button className={styles.langBtn} onClick={toggleLang}>
          {i18n.language === 'en' ? 'עברית' : 'English'}
        </button>
      </nav>
    </header>
  );
}
