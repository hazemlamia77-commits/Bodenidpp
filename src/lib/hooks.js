import { useCallback, useEffect, useState } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | BodenDip Properties` : 'BodenDip Properties | عقارات دبي الفاخرة';
  }, [title]);
}

const readFavorites = () => {
  try { return JSON.parse(localStorage.getItem('bodendip-favorites') || '[]'); } catch { return []; }
};

export function useFavorites() {
  const [favorites, setFavorites] = useState(readFavorites);
  useEffect(() => {
    const sync = () => setFavorites(readFavorites());
    window.addEventListener('bodendip:favorites', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('bodendip:favorites', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const toggleFavorite = useCallback((id) => {
    const current = readFavorites();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStorage.setItem('bodendip-favorites', JSON.stringify(next));
    setFavorites(next);
    window.dispatchEvent(new Event('bodendip:favorites'));
  }, []);
  return { favorites, toggleFavorite };
}
