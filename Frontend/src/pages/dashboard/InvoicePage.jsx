
import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPrinter, FiArrowLeft } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

// Mock Database (same as provided)
const mockDatabase = {
  customers: [
    { customer_id: 1, name: 'Rajesh Sharma', phone: '9876543210', email: 'rajesh@example.com' },
    { customer_id: 2, name: 'Priya Patel', phone: '8765432109', email: 'priya@example.com' },
    { customer_id: 3, name: 'Amit Kumar', phone: '7654321098', email: 'amit@example.com' },
    { customer_id: 4, name: 'Sneha Verma', phone: '6543210987', email: 'sneha@example.com' },
    { customer_id: 5, name: 'Vikram Singh', phone: '5432109876', email: 'vikram@example.com' },
  ],
  stores: [
    { store_id: 1, store_name: 'Main Branch', location: 'City Center' },
    { store_id: 2, store_name: 'North Outlet', location: 'North District' },
    { store_id: 3, store_name: 'South Point', location: 'South Market' },
  ],
  sales: [
    {
      sale_id: 1001,
      customer_id: 1,
      store_id: 1,
      sale_date: '2025-04-20T10:30:00',
      total_amount: 5000.00,
      discount_amount: 500.00,
      final_amount: 4500.00,
      payment_mode: 'Cash',
      is_credit: false,
      is_deleted: false,
      items: [
        {
          id: 1,
          product_name: 'Gold Ring',
          quantity: 1,
          weight: '5.00',
          purity_percentage: '91.6',
          fine_weight: '4.58',
          rate_per_gram: 1000.00,
          making_charges: 200.00,
          stone_charges: 0.00,
          wastage_percentage: '0',
          wastage_amount: '0.00',
          gst_percentage: '3',
          gst_amount: '150.00',
          item_price: 5200.00,
        },
      ],
      exchange_items: [],
      credit_details: null,
    },
    // Add more mock sales as needed
  ],
};

