import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { InventoryMovement, MovementType, Product } from '../../types';
import {
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Plus,
  Filter,
  Package,
  Calendar,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Layers,
  FileText
} from 'lucide-react';

export const InventoryHistory: React.FC = () => {
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Movement form state
  const [newMovement, setNewMovement] = useState<Partial<InventoryMovement>>({
    type: 'IN',
    itemId: '',
    itemName: '',
    itemCategory: 'Pichwai & Traditional Art',
    sku: '',
    quantity: 1,
    balanceAfter: 5,
    reason: 'Artisan Guild Batch Receipt',
    referenceType: 'Purchase / Restock',
    referenceNumber: '',
    date: new Date().toISOString().split('T')[0],
    loggedBy: 'admin@houseofseetah.com',
    notes: ''
  });

  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async () => {
    setLoading(true);
    try {
      const [movs, prods] = await Promise.all([
        dbService.getInventoryMovements(),
        dbService.getProducts()
      ]);
      setMovements(movs);
      setProducts(prods);
      if (prods.length > 0) {
        setNewMovement(prev => ({
          ...prev,
          itemId: prods[0].id,
          itemName: prods[0].title || prods[0].productName || '',
          sku: prods[0].productCode || 'HOS-ART-001',
          itemCategory: prods[0].categoryName || prods[0].category
        }));
      }
    } catch (error) {
      console.error('Error loading inventory movements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMovement.itemName || !newMovement.quantity) return;

    try {
      await dbService.recordInventoryMovement({
        type: (newMovement.type as MovementType) || 'IN',
        itemId: newMovement.itemId || `item-${Date.now()}`,
        itemName: newMovement.itemName,
        itemCategory: newMovement.itemCategory || 'Pichwai & Traditional Art',
        sku: newMovement.sku || 'HOS-SKU',
        quantity: Number(newMovement.quantity) || 1,
        balanceAfter: Number(newMovement.balanceAfter) || 10,
        reason: newMovement.reason || 'Manual Adjustment',
        referenceType: newMovement.referenceType || 'Purchase / Restock',
        referenceNumber: newMovement.referenceNumber || `REF-${Math.floor(100 + Math.random() * 900)}`,
        date: newMovement.date || new Date().toISOString().split('T')[0],
        loggedBy: newMovement.loggedBy || 'admin@houseofseetah.com',
        notes: newMovement.notes || ''
      });

      setIsModalOpen(false);
      setToastMessage(`Stock ${newMovement.type} movement recorded successfully`);
      setTimeout(() => setToastMessage(null), 3000);
      loadInventoryData();
    } catch (error) {
      console.error('Error recording movement:', error);
    }
  };

  const filteredMovements = movements.filter(m => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      m.movementNumber.toLowerCase().includes(q) ||
      m.itemName.toLowerCase().includes(q) ||
      (m.sku && m.sku.toLowerCase().includes(q)) ||
      m.reason.toLowerCase().includes(q) ||
      (m.referenceNumber && m.referenceNumber.toLowerCase().includes(q));

    const matchesType = typeFilter === 'ALL' || m.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const totalInUnits = movements.filter(m => m.type === 'IN').reduce((acc, m) => acc + m.quantity, 0);
  const totalOutUnits = movements.filter(m => m.type === 'OUT').reduce((acc, m) => acc + m.quantity, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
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
          <span className="p-2 rounded-xl bg-sky-50 border border-sky-100 text-sky-800">
            <ArrowLeftRight className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-tight">
              Inventory History ("OUT and IN")
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Transparent chronological ledger tracking all artwork receipts (Stock IN) and patron dispatches (Stock OUT).
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Record Stock Movement</span>
        </button>
      </div>

      {/* Metrics Cards - Pastel Palette */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Logged Movements</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">{movements.length}</span>
            <span className="text-xs text-indigo-700 font-medium bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">Audit Trail</span>
          </div>
        </div>

        <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
            Total Stock IN
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-950">+{totalInUnits} Units</span>
            <span className="text-xs text-emerald-800 font-medium bg-emerald-100/80 px-2 py-0.5 rounded-lg border border-emerald-200">Receipts</span>
          </div>
        </div>

        <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200/80 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-800 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
            Total Stock OUT
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-rose-950">-{totalOutUnits} Units</span>
            <span className="text-xs text-rose-800 font-medium bg-rose-100/80 px-2 py-0.5 rounded-lg border border-rose-200">Dispatched</span>
          </div>
        </div>

        <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200/80 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-800">Net Inventory Flux</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-sky-950">+{totalInUnits - totalOutUnits} Units</span>
            <span className="text-xs text-sky-800 font-medium bg-sky-100/80 px-2 py-0.5 rounded-lg border border-sky-200">In Circulation</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Movement #, Artwork Name, SKU, Reason, or PO / Order Ref..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* Tab Filters: All, IN, OUT */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            onClick={() => setTypeFilter('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
              typeFilter === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Ledger ({movements.length})
          </button>
          <button
            onClick={() => setTypeFilter('IN')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors border ${
              typeFilter === 'IN'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>🟢 Stock IN ({movements.filter(m => m.type === 'IN').length})</span>
          </button>
          <button
            onClick={() => setTypeFilter('OUT')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors border ${
              typeFilter === 'OUT'
                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>🔴 Stock OUT ({movements.filter(m => m.type === 'OUT').length})</span>
          </button>
        </div>
      </div>

      {/* Movement Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Movement # & Date</th>
                <th className="py-3 px-4 text-center">Movement Type</th>
                <th className="py-3 px-4">Artwork / Material Details</th>
                <th className="py-3 px-4 text-center">Quantity</th>
                <th className="py-3 px-4">Reason & Event</th>
                <th className="py-3 px-4">Reference Document</th>
                <th className="py-3 px-4 text-right">Logged By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    {movements.length === 0
                      ? 'No inventory movements logged yet. Record a Stock IN/OUT entry or receive storefront orders to populate the ledger.'
                      : 'No stock movements found matching your filters.'}
                  </td>
                </tr>
              ) : (
                filteredMovements.map((mov) => (
                  <tr key={mov.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Movement # & Date */}
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-bold text-slate-900 text-xs">{mov.movementNumber}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{mov.date}</span>
                      </div>
                    </td>

                    {/* Stock IN / OUT Badge */}
                    <td className="py-3.5 px-4 text-center">
                      {mov.type === 'IN' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-xs">
                          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                          <span>STOCK IN</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-300 shadow-xs">
                          <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
                          <span>STOCK OUT</span>
                        </span>
                      )}
                    </td>

                    {/* Artwork Details */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{mov.itemName}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-mono">{mov.sku || 'N/A'}</span>
                        {mov.itemCategory && (
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 text-[10px] text-slate-600">
                            {mov.itemCategory}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Quantity & Balance */}
                    <td className="py-3.5 px-4 text-center">
                      <div className={`font-bold text-sm ${mov.type === 'IN' ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {mov.type === 'IN' ? `+${mov.quantity}` : `-${mov.quantity}`}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">Bal: {mov.balanceAfter}</div>
                    </td>

                    {/* Reason */}
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 font-medium">{mov.reason}</div>
                      {mov.notes && (
                        <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 italic">{mov.notes}</div>
                      )}
                    </td>

                    {/* Reference Document */}
                    <td className="py-3.5 px-4 font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[11px]">
                        {mov.referenceNumber || mov.referenceType || 'Direct Manual'}
                      </span>
                    </td>

                    {/* Logged By */}
                    <td className="py-3.5 px-4 text-right text-slate-500 text-[11px]">
                      {mov.loggedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Movement Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleRecordMovement} className="bg-white border border-slate-200/90 w-full max-w-xl rounded-2xl p-6 space-y-4 shadow-2xl my-8 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                <ArrowLeftRight className="w-5 h-5 text-indigo-600" />
                <span>Record Inventory Movement (IN / OUT)</span>
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Movement Type Toggle */}
            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setNewMovement({ ...newMovement, type: 'IN', reason: 'Artisan Guild Batch Receipt' })}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  newMovement.type === 'IN'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>🟢 STOCK IN (Receipt / Restock)</span>
              </button>
              <button
                type="button"
                onClick={() => setNewMovement({ ...newMovement, type: 'OUT', reason: 'Patron Order Dispatch' })}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  newMovement.type === 'OUT'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>🔴 STOCK OUT (Dispatch / Issue)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="block text-slate-600 font-medium mb-1">Select Artwork or Item *</label>
                <select
                  value={newMovement.itemId}
                  onChange={(e) => {
                    const sel = products.find(p => p.id === e.target.value);
                    if (sel) {
                      setNewMovement({
                        ...newMovement,
                        itemId: sel.id,
                        itemName: sel.title || sel.productName || '',
                        sku: sel.productCode || 'HOS-ART',
                        itemCategory: sel.categoryName || sel.category
                      });
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title || p.productName} ({p.productCode || 'HOS-ART'})
                    </option>
                  ))}
                  <option value="raw-24k-gold">24K Gold Leaf Foil Booklets (Raw Material)</option>
                  <option value="teak-frames">Reclaimed CP Teakwood Round Frames 24x24"</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Quantity *</label>
                <input
                  type="number"
                  min="1"
                  value={newMovement.quantity || 1}
                  onChange={(e) => setNewMovement({ ...newMovement, quantity: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Remaining Stock After</label>
                <input
                  type="number"
                  value={newMovement.balanceAfter || 5}
                  onChange={(e) => setNewMovement({ ...newMovement, balanceAfter: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Reason / Operational Event *</label>
                <input
                  type="text"
                  value={newMovement.reason || ''}
                  onChange={(e) => setNewMovement({ ...newMovement, reason: e.target.value })}
                  placeholder={newMovement.type === 'IN' ? 'Guild Delivery / Restock' : 'Patron Order Dispatch'}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Reference Document / Number</label>
                <input
                  type="text"
                  value={newMovement.referenceNumber || ''}
                  onChange={(e) => setNewMovement({ ...newMovement, referenceNumber: e.target.value })}
                  placeholder="PO-2026-042 or ORD-881"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Movement Date</label>
                <input
                  type="date"
                  value={newMovement.date || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewMovement({ ...newMovement, date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Logged By</label>
                <input
                  type="text"
                  value={newMovement.loggedBy || 'admin@houseofseetah.com'}
                  onChange={(e) => setNewMovement({ ...newMovement, loggedBy: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">Notes / Inspection Comments</label>
              <textarea
                rows={2}
                value={newMovement.notes || ''}
                onChange={(e) => setNewMovement({ ...newMovement, notes: e.target.value })}
                placeholder="Inspected by Senior Curator, verification seal intact..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
                className={`px-5 py-2 text-white rounded-xl text-xs font-semibold shadow-xs transition-all ${
                  newMovement.type === 'IN' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm {newMovement.type === 'IN' ? 'Stock IN' : 'Stock OUT'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
