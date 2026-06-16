import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';
import ReadPage from './pages/ReadPage.jsx';
import WritePage from './pages/WritePage.jsx';

export default function App() {
  const [page, setPage] = useState('home');
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'he';

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header page={page} onNavigate={setPage} />
      {page === 'home' && <Home onNavigate={setPage} />}
      {page === 'read' && <ReadPage />}
      {page === 'write' && <WritePage />}
    </div>
  );
}
