import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Product, BusinessSettings } from '../../types';
import { DataService, initialSettings, getImageUrl } from '../../services/db';
import { Search, Filter, Sparkles, ArrowRight, Eye, PackageX, ChevronRight, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface ProductsProps {
  settings?: BusinessSettings;
}

export const Products: React.FC<ProductsProps> = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'name' | 'discount'>('featured');
  const [loading, setLoading] = useState<boolean>(true);
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    Promise.all([DataService.getProducts(), DataService.getCategories()]).then(([prods, cats]) => {
      setProducts(prods);
      setCategories([{ id: 'All', name: 'All Collections' }, ...cats.map(c => ({ id: c.id, name: c.name }))]);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) {
      setSelectedCategory(cat);
    }
    const q = searchParams.get('search');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  let filteredProducts = products.filter((product) => {
    // Match category by ID or name
    let matchesCategory = true;
    if (selectedCategory !== 'All') {
      const target = selectedCategory.toLowerCase();
      const pCatId = (product.categoryId || '').toLowerCase();
      const pCatName = (product.categoryName || product.category || '').toLowerCase();
      matchesCategory = pCatId.includes(target) || pCatName.includes(target) || target.includes(pCatId);
    }

    const nameStr = (product.title || product.productName || '').toLowerCase();
    const codeStr = (product.productCode || '').toLowerCase();
    const descStr = (product.description || '').toLowerCase();
    const spaceStr = (product.spaceCategory || '').toLowerCase();
    const matchesSearch =
      nameStr.includes(searchQuery.toLowerCase()) ||
      codeStr.includes(searchQuery.toLowerCase()) ||
      descStr.includes(searchQuery.toLowerCase()) ||
      spaceStr.includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (sortBy === 'price-low') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-high') {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'name') {
    filteredProducts.sort((a, b) => (a.title || a.productName || '').localeCompare(b.title || b.productName || ''));
  } else if (sortBy === 'discount') {
    filteredProducts.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
  }

  return (
    <div className="bg-[#FAF8F5] min-h-screen text-[#01173C] pt-6 pb-24 font-sans">
      
      {/* Header Banner */}
      <div className="bg-white text-slate-900 py-12 mb-8 border-b border-slate-200/80 shadow-xs relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-2">
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-amber-700">Artisan Archival Catalog</span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Indian Art & Heritage Masterpieces
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-xs sm:text-sm font-light">
            Direct from 4th generation Nathdwara, Jaipur, & Tanjore guild ustads. 100% certified 24K gold foil, natural gemstone pigments, and museum-grade teak packaging.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200/80 p-4 sm:p-5 shadow-xs mb-8 flex flex-col md:flex-row gap-4 items-center justify-between rounded-2xl">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, medium, room space, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 rounded-xl"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider shrink-0">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none rounded-xl"
            >
              <option value="featured">Featured Curations</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Categories Scroller Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setSelectedCategory(c.id);
                setSearchParams(c.id === 'All' ? {} : { category: c.id });
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedCategory === c.id
                  ? 'bg-[#01173C] text-white border-[#01173C] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Product Count Indicator */}
        <div className="flex items-center justify-between mb-6 text-xs text-slate-500">
          <span>Showing <strong className="text-slate-900">{filteredProducts.length}</strong> masterworks</span>
          {searchQuery && (
            <span>Search results for "<strong className="text-slate-900">{searchQuery}</strong>"</span>
          )}
        </div>

        {/* Product Grid - Vaaree Inspired Cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-4 animate-pulse">
                <div className="aspect-[4/3] bg-slate-100 rounded-xl" />
                <div className="h-4 w-1/3 bg-slate-100 rounded" />
                <div className="h-5 w-3/4 bg-slate-100 rounded" />
                <div className="h-8 w-full bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const title = product.title || product.productName || 'Artpiece';
              const mrp = product.mrp || Math.round((product.price * 1.25) / 100) * 100;
              const discount = product.discountPercent || Math.max(10, Math.round(((mrp - product.price) / mrp) * 100));

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                      <img
                        src={getImageUrl(product.imageUrl)}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute top-3 left-3 flex flex-col gap-1">
                        <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-600 text-white shadow-xs">
                          {discount}% OFF
                        </span>
                        {product.medium && (
                          <span className="px-2 py-0.5 text-[9px] font-semibold rounded-md bg-white/90 backdrop-blur-xs text-slate-800 shadow-xs border border-slate-200/60">
                            {product.medium}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                        <span>{product.categoryName || product.category}</span>
                        <span className="flex items-center gap-1 text-slate-500 font-mono font-semibold">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          {product.rating || 4.9} ({product.reviewCount || 24})
                        </span>
                      </div>

                      <Link to={`/products/${product.id}`}>
                        <h3 className="font-serif font-bold text-sm text-slate-900 group-hover:text-indigo-900 transition-colors line-clamp-1">
                          {title}
                        </h3>
                      </Link>

                      <p className="text-xs text-slate-500 font-light line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>

                      <div className="pt-2 flex items-baseline gap-2 border-t border-slate-100">
                        <span className="text-base font-bold text-slate-900">
                          ₹{product.price?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ₹{mrp.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 ml-auto">
                          Save ₹{(mrp - product.price).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => addToCart(product)}
                      className="flex-1 py-2 rounded-xl bg-[#01173C] hover:bg-indigo-950 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                      <span>Add to Bag</span>
                    </button>
                    <Link
                      to={`/products/${product.id}`}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-16 text-center shadow-xs max-w-xl mx-auto my-12">
            <div className="w-16 h-16 bg-slate-100 text-[#01173C] mx-auto flex items-center justify-center mb-4 rounded-full">
              <PackageX className="w-8 h-8 text-amber-700" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-slate-900 mb-2">No Matching Masterpieces Found</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Try adjusting your search terms or selecting a different category.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setSearchParams({});
              }}
              className="px-6 py-2.5 bg-[#01173C] text-white text-xs font-semibold rounded-full shadow-md hover:bg-indigo-950 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
