import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { dbService } from '../../services/db';
import { Product, Customer, Invoice, InvoiceItem } from '../../types';
import { InvoiceViewModal } from './InvoiceViewModal';
import { FileText, Plus, Trash2, Save, ArrowLeft, UserPlus, Sparkles, Building2, Calculator, Eye, X, Users } from 'lucide-react';

export const InvoiceBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [saveToCustomerList, setSaveToCustomerList] = useState(true);

  // Add Existing / New Customer Modal State
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({
    name: '',
    companyName: '',
    phone: '',
    email: '',
    gstin: '',
    address: '',
    city: 'Hyderabad',
    state: '36 - Telangana',
    pincode: ''
  });

  // Form State
  const [invoiceNumber, setInvoiceNumber] = useState(`HOS-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  
  // Customer Details
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [placeOfSupply, setPlaceOfSupply] = useState('36 - Telangana');
  
  // Line Items
  const [items, setItems] = useState<Partial<InvoiceItem>[]>([
    { productId: '', productTitle: '', hsnCode: '9701', quantity: 1, unitPrice: 0, taxRate: 12, taxableAmount: 0, cgstRate: 6, cgstAmount: 0, sgstRate: 6, sgstAmount: 0, igstRate: 0, igstAmount: 0, totalAmount: 0 }
  ]);

  const [discountAmount, setDiscountAmount] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [notes, setNotes] = useState('Thank you for acquiring authentic Indian heritage art from House of Seetah.');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, custs, orders] = await Promise.all([
        dbService.getProducts(),
        dbService.getCustomers(),
        dbService.getOrders()
      ]);
      setProducts(prods);
      setCustomers(custs);

      // Prefill from ?orderId=... if navigated from Order Management
      const orderIdParam = searchParams.get('orderId');
      if (orderIdParam) {
        const matchedOrder = orders.find(o => o.id === orderIdParam || o.orderNumber === orderIdParam);
        if (matchedOrder) {
          setCustomerName(matchedOrder.customerName || '');
          setCustomerEmail(matchedOrder.customerEmail || '');
          setCustomerPhone(matchedOrder.customerPhone || '');
          setBillingAddress(
            [matchedOrder.shippingAddress, matchedOrder.city, matchedOrder.state, matchedOrder.pincode]
              .filter(Boolean)
              .join(', ')
          );
          if (matchedOrder.items?.length) {
            const mappedItems: Partial<InvoiceItem>[] = matchedOrder.items.map(it => {
              const qty = it.quantity || 1;
              const price = it.unitPrice || 0;
              const taxable = qty * price;
              const cgstAmount = Math.round(taxable * 0.06);
              const sgstAmount = Math.round(taxable * 0.06);
              return {
                productId: it.productId,
                productTitle: it.productName,
                hsnCode: '9701',
                quantity: qty,
                unitPrice: price,
                taxRate: 12,
                taxableAmount: taxable,
                cgstRate: 6,
                cgstAmount,
                sgstRate: 6,
                sgstAmount,
                igstRate: 0,
                igstAmount: 0,
                totalAmount: taxable + cgstAmount + sgstAmount
              };
            });
            setItems(mappedItems);
          }
          if (matchedOrder.paymentStatus === 'Paid') {
            setAmountPaid(matchedOrder.totalAmount || 0);
          }
        }
      }
    } catch (error) {
      console.error('Error loading builder data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOfSupplyChange = (newPlace: string) => {
    setPlaceOfSupply(newPlace);
    const isInterstate = !newPlace.includes('Telangana') && !newPlace.startsWith('36');
    setItems(prevItems => prevItems.map(item => {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.unitPrice) || 0;
      const taxable = qty * price;
      const taxRate = Number(item.taxRate) || 12;

      let cgstRate = 0, cgstAmount = 0, sgstRate = 0, sgstAmount = 0, igstRate = 0, igstAmount = 0;
      if (isInterstate) {
        igstRate = taxRate;
        igstAmount = Math.round(taxable * (taxRate / 100));
      } else {
        cgstRate = taxRate / 2;
        cgstAmount = Math.round(taxable * (cgstRate / 100));
        sgstRate = taxRate / 2;
        sgstAmount = Math.round(taxable * (sgstRate / 100));
      }

      return {
        ...item,
        taxableAmount: taxable,
        cgstRate,
        cgstAmount,
        sgstRate,
        sgstAmount,
        igstRate,
        igstAmount,
        totalAmount: taxable + cgstAmount + sgstAmount + igstAmount
      };
    }));
  };

  const handleCustomerSelect = (id: string) => {
    setSelectedCustomerId(id);
    if (!id) {
      setSaveToCustomerList(true);
      return;
    }
    const cust = customers.find(c => c.id === id);
    if (cust) {
      setCustomerName(cust.name);
      setCustomerEmail(cust.email || '');
      setCustomerPhone(cust.phone || cust.mobile || '');
      setCustomerGstin(cust.gstin || '');
      setBillingAddress(cust.address || cust.billingAddress || '');
      handlePlaceOfSupplyChange(cust.state ? `${cust.state}` : '36 - Telangana');
      setSaveToCustomerList(false);
    }
  };

  const handleQuickAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerForm.name.trim()) return;

    const savedCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: newCustomerForm.name.trim(),
      companyName: newCustomerForm.companyName.trim(),
      phone: newCustomerForm.phone.trim(),
      mobile: newCustomerForm.phone.trim(),
      email: newCustomerForm.email.trim(),
      gstin: newCustomerForm.gstin.trim(),
      address: newCustomerForm.address.trim(),
      billingAddress: newCustomerForm.address.trim(),
      shippingAddress: newCustomerForm.address.trim(),
      city: newCustomerForm.city.trim(),
      state: newCustomerForm.state,
      pincode: newCustomerForm.pincode.trim(),
      createdAt: new Date().toISOString()
    };

    const updatedCustomers = await dbService.saveCustomer(savedCustomer);
    setCustomers(updatedCustomers);
    setSelectedCustomerId(savedCustomer.id);
    setCustomerName(savedCustomer.name);
    setCustomerEmail(savedCustomer.email);
    setCustomerPhone(savedCustomer.phone || '');
    setCustomerGstin(savedCustomer.gstin || '');
    setBillingAddress(savedCustomer.address || '');
    handlePlaceOfSupplyChange(savedCustomer.state || '36 - Telangana');
    setSaveToCustomerList(false);
    setIsAddCustomerOpen(false);
    setNewCustomerForm({
      name: '',
      companyName: '',
      phone: '',
      email: '',
      gstin: '',
      address: '',
      city: 'Hyderabad',
      state: '36 - Telangana',
      pincode: ''
    });
  };

  const handleProductSelect = (index: number, productId: string) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const newItems = [...items];
    const isInterstate = !placeOfSupply.includes('Telangana') && !placeOfSupply.startsWith('36');
    const taxRate = 12; // 12% standard GST on handicrafts & paintings
    const qty = newItems[index].quantity || 1;
    const price = prod.price;
    const taxable = price * qty;

    let cgstRate = 0, cgstAmount = 0, sgstRate = 0, sgstAmount = 0, igstRate = 0, igstAmount = 0;

    if (isInterstate) {
      igstRate = taxRate;
      igstAmount = Math.round(taxable * (taxRate / 100));
    } else {
      cgstRate = taxRate / 2;
      cgstAmount = Math.round(taxable * (cgstRate / 100));
      sgstRate = taxRate / 2;
      sgstAmount = Math.round(taxable * (sgstRate / 100));
    }

    const total = taxable + cgstAmount + sgstAmount + igstAmount;

    newItems[index] = {
      ...newItems[index],
      productId: prod.id,
      productTitle: prod.title,
      hsnCode: prod.hsnCode || '9701',
      unitPrice: price,
      taxableAmount: taxable,
      taxRate,
      cgstRate,
      cgstAmount,
      sgstRate,
      sgstAmount,
      igstRate,
      igstAmount,
      totalAmount: total
    };

    setItems(newItems);
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    const item = { ...newItems[index], [field]: value };

    const qty = Number(item.quantity) || 1;
    const price = Number(item.unitPrice) || 0;
    const taxable = qty * price;
    const isInterstate = !placeOfSupply.includes('Telangana') && !placeOfSupply.startsWith('36');
    const taxRate = Number(item.taxRate) || 12;

    let cgstRate = 0, cgstAmount = 0, sgstRate = 0, sgstAmount = 0, igstRate = 0, igstAmount = 0;

    if (isInterstate) {
      igstRate = taxRate;
      igstAmount = Math.round(taxable * (taxRate / 100));
    } else {
      cgstRate = taxRate / 2;
      cgstAmount = Math.round(taxable * (cgstRate / 100));
      sgstRate = taxRate / 2;
      sgstAmount = Math.round(taxable * (sgstRate / 100));
    }

    item.taxableAmount = taxable;
    item.cgstRate = cgstRate;
    item.cgstAmount = cgstAmount;
    item.sgstRate = sgstRate;
    item.sgstAmount = sgstAmount;
    item.igstRate = igstRate;
    item.igstAmount = igstAmount;
    item.totalAmount = taxable + cgstAmount + sgstAmount + igstAmount;

    newItems[index] = item;
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      { productId: '', productTitle: '', hsnCode: '9701', quantity: 1, unitPrice: 0, taxRate: 12, taxableAmount: 0, cgstRate: 6, cgstAmount: 0, sgstRate: 6, sgstAmount: 0, igstRate: 0, igstAmount: 0, totalAmount: 0 }
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.taxableAmount || 0), 0);
  const totalCgst = items.reduce((sum, item) => sum + (item.cgstAmount || 0), 0);
  const totalSgst = items.reduce((sum, item) => sum + (item.sgstAmount || 0), 0);
  const totalIgst = items.reduce((sum, item) => sum + (item.igstAmount || 0), 0);
  const totalTax = totalCgst + totalSgst + totalIgst;
  const rawGrandTotal = subtotal + totalTax - discountAmount;
  const grandTotal = Math.max(0, rawGrandTotal);
  const balanceDue = Math.max(0, grandTotal - amountPaid);

  const buildDraftInvoiceObject = (): Invoice => {
    const formattedItems: InvoiceItem[] = items.map(item => ({
      productId: item.productId || 'custom',
      productTitle: item.productTitle?.trim() || 'Custom Heritage Handicraft Artwork',
      hsnCode: item.hsnCode || '9701',
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0,
      taxableAmount: Number(item.taxableAmount) || 0,
      taxRate: Number(item.taxRate) || 12,
      cgstRate: Number(item.cgstRate) || 0,
      cgstAmount: Number(item.cgstAmount) || 0,
      sgstRate: Number(item.sgstRate) || 0,
      sgstAmount: Number(item.sgstAmount) || 0,
      igstRate: Number(item.igstRate) || 0,
      igstAmount: Number(item.igstAmount) || 0,
      totalAmount: Number(item.totalAmount) || 0,
    }));

    const status = balanceDue === 0 ? 'PAID' : amountPaid > 0 ? 'PARTIAL' : 'ISSUED';

    return {
      id: 'draft-preview',
      invoiceNumber: invoiceNumber.trim() || 'HOS-DRAFT',
      issueDate,
      dueDate,
      customerId: selectedCustomerId || `cust-${Date.now()}`,
      customerName: customerName.trim() || 'Valued Patron (Draft Client)',
      customerEmail: customerEmail.trim() || 'client@heritageart.in',
      customerPhone: customerPhone.trim() || '+91 98765 43210',
      customerGstin: customerGstin.trim() || '',
      billingAddress: billingAddress.trim() || 'Suite 402, Jubilee Hills, Hyderabad - 500033',
      shippingAddress: billingAddress.trim() || 'Suite 402, Jubilee Hills, Hyderabad - 500033',
      placeOfSupply,
      items: formattedItems,
      subtotal,
      totalTax,
      discountAmount,
      grandTotal,
      amountPaid,
      balanceDue,
      status,
      notes
    };
  };

  const handleSaveInvoice = async () => {
    if (!customerName.trim()) {
      alert('Please enter a customer full name before saving the invoice.');
      setShowPreview(false);
      return;
    }
    if (items.some(i => !i.productTitle?.trim() || (i.unitPrice || 0) <= 0)) {
      alert('Please complete all line items with title and valid unit price.');
      setShowPreview(false);
      return;
    }

    try {
      const draft = buildDraftInvoiceObject();

      // Save customer to Existing Customers directory if new/not yet selected
      if (saveToCustomerList && customerName.trim()) {
        const existingMatch = customers.find(
          c =>
            c.id === selectedCustomerId ||
            (c.phone && customerPhone.trim() && c.phone === customerPhone.trim()) ||
            (c.email && customerEmail.trim() && c.email.toLowerCase() === customerEmail.trim().toLowerCase())
        );

        await dbService.saveCustomer({
          id: existingMatch?.id || draft.customerId,
          name: customerName.trim(),
          email: customerEmail.trim(),
          phone: customerPhone.trim(),
          mobile: customerPhone.trim(),
          gstin: customerGstin.trim(),
          address: billingAddress.trim(),
          billingAddress: billingAddress.trim(),
          shippingAddress: billingAddress.trim(),
          state: placeOfSupply,
          createdAt: existingMatch?.createdAt || new Date().toISOString()
        });
      }

      await dbService.createInvoice({
        invoiceNumber: draft.invoiceNumber,
        issueDate: draft.issueDate,
        dueDate: draft.dueDate,
        customerId: draft.customerId,
        customerName: draft.customerName,
        customerEmail: draft.customerEmail,
        customerPhone: draft.customerPhone,
        customerGstin: draft.customerGstin,
        billingAddress: draft.billingAddress,
        shippingAddress: draft.shippingAddress,
        placeOfSupply: draft.placeOfSupply,
        items: draft.items,
        subtotal: draft.subtotal,
        totalTax: draft.totalTax,
        discountAmount: draft.discountAmount,
        grandTotal: draft.grandTotal,
        amountPaid: draft.amountPaid,
        balanceDue: draft.balanceDue,
        status: draft.status,
        notes: draft.notes
      });

      setShowPreview(false);
      navigate('/admin/invoices');
    } catch (error) {
      console.error('Error saving invoice:', error);
      alert('Error creating tax invoice.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSaveInvoice();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-[#0442A5] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="font-sans max-w-5xl mx-auto space-y-8">
      <form onSubmit={handleSubmit} className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => navigate('/admin/invoices')}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-wide">
              Create Commercial Tax Invoice
            </h1>
            <p className="text-xs text-slate-500">
              Draft official GST invoice for House of Seetah art transactions.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-indigo-950 border border-slate-200/90 hover:border-indigo-300 text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all hover:bg-indigo-50/40"
          >
            <Eye className="w-4 h-4 text-indigo-600" />
            <span>Preview Tax Invoice</span>
          </button>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#0442A5] hover:bg-[#033585] text-white text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all transform hover:scale-[1.01]"
          >
            <Save className="w-4 h-4" />
            <span>Save & Issue Tax Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoice Details & Client Selection */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Invoice Number
            </label>
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-indigo-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Issue Date
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Payment Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Customer Auto-Fill Dropdown */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Client Billing Profile ({customers.length} Saved)
            </label>
            <div className="flex items-center gap-3">
              <Link
                to="/admin/customers"
                className="text-[11px] text-slate-500 hover:text-indigo-700 font-medium flex items-center gap-1"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Manage Directory</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsAddCustomerOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/80 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add Customer</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <select
              value={selectedCustomerId}
              onChange={(e) => handleCustomerSelect(e.target.value)}
              className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">
                {customers.length === 0
                  ? '-- No Saved Customers Yet (Click "+ Add Customer" or Enter Below) --'
                  : `-- Choose Existing Customer (${customers.length} Saved) --`}
              </option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone || c.mobile ? `(${c.phone || c.mobile})` : ''} - {c.gstin || 'URP'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Customer Full Name *</label>
            <input
              type="text"
              placeholder="e.g. Smt. Gayatri Devi"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone Number</label>
            <input
              type="text"
              placeholder="+91 98765 43210"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Address</label>
            <input
              type="email"
              placeholder="client@domain.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">GSTIN / UIN</label>
            <input
              type="text"
              placeholder="36AAAAA0000A1Z5 (Optional)"
              value={customerGstin}
              onChange={(e) => setCustomerGstin(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Billing & Shipping Address</label>
            <input
              type="text"
              placeholder="Full address details"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Place of Supply (GST Tax Split)</label>
            <select
              value={placeOfSupply}
              onChange={(e) => handlePlaceOfSupplyChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="36 - Telangana">36 - Telangana (Intrastate: CGST + SGST)</option>
              <option value="27 - Maharashtra">27 - Maharashtra (Interstate: IGST)</option>
              <option value="07 - Delhi">07 - Delhi (Interstate: IGST)</option>
              <option value="29 - Karnataka">29 - Karnataka (Interstate: IGST)</option>
              <option value="33 - Tamil Nadu">33 - Tamil Nadu (Interstate: IGST)</option>
            </select>
          </div>
        </div>

        {!selectedCustomerId && (
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={saveToCustomerList}
              onChange={(e) => setSaveToCustomerList(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Save this customer into Existing Customers directory for future invoices</span>
          </label>
        )}
      </div>

      {/* LINE ITEMS TABLE */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="font-serif text-lg font-bold text-slate-900">Art Line Items & HSN Tax Split</h3>
          <button
            type="button"
            onClick={addItemRow}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200/80 text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item Row</span>
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-4">
                <label className="block text-[10px] text-slate-600 font-semibold mb-1">Product / Custom Artwork</label>
                <select
                  value={item.productId || ''}
                  onChange={(e) => handleProductSelect(index, e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 mb-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">-- Choose From Catalog --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} (₹{p.price.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Or enter title"
                  value={item.productTitle || ''}
                  onChange={(e) => updateItem(index, 'productTitle', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] text-slate-600 font-semibold mb-1">HSN/SAC Code</label>
                <input
                  type="text"
                  value={item.hsnCode || '9701'}
                  onChange={(e) => updateItem(index, 'hsnCode', e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="md:col-span-1">
                <label className="block text-[10px] text-slate-600 font-semibold mb-1">Qty</label>
                <input
                  type="number"
                  min="1"
                  value={item.quantity || 1}
                  onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] text-slate-600 font-semibold mb-1">Unit Rate (₹)</label>
                <input
                  type="number"
                  value={item.unitPrice || 0}
                  onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 text-right focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="md:col-span-2 text-right">
                <label className="block text-[10px] text-slate-600 font-semibold mb-1">Total (Incl. Tax)</label>
                <p className="text-sm font-bold text-slate-900 py-1">₹{(item.totalAmount || 0).toLocaleString('en-IN')}</p>
                <p className="text-[10px] text-slate-500">
                  {item.igstAmount ? `IGST: ₹${item.igstAmount}` : `CGST+SGST: ₹${(item.cgstAmount || 0) * 2}`}
                </p>
              </div>

              <div className="md:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() => removeItemRow(index)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SUMMARY & PAYMENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-bold text-slate-900">Commercial Notes & Terms</h3>
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-3 text-xs">
          <h3 className="font-serif text-lg font-bold text-slate-900 mb-4">Invoice Calculation Summary</h3>
          <div className="flex justify-between text-slate-500">
            <span>Taxable Subtotal:</span>
            <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Calculated GST Tax Split:</span>
            <span className="font-semibold text-slate-900">₹{totalTax.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-slate-500">Heritage Special Discount (₹):</span>
            <input
              type="number"
              value={discountAmount}
              onChange={(e) => setDiscountAmount(Number(e.target.value))}
              className="w-32 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-right text-emerald-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex justify-between text-base font-bold text-slate-900 border-t border-slate-100 pt-3">
            <span>Grand Invoice Total:</span>
            <span className="text-[#0442A5] font-serif text-lg">₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-slate-500">Initial Payment Collected (₹):</span>
            <input
              type="number"
              value={amountPaid}
              onChange={(e) => setAmountPaid(Number(e.target.value))}
              className="w-32 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-right text-emerald-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex justify-between text-sm font-bold text-rose-700 border-t border-slate-100 pt-2">
            <span>Balance Due Remaining:</span>
            <span>₹{balanceDue.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-indigo-950 border border-slate-200/90 hover:border-indigo-300 text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all hover:bg-indigo-50/30"
            >
              <Eye className="w-4 h-4 text-indigo-600" />
              <span>Preview Tax Invoice</span>
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0442A5] hover:bg-[#033585] text-white text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save & Issue Tax Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </form>

      {/* Real-Time Official Tax Invoice Preview Modal */}
      {showPreview && (
        <InvoiceViewModal
          invoice={buildDraftInvoiceObject()}
          isPreview={true}
          onClose={() => setShowPreview(false)}
          onSave={handleSaveInvoice}
        />
      )}

      {/* Quick Add Customer Modal */}
      {isAddCustomerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleQuickAddCustomer}
            className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl p-6 space-y-4 shadow-2xl text-slate-800"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                <h3 className="font-serif text-lg font-bold text-slate-900">Add Customer to Directory</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCustomerOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smt. Gayatri Devi"
                  value={newCustomerForm.name}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Phone / Mobile</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={newCustomerForm.phone}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="client@domain.com"
                  value={newCustomerForm.email}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Company / Studio (Optional)</label>
                <input
                  type="text"
                  placeholder="Studio or Firm Name"
                  value={newCustomerForm.companyName}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, companyName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">GSTIN (Optional)</label>
                <input
                  type="text"
                  placeholder="36ABCDE1234F1Z8"
                  value={newCustomerForm.gstin}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, gstin: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Billing Address</label>
                <input
                  type="text"
                  placeholder="Full street address & city"
                  value={newCustomerForm.address}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, address: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">State / Place of Supply</label>
                <select
                  value={newCustomerForm.state}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, state: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="36 - Telangana">36 - Telangana</option>
                  <option value="27 - Maharashtra">27 - Maharashtra</option>
                  <option value="07 - Delhi">07 - Delhi</option>
                  <option value="29 - Karnataka">29 - Karnataka</option>
                  <option value="33 - Tamil Nadu">33 - Tamil Nadu</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddCustomerOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0442A5] hover:bg-[#033585] text-white text-xs font-semibold shadow-xs"
              >
                Save &amp; Select Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
