import React, { useState, useRef } from 'react';
import { Invoice } from '../../types';
import { dbService, getImageUrl } from '../../services/db';
import { Printer, Download, Share2, X, CheckCircle, CreditCard, Sparkles, Building2, Phone, Mail, Save, Eye, FileText, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface Props {
  invoice: Invoice;
  onClose: () => void;
  onRefresh?: () => void;
  isPreview?: boolean;
  onSave?: () => void;
}

const formatINR = (n: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });

export const InvoiceViewModal: React.FC<Props> = ({ invoice, onClose, onRefresh, isPreview = false, onSave }) => {
  const [paymentAmount, setPaymentAmount] = useState<number>(invoice.balanceDue);
  const [paymentMode, setPaymentMode] = useState<string>('Bank Transfer');
  const [paymentRef, setPaymentRef] = useState<string>('');
  const [isLoggingPayment, setIsLoggingPayment] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [error, setError] = useState('');
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!invoiceRef.current || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    setError('');
    try {
      const element = invoiceRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          const clonedEl = clonedDoc.getElementById('printable-invoice');
          if (clonedEl) {
            clonedEl.style.overflow = 'visible';
            clonedEl.style.maxHeight = 'none';
            clonedEl.style.height = 'auto';
          }
        },
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const usableWidth = pageWidth - margin * 2;
      const usableHeight = pageHeight - margin * 2;
      const imgHeight = (canvas.height * usableWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight);
      heightLeft -= usableHeight;

      while (heightLeft > 0) {
        position = margin - (imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight);
        heightLeft -= usableHeight;
      }

      const safeFileName = (invoice.invoiceNumber || 'HouseOfSeetah_Invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
      pdf.save(`${safeFileName}.pdf`);
    } catch (err) {
      console.error('Error generating invoice PDF:', err);
      setError('Could not generate PDF automatically. You can use "Print A4 Invoice" → Save as PDF.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentAmount <= 0) {
      setError('Please enter a valid payment amount.');
      return;
    }
    try {
      await dbService.recordPayment({
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        customerId: invoice.customerId,
        customerName: invoice.customerName,
        amount: Number(paymentAmount),
        paymentMode,
        paymentDate: new Date().toISOString().split('T')[0],
        referenceNumber: paymentRef || `REC-${Date.now().toString().slice(-6)}`,
        notes: 'Recorded via Invoice Inspector'
      });
      setIsLoggingPayment(false);
      onRefresh?.();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error recording payment.');
    }
  };

  const whatsappMessage = `Hello ${invoice.customerName},\n\nHere is your Tax Invoice breakdown from *House of Seetah*:\n\n*Invoice No:* ${invoice.invoiceNumber}\n*Grand Total:* ₹${invoice.grandTotal.toLocaleString('en-IN')}\n*Amount Paid:* ₹${invoice.amountPaid.toLocaleString('en-IN')}\n*Balance Due:* ₹${invoice.balanceDue.toLocaleString('en-IN')}\n\nThank you for choosing House of Seetah!`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto font-sans">
      <div className="bg-white border border-slate-200/90 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8 flex flex-col max-h-[90vh]">
        {/* Modal Action Bar (Screen Only) */}
        <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-xs font-bold text-indigo-950 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/70">
              {invoice.invoiceNumber}
            </span>
            {isPreview ? (
              <span className="px-2.5 py-1 text-xs font-semibold rounded-md border bg-indigo-50 text-indigo-700 border-indigo-200/80 flex items-center gap-1.5 shadow-2xs">
                <Eye className="w-3.5 h-3.5" />
                <span>Real-Time Draft Preview</span>
              </span>
            ) : (
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${
                invoice.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70' :
                invoice.status === 'PARTIAL' ? 'bg-amber-50 text-amber-700 border-amber-200/70' : 'bg-rose-50 text-rose-700 border-rose-200/70'
              }`}>
                {invoice.status}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {isPreview && onSave && (
              <button
                type="button"
                onClick={onSave}
                className="px-4 py-2 rounded-xl bg-[#0442A5] hover:bg-[#033585] text-white text-xs font-semibold flex items-center space-x-2 transition-all shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save & Issue Tax Invoice</span>
              </button>
            )}

            {!isPreview && invoice.balanceDue > 0 && (
              <button
                type="button"
                onClick={() => setIsLoggingPayment(!isLoggingPayment)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center space-x-1.5 transition-colors shadow-xs"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Record Payment</span>
              </button>
            )}

            {!isPreview && (
              <a
                href={`https://wa.me/${invoice.customerPhone?.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-800 text-xs font-medium flex items-center space-x-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Share WhatsApp</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-xs disabled:opacity-60"
            >
              {isDownloadingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isDownloadingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-200/90 shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-[#0442A5]" />
              <span>Print A4 Invoice</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200/60 transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Preview Info Banner */}
        {isPreview && (
          <div className="bg-gradient-to-r from-indigo-50/90 via-sky-50/70 to-indigo-50/90 border-b border-indigo-100/90 px-6 py-2.5 flex items-center justify-between text-xs text-indigo-950 print:hidden">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                <strong>Live Commercial Tax Invoice Preview:</strong> Reviewing authentic A4 layout, HSN codes, and GST breakdown. Ready to print or issue.
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-[11px] font-semibold text-indigo-700 hover:text-indigo-900 underline ml-4 shrink-0"
            >
              Back to Form
            </button>
          </div>
        )}

        {/* Payment Form Dropdown */}
        {isLoggingPayment && (
          <form onSubmit={handleRecordPayment} className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs print:hidden">
            <div>
              <label className="block text-slate-600 font-medium mb-1">Amount to Collect (₹)</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                max={invoice.balanceDue}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-medium mb-1">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="Bank Transfer">Bank Transfer / NEFT / RTGS</option>
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="Cash">Cash Receipt</option>
                <option value="Cheque">Cheque</option>
                <option value="Credit Card">Credit Card</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 font-medium mb-1">Transaction Ref #</label>
              <input
                type="text"
                placeholder="e.g. UTR / Chq / Txn ID"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div className="flex items-end space-x-2">
              <button
                type="submit"
                className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors shadow-xs"
              >
                Confirm Receipt
              </button>
              <button
                type="button"
                onClick={() => setIsLoggingPayment(false)}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* PRINTABLE A4 INVOICE SHEET */}
        <div
          ref={invoiceRef}
          className="flex-1 overflow-y-auto p-6 sm:p-10 bg-white text-neutral-900 font-sans print:p-0 print:overflow-visible"
          id="printable-invoice"
        >
          {/* Header Branding */}
          <div className="flex justify-between items-start border-b-2 border-[#0442A5] pb-6">
            <div className="flex items-start space-x-4">
              <img src={getImageUrl('/logo.png')} alt="House of Seetah" className="w-16 h-16 object-contain" />
              <div>
                <h1 className="font-serif text-2xl font-bold tracking-wide text-[#0442A5] uppercase">
                  HOUSE OF SEETAH
                </h1>
                <p className="text-xs font-semibold text-[#C85A32] tracking-wider uppercase">
                  Curators & Creators of Heritage Indian Art
                </p>
                <p className="text-[11px] text-neutral-600 mt-1 max-w-sm">
                  Suite 402, Heritage Crafts Plaza, Jubilee Hills, Hyderabad, Telangana - 500033
                </p>
                <p className="text-[11px] text-neutral-600">
                  <span className="font-bold text-neutral-800">GSTIN:</span> 36AABCH9988K1Z5 | <span className="font-bold text-neutral-800">Ph:</span> +91 98765 43210
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-[#0442A5] text-white font-serif font-bold text-sm rounded uppercase tracking-wider mb-2">
                TAX INVOICE
              </span>
              <p className="font-mono text-base font-bold text-[#0442A5]">{invoice.invoiceNumber}</p>
              <p className="text-xs text-neutral-600 mt-1">
                <span className="font-semibold">Date:</span> {new Date(invoice.issueDate || invoice.invoiceDate || invoice.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
              {invoice.dueDate && (
                <p className="text-xs text-neutral-600">
                  <span className="font-semibold">Due Date:</span> {new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              )}
            </div>
          </div>

          {/* Billing & Shipping Details */}
          <div className="grid grid-cols-2 gap-6 my-6 p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs">
            <div>
              <p className="font-bold uppercase tracking-wider text-[#0442A5] mb-1">BILLED TO (BUYER):</p>
              <p className="font-bold text-sm text-neutral-900">{invoice.customerName}</p>
              {invoice.customerGstin && (
                <p className="text-neutral-700 font-semibold"><span className="text-neutral-500">GSTIN / UIN:</span> {invoice.customerGstin}</p>
              )}
              <p className="text-neutral-600 mt-1">{invoice.billingAddress || 'Hyderabad, Telangana'}</p>
              <p className="text-neutral-600 mt-1"><span className="font-semibold">Phone:</span> {invoice.customerPhone || invoice.customerMobile || ''} | <span className="font-semibold">Email:</span> {invoice.customerEmail}</p>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-[#0442A5] mb-1">SHIPPED TO / PLACE OF SUPPLY:</p>
              <p className="font-bold text-sm text-neutral-900">{invoice.customerName}</p>
              <p className="text-neutral-600 mt-1">{invoice.shippingAddress || invoice.billingAddress || 'Hyderabad, Telangana'}</p>
              <p className="text-neutral-700 font-semibold mt-1">
                <span className="text-neutral-500">Place of Supply:</span> {invoice.placeOfSupply || '36 - Telangana'}
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-3 text-center w-10">#</th>
                  <th className="py-3 px-3">Product Description &amp; Artifact Code</th>
                  <th className="py-3 px-3 text-center">HSN/SAC</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Unit Price</th>
                  <th className="py-3 px-3 text-center">Disc %</th>
                  <th className="py-3 px-3 text-center">GST %</th>
                  <th className="py-3 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 border-b border-slate-200">
                {invoice.items.map((item, index) => {
                  const gstPercent = item.gstPercent ?? item.taxRate ?? 12;
                  const discPercent = item.discountPercent || 0;
                  const lineTotal = item.totalAmount ?? item.total ?? 0;
                  return (
                    <tr key={index} className="bg-white hover:bg-slate-50/50">
                      <td className="py-3.5 px-3 text-center font-semibold text-slate-600">{index + 1}</td>
                      <td className="py-3.5 px-3">
                        <p className="font-bold text-slate-900 text-xs">{item.productTitle || item.productName || 'Heritage Art Piece'}</p>
                        {item.productCode && (
                          <p className="text-[11px] font-mono text-slate-500 mt-0.5">Code: {item.productCode}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono text-[11px] font-medium">
                          {item.hsnCode || '9701'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-center font-bold text-slate-900">
                        {item.quantity} {item.unit || 'Pcs'}
                      </td>
                      <td className="py-3.5 px-3 text-right text-slate-700">₹{formatINR(item.unitPrice || 0)}</td>
                      <td className="py-3.5 px-3 text-center text-slate-600">{discPercent}%</td>
                      <td className="py-3.5 px-3 text-center font-bold text-[#0442A5]">{gstPercent}%</td>
                      <td className="py-3.5 px-3 text-right font-bold text-slate-900">₹{formatINR(lineTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Financial Calculation Summary */}
          <div className="grid grid-cols-2 gap-6 my-6">
            <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 text-xs space-y-2">
              <p className="font-bold text-[#0442A5] uppercase tracking-wider">BANK PAYMENT DETAILS:</p>
              <p><span className="font-semibold text-neutral-700">Bank Name:</span> HDFC Bank Ltd</p>
              <p><span className="font-semibold text-neutral-700">Account Name:</span> HOUSE OF SEETAH</p>
              <p><span className="font-semibold text-neutral-700">Account No:</span> 50200088991122</p>
              <p><span className="font-semibold text-neutral-700">IFSC Code:</span> HDFC0001234</p>
              <p><span className="font-semibold text-neutral-700">UPI ID:</span> houseofseetah@hdfcbank</p>
            </div>

            <div className="space-y-1.5 text-xs text-right border-t border-b border-neutral-300 py-3">
              <div className="flex justify-between text-neutral-600">
                <span>Taxable Amount:</span>
                <span className="font-semibold">₹{formatINR(invoice.subtotal || 0)}</span>
              </div>
              {(invoice.items.some(i => (i.igstAmount || 0) > 0) || (invoice.igstAmount || 0) > 0) ? (
                <div className="flex justify-between text-neutral-600">
                  <span>IGST Tax:</span>
                  <span className="font-semibold">
                    ₹{formatINR(invoice.items.reduce((s, i) => s + (i.igstAmount || 0), 0) || invoice.igstAmount || 0)}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-neutral-600">
                    <span>CGST Tax:</span>
                    <span className="font-semibold">
                      ₹{formatINR(invoice.items.reduce((s, i) => s + (i.cgstAmount || 0), 0) || invoice.cgstAmount || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>SGST Tax:</span>
                    <span className="font-semibold">
                      ₹{formatINR(invoice.items.reduce((s, i) => s + (i.sgstAmount || 0), 0) || invoice.sgstAmount || 0)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Total Tax (GST Split):</span>
                <span className="font-semibold">₹{formatINR(invoice.totalTax || invoice.totalGst || 0)}</span>
              </div>
              {(invoice.discountAmount || invoice.totalDiscount || 0) > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Special Heritage Discount:</span>
                  <span>-₹{formatINR(invoice.discountAmount || invoice.totalDiscount || 0)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#0442A5] border-t border-neutral-300 pt-2 mt-2">
                <span>GRAND TOTAL:</span>
                <span>₹{formatINR(invoice.grandTotal || 0)}</span>
              </div>
              <div className="flex justify-between text-neutral-700 font-semibold">
                <span>Amount Paid:</span>
                <span className="text-emerald-600">₹{formatINR(invoice.amountPaid || 0)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-red-600">
                <span>BALANCE DUE:</span>
                <span>₹{formatINR(invoice.balanceDue || 0)}</span>
              </div>
            </div>
          </div>

          {/* Terms & Authorization */}
          <div className="border-t-2 border-neutral-300 pt-6 mt-8 grid grid-cols-2 gap-6 text-xs text-neutral-600">
            <div>
              <p className="font-bold text-neutral-800 uppercase tracking-wider mb-1">TERMS & CONDITIONS:</p>
              <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                <li>All art pieces are handcrafted; natural variation in texture is proof of authenticity.</li>
                <li>Goods once sold can be exchanged within 7 days against valid store credit.</li>
                <li>Subject to Hyderabad Jurisdiction. E.&O.E.</li>
              </ul>
            </div>

            <div className="text-right flex flex-col justify-end items-end">
              <p className="font-serif font-bold text-neutral-900 text-sm">For HOUSE OF SEETAH</p>
              <div className="h-12 w-36 border-b border-dashed border-neutral-400 my-2 flex items-center justify-center text-[10px] text-neutral-400 italic">
                Authorized Signatory
              </div>
              <p className="text-[10px] text-neutral-500">This is a computer-generated tax invoice.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
