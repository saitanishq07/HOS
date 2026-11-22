import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Award,
  Eye,
  Truck,
  ShoppingBag,
  Star,
  CheckCircle2,
  Box,
  Palette,
  Heart,
  X,
  ChevronRight,
  Layers,
  MapPin
} from 'lucide-react';
import { Product, BusinessSettings } from '../../types';
import { DataService, initialSettings, getImageUrl } from '../../services/db';
import { HeroSlider } from '../../components/public/HeroSlider';
import { useCart } from '../../context/CartContext';

interface HomeProps {
  settings?: BusinessSettings;
}

export const Home: React.FC<HomeProps> = () => {
  const [settings, setSettings] = useState<BusinessSettings>(initialSettings);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('All');
  const { addToCart, openCart } = useCart();

  useEffect(() => {
    DataService.getSettings().then(setSettings);
    DataService.getProducts().then((products) => {
      setFeaturedProducts(products);
    });
  }, []);

  // Vaaree Circular Visual Category Pills
  const visualCategories = [
    { name: 'Pichwai Art', query: 'pichwai', image: '/images/art_product_01.jpeg', count: '14 Pieces' },
    { name: 'Brassware Reliefs', query: 'brassware', image: '/images/art_product_06.jpeg', count: '9 Pieces' },
    { name: 'Traditional Masks', query: 'masks', image: '/images/art_product_14.jpeg', count: '8 Pieces' },
    { name: 'Court Miniatures', query: 'miniatures', image: '/images/art_product_05.jpeg', count: '7 Pieces' },
    { name: 'Lotus & Peacocks', query: 'pichwai', image: '/images/art_product_02.jpeg', count: '11 Pieces' },
    { name: 'Tree of Life', query: 'pichwai', image: '/images/art_product_04.jpeg', count: '6 Pieces' },
    { name: 'Sacred Idols', query: 'brassware', image: '/images/art_product_07.jpeg', count: '5 Pieces' },
    { name: 'Heritage Decor', query: 'decor', image: '/images/art_product_28.jpeg', count: '6 Pieces' },
  ];

  // 4 Vaaree Trust Pillars
  const trustPillars = [
    {
      icon: Palette,
      title: 'Direct From Master Ustads',
      subtitle: 'Hereditary Guild Artists',
      desc: 'No middleman markups. Directly curated from 4th generation Nathdwara, Jaipur, & Tanjore artisan families.'
    },
    {
      icon: ShieldCheck,
      title: '100% Certified 24K Gold',
      subtitle: 'Hallmarked Purity Assay',
      desc: 'Genuine 24-karat gold leaf foil and certified natural stone pigments with signed deed of provenance.'
    },
    {
      icon: Box,
      title: 'Museum-Grade Packaging',
      subtitle: 'Reinforced Teak Crates',
      desc: 'Double-crated in seasoned teakwood with climate-resistant seals and velvet shock-absorbing padding.'
    },
    {
      icon: Truck,
      title: 'White-Glove Insured Delivery',
      subtitle: 'Zero-Damage Guarantee',
      desc: 'Specialized art transit couriers with 100% transit insurance cover and real-time OTP verification.'
    }
  ];

  const displayedProducts = activeCategoryTab === 'All'
    ? featuredProducts.slice(0, 8)
    : featuredProducts.filter(p => {
        const cat = `${p.category || ''} ${p.categoryName || ''}`.toLowerCase();
        if (activeCategoryTab === 'Pichwai Art') return cat.includes('pichwai');
        if (activeCategoryTab === 'Brassware & Relief') return cat.includes('brass') || cat.includes('relief');
        if (activeCategoryTab === 'Miniature Paintings') return cat.includes('miniature');
        if (activeCategoryTab === 'Traditional Masks') return cat.includes('mask') || cat.includes('sculpture');
        if (activeCategoryTab === 'Heritage Decor') return cat.includes('decor');
        return true;
      }).slice(0, 8);

  return (
    <div className="bg-[#FAF8F5] text-slate-900 font-sans overflow-x-hidden">

      {/* 1. HERO SLIDER */}
      <HeroSlider />

      {/* 2. VAAREE CIRCULAR / SQUIRCLE VISUAL CATEGORY CAROUSEL */}
      <section className="py-8 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Explore Collections</span>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900">Popular Artisanal Artforms</h2>
            </div>
            <Link
              to="/products"
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-3 pt-1 scrollbar-none">
            {visualCategories.map((cat, idx) => (
              <Link
                key={idx}
                to={`/products?category=${cat.query}`}
                className="flex flex-col items-center group shrink-0 w-20 sm:w-24 text-center transition-transform hover:-translate-y-1"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500 shadow-sm group-hover:shadow-md transition-shadow">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-100">
                    <img
                      src={getImageUrl(cat.image)}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <span className="mt-2 text-xs font-semibold text-slate-800 group-hover:text-amber-800 transition-colors line-clamp-1">
                  {cat.name}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. VAAREE 4 TRUST PILLARS GRID */}
      <section className="py-12 bg-[#FAF8F5] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4 hover:shadow-md hover:border-amber-300/80 transition-all"
                >
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-800 shrink-0">
                    <Icon className="w-6 h-6 text-amber-700" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 text-sm">{pillar.title}</h3>
                    <p className="text-[10px] uppercase font-semibold tracking-wider text-amber-700">
                      {pillar.subtitle}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed font-light">{pillar.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. VAAREE-STYLE RICH PRODUCT CARDS SHOWCASE */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-amber-700">Handcrafted Catalog</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Curated Heirloom Artworks
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(['All', 'Pichwai Art', 'Brassware & Relief', 'Miniature Paintings', 'Traditional Masks', 'Heritage Decor'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveCategoryTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                    activeCategoryTab === tab
                      ? 'bg-[#01173C] text-white border-[#01173C] shadow-xs'
                      : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedProducts.map((prod) => {
              const title = prod.title || prod.productName || 'Artpiece';
              const mrp = prod.mrp || Math.round((prod.price * 1.25) / 100) * 100;
              const discount = prod.discountPercent || Math.max(10, Math.round(((mrp - prod.price) / mrp) * 100));

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    {/* Image with Vaaree discount pill & inspection quick button */}
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                      <img
                        src={getImageUrl(prod.imageUrl)}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      {/* Discount Pill */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1">
                        <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-600 text-white shadow-xs">
                          {discount}% OFF
                        </span>
                        {prod.medium && (
                          <span className="px-2 py-0.5 text-[9px] font-semibold rounded-md bg-white/90 backdrop-blur-xs text-slate-800 shadow-xs border border-slate-200/60">
                            {prod.medium}
                          </span>
                        )}
                      </div>

                      {/* Quick Inspect Button */}
                      <button
                        onClick={() => setSelectedProduct(prod)}
                        className="absolute bottom-3 right-3 p-2 rounded-full bg-white/90 text-slate-800 hover:text-amber-800 shadow-md border border-slate-200 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Quick Inspect"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                        <span>{prod.categoryName || prod.category}</span>
                        <span className="flex items-center gap-1 text-slate-500 font-mono font-semibold">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          {prod.rating || 4.9} ({prod.reviewCount || 24})
                        </span>
                      </div>

                      <Link to={`/products/${prod.id}`}>
                        <h3 className="font-serif font-bold text-sm text-slate-900 group-hover:text-indigo-900 transition-colors line-clamp-1">
                          {title}
                        </h3>
                      </Link>

                      <p className="text-xs text-slate-500 font-light line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>

                      {/* Pricing with strikethrough MRP */}
                      <div className="pt-2 flex items-baseline gap-2 border-t border-slate-100">
                        <span className="text-base font-bold text-slate-900">
                          ₹{prod.price?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ₹{mrp.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 ml-auto">
                          Save ₹{(mrp - prod.price).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Add to Inquiry Bag Action Bar */}
                  <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => addToCart(prod)}
                      className="w-full py-2.5 rounded-xl bg-[#01173C] hover:bg-indigo-950 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-transform active:scale-95"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                      <span>Add to Inquiry Bag</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold uppercase tracking-wider transition-all"
            >
              <span>Explore All 45+ Masterpieces</span>
              <ArrowRight className="w-4 h-4 text-amber-700" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. COLLECTOR REVIEWS & PROOF (VAAREE STYLE SOCIAL PROOF) */}
      <section className="py-16 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-amber-700">Patron Testimonials</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Treasured in Discerning Homes
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-light">
              Read how collectors across Mumbai, Hyderabad, Bengaluru, and New Delhi experience our authentic heritage art.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                patron: 'Shri Vikramaditya Singhania',
                city: 'South Mumbai',
                piece: '24K Gold Srinathji Medallion',
                rating: 5,
                comment: 'The 24K gold foil detailing and pure mineral pigments are breathtaking. The teakwood crate arrived in pristine condition with white-glove courier handling.'
              },
              {
                patron: 'Radhika Chettiar',
                city: 'Poes Garden, Chennai',
                piece: 'Framed Brass Nandi on Silk Brocade',
                rating: 5,
                comment: 'Exquisite lost-wax brass relief mounted on royal brocade. It is the spiritual centerpiece of our ancestral home entrance. Highly recommend House of Seetah.'
              },
              {
                patron: 'Dr. K. S. Reddy',
                city: 'Jubilee Hills, Hyderabad',
                piece: 'Sacred Lotus Peacock Pichwai Panel',
                rating: 5,
                comment: 'Visited their Jubilee Hills gallery personally. The craftsmanship of the Nathdwara guild artists is authentic and radiant in every lighting angle.'
              }
            ].map((rev, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed italic font-light">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{rev.patron}</h4>
                    <span className="text-[10px] text-slate-400">{rev.city}</span>
                  </div>
                  <span className="text-[9px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Verified Patron
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LIGHTBOX MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 border border-slate-200 max-w-2xl w-full p-6 relative overflow-hidden shadow-2xl space-y-4 rounded-2xl">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="aspect-[4/3] overflow-hidden bg-slate-100 border border-slate-200 rounded-xl">
              <img
                src={getImageUrl(selectedProduct.imageUrl)}
                alt={selectedProduct.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest font-bold text-amber-700">
                {selectedProduct.categoryName || selectedProduct.category}
              </span>
              <h3 className="font-serif text-2xl font-bold text-slate-900 mt-1">
                {selectedProduct.title || selectedProduct.productName}
              </h3>
              <p className="text-xs text-slate-600 mt-2">{selectedProduct.description}</p>
              
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-bold text-slate-900">
                  ₹{selectedProduct.price?.toLocaleString('en-IN')}
                </span>
                {selectedProduct.mrp && (
                  <span className="text-sm text-slate-400 line-through">
                    ₹{selectedProduct.mrp.toLocaleString('en-IN')}
                  </span>
                )}
                <span className="text-xs font-bold text-emerald-700 ml-2">
                  (Includes GST & Pan-India Insured Transit)
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
              <button
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="px-6 py-3 bg-[#01173C] hover:bg-indigo-950 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 rounded-xl shadow-md"
              >
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                <span>Add to Inquiry Bag</span>
              </button>

              <Link
                to={`/products/${selectedProduct.id}`}
                className="text-xs text-indigo-700 hover:text-indigo-900 font-semibold uppercase tracking-wider"
              >
                View Full Specifications →
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
