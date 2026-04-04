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
  date: string;
}

// --- Sample Data ---
const SAMPLE_IMAGES: ImageItem[] = [
  { id: 1, url: 'https://picsum.photos/seed/nature1/800/600', title: 'Mountain Lake', category: 'Nature', date: 'Feb 2024' },
  { id: 2, url: 'https://picsum.photos/seed/food1/800/600', title: 'Gourmet Dish', category: 'Food', date: 'Mar 2024' },
  { id: 3, url: 'https://picsum.photos/seed/tech1/800/600', title: 'Modern Workspace', category: 'Technology', date: 'Jan 2024' },
  { id: 4, url: 'https://picsum.photos/seed/travel1/800/600', title: 'Mountain View', category: 'Travel', date: 'Apr 2024' },
  { id: 5, url: 'https://picsum.photos/seed/arch1/800/600', title: 'Modern Building', category: 'Architecture', date: 'May 2024' },
  { id: 6, url: 'https://picsum.photos/seed/tech2/800/600', title: 'Coding Setup', category: 'Technology', date: 'Jun 2024' },
  { id: 7, url: 'https://picsum.photos/seed/nature3/800/600', title: 'Ocean Sunset', category: 'Nature', date: 'Jul 2024' },
  { id: 8, url: 'https://picsum.photos/seed/travel2/800/600', title: 'European Street', category: 'Travel', date: 'Aug 2024' },
  { id: 9, url: 'https://picsum.photos/seed/tech3/800/600', title: 'Circuit Board', category: 'Technology', date: 'Sep 2024' },
  { id: 10, url: 'https://picsum.photos/seed/nature4/800/600', title: 'Desert Dunes', category: 'Nature', date: 'Oct 2024' },
  { id: 11, url: 'https://picsum.photos/seed/food2/800/600', title: 'Fresh Salad', category: 'Food', date: 'Nov 2024' },
  { id: 12, url: 'https://picsum.photos/seed/arch2/800/600', title: 'Glass Facade', category: 'Architecture', date: 'Dec 2024' },
];

const CATEGORIES = ['All Works', 'Nature', 'Travel', 'Food', 'Technology', 'Architecture'];

export default function App() {
  // --- State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Works');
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
      const matchesCategory = activeCategory === 'All Works' || img.category === activeCategory;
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
    <div className="min-h-screen bg-[#1a1a1a] py-10 px-4 flex flex-col items-center">
      <div className="max-w-[1200px] w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col text-zinc-900">
      {/* Header */}
      <header className="z-30 bg-white p-6 px-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-xl font-bold tracking-tight">The Atelier</div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500">
            <a href="#" className="hover:text-zinc-900 transition-colors">Exhibitions</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Artists</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Archives</a>
            <a href="#" className="hover:text-zinc-900 transition-colors border-b-2 border-indigo-600 pb-1 text-zinc-900">Collections</a>
          </nav>

          <div className="flex items-center gap-4">
            <button className="bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 transition-colors">
              Upload
            </button>
            <div className="w-10 h-10 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center cursor-pointer overflow-hidden">
              <Sun className="w-5 h-5 text-zinc-400" />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center text-center py-16 px-10">
        <h1 className="text-7xl font-bold text-zinc-900 mb-6">The Atelier</h1>
        <p className="max-w-2xl text-zinc-500 text-lg mb-10 leading-relaxed">
          Curating the digital void with intention. A sanctuary for high-fidelity visual inspiration and professional artistry.
        </p>

        <div className="relative w-full max-w-xl">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search the collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-full bg-zinc-50 border border-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all text-zinc-900 shadow-sm"
          />
        </div>
      </section>

      <main className="w-full px-10 pb-16">
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
        >
          <AnimatePresence mode="popLayout">
            {filteredImages.map((img, index) => (
              <motion.div
                key={img.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="flex flex-col gap-4 cursor-pointer group"
                onClick={() => openLightbox(img.id)}
              >
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 shadow-sm border border-zinc-50">
                  <img
                    src={img.url}
                    alt={img.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-center justify-between px-1">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-400 uppercase tracking-wider">
                      <span>{img.date}</span>
                      <span className="w-1 h-1 rounded-full bg-zinc-300"></span>
                      <span>{img.category}</span>
                    </div>
                  </div>

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => toggleFavorite(img.id, e)}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      favorites.includes(img.id)
                        ? 'text-red-500'
                        : 'text-zinc-300 hover:text-red-400'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={favorites.includes(img.id) ? "currentColor" : "none"} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredImages.length === 0 && (
          <div className="text-center py-20">
            <p className="text-zinc-500 text-lg">No images found matching your criteria.</p>
            <button 
              onClick={() => {setSearchQuery(''); setActiveCategory('All Works');}}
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
      <footer className="w-full p-10 border-t border-zinc-100 text-zinc-500 text-sm">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="font-bold text-zinc-900 text-lg">The Atelier</div>
          <p>© 2024 The Digital Atelier. Curating the void with intention.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-zinc-900 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Contact</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Press Kit</a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
