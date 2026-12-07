import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { Vendor, VendorCategory } from '../../types';
import {
  Briefcase,
  Search,
  Plus,
  Edit3,
  Trash2,
  Star,
  Clock,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  X,
  Building,
  Sparkles,
  FileCheck
} from 'lucide-react';

export const VendorsManager: React.FC = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Partial<Vendor> | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    setLoading(true);
    try {
      const data = await dbService.getVendors();
      setVendors(data);
    } catch (error) {
      console.error('Error loading vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingVendor({
      vendorCode: `HOS-VEN-${Math.floor(10 + Math.random() * 90)}`,
      name: '',
      category: 'Artisan Guild',
      contactPerson: '',
      phone: '',
      email: '',
      city: '',
      state: 'Rajasthan',
      gstin: '',
      rating: 4.9,
      leadTimeDays: 7,
      paymentTerms: '50% Advance, 50% on Delivery',
      supplies: '',
      status: 'Active',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: Vendor) => {
    setEditingVendor(v);
    setIsModalOpen(true);
  };

  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVendor || !editingVendor.name) return;

    try {
      const toSave: Vendor = {
        ...editingVendor,
        id: editingVendor.id || `ven-${Date.now()}`,
        vendorCode: editingVendor.vendorCode || `HOS-VEN-${Date.now()}`,
        category: editingVendor.category || 'Artisan Guild',
        rating: Number(editingVendor.rating) || 4.9,
        leadTimeDays: Number(editingVendor.leadTimeDays) || 7,
        status: editingVendor.status || 'Active'
      } as Vendor;

      await dbService.saveVendor(toSave);
      setIsModalOpen(false);
      setToastMessage(editingVendor.id ? 'Vendor details updated' : 'New vendor partner added');
      setTimeout(() => setToastMessage(null), 3000);
      loadVendors();
    } catch (error) {
      console.error('Error saving vendor:', error);
    }
  };

  const handleDeleteVendor = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this vendor directory record?')) {
      await dbService.deleteVendor(id);
      setToastMessage('Vendor removed');
      setTimeout(() => setToastMessage(null), 3000);
      loadVendors();
    }
  };

  const vendorCategories: VendorCategory[] = [
    'Artisan Guild',
    'Bullion & 24K Gold Leaf',
    'Natural Minerals & Pigments',
    'Teakwood Framing',
    'Logistics & Secure Transport',
    'Packaging & Preservation'
  ];

  const filteredVendors = vendors.filter(v => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      v.name.toLowerCase().includes(q) ||
      v.contactPerson.toLowerCase().includes(q) ||
      v.city.toLowerCase().includes(q) ||
      v.supplies.toLowerCase().includes(q);

    const matchesCat = categoryFilter === 'ALL' || v.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const guildCount = vendors.filter(v => v.category === 'Artisan Guild').length;
  const bullionCount = vendors.filter(v => v.category === 'Bullion & 24K Gold Leaf').length;
  const avgLeadTime = vendors.length
    ? Math.round(vendors.reduce((acc, c) => acc + c.leadTimeDays, 0) / vendors.length)
    : 0;

  const getCategoryBadgeClass = (cat: VendorCategory) => {
    switch (cat) {
      case 'Artisan Guild':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'Bullion & 24K Gold Leaf':
        return 'bg-yellow-50 text-yellow-900 border-yellow-200';
      case 'Natural Minerals & Pigments':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'Teakwood Framing':
        return 'bg-orange-50 text-orange-900 border-orange-200';
      case 'Logistics & Secure Transport':
        return 'bg-indigo-50 text-indigo-900 border-indigo-200';
      case 'Packaging & Preservation':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-2xl flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-amber-50 border border-amber-100 text-amber-800">
            <Briefcase className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-tight">
              Vendor & Artisan Guild Management
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Directory of hereditary painting guilds, 24K bullion suppliers, teak framers, and secure couriers.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Vendor Partner</span>
        </button>
      </div>

      {/* Metrics Cards - Pastel Palette */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Verified Vendors</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">{vendors.length}</span>
            <span className="text-xs text-indigo-700 font-medium bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">Active Directory</span>
          </div>
        </div>

        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/70 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">Artisan Guilds</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-amber-950">{guildCount}</span>
            <span className="text-xs text-amber-800 font-medium bg-amber-100/80 px-2 py-0.5 rounded-lg border border-amber-200">Mewar & Tanjore</span>
          </div>
        </div>

        <div className="bg-yellow-50/60 p-4 rounded-2xl border border-yellow-200/70 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-yellow-800">24K Bullion Suppliers</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-yellow-950">{bullionCount}</span>
            <span className="text-xs text-yellow-800 font-medium bg-yellow-100/80 px-2 py-0.5 rounded-lg border border-yellow-200">Hallmarked</span>
          </div>
        </div>

        <div className="bg-sky-50/60 p-4 rounded-2xl border border-sky-200/70 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-800">Avg Guild Lead Time</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-sky-950">{avgLeadTime} Days</span>
            <span className="text-xs text-sky-800 font-medium bg-sky-100/80 px-2 py-0.5 rounded-lg border border-sky-200">Fulfillment Cycle</span>
          </div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search vendor by name, contact person, city, or supplied materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
              categoryFilter === 'ALL'
                ? 'bg-indigo-50 text-indigo-900 border-indigo-200/80'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Vendors ({vendors.length})
          </button>
          {vendorCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
                categoryFilter === cat
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Vendors Grid */}
      {filteredVendors.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-xs">
          <div className="max-w-sm mx-auto space-y-3">
            <Briefcase className="w-9 h-9 text-slate-300 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-slate-800">
              {vendors.length === 0 ? 'No Vendors Added Yet' : 'No Matching Vendors'}
            </h3>
            <p className="text-xs text-slate-500">
              {vendors.length === 0
                ? 'Start fresh by adding your artisan guilds, material suppliers, framers, or courier partners.'
                : 'Try adjusting your search or category filter.'}
            </p>
            {vendors.length === 0 && (
              <div className="pt-2">
                <button
                  onClick={handleOpenAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Vendor Partner</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVendors.map((vendor) => (
          <div
            key={vendor.id}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-semibold border ${getCategoryBadgeClass(vendor.category)}`}>
                  {vendor.category}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{vendor.vendorCode}</span>
              </div>

              <div>
                <h3 className="font-serif text-base font-bold text-slate-900">{vendor.name}</h3>
                <p className="text-xs text-slate-600 font-medium mt-0.5">{vendor.contactPerson}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-600 border border-slate-100">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{vendor.city}, {vendor.state}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{vendor.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{vendor.email}</span>
                </div>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Supplied Art Materials:</span>
                <p className="line-clamp-2 text-slate-700 bg-amber-50/40 p-2 rounded-lg border border-amber-100/60 text-[11px]">
                  {vendor.supplies}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[10px] block">Lead Time:</span>
                  <span className="font-semibold text-slate-800">{vendor.leadTimeDays} Days</span>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[10px] block">Rating:</span>
                  <span className="font-semibold text-amber-700">★ {vendor.rating} / 5.0</span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400">
                {vendor.gstin ? `GST: ${vendor.gstin}` : 'Registered Artisan'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(vendor)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-900 text-xs font-medium transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteVendor(vendor.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                  title="Remove Vendor"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      )}

      {/* Add / Edit Vendor Modal */}
      {isModalOpen && editingVendor && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSaveVendor} className="bg-white border border-slate-200/90 w-full max-w-2xl rounded-2xl p-6 space-y-4 shadow-2xl my-8 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                {editingVendor.id ? 'Edit Vendor Partner' : 'Onboard New Vendor / Artisan Guild'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="block text-slate-600 font-medium mb-1">Company / Guild Name *</label>
                <input
                  type="text"
                  value={editingVendor.name || ''}
                  onChange={(e) => setEditingVendor({ ...editingVendor, name: e.target.value })}
                  placeholder="e.g. Nathdwara Pichwai Ustad Guild"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Category *</label>
                <select
                  value={editingVendor.category || 'Artisan Guild'}
                  onChange={(e) => setEditingVendor({ ...editingVendor, category: e.target.value as VendorCategory })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {vendorCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Contact Person</label>
                <input
                  type="text"
                  value={editingVendor.contactPerson || ''}
                  onChange={(e) => setEditingVendor({ ...editingVendor, contactPerson: e.target.value })}
                  placeholder="e.g. Master Ramprasad Sharma"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Phone *</label>
                <input
                  type="text"
                  value={editingVendor.phone || ''}
                  onChange={(e) => setEditingVendor({ ...editingVendor, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={editingVendor.email || ''}
                  onChange={(e) => setEditingVendor({ ...editingVendor, email: e.target.value })}
                  placeholder="contact@artguild.org"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">City *</label>
                <input
                  type="text"
                  value={editingVendor.city || ''}
                  onChange={(e) => setEditingVendor({ ...editingVendor, city: e.target.value })}
                  placeholder="Nathdwara / Jaipur / Thanjavur"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">State</label>
                <input
                  type="text"
                  value={editingVendor.state || 'Rajasthan'}
                  onChange={(e) => setEditingVendor({ ...editingVendor, state: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Lead Time (Days)</label>
                <input
                  type="number"
                  value={editingVendor.leadTimeDays || 7}
                  onChange={(e) => setEditingVendor({ ...editingVendor, leadTimeDays: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">GSTIN Number</label>
                <input
                  type="text"
                  value={editingVendor.gstin || ''}
                  onChange={(e) => setEditingVendor({ ...editingVendor, gstin: e.target.value })}
                  placeholder="08AABCN1234F1Z9"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">Supplied Art Materials & Services *</label>
              <textarea
                rows={2}
                value={editingVendor.supplies || ''}
                onChange={(e) => setEditingVendor({ ...editingVendor, supplies: e.target.value })}
                placeholder="e.g. Authentic Mewar School Pichwai on Handloom Cotton with Natural Stone Colors..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">Payment Terms</label>
              <input
                type="text"
                value={editingVendor.paymentTerms || ''}
                onChange={(e) => setEditingVendor({ ...editingVendor, paymentTerms: e.target.value })}
                placeholder="e.g. 50% Advance, 50% on Guild Signoff"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                Save Vendor Partner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
