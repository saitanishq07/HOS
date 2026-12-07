import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import {
  X,
  Trash2,
  Plus,
  Minus,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  CheckCircle2,
  Truck,
  ShieldCheck,
  CreditCard,
  Copy,
  Lock,
  Globe,
  Mail,
  FileText,
  ChevronDown,
  ChevronUp,
  Sparkles,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DataService, getImageUrl } from '../../services/db';
import { Order, Invoice, InvoiceItem } from '../../types';
import { RazorpayModal } from './RazorpayModal';
import { InvoiceViewModal } from '../../pages/admin/InvoiceViewModal';

const FREE_SHIPPING_THRESHOLD = 2499;
const STANDARD_DELIVERY_CHARGE = 250;

const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Singapore',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Switzerland',
  'Other International',
];

export const CartDrawer: React.FC = () => {
  const { cart, isCartOpen, closeCart, removeFromCart, updateQuantity, clearCart, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();

  // View steps: 'cart' | 'details' | 'order_success' | 'intl_success'
  const [viewStep, setViewStep] = useState<'cart' | 'details' | 'order_success' | 'intl_success'>('cart');
  const [isRazorpayOpen, setIsRazorpayOpen] = useState<boolean>(false);
  const [isViewingInvoice, setIsViewingInvoice] = useState<boolean>(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [showEmailPreview, setShowEmailPreview] = useState<boolean>(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    country: 'India',
    address: '',
    state: 'Telangana',
    pincode: '500033',
    notes: '',
  });

  if (!isCartOpen) return null;

  const isIndia = formData.country === 'India';
  const qualifiesForFreeDelivery = isIndia && totalPrice >= FREE_SHIPPING_THRESHOLD;
  const deliveryCharge = isIndia ? (qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_CHARGE) : 0;
  const finalPayableAmount = totalPrice + deliveryCharge;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totalPrice);

  const handleWhatsAppInquiry = () => {
    if (cart.length === 0) return;

    let message = `Namaste House of Seetah Gallery Concierge,\n\nI would like to inquire about availability, bespoke customization, and insured shipping for the following item(s):\n\n`;

    cart.forEach((item, index) => {
      const title = item.product.title || item.product.productName || 'Artpiece';
      const code = item.product.productCode ? ` [${item.product.productCode}]` : '';
      const price = item.product.price ? ` - ₹${item.product.price.toLocaleString('en-IN')}` : '';
      message += `${index + 1}. ${title}${code} (Qty: ${item.quantity})${price}\n`;
    });

    if (totalPrice > 0) {
      message += `\nEstimated Value: ₹${totalPrice.toLocaleString('en-IN')}`;
    }

    message += `\n\nPlease confirm availability and concierge consultation timing. Thank you.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/919876543210?text=${encoded}`, '_blank');
  };

  // Triggered when Indian customer clicks "Proceed to Razorpay Payment"
  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email || !formData.address) {
      alert('Please fill in your name, phone number, email, and delivery address.');
      return;
    }
    setIsRazorpayOpen(true);
  };

  // Callback when Razorpay payment succeeds
  const handleRazorpaySuccess = async (paymentDetails: {
    paymentId: string;
    orderId: string;
    method: 'UPI' | 'Net Banking';
    bankOrVpa?: string;
  }) => {
    setIsRazorpayOpen(false);

    const orderNumber = `HOS-ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNumber = `HOS-INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceId = `inv-${Date.now()}`;
    const orderId = `ord-${Date.now()}`;

    // Map cart items into Invoice items with 12% GST breakdown
    const invoiceItems: InvoiceItem[] = cart.map((item) => {
      const itemSubtotal = (item.product.price || 0) * item.quantity;
      const gstAmount = Math.round(itemSubtotal * 0.12);
      return {
        productId: item.product.id,
        productCode: item.product.productCode || item.product.id,
        productName: item.product.title || item.product.productName || 'Artpiece',
        productTitle: item.product.title || item.product.productName || 'Artpiece',
        description: item.product.description || 'Authentic Handcrafted Indian Artpiece',
        hsnCode: item.product.hsnCode || '97011010',
        unit: 'Pcs',
        quantity: item.quantity,
        unitPrice: item.product.price || 0,
        subtotal: itemSubtotal,
        taxableAmount: itemSubtotal,
        taxRate: 12,
        gstPercent: 12,
        gstAmount,
        cgstRate: 6,
        cgstAmount: Math.round(gstAmount / 2),
        sgstRate: 6,
        sgstAmount: Math.round(gstAmount / 2),
        totalAmount: itemSubtotal,
        total: itemSubtotal,
      };
    });

    const totalGst = invoiceItems.reduce((sum, it) => sum + (it.gstAmount || 0), 0);

    const newInvoice: Invoice = {
      id: invoiceId,
      invoiceNumber,
      invoiceDate: new Date().toISOString().split('T')[0],
      issueDate: new Date().toISOString().split('T')[0],
      customerId: `cust-${Date.now()}`,
      customerName: formData.name,
      customerEmail: formData.email,
      customerMobile: formData.phone,
      customerPhone: formData.phone,
      shippingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
      billingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
      placeOfSupply: formData.state,
      items: invoiceItems,
      subtotal: totalPrice,
      totalGst,
      cgstAmount: Math.round(totalGst / 2),
      sgstAmount: Math.round(totalGst / 2),
      grandTotal: finalPayableAmount,
      amountPaid: finalPayableAmount,
      balanceDue: 0,
      paymentStatus: 'PAID',
      status: 'PAID',
      paymentMethod: paymentDetails.method === 'UPI' ? 'UPI' : 'Bank Transfer',
      remarks: `Paid via Razorpay (${paymentDetails.paymentId}). ${
        qualifiesForFreeDelivery ? 'Free Pan-India Delivery Applied (>₹2,499).' : 'Standard Insured Delivery Included.'
      }`,
      notes: formData.notes || 'Official GST Commercial Tax Invoice generated upon online checkout.',
      createdAt: new Date().toISOString(),
    };

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      customerId: newInvoice.customerId,
      customerName: formData.name,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      shippingAddress: formData.address,
      city: formData.state,
      state: formData.state,
      pincode: formData.pincode,
      priority: finalPayableAmount >= 100000 ? 'High' : 'Standard',
      status: 'Confirmed',
      paymentStatus: 'Paid',
      totalAmount: finalPayableAmount,
      invoiceId,
      invoiceNumber,
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      trackingNumber: `SQL-HOS-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: `Settled via Razorpay ${paymentDetails.method} (${paymentDetails.paymentId}). ${formData.notes || ''}`,
      items: cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.title || item.product.productName || 'Artpiece',
        quantity: item.quantity,
        unitPrice: item.product.price || 0,
        totalPrice: (item.product.price || 0) * item.quantity,
        imageUrl: item.product.imageUrl,
        dimensions: item.product.dimensions,
      })),
    };

    try {
      // 1. Save customer record so patron appears in Existing Customers
      await DataService.saveCustomer({
        id: newInvoice.customerId,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        mobile: formData.phone,
        address: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
        billingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
        shippingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
        city: formData.state,
        state: formData.state,
        pincode: formData.pincode,
        createdAt: new Date().toISOString(),
      });

      // 2. Save invoice to database
      await DataService.saveInvoice(newInvoice);

      // 2. Save order to orders management
      await DataService.saveOrder(newOrder);

      // 3. Record stock OUT movements in inventory ledger
      for (const item of cart) {
        await DataService.recordInventoryMovement({
          type: 'OUT',
          itemId: item.product.id,
          itemName: item.product.title || item.product.productName || 'Artpiece',
          itemCategory: item.product.category || 'Heritage Art',
          sku: item.product.productCode || item.product.id,
          quantity: item.quantity,
          balanceAfter: 0,
          reason: `Online Storefront Order #${orderNumber} (${paymentDetails.paymentId})`,
          referenceType: 'Order',
          referenceNumber: orderNumber,
          date: new Date().toISOString().split('T')[0],
          loggedBy: formData.name,
          notes: `Insured delivery to ${formData.address}, ${formData.state} - ${formData.pincode}`,
        });
      }

      setGeneratedInvoice(newInvoice);
      setConfirmedOrderNumber(orderNumber);
      clearCart();
      setViewStep('order_success');
    } catch (err) {
      console.error('Error logging order and invoice', err);
    }
  };

  // Triggered when an International customer (outside India) submits an order inquiry
  const handleInternationalInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email || !formData.address) {
      alert('Please fill in your name, contact information, and shipping address.');
      return;
    }

    const intlNumber = `HOS-INTL-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: `ord-intl-${Date.now()}`,
      orderNumber: intlNumber,
      customerName: formData.name,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      shippingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
      city: formData.state,
      state: formData.state,
      pincode: formData.pincode,
      priority: 'High',
      status: 'Pending',
      paymentStatus: 'Pending',
      totalAmount: totalPrice,
      orderDate: new Date().toISOString().split('T')[0],
      notes: `International Order Inquiry for ${formData.country}. Delivery charges to be confirmed via email/WhatsApp. ${formData.notes || ''}`,
      items: cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.title || item.product.productName || 'Artpiece',
        quantity: item.quantity,
        unitPrice: item.product.price || 0,
        totalPrice: (item.product.price || 0) * item.quantity,
        imageUrl: item.product.imageUrl,
        dimensions: item.product.dimensions,
      })),
    };

    try {
      await DataService.saveCustomer({
        id: `cust-${Date.now()}`,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        mobile: formData.phone,
        address: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
        billingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
        shippingAddress: `${formData.address}, ${formData.state}, ${formData.country} - ${formData.pincode}`,
        city: formData.state,
        state: formData.state,
        pincode: formData.pincode,
        createdAt: new Date().toISOString(),
      });
      await DataService.saveOrder(newOrder);
      setConfirmedOrderNumber(intlNumber);
      clearCart();
      setViewStep('intl_success');
    } catch (err) {
      console.error('Failed to log international inquiry', err);
    }
  };

  const copyOrderNumber = () => {
    if (!confirmedOrderNumber) return;
    navigator.clipboard.writeText(confirmedOrderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTrackOrder = () => {
    closeCart();
    navigate(`/track-order?q=${confirmedOrderNumber}`);
  };

  const handleClose = () => {
    setViewStep('cart');
    closeCart();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden font-sans">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={handleClose}
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-md bg-white text-slate-900 border-l border-[#D4AF37]/30 shadow-2xl flex flex-col justify-between">
            
            {/* Header */}
            <div className="p-5 bg-[#FAF8F5] border-b border-[#D4AF37]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {viewStep === 'details' && (
                  <button
                    onClick={() => setViewStep('cart')}
                    className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                    title="Back to Bag"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#01173C]" />
                  </button>
                )}
                <ShoppingBag className="w-5 h-5 text-[#01173C]" />
                <h2 className="text-xl font-serif tracking-wider text-[#01173C]">
                  {viewStep === 'cart' && (
                    <>
                      Inquiry Bag <span className="text-sm font-sans text-[#D4AF37] font-bold">({totalItems})</span>
                    </>
                  )}
                  {viewStep === 'details' && 'Atelier Checkout'}
                  {viewStep === 'order_success' && 'Order Confirmed'}
                  {viewStep === 'intl_success' && 'Inquiry Registered'}
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition rounded-full"
                aria-label="Close Bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Bar in India */}
            {viewStep === 'cart' && cart.length > 0 && (
              <div className="bg-[#FAF8F5] px-6 py-2.5 border-b border-[#D4AF37]/30">
                {totalPrice >= FREE_SHIPPING_THRESHOLD ? (
                  <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>🎉 You've unlocked FREE Pan-India Insured Delivery! (Order &gt; ₹2,499)</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-slate-600 font-medium">
                      <span>Add <strong className="text-[#01173C]">₹{amountToFreeShipping.toLocaleString('en-IN')}</strong> more for <strong className="text-emerald-700">FREE Delivery</strong> in India</span>
                      <span>₹2,499 Goal</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (totalPrice / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* VIEW STEP 1: CART ITEMS LIST */}
            {viewStep === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-6 divide-y divide-slate-100">
                  {cart.length === 0 ? (
                    <div className="text-center py-16 space-y-4">
                      <ShoppingBag className="w-12 h-12 text-[#D4AF37] mx-auto" />
                      <p className="font-serif text-lg text-slate-800">Your inquiry bag is empty</p>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Explore our curated gallery of handcrafted Indian art and select pieces for concierge consultation or direct acquisition.
                      </p>
                      <div className="pt-4">
                        <button
                          onClick={closeCart}
                          className="px-6 py-3 bg-[#01173C] hover:bg-[#082659] text-white text-xs uppercase tracking-widest font-semibold transition border border-[#D4AF37]/40 shadow-lg"
                        >
                          Browse Collections
                        </button>
                      </div>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const title = item.product.title || item.product.productName || 'Artpiece';
                      return (
                        <div key={item.product.id} className="pt-6 first:pt-0 flex gap-4">
                          <img
                            src={getImageUrl(item.product.imageUrl || '/images/art_product_01.jpeg')}
                            alt={title}
                            className="w-20 h-24 object-cover border border-slate-200 bg-slate-50 rounded"
                          />

                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start">
                                <h3 className="font-serif text-base text-[#01173C] font-semibold line-clamp-1">{title}</h3>
                                <button
                                  onClick={() => removeFromCart(item.product.id)}
                                  className="text-slate-400 hover:text-red-500 p-1"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              {item.product.productCode && (
                                <p className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-semibold mt-0.5">
                                  Code: {item.product.productCode}
                                </p>
                              )}
                              <p className="text-sm font-bold text-[#01173C] mt-1">
                                ₹{item.product.price?.toLocaleString('en-IN')}
                              </p>
                            </div>

                            <div className="flex items-center justify-between mt-3">
                              <div className="flex items-center border border-slate-300 text-xs rounded">
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                  className="px-2 py-1 hover:bg-slate-100 text-slate-600"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-3 py-1 font-bold text-[#01173C]">{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                  className="px-2 py-1 hover:bg-slate-100 text-slate-600"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="text-xs text-slate-500 font-medium">
                                Total: ₹{((item.product.price || 0) * item.quantity).toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-6 border-t border-[#D4AF37]/30 bg-[#FAF8F5] space-y-4">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs uppercase tracking-widest text-slate-600 font-medium">Subtotal</span>
                      <span className="text-xl font-serif font-bold text-[#01173C]">
                        ₹{totalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      ✦ Complimentary white-glove Pan-India delivery on orders above ₹2,499. Includes artisan certificate of provenance.
                    </p>

                    {/* Primary Action: Proceed to Details */}
                    <button
                      onClick={() => setViewStep('details')}
                      className="w-full py-4 bg-[#01173C] hover:bg-[#082659] text-white font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 shadow-lg transition duration-300 border border-[#D4AF37]/40"
                    >
                      <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                      <span>Proceed to Checkout</span>
                    </button>

                    {/* Secondary Action: Inquire on WhatsApp */}
                    <button
                      onClick={handleWhatsAppInquiry}
                      className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-black font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 shadow transition duration-300"
                    >
                      <MessageSquare className="w-4 h-4 fill-current" />
                      <span>Inquire via WhatsApp</span>
                    </button>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        onClick={clearCart}
                        className="text-slate-400 hover:text-red-500 transition"
                      >
                        Clear Bag
                      </button>
                      <Link
                        to="/products"
                        onClick={closeCart}
                        className="text-[#01173C] hover:underline font-semibold flex items-center gap-1"
                      >
                        <span>Continue Browsing</span>
                        <ArrowRight className="w-3 h-3 text-[#D4AF37]" />
                      </Link>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* VIEW STEP 2: CUSTOMER DETAILS & LOCATION FORM */}
            {viewStep === 'details' && (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <form
                  onSubmit={isIndia ? handleProceedToPayment : handleInternationalInquirySubmit}
                  className="flex-1 overflow-y-auto p-6 space-y-5"
                >
                  
                  {/* Price & Shipping Summary Box */}
                  <div className="bg-[#FAF8F5] p-4 border border-[#D4AF37]/30 rounded space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-600">Selected Artworks ({totalItems}):</span>
                      <span className="font-serif font-bold text-[#01173C]">₹{totalPrice.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-600">Delivery Charges:</span>
                      {isIndia ? (
                        qualifiesForFreeDelivery ? (
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            FREE (Orders &gt; ₹2,499)
                          </span>
                        ) : (
                          <span className="font-bold text-[#01173C]">₹{STANDARD_DELIVERY_CHARGE}</span>
                        )
                      ) : (
                        <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          To be quoted after customs appraisal
                        </span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                        {isIndia ? 'Total Amount Payable' : 'Art Subtotal'}
                      </span>
                      <span className="font-serif font-bold text-lg text-[#01173C]">
                        ₹{(isIndia ? finalPayableAmount : totalPrice).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* 1. Contact Information */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-[#01173C]">
                      1. Patron Contact Information
                    </h4>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Smt. Gayatri Devi"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                          Phone / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                          Email ID (For Tax Invoice) *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="patron@gmail.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Location & Shipping Address */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-[#01173C]">
                      2. Shipping Destination & Country
                    </h4>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        Country *
                      </label>
                      <select
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded font-medium"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        Street Address / Villa / Apartment *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Plot 42, Road 36, Jubilee Hills"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-semibold text-slate-700 block mb-1">
                          State / Region *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-700 block mb-1">
                          Pin code / Postal Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.pincode}
                          onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded"
                        />
                      </div>
                    </div>
                  </div>

                  {/* INTERNATIONAL NOTICE (if outside India) */}
                  {!isIndia && (
                    <div className="p-4 bg-amber-50/80 border border-amber-300 rounded-lg space-y-2 text-xs text-amber-900 animate-fadeIn">
                      <div className="flex items-center gap-2 font-bold text-amber-900">
                        <Globe className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>International Art Shipment Notice ({formData.country})</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-amber-800">
                        For collectors outside India, delivery and export customs charges are determined based on destination country, crating weight, and air freight regulations.
                      </p>
                      <p className="text-[11px] leading-relaxed text-amber-900 font-semibold">
                        ✦ Submit an International Order Inquiry. Our Jubilee Hills atelier team will review the artwork crating specifications and follow up directly with your shipping quote.
                      </p>
                    </div>
                  )}

                  {/* Bespoke Instructions */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Custom Framing / Special Delivery Date (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Teak frame with antique gold slip; auspicious delivery on Friday"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 focus:border-[#D4AF37] focus:outline-none text-xs text-slate-900 rounded resize-none"
                    />
                  </div>

                  {/* Submit Button Section */}
                  <div className="p-4 border-t border-[#D4AF37]/30 bg-[#FAF8F5] -mx-6 -mb-6 space-y-3">
                    {isIndia ? (
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#01173C] hover:bg-[#082659] text-white font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 shadow-lg transition duration-300 border border-[#D4AF37]/40"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Proceed to Razorpay Payment • ₹{finalPayableAmount.toLocaleString('en-IN')}</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#01173C] hover:bg-[#082659] text-white font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 shadow-lg transition duration-300 border border-[#D4AF37]/40"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Submit International Order Inquiry</span>
                      </button>
                    )}

                    <p className="text-[10px] text-slate-500 text-center">
                      {isIndia
                        ? '🔒 Razorpay Verified • UPI (GPay/PhonePe) & Net Banking Supported'
                        : '🌐 International Concierge Reservation • Dedicated Courier Support'}
                    </p>
                  </div>

                </form>
              </div>
            )}

            {/* VIEW STEP 3A: DOMESTIC ORDER SUCCESS (INDIA) */}
            {viewStep === 'order_success' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-center">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D4AF37]">
                    Payment Verified &amp; Order Confirmed
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#01173C]">
                    Thank You for Your Patronage
                  </h3>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Your acquisition has been entered into the atelier ledger. Our master framing studio and logistics team will prepare your piece.
                  </p>
                </div>

                {/* Reference Box */}
                <div className="bg-[#FAF8F5] border border-[#D4AF37]/40 p-4 rounded-lg space-y-2 text-left">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[11px] font-bold text-slate-600 uppercase">Order ID:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-[#01173C]">{confirmedOrderNumber}</span>
                      <button onClick={copyOrderNumber} className="text-slate-500 hover:text-[#01173C] p-1">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {generatedInvoice && (
                    <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                      <span className="text-[11px] font-bold text-slate-600 uppercase">Tax Invoice No:</span>
                      <span className="font-mono font-semibold text-xs text-[#01173C]">{generatedInvoice.invoiceNumber}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 uppercase">Amount Paid:</span>
                    <span className="font-bold text-sm text-emerald-700">₹{finalPayableAmount.toLocaleString('en-IN')} (Razorpay)</span>
                  </div>
                </div>

                {/* EMAIL CONFIRMATION DISPATCH BANNER */}
                <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-lg text-left space-y-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-blue-950">Confirmation Email &amp; Tax Invoice Dispatched</p>
                      <p className="text-[11px] text-blue-700">Sent to: <span className="font-medium underline">{formData.email}</span></p>
                    </div>
                  </div>

                  {/* Toggle Email Preview */}
                  <button
                    type="button"
                    onClick={() => setShowEmailPreview(!showEmailPreview)}
                    className="text-[11px] text-blue-800 font-semibold hover:underline flex items-center gap-1 pt-1"
                  >
                    <span>{showEmailPreview ? 'Hide Dispatched Email' : 'Preview Dispatched Email'}</span>
                    {showEmailPreview ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {/* Collapsible Email Mock Preview */}
                  {showEmailPreview && (
                    <div className="mt-2 p-3 bg-white border border-blue-200 rounded text-[11px] text-slate-700 space-y-2 font-sans animate-fadeIn">
                      <div className="border-b border-slate-100 pb-1.5">
                        <p><strong className="text-slate-900">From:</strong> House of Seetah Atelier &lt;concierge@houseofseetah.com&gt;</p>
                        <p><strong className="text-slate-900">To:</strong> {formData.name} &lt;{formData.email}&gt;</p>
                        <p><strong className="text-slate-900">Subject:</strong> Order Confirmed &amp; Tax Invoice #{generatedInvoice?.invoiceNumber || 'HOS-INV'} - House of Seetah</p>
                      </div>
                      <p>Namaste {formData.name},</p>
                      <p>
                        Thank you for commissioning artwork with House of Seetah. Your payment of <strong>₹{finalPayableAmount.toLocaleString('en-IN')}</strong> has been successfully processed via Razorpay.
                      </p>
                      <p>
                        Attached to this notification is your official <strong>GST Commercial Tax Invoice ({generatedInvoice?.invoiceNumber})</strong> with complete HSN codes and artisan authentication registry details.
                      </p>
                      <p className="text-slate-500 italic">Warm Regards,<br />House of Seetah Atelier, Jubilee Hills, Hyderabad</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 pt-2">
                  {generatedInvoice && (
                    <button
                      onClick={() => setIsViewingInvoice(true)}
                      className="w-full py-3.5 bg-white border-2 border-[#D4AF37] hover:bg-[#FAF8F5] text-[#01173C] font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm rounded transition"
                    >
                      <FileText className="w-4 h-4 text-[#D4AF37]" />
                      <span>View &amp; Print Tax Invoice</span>
                    </button>
                  )}

                  <button
                    onClick={handleTrackOrder}
                    className="w-full py-3.5 bg-[#01173C] hover:bg-[#082659] text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-md border border-[#D4AF37]/40 rounded transition"
                  >
                    <Truck className="w-4 h-4 text-[#D4AF37]" />
                    <span>Track Order in Real-Time</span>
                  </button>

                  <a
                    href={`https://wa.me/919876543210?text=${encodeURIComponent(
                      `Namaste House of Seetah Concierge,\nI have completed order *${confirmedOrderNumber}* (Invoice: ${
                        generatedInvoice?.invoiceNumber || ''
                      }) for ₹${finalPayableAmount.toLocaleString('en-IN')}. Please confirm dispatch timeline.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3 bg-[#25D366] hover:bg-[#20ba59] text-black font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow rounded transition"
                  >
                    <MessageSquare className="w-4 h-4 fill-current" />
                    <span>Confirm on WhatsApp</span>
                  </a>

                  <button
                    onClick={handleClose}
                    className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 transition"
                  >
                    Close &amp; Continue Browsing
                  </button>
                </div>

              </div>
            )}

            {/* VIEW STEP 3B: INTERNATIONAL INQUIRY SUCCESS */}
            {viewStep === 'intl_success' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-center">
                <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto ring-8 ring-amber-50">
                  <Globe className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D4AF37]">
                    International Inquiry Registered
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#01173C]">
                    Artwork Reservation Received
                  </h3>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Thank you, {formData.name}. We have registered your reservation for shipment to <strong>{formData.country}</strong>.
                  </p>
                </div>

                <div className="bg-[#FAF8F5] border border-[#D4AF37]/40 p-4 rounded-lg space-y-2 text-left">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[11px] font-bold text-slate-600 uppercase">Inquiry ID:</span>
                    <span className="font-mono font-bold text-sm text-[#01173C]">{confirmedOrderNumber}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 uppercase">Destination Country:</span>
                    <span className="font-semibold text-slate-900">{formData.country}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 uppercase">Artwork Valuation:</span>
                    <span className="font-bold text-[#01173C]">₹{totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-left text-xs text-amber-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-amber-700" />
                    <span>Next Steps for International Transit</span>
                  </p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Our international logistics desk will inspect export crating dimensions, obtain customs clearance estimates, and follow up directly on <strong>{formData.email}</strong> and WhatsApp with your freight options.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <a
                    href={`https://wa.me/919876543210?text=${encodeURIComponent(
                      `Namaste House of Seetah Curator,\nI have registered International Order Inquiry *${confirmedOrderNumber}* for shipment to *${formData.country}*. Please share the air crating and customs charges. Thank you!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-black font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow rounded transition"
                  >
                    <MessageSquare className="w-4 h-4 fill-current" />
                    <span>Connect on WhatsApp with Curator</span>
                  </a>

                  <button
                    onClick={handleClose}
                    className="w-full py-2.5 text-xs text-slate-500 hover:text-slate-800 transition"
                  >
                    Return to Gallery
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      </div>

      {/* RAZORPAY PAYMENT GATEWAY MODAL */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        onSuccess={handleRazorpaySuccess}
        amount={finalPayableAmount}
        customerName={formData.name}
        customerEmail={formData.email}
        customerPhone={formData.phone}
      />

      {/* TAX INVOICE FULLSCREEN VIEWER MODAL */}
      {isViewingInvoice && generatedInvoice && (
        <InvoiceViewModal
          invoice={generatedInvoice}
          onClose={() => setIsViewingInvoice(false)}
        />
      )}
    </>
  );
};
