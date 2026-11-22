import React, { useState, useEffect } from 'react';
import { dbService, getImageUrl } from '../../services/db';
import { Product, Category } from '../../types';
import { Package, Plus, Search, Edit3, Trash2, Layers, Check, X, Tag, Sparkles, FolderPlus } from 'lucide-react';

export const ProductsManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');

  // Product modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Category modal state
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);

  useEffect(() => {
    loadCatalogData();
  }, []);

  const loadCatalogData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        dbService.getProducts(),
        dbService.getCategories()
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (error) {
      console.error('Error loading product catalog:', error);
    } finally {
      setLoading(false);
    }
  };

  // Product Actions
  const handleOpenAddProduct = () => {
    const defaultCat = categories[0] || { id: 'pichwai', name: 'Pichwai & Traditional Art' };
    setEditingProduct({
      title: '',
      productCode: `HOS-ART-${Math.floor(100 + Math.random() * 900)}`,
      categoryId: defaultCat.id,
      categoryName: defaultCat.name,
      price: 18500,
      mrp: 24000,
      discountPercent: 23,
      hsnCode: '97011010',
      description: '',
      dimensions: '24 x 24 Inches',
      medium: 'Natural Pigments & 24K Gold Foil on Cotton',
      artworkEra: 'Traditional Mewar Revival',
      inStock: true,
      featured: true,
      rating: 4.9,
      reviewCount: 18,
      spaceCategory: 'Living Room',
      imageUrl: '/images/art_product_01.jpeg',
      galleryImages: ['/images/art_product_01.jpeg']
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct({
      ...prod,
      mrp: prod.mrp || Math.round((prod.price * 1.25) / 100) * 100,
      discountPercent: prod.discountPercent || Math.max(10, Math.round((((prod.mrp || prod.price * 1.25) - prod.price) / (prod.mrp || prod.price * 1.25)) * 100)),
      rating: prod.rating || 4.9,
      reviewCount: prod.reviewCount || 24,
      spaceCategory: prod.spaceCategory || 'Living Room'
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.title) return;

    try {
      const price = Number(editingProduct.price) || 0;
      const mrp = Number(editingProduct.mrp) || Math.round((price * 1.25) / 100) * 100;
      const discountPercent = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

      const toSave: Product = {
        ...editingProduct,
        id: editingProduct.id || `art-${Date.now()}`,
        productName: editingProduct.title,
        price,
        mrp,
        discountPercent,
        rating: Number(editingProduct.rating) || 4.9,
        reviewCount: Number(editingProduct.reviewCount) || 20,
        imageUrl: editingProduct.imageUrl || '/images/art_product_01.jpeg'
      } as Product;

      await dbService.saveProduct(toSave);
      setIsProductModalOpen(false);
      loadCatalogData();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this artwork from the catalog?')) {
      await dbService.deleteProduct(id);
      loadCatalogData();
    }
  };

  // Category Actions
  const handleOpenAddCategory = () => {
    setEditingCategory({
      id: '',
      name: '',
      description: '',
      imageUrl: '/images/art_product_01.jpeg'
    });
    setIsCatModalOpen(true);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name) return;

    try {
      const slug = editingCategory.id?.trim() || editingCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const toSave: Category = {
        id: slug,
        name: editingCategory.name,
        description: editingCategory.description || '',
        imageUrl: editingCategory.imageUrl || '/images/art_product_01.jpeg'
      };

      await dbService.saveCategory(toSave);
      setIsCatModalOpen(false);
      loadCatalogData();
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    const prodsInCat = products.filter(p => p.categoryId === catId);
    if (prodsInCat.length > 0) {
      alert(`Cannot delete this category because ${prodsInCat.length} artwork(s) are assigned to it. Reassign them first.`);
      return;
    }
    if (window.confirm('Delete this category?')) {
      await dbService.deleteCategory(catId);
      loadCatalogData();
    }
  };

  const filteredProducts = products.filter(p => {
    const titleStr = (p.title || p.productName || '').toLowerCase();
    const descStr = (p.description || '').toLowerCase();
    const matchesSearch = titleStr.includes(searchTerm.toLowerCase()) || descStr.includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || p.categoryId === selectedCat;
    return matchesSearch && matchesCat;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700">
              <Package className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-tight">
                Product & Category Management
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Organize artisanal collections, categories, MRPs, discounts, and inventory status.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200/80 shadow-xs">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'products'
                ? 'bg-indigo-50 text-indigo-900 border border-indigo-200/80 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Products ({products.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'categories'
                ? 'bg-indigo-50 text-indigo-900 border border-indigo-200/80 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Categories ({categories.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PRODUCTS CATALOG */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Action & Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search artworks by title, medium, HSN, or dimensions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              <button
                onClick={() => setSelectedCat('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCat === 'ALL'
                    ? 'bg-indigo-50 text-indigo-900 border border-indigo-200/80 shadow-xs'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                All ({products.length})
              </button>
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedCat === c.id
                      ? 'bg-indigo-50 text-indigo-900 border border-indigo-200/80 shadow-xs'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {c.name}
                </button>
              ))}
              <button
                onClick={handleOpenAddProduct}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 shrink-0 transition-transform active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add Artwork</span>
              </button>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((prod) => {
              const mrp = prod.mrp || Math.round((prod.price * 1.25) / 100) * 100;
              const discount = prod.discountPercent || Math.max(10, Math.round(((mrp - prod.price) / mrp) * 100));

              return (
                <div key={prod.id} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden group shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                      <img
                        src={getImageUrl(prod.imageUrl)}
                        alt={prod.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                        <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-600 text-white shadow-xs">
                          {discount}% OFF
                        </span>
                        {prod.medium && (
                          <span className="px-2 py-0.5 text-[9px] font-semibold rounded-md bg-white/90 backdrop-blur-xs text-slate-700 shadow-xs border border-slate-200/60">
                            {prod.medium}
                          </span>
                        )}
                      </div>
                      <span className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 text-[10px] font-semibold rounded-md shadow-xs border ${
                        prod.inStock ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80' : 'bg-amber-50 text-amber-800 border-amber-200/80'
                      }`}>
                        {prod.inStock ? 'In Stock' : 'Made to Order'}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                        <span>{prod.categoryName || prod.category}</span>
                        <span className="text-slate-400 font-mono">★ {prod.rating || 4.9} ({prod.reviewCount || 24})</span>
                      </div>
                      <h3 className="font-serif text-sm font-bold text-slate-900 line-clamp-1">{prod.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{prod.description}</p>
                      
                      {/* Price with strikethrough MRP */}
                      <div className="pt-2 flex items-baseline justify-between border-t border-slate-100">
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-bold text-slate-900">₹{prod.price.toLocaleString('en-IN')}</span>
                          <span className="text-xs text-slate-400 line-through">₹{mrp.toLocaleString('en-IN')}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">HSN: {prod.hsnCode || '9701'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleOpenEditProduct(prod)}
                      className="flex-1 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-900 text-xs font-medium transition-colors border border-slate-200/70 flex items-center justify-center space-x-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="p-1.5 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors border border-slate-200/70"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORY MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Artwork Categories ({categories.length})</h2>
              <p className="text-xs text-slate-500">Categories define the storefront navigation, filter strips, and room collections.</p>
            </div>
            <button
              onClick={handleOpenAddCategory}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-transform active:scale-95"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add New Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const productCount = products.filter(p => p.categoryId === cat.id).length;
              return (
                <div key={cat.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <img
                      src={getImageUrl(cat.imageUrl)}
                      alt={cat.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200/80 shrink-0"
                    />
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                        {cat.id}
                      </span>
                      <h3 className="font-serif text-sm font-bold text-slate-900 truncate">{cat.name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{cat.description || 'No description provided.'}</p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                      {productCount} {productCount === 1 ? 'Artwork' : 'Artworks'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditCategory(cat)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-900 text-xs font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSaveProduct} className="bg-white border border-slate-200/90 w-full max-w-2xl rounded-2xl p-6 space-y-4 shadow-2xl my-8 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                {editingProduct.id ? 'Edit Artwork Piece' : 'Add New Heritage Artwork'}
              </h3>
              <button type="button" onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="block text-slate-600 font-medium mb-1">Artwork Title *</label>
                <input
                  type="text"
                  value={editingProduct.title || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Category *</label>
                <select
                  value={editingProduct.categoryId || ''}
                  onChange={(e) => {
                    const cat = categories.find(c => c.id === e.target.value);
                    setEditingProduct({
                      ...editingProduct,
                      categoryId: e.target.value,
                      categoryName: cat?.name || ''
                    });
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Curated Room Space (Vaaree Style)</label>
                <select
                  value={editingProduct.spaceCategory || 'Living Room'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, spaceCategory: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="Pooja Sanctum">Pooja Sanctum</option>
                  <option value="Living Room">Living Room Masterpiece</option>
                  <option value="Fine Dining">Fine Heritage Dining</option>
                  <option value="Foyer & Entrance">Foyer & Entrance</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  value={editingProduct.price || 0}
                  onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">MRP / Strikethrough Price (₹)</label>
                <input
                  type="number"
                  value={editingProduct.mrp || 0}
                  onChange={(e) => setEditingProduct({ ...editingProduct, mrp: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Primary Image Path *</label>
                <input
                  type="text"
                  value={editingProduct.imageUrl || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="/images/art_product_01.jpeg"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Dimensions</label>
                <input
                  type="text"
                  value={editingProduct.dimensions || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, dimensions: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="24 x 24 Inches"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Medium / Material</label>
                <input
                  type="text"
                  value={editingProduct.medium || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, medium: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="Natural Pigments & 24K Gold Leaf"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">HSN Code</label>
                <input
                  type="text"
                  value={editingProduct.hsnCode || '97011010'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, hsnCode: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">Art Description</label>
              <textarea
                rows={3}
                value={editingProduct.description || ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex items-center space-x-6 pt-2">
              <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.inStock || false}
                  onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <span>In Stock & Ready for Dispatch</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.featured || false}
                  onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <span>Feature on Home Showcase</span>
              </label>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Add / Edit Modal */}
      {isCatModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveCategory} className="bg-white border border-slate-200/90 w-full max-w-lg rounded-2xl p-6 space-y-4 shadow-2xl text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                {editingCategory.id ? 'Edit Category' : 'Create New Category'}
              </h3>
              <button type="button" onClick={() => setIsCatModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Category Name *</label>
                <input
                  type="text"
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  placeholder="e.g. Sacred Pichwai Art"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Category Slug / ID</label>
                <input
                  type="text"
                  value={editingCategory.id || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, id: e.target.value })}
                  placeholder="e.g. pichwai (auto-generated if empty)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Banner Image Path</label>
                <input
                  type="text"
                  value={editingCategory.imageUrl || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, imageUrl: e.target.value })}
                  placeholder="/images/art_product_01.jpeg"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  placeholder="Brief description of this collection..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