const InvoicePage = () => {
  const { saleId, type } = useParams(); // saleId and type (invoice/estimate)
  const location = useLocation();
  const navigate = useNavigate();
  const [saleData, setSaleData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const isPreview = new URLSearchParams(location.search).get('preview') === 'true';

  // Format currency for Indian Rupees
  const formatCurrency = (amount) => {
    amount = parseFloat(amount) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Fetch or load sale data
  useEffect(() => {
    const fetchSaleData = () => {
      setIsLoading(true);
      try {
        let data;

        if (isPreview) {
          // Load preview data from localStorage
          const previewData = JSON.parse(localStorage.getItem('previewSaleData'));
          if (previewData) {
            data = previewData;
          } else {
            toast.error('No preview data available');
            navigate('/sales');
            return;
          }
        } else {
          // Check location.state for sale data
          const saleFromState = location.state?.saleData;
          if (saleFromState) {
            data = transformSaleData(saleFromState);
          } else {
            // Fallback to mockDatabase
            const foundSale = mockDatabase.sales.find((s) => s販売_id === parseInt(saleId));
            if (!foundSale) {
              toast.error('Sale not found');
              navigate('/sales');
              return;
            }
            data = transformSaleData(foundSale);
          }
        }

        setSaleData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching sale data:', error);
        toast.error('Failed to load invoice');
        setIsLoading(false);
        navigate('/sales');
      }
    };

    fetchSaleData();
  }, [saleId, type, isPreview, location.state, navigate]);

  // Transform sale data to match expected format
  const transformSaleData = (sale) => {
    const customer = mockDatabase.customers.find((c) => c.customer_id === sale.customer_id) || {};
    const store = mockDatabase.stores.find((s) => s.store_id === sale.store_id) || {};

    return {
      invoiceNumber: `INV-${sale.sale_id}`,
      estimateNumber: type === 'estimate' ? `EST-${sale.sale_id}` : undefined,
      date: format(new Date(sale.sale_date), 'PP'),
      validUntil: type === 'estimate' ? format(new Date(new Date().setDate(new Date().getDate() + 7)), 'PP') : undefined,
      customer: {
        name: sale.customer_name || customer.name || 'N/A',
        mobile: sale.customer_mobile || customer.phone || 'N/A',
        email: customer.email || 'N/A',
      },
      store: {
        name: store.store_name || 'Jewelry Palace',
        address: store.location || '456 Jewelry Lane, Chennai, Tamil Nadu, India',
        phone: store.phone || '+91 1234567890',
        gst: store.gst || '33AAFCJ1234K1Z5', // Tamil Nadu GSTIN
      },
      items: sale.items?.map((item) => ({
        id: item.id,
        product_name: item.product_name,
        quantity: item.quantity,
        weight: item.weight,
        purity_percentage: item.purity_percentage,
        fine_weight: item.fine_weight,
        rate_per_gram: item.rate_per_gram,
        making_charges: item.making_charges,
        stone_charges: item.stone_charges,
        wastage_percentage: item.wastage_percentage,
        wastage_amount: item.wastage_amount,
        gst_percentage: item.gst_percentage,
        gst_amount: item.gst_amount,
        item_price: item.item_price,
      })) || [],
      exchangeItems: sale.exchange_items?.map((item) => ({
        name: item.product_name,
        category_id: item.category_id || 'N/A',
        subcategory_id: item.subcategory_id || 'N/A',
        weight: item.weight,
        value: item.value,
      })) || [],
      payment: {
        subtotal: sale.total_amount,
        discount: sale.discount_amount,
        exchangeValue: sale.summary?.exchange_value || 0,
        total: sale.final_amount,
        mode: sale.payment_mode,
        isCredit: sale.is_credit,
        initialPayment: sale.credit_details?.initial_payment || 0,
        remainingDue: sale.is_credit ? sale.final_amount - (sale.credit_details?.initial_payment || 0) : 0,
      },
    };
  };

  // Calculate GST (CGST + SGST)
  const calculateGST = () => {
    if (!saleData || !saleData.items) return { cgst: 0, sgst: 0, totalGST: 0 };
    const totalGST = saleData.items.reduce((sum, item) => sum + (parseFloat(item.gst_amount) || 0), 0);
    const cgst = totalGST / 2; // 1.5% CGST
    const sgst = totalGST / 2; // 1.5% SGST
    return { cgst, sgst, totalGST };
  };

  // Handle print
  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!saleData) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Sale not found.</p>
        <button onClick={() => navigate('/sales')} className="btn btn-primary mt-2">
          Back to Sales
        </button>
      </div>
    );
  }

  const { cgst, sgst, totalGST } = calculateGST();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="container mx-auto px-4 py-6 print:p-0"
    >
      {/* Header (Hidden in Print) */}
      <div className="print:hidden flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">
          {type === 'estimate' ? `Estimate #${saleData.estimateNumber}` : `Invoice #${saleData.invoiceNumber}`}
        </h1>
        <div className="flex items-center gap-4">
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => navigate('/sales')}
          >
            <FiArrowLeft className="mr-2" />
            Back to Sales
          </button>
          <button
            className="btn btn-primary flex items-center"
            onClick={handlePrint}
          >
            <FiPrinter className="mr-2" />
            Print {type === 'estimate' ? 'Estimate' : 'Invoice'}
          </button>
        </div>
      </div>

      {/* Invoice Content */}
      <div className="bg-white rounded-lg shadow-sm p-6 print:shadow-none print:p-0">
        {/* Store Info */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{saleData.store.name}</h2>
            <p className="text-sm text-gray-600">{saleData.store.address}</p>
            <p className="text-sm text-gray-600">Phone: {saleData.store.phone}</p>
            <p className="text-sm text-gray-600">GSTIN: {saleData.store.gst}</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-bold text-gray-800">
              {type === 'estimate' ? 'Estimate' : 'Tax Invoice'}
            </h1>
            <p className="text-sm text-gray-600">
              {type === 'estimate' ? `Estimate #${saleData.estimateNumber}` : `Invoice #${saleData.invoiceNumber}`}
            </p>
            <p className="text-sm text-gray-600">Date: {saleData.date}</p>
            {type === 'estimate' && (
              <p className="text-sm text-gray-600">Valid Until: {saleData.validUntil}</p>
            )}
          </div>
        </div>

        {/* Customer Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Billed To</h3>
            <p className="text-sm text-gray-600">{saleData.customer.name}</p>
            <p className="text-sm text-gray-600">{saleData.customer.mobile}</p>
            <p className="text-sm text-gray-600">{saleData.customer.email}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Sale Details</h3>
            <p className="text-sm text-gray-600">
              <strong>Payment Mode:</strong> {saleData.payment.mode}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Credit Status:</strong>{' '}
              <span
                className={`px-2 py-1 text-xs font-medium rounded-md ${
                  saleData.payment.isCredit
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {saleData.payment.isCredit ? 'Credit' : 'Paid'}
              </span>
            </p>
          </div>
        </div>

        {/* Sale Items Table */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Sale Items</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="text-xs uppercase bg-gray-50">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Weight (g)</th>
                  <th className="px-4 py-3">Purity (%)</th>
                  <th className="px-4 py-3">Fine Wt (g)</th>
                  <th className="px-4 py-3">Rate (/g)</th>
                  <th className="px-4 py-3">Making Chg</th>
                  <th className="px-4 py-3">Stone Chg</th>
                  <th className="px-4 py-3">Wastage (%)</th>
                  <th className="px-4 py-3">Wastage Amt</th>
                  <th className="px-4 py-3">GST (%)</th>
                  <th className="px-4 py-3">GST Amt</th>
                  <th className="px-4 py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {saleData.items.length > 0 ? (
                  saleData.items.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="px-4 py-3">{item.product_name}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">{item.weight}</td>
                      <td className="px-4 py-3">{item.purity_percentage}</td>
                      <td className="px-4 py-3">{item.fine_weight}</td>
                      <td className="px-4 py-3">{formatCurrency(item.rate_per_gram)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.making_charges)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.stone_charges)}</td>
                      <td className="px-4 py-3">{item.wastage_percentage}</td>
                      <td className="px-4 py-3">{formatCurrency(item.wastage_amount)}</td>
                      <td className="px-4 py-3">{item.gst_percentage}</td>
                      <td className="px-4 py-3">{formatCurrency(item.gst_amount)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.item_price)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="13" className="px-4 py-3 text-center text-gray-500">
                      No items found for this sale.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Exchange Items Table */}
        {saleData.exchangeItems.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Exchange Items</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-600">
                <thead className="text-xs uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Subcategory</th>
                    <th className="px-4 py-3">Weight (g)</th>
                    <th className="px-4 py-3">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {saleData.exchangeItems.map((item, index) => (
                    <tr key={index} className="border-b">
                      <td className="px-4 py-3">{item.name}</td>
                      <td className="px-4 py-3">{item.category_id}</td>
                      <td className="px-4 py-3">{item.subcategory_id}</td>
                      <td className="px-4 py-3">{item.weight}</td>
                      <td className="px-4 py-3">{formatCurrency(item.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Credit Details */}
        {saleData.payment.isCredit && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Credit Details</h3>
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">
                    <strong>Total Due:</strong> {formatCurrency(saleData.payment.total)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Initial Payment:</strong> {formatCurrency(saleData.payment.initialPayment)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Remaining Due:</strong> {formatCurrency(saleData.payment.remainingDue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div></div>
          <div>
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Summary</h3>
              <div className="flex justify-between mb-2">
                <span>Subtotal:</span>
                <span>{formatCurrency(saleData.payment.subtotal)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Discount:</span>
                <span>{formatCurrency(saleData.payment.discount)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Exchange Value:</span>
                <span>{formatCurrency(saleData.payment.exchangeValue)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>CGST (1.5%):</span>
                <span>{formatCurrency(cgst)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>SGST (1.5%):</span>
                <span>{formatCurrency(sgst)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-800 border-t pt-2">
                <span>Total:</span>
                <span>{formatCurrency(saleData.payment.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 border-t pt-4 text-sm text-gray-600">
          <p className="font-semibold">Terms and Conditions:</p>
          <p>- All sales are subject to Tamil Nadu jurisdiction.</p>
          <p>- Warranty valid for 6 months from the date of purchase.</p>
          <p>- For credit sales, payment is due within 30 days.</p>
          <p className="mt-4 text-center">Thank you for your business!</p>
        </div>
      </div>
    </motion.div>
  );
};

export default InvoicePage;