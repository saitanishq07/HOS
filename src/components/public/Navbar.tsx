import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  MapPin,
  Phone
} from 'lucide-react';
import { BusinessSettings } from '../../types';
import { initialSettings, getImageUrl } from '../../services/db';
import { useCart } from '../../context/CartContext';

interface NavbarProps {
  settings?: BusinessSettings;
}

export const Navbar: React.FC<NavbarProps> = ({ settings = initialSettings }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const { totalItems, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const searchPlaceholders = [
    'Search for Sacred Pichwai Medallions...',
    'Search for Framed Brass Nandi Reliefs...',
    'Search for Traditional Folk Masks...',
    'Search for Radha Krishna Miniatures...',
    'Search for Certified 24K Gold Artworks...'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % searchPlaceholders.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const categoryNavItems = [
    { name: 'All Artworks', path: '/products' },
    { name: 'Sacred Pichwai', path: '/products?category=pichwai' },
    { name: 'Brassware & Reliefs', path: '/products?category=brassware' },
    { name: 'Traditional Masks', path: '/products?category=masks' },
    { name: 'Miniature Paintings', path: '/products?category=miniatures' },
    { name: 'Cultural Decor', path: '/products?category=decor' },
    { name: 'Gallery Showcase', path: '/gallery' },
    { name: 'Track Order', path: '/track-order' }
  ];

  const isActive = (path: string) => {
    if (path.includes('?')) {
      return location.pathname + location.search === path;
    }
    return location.pathname === path && !location.search;
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-xs font-sans">
      {/* Main Brand & Search Bar Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex items-center justify-between gap-4 sm:gap-8">
          {/* Logo & Brand Crest */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src={getImageUrl(settings.logoUrl)}
              alt={settings.companyName}
              className="h-10 sm:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getImageUrl('logo.png');
              }}
            />
            <div className="flex flex-col">
              <span className="font-serif font-bold text-base sm:text-xl tracking-[0.15em] text-[#01173C] group-hover:text-indigo-900 transition-colors">
                HOUSE OF SEETAH
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-amber-700 font-semibold">
                {settings.tagline || 'Indian Art & Heritage Decor'}
              </span>
            </div>
          </Link>

          {/* Prominent Vaaree-Style Search Bar (Desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-xl relative items-center"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholders[placeholderIndex]}
              className="w-full pl-11 pr-24 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 transition-all shadow-xs"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-4 py-1.5 bg-[#01173C] hover:bg-indigo-900 text-white rounded-full text-xs font-semibold tracking-wider transition-colors"
            >
              Search
            </button>
          </form>

          {/* Right Action Icons & Badges */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Track Order Quick Link */}
            <Link
              to="/track-order"
              className="hidden lg:flex items-center gap-1.5 text-xs text-slate-700 hover:text-amber-800 transition-colors font-medium px-2 py-1 rounded-lg hover:bg-slate-50"
              title="Track Order Status"
            >
              <Truck className="w-4 h-4 text-amber-600" />
              <span>Track Order</span>
            </Link>

            {/* Wishlist Link */}
            <Link
              to="/products"
              className="relative p-2 text-slate-700 hover:text-rose-600 transition-colors"
              title="Saved Masterpieces"
            >
              <Heart className="w-5 h-5 text-slate-700" />
            </Link>

            {/* Inquiry Bag / Cart (Vaaree style) */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 p-2 text-slate-800 hover:text-amber-800 transition-colors group"
              aria-label="Inquiry Bag"
              title="View Inquiry Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-[#01173C] group-hover:scale-105 transition-transform" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-amber-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="hidden xl:inline text-xs font-semibold text-slate-800">Bag</span>
            </button>

            {/* Admin Portal Link */}
            <Link
              to="/admin/products"
              className="p-2 text-slate-400 hover:text-indigo-900 transition-colors rounded-lg hover:bg-slate-50"
              title="Artisan Admin Suite"
            >
              <ShieldCheck className="w-5 h-5" />
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-3 md:hidden relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholders[placeholderIndex]}
            className="w-full pl-10 pr-20 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-900 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1 px-3 py-1 bg-[#01173C] text-white rounded-full text-xs font-semibold"
          >
            Search
          </button>
        </form>
      </div>

      {/* Secondary Horizontal Category Navigation Strip (Vaaree Signature) */}
      <div className="bg-[#FAF8F5] border-t border-slate-200/70 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 sm:gap-8 py-2 text-xs font-medium tracking-wide whitespace-nowrap">
          {categoryNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`transition-colors py-1 border-b-2 ${
                isActive(item.path)
                  ? 'text-[#01173C] font-bold border-amber-600'
                  : 'text-slate-600 hover:text-[#01173C] border-transparent'
              }`}
            >
              {item.name}
            </Link>
          ))}
          <Link
            to="/about"
            className="text-slate-600 hover:text-[#01173C] transition-colors py-1 border-b-2 border-transparent ml-auto hidden md:inline"
          >
            About Atelier
          </Link>
          <Link
            to="/contact"
            className="text-slate-600 hover:text-[#01173C] transition-colors py-1 border-b-2 border-transparent hidden md:inline"
          >
            Showroom & Contact
          </Link>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4 shadow-xl">
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Categories</span>
            {categoryNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-xs font-medium text-slate-700 hover:text-indigo-950 border-b border-slate-100"
              >
                <span>{item.name}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            ))}
          </div>

          <div className="pt-3 space-y-2">
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs font-medium text-slate-700 py-1.5"
            >
              About House of Seetah
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs font-medium text-slate-700 py-1.5"
            >
              Jubilee Hills Showroom
            </Link>
            <Link
              to="/admin/products"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-50 p-2.5 rounded-xl border border-indigo-100"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-700" />
              <span>Artisan Admin Suite</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
