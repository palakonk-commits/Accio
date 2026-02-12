import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import en from './en';
import th from './th';
import zh from './zh';
import ru from './ru';

const translations = { en, th, zh, ru };

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('accio_lang');
    return saved && translations[saved] ? saved : 'th';
  });

  const toggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'en' ? 'th' : 'en';
      localStorage.setItem('accio_lang', next);
      return next;
    });
  }, []);

  const setLanguage = useCallback((code) => {
    if (translations[code]) {
      localStorage.setItem('accio_lang', code);
      setLang(code);
    }
  }, []);

  const t = useMemo(() => translations[lang], [lang]);

  const value = useMemo(
    () => ({ lang, t, toggleLanguage, setLanguage }),
    [lang, t, toggleLanguage, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export default LanguageContext;
