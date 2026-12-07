import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dbService, getImageUrl } from '../../services/db';
import { Order, OrderPriority, OrderStatus } from '../../types';
import {
  ShoppingBag,
  Search,
  Filter,
  ArrowUpDown,
  AlertCircle,
  Clock,
  Truck,
  CheckCircle2,
  FileText,
  Eye,
  ChevronDown,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Calendar,
  X,
  Trash2
} from 'lucide-react';

export const OrdersManager: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await dbService.getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePriorityChange = async (orderId: string, newPriority: OrderPriority) => {
    try {
      await dbService.updateOrderPriority(orderId, newPriority);
      setStatusMessage(`Order priority updated to "${newPriority}"`);
      setTimeout(() => setStatusMessage(null), 3500);
      loadOrders();
      if (selectedOrder && (selectedOrder.id === orderId || selectedOrder.orderNumber === orderId)) {
        setSelectedOrder(prev => prev ? { ...prev, priority: newPriority } : null);
      }
    } catch (error) {
      console.error('Error updating order priority:', error);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await dbService.updateOrderStatus(orderId, newStatus);
      setStatusMessage(`Order status updated to "${newStatus}"`);
      setTimeout(() => setStatusMessage(null), 3500);
      loadOrders();
      if (selectedOrder && (selectedOrder.id === orderId || selectedOrder.orderNumber === orderId)) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
    if (!window.confirm(`Are you sure you want to remove order ${orderNumber}?`)) return;
    try {
      await dbService.deleteOrder(orderId);
      setStatusMessage(`Order ${orderNumber} deleted`);
      setTimeout(() => setStatusMessage(null), 3500);
      if (selectedOrder && (selectedOrder.id === orderId || selectedOrder.orderNumber === orderId)) {
        setSelectedOrder(null);
      }
      loadOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
    }
  };

  const priorityOrder: Record<OrderPriority, number> = {
    'Urgent / VVIP': 1,
    'High': 2,
    'Standard': 3,
    'Normal': 4
  };

  const filteredOrders = orders
    .filter(order => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q) ||
        order.customerPhone.includes(q);

      const matchesPriority = priorityFilter === 'ALL' || order.priority === priorityFilter;
      const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;

      return matchesSearch && matchesPriority && matchesStatus;
    })
    .sort((a, b) => {
      const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (pDiff !== 0) return pDiff;
      return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
    });

  const urgentCount = orders.filter(o => o.priority === 'Urgent / VVIP').length;
  const highCount = orders.filter(o => o.priority === 'High').length;
  const inProdCount = orders.filter(o => o.status === 'In Production').length;
  const totalRevenue = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);

  const getPriorityBadgeClass = (priority: OrderPriority) => {
    switch (priority) {
      case 'Urgent / VVIP':
        return 'bg-rose-50 text-rose-700 border-rose-200/90 font-bold';
      case 'High':
        return 'bg-amber-50 text-amber-800 border-amber-200/90 font-semibold';
      case 'Standard':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200/90 font-medium';
      case 'Normal':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200 font-medium';
    }
  };

  const getStatusBadgeClass = (status: OrderStatus) => {
    switch (status) {
      case 'In Production':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Dispatched':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Confirmed':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'Pending':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-rose-50 border border-rose-100 text-rose-700">
            <ShoppingBag className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-tight">
              Order Management & Prioritization
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Review patron commissions, switch delivery priorities (Urgent/VVIP), and manage fulfillment.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/invoices/new"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Commercial Invoice</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards - Pastel Palette */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Active Orders</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">{orders.length}</span>
            <span className="text-xs text-indigo-700 font-medium bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">All Patrons</span>
          </div>
        </div>

        <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-200/70 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-800">Urgent / VVIP Priority</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-rose-900">{urgentCount}</span>
            <span className="text-xs text-rose-700 font-medium bg-rose-100/80 px-2 py-0.5 rounded-lg border border-rose-200">Top Priority</span>
          </div>
        </div>

        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/70 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">In Production (Atelier)</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-amber-900">{inProdCount}</span>
            <span className="text-xs text-amber-700 font-medium bg-amber-100/80 px-2 py-0.5 rounded-lg border border-amber-200">Active Crafts</span>
          </div>
        </div>

        <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/70 shadow-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800">Order Ledger Value</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-950">₹{totalRevenue.toLocaleString('en-IN')}</span>
            <span className="text-xs text-emerald-700 font-medium bg-emerald-100/80 px-2 py-0.5 rounded-lg border border-emerald-200">GST Settled</span>
          </div>
        </div>
      </div>

      {/* Filter & Priority Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Order #, Patron Name, City, or Mobile..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            Priority:
          </span>
          {(['ALL', 'Urgent / VVIP', 'High', 'Standard', 'Normal'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
                priorityFilter === p
                  ? p === 'Urgent / VVIP'
                    ? 'bg-rose-100 text-rose-900 border-rose-300'
                    : 'bg-indigo-50 text-indigo-900 border-indigo-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {p === 'ALL' ? `All (${orders.length})` : p}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Production">In Production</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Delivered">Delivered</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Order # & Date</th>
                <th className="py-3 px-4">Patron Details</th>
                <th className="py-3 px-4">Artworks / Items</th>
                <th className="py-3 px-4">Amount & Payment</th>
                <th className="py-3 px-4 text-center">Order Priority (Changeable)</th>
                <th className="py-3 px-4 text-center">Fulfillment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-14 px-4">
                    <div className="max-w-sm mx-auto space-y-2">
                      <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="font-semibold text-slate-700 text-sm">
                        {orders.length === 0 ? 'No orders yet' : 'No matching orders found'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {orders.length === 0
                          ? 'New customer orders and international inquiries placed from your storefront will appear here automatically.'
                          : 'Try clearing your search or priority filters.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Order # */}
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-bold text-slate-900 text-xs">{order.orderNumber}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{order.orderDate}</span>
                      </div>
                    </td>

                    {/* Patron Details */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{order.customerName}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{order.city}, {order.state || 'India'}</span>
                      </div>
                      <div className="text-[10px] text-slate-400">{order.customerPhone}</div>
                    </td>

                    {/* Items */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                            <span className="text-slate-800 line-clamp-1">{item.productName}</span>
                            <span className="text-slate-400 text-[10px]">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">₹{order.totalAmount.toLocaleString('en-IN')}</div>
                      <span className="inline-block mt-0.5 px-2 py-0.5 text-[9px] font-semibold rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {order.paymentStatus}
                      </span>
                    </td>

                    {/* Interactive Priority Selector (The Core Feature!) */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center">
                        <select
                          value={order.priority}
                          onChange={(e) => handlePriorityChange(order.id, e.target.value as OrderPriority)}
                          className={`text-xs px-3 py-1.5 rounded-xl border appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-center ${getPriorityBadgeClass(order.priority)}`}
                          title="Click to instantly change priority"
                        >
                          <option value="Urgent / VVIP">🔴 Urgent / VVIP</option>
                          <option value="High">🟠 High Priority</option>
                          <option value="Standard">🔵 Standard</option>
                          <option value="Normal">⚪ Normal</option>
                        </select>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className={`text-xs px-2.5 py-1 rounded-xl border appearance-none cursor-pointer focus:outline-none text-center ${getStatusBadgeClass(order.status)}`}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Production">In Production</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Pending">Pending</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-900 text-xs font-medium transition-colors flex items-center gap-1"
                          title="View Order Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <Link
                          to={`/admin/invoices/new?orderId=${order.id}`}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-indigo-700 transition-colors"
                          title="Generate Tax Invoice"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDeleteOrder(order.id, order.orderNumber)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete Order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200/90 w-full max-w-2xl rounded-2xl p-6 space-y-5 shadow-2xl my-8 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-mono text-slate-400">Commission Record</span>
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>{selectedOrder.orderNumber}</span>
                  <span className={`px-2.5 py-0.5 rounded-lg text-xs border ${getPriorityBadgeClass(selectedOrder.priority)}`}>
                    {selectedOrder.priority}
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Priority & Status Control inside modal */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row gap-4 items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">Change Priority:</span>
                <select
                  value={selectedOrder.priority}
                  onChange={(e) => handlePriorityChange(selectedOrder.id, e.target.value as OrderPriority)}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold ${getPriorityBadgeClass(selectedOrder.priority)}`}
                >
                  <option value="Urgent / VVIP">🔴 Urgent / VVIP</option>
                  <option value="High">🟠 High Priority</option>
                  <option value="Standard">🔵 Standard</option>
                  <option value="Normal">⚪ Normal</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">Fulfillment:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold ${getStatusBadgeClass(selectedOrder.status)}`}
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Production">In Production</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Pending">Pending</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Patron & Delivery Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Patron Information</span>
                <p className="font-bold text-slate-900">{selectedOrder.customerName}</p>
                <p className="text-slate-600 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedOrder.customerEmail}</span>
                </p>
                <p className="text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedOrder.customerPhone}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Delivery Address</span>
                <p className="text-slate-700">{selectedOrder.shippingAddress}</p>
                <p className="font-medium text-slate-900">{selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}</p>
                {selectedOrder.trackingNumber && (
                  <p className="text-indigo-700 font-mono text-[11px] pt-1">AWB: {selectedOrder.trackingNumber}</p>
                )}
              </div>
            </div>

            {/* Art Items */}
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Commissioned Artworks</span>
              <div className="mt-2 divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs bg-white">
                    <div>
                      <p className="font-semibold text-slate-900">{item.productName}</p>
                      <p className="text-[11px] text-slate-500">{item.dimensions || 'Standard Studio Dimensions'} • Qty: {item.quantity}</p>
                    </div>
                    <span className="font-bold text-slate-900">₹{item.totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900">
                <span className="font-semibold">Patron & Studio Note: </span>
                {selectedOrder.notes}
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
              <Link
                to={`/admin/invoices/new?orderId=${selectedOrder.id}`}
                className="px-4 py-2 bg-indigo-50 text-indigo-900 border border-indigo-200/80 hover:bg-indigo-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Open Tax Invoice Builder</span>
              </Link>

              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
