/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, MouseEvent, useCallback } from 'react';
import { 
  Search, 
  Moon, 
  Sun, 
  Heart, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Maximize2,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface ImageItem {
  id: number;
  url: string;
  title: string;
  category: string;
}

// --- Sample Data ---
const SAMPLE_IMAGES: ImageItem[] = [
  { id: 1, url: 'https://picsum.photos/seed/nature1/800/600', title: 'Mountain Lake', category: 'Nature' },
  { id: 2, url: 'https://picsum.photos/seed/animal1/800/600', title: 'Golden Retriever', category: 'Animals' },
  { id: 3, url: 'https://picsum.photos/seed/tech1/800/600', title: 'Modern Workspace', category: 'Technology' },
  { id: 4, url: 'https://picsum.photos/seed/nature2/800/600', title: 'Forest Path', category: 'Nature' },
  { id: 5, url: 'https://picsum.photos/seed/animal2/800/600', title: 'Majestic Lion', category: 'Animals' },
  { id: 6, url: 'https://picsum.photos/seed/tech2/800/600', title: 'Coding Setup', category: 'Technology' },
  { id: 7, url: 'https://picsum.photos/seed/nature3/800/600', title: 'Ocean Sunset', category: 'Nature' },
  { id: 8, url: 'https://picsum.photos/seed/animal3/800/600', title: 'Arctic Fox', category: 'Animals' },
  { id: 9, url: 'https://picsum.photos/seed/tech3/800/600', title: 'Circuit Board', category: 'Technology' },
  { id: 10, url: 'https://picsum.photos/seed/nature4/800/600', title: 'Desert Dunes', category: 'Nature' },
  { id: 11, url: 'https://picsum.photos/seed/animal4/800/600', title: 'Tropical Parrot', category: 'Animals' },
  { id: 12, url: 'https://picsum.photos/seed/tech4/800/600', title: 'VR Headset', category: 'Technology' },
];

const CATEGORIES = ['All', 'Nature', 'Animals', 'Technology'];

export default function App() {
  // --- State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('pixelGallery_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to parse favorites from localStorage:', error);
      return [];
    }
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('pixelGallery_isDarkMode');
      if (saved !== null) return JSON.parse(saved);
    } catch (error) {
      console.error('Failed to parse isDarkMode from localStorage:', error);
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [lightboxId, setLightboxId] = useState<number | null>(null);

  // --- Derived State ---
  const filteredImages = useMemo(() => {
    return SAMPLE_IMAGES.filter((img) => {
      const matchesSearch = img.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || img.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  // --- Handlers ---
  const toggleFavorite = (id: number, e: MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id]
    );
  };

  const openLightbox = (id: number) => setLightboxId(id);
  const closeLightbox = useCallback(() => setLightboxId(null), []);

  const nextImage = useCallback(() => {
    if (lightboxId === null || filteredImages.length === 0) return;
    const currentIndex = filteredImages.findIndex(img => img.id === lightboxId);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + 1) % filteredImages.length;
    setLightboxId(filteredImages[nextIndex].id);
  }, [lightboxId, filteredImages]);

  const prevImage = useCallback(() => {
    if (lightboxId === null || filteredImages.length === 0) return;
    const currentIndex = filteredImages.findIndex(img => img.id === lightboxId);
    if (currentIndex === -1) return;
    const prevIndex = (currentIndex - 1 + filteredImages.length) % filteredImages.length;
    setLightboxId(filteredImages[prevIndex].id);
  }, [lightboxId, filteredImages]);

  // --- Keyboard Navigation ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxId === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxId, filteredImages, nextImage, prevImage, closeLightbox]);

  // --- Theme Effect ---
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('pixelGallery_isDarkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  // --- Persistence Effects ---
  useEffect(() => {
    localStorage.setItem('pixelGallery_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // --- Scroll Lock Effect ---
  useEffect(() => {
    if (lightboxId !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [lightboxId]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-opacity-80 border-b border-zinc-200 dark:border-zinc-800 p-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Maximize2 className="w-6 h-6 text-blue-500" />
            PixelGallery
          </h1>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search images..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-900 border-none focus:ring-2 focus:ring-blue-500 transition-all outline-none text-sm"
              />
            </div>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <Filter className="w-4 h-4 text-zinc-400 mr-2" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredImages.map((img, index) => (
              <motion.div
                key={img.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 shadow-xl cursor-pointer"
                onClick={() => openLightbox(img.id)}
              >
                <img
                  src={img.url}
                  alt={img.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <h3 className="text-white font-semibold text-lg translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    {img.title}
                  </h3>
                  <p className="text-zinc-300 text-sm translate-y-2 group-hover:translate-y-0 transition-transform duration-300 delay-75">
                    {img.category}
                  </p>
                </div>

                {/* Favorite Button */}
                <button
                  onClick={(e) => toggleFavorite(img.id, e)}
                  className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-300 ${
                    favorites.includes(img.id)
                      ? 'bg-red-500 text-white scale-110'
                      : 'bg-black/20 text-white opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={favorites.includes(img.id) ? "currentColor" : "none"} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredImages.length === 0 && (
          <div className="text-center py-20">
            <p className="text-zinc-500 text-lg">No images found matching your criteria.</p>
            <button 
              onClick={() => {setSearchQuery(''); setActiveCategory('All');}}
              className="mt-4 text-blue-500 hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </main>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxId !== null && (() => {
          const currentIndex = filteredImages.findIndex(img => img.id === lightboxId);
          if (currentIndex === -1) return null;
          const img = filteredImages[currentIndex];

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 md:p-10"
            >
              <button
                onClick={closeLightbox}
                aria-label="Close lightbox"
                className="absolute top-6 right-6 p-2 text-white/50 hover:text-white transition-colors z-[60]"
              >
                <X className="w-8 h-8" />
              </button>

              <button
                onClick={prevImage}
                aria-label="Previous image"
                className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all z-[60]"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                onClick={nextImage}
                aria-label="Next image"
                className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all z-[60]"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              <div className="relative w-full h-full flex flex-col items-center justify-center">
                <motion.img
                  key={img.id}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  src={img.url}
                  alt={img.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
                />
                <div className="mt-6 text-center">
                  <h2 className="text-white text-2xl font-bold">{img.title}</h2>
                  <p className="text-zinc-400 mt-1">{img.category}</p>
                  <div className="flex items-center justify-center gap-2 mt-4 text-zinc-500 text-sm">
                    <span>{currentIndex + 1}</span>
                    <span className="opacity-30">/</span>
                    <span>{filteredImages.length}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto p-8 border-t border-zinc-200 dark:border-zinc-800 text-center text-zinc-500 text-sm">
        <p>© 2026 PixelGallery. Built with React and Tailwind CSS.</p>
      </footer>
    </div>
  );
}
