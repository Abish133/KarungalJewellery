import React from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  useGetPurchaseByIdQuery,
} from '../../store/api/purchaseApi';
import { useGetVendorsQuery } from '../../store/api/vendorApi';
import { useGetStoresQuery } from '../../store/api/storeApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
import { useGetRatesQuery } from '../../store/api/rateApi';

const PurchaseViewPage = () => {
  const { purchaseId } = useParams(); // Get purchaseId from URL
  const navigate = useNavigate();
  const location = useLocation();
  const passedPurchaseId = location.state?.purchaseId || purchaseId; // Fallback to URL param

  // Fetch data using RTK Query hooks
  const { data: purchaseResponse, isLoading: isPurchaseLoading, isError: isPurchaseError, error: purchaseError } = useGetPurchaseByIdQuery(passedPurchaseId);
  const { data: vendorData, isLoading: isVendorLoading, isError: isVendorError } = useGetVendorsQuery();
  const { data: storeData, isLoading: isStoreLoading, isError: isStoreError } = useGetStoresQuery();
  const { data: categoryData, isLoading: isCategoryLoading, isError: isCategoryError } = useGetCategoriesQuery();
  const { data: subcategoryData, isLoading: isSubcategoryLoading, isError: isSubcategoryError } = useGetSubcategoriesQuery();
  const { data: rateData, isLoading: isRateLoading, isError: isRateError } = useGetRatesQuery();

  // Debugging: Log API responses
  console.log('Purchase Response:', purchaseResponse);
  console.log('Vendor Data:', vendorData);
  console.log('Store Data:', storeData);
  console.log('Category Data:', categoryData);
  console.log('Subcategory Data:', subcategoryData);
  console.log('Rate Data:', rateData);

  // Extract data from API responses
  const purchaseData = purchaseResponse?.data || null;
  const purchaseItems = Array.isArray(purchaseResponse?.data?.PurchaseItems) ? purchaseResponse.data.PurchaseItems : [];
  const creditLedgers = Array.isArray(purchaseResponse?.data?.CreditLedgers) ? purchaseResponse.data.CreditLedgers : [];
  const vendors = Array.isArray(vendorData?.results) ? vendorData.results : [];
  const stores = Array.isArray(storeData?.results) ? storeData.results : [];
  const categories = Array.isArray(categoryData?.results) ? categoryData.results : [];
  const subcategories = Array.isArray(subcategoryData?.results) ? subcategoryData.results : [];
  const rates = Array.isArray(rateData?.results) ? rateData.results : [];

  // Find related data
  const vendor = vendors.find((v) => v.vendor_id === purchaseData?.vendor_id) || null;
  const store = stores.find((s) => s.store_id === purchaseData?.store_id) || null;

  // Handle loading state
  if (isPurchaseLoading || isVendorLoading || isStoreLoading || isCategoryLoading || isSubcategoryLoading || isRateLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  // Handle error state
  if (isPurchaseError || isVendorError || isStoreError || isCategoryError || isSubcategoryError || isRateError) {
    console.error('Error fetching data:', purchaseError);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-red-600">
          Error loading data: {purchaseError?.data?.message || 'Unknown error'}
        </p>
      </div>
    );
  }

  // Handle no purchase data
  if (!purchaseData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-600">No purchase data found for ID: {passedPurchaseId}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">Purchase Details</h1>
          {/* <p className="text-sm text-gray-500 mt-1">Purchase ID: {purchaseData.purchase_id}</p> */}
        </motion.div>

        {/* Purchase Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="card mb-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Purchase Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Purchase Date</span>
              <span className="text-[15px] font-medium text-zinc-900">
                {new Date(purchaseData.purchase_date).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Store Location</span>
              <span className="text-[15px] font-medium text-zinc-900">
                {store?.store_name || 'Unknown'}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Payment Mode</span>
              <span className="text-[15px] font-medium text-zinc-900">
                {purchaseData.payment_mode}
                {purchaseData.is_credit && ' (Credit Purchase)'}
              </span>
            </div>
            {/* <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Created By</span>
              <span className="text-[15px] font-medium text-zinc-900">Employee ID: {purchaseData.created_by}</span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Created At</span>
              <span className="text-[15px] font-medium text-zinc-900">
                {new Date(purchaseData.created_at).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Updated At</span>
              <span className="text-[15px] font-medium text-zinc-900">
                {new Date(purchaseData.updated_at).toLocaleString()}
              </span>
            </div> */}
          </div>
        </motion.div>

        {/* Vendor Details */}
        {vendor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card mb-6"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Vendor Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Vendor Name</span>
                <span className="text-[15px] font-medium text-zinc-900">{vendor.name || 'Unknown'}</span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Phone</span>
                <span className="text-[15px] font-medium text-zinc-900">{vendor.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Email</span>
                <span className="text-[15px] font-medium text-zinc-900">{vendor.email || 'N/A'}</span>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Address</span>
                <span className="text-[15px] font-medium text-zinc-900">{vendor.address || 'N/A'}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Credit Payment Details */}
        {purchaseData.is_credit && creditLedgers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="card mb-6"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Credit Payment Details</h2>
            {creditLedgers.map((ledger) => (
              <div key={ledger.credit_id} className="mb-4 last:mb-0">
                {/* <h3 className="text-lg font-medium text-gray-800 mb-3">Credit Ledger {index + 1}</h3> */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Due Amount</span>
                    <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(ledger.due_amount || 0).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Paid Amount</span>
                    <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(ledger.paid_amount || 0).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Balance Amount</span>
                    <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(ledger.balance_amount || 0).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Payment Date</span>
                    <span className="text-[15px] font-medium text-zinc-900">
                      {ledger.payment_date ? new Date(ledger.payment_date).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Purchase Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="card mb-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Purchase Items</h2>
          {purchaseItems.length === 0 ? (
            <p className="text-gray-600">No items found for this purchase.</p>
          ) : (
            purchaseItems.map((item, index) => {
              const category = categories.find((c) => c.category_id === item.category_id) || {};
              const subcategory = subcategories.find((s) => s.subcategory_id === item.subcategory_id) || {};
              return (
                <div
                  key={item.purchase_item_id}
                  className="border-b border-gray-200 pb-6 mb-6 last:border-0 last:pb-0"
                >
                  <h3 className="text-lg font-medium text-gray-800 mb-3">Item {index + 1}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Item Description</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.item_description || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Category</span>
                      <span className="text-[15px] font-medium text-zinc-900">{category.category_name || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Subcategory</span>
                      <span className="text-[15px] font-medium text-zinc-900">{subcategory.subcategory_name || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Quantity</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.quantity}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Weight (grams)</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.weight}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Purity (%)</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.purity_percentage}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Fine Weight</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.fine_weight}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Rate (₹/gram)</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.rate_per_gram}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">HSN Code</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.hsn_code || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Making Charges</span>
                      <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(item.making_charges || 0).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Stone Charges</span>
                      <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(item.stone_charges || 0).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Wastage (%)</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.wastage_percentage || '0'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Wastage Amount</span>
                      <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(item.wastage_amount || 0).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">GST (%)</span>
                      <span className="text-[15px] font-medium text-zinc-900">{item.gst_percentage || '0'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">GST Amount</span>
                      <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(item.gst_amount || 0).toFixed(2)}</span>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Item Price (₹)</span>
                      <span className="text-base font-semibold text-gray-900">₹{parseFloat(item.item_price || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </motion.div>

        {/* Purchase Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="card mb-6"
        >
          <div className="flex flex-col sm:flex-row justify-between gap-8">
            <div className={purchaseData.is_credit ? 'w-full sm:w-1/2' : 'w-full'}>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Purchase Summary</h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Total Amount</span>
                  <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(purchaseData.total_amount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Discount Amount</span>
                  <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(purchaseData.discount_amount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Final Amount</span>
                  <span className="text-base font-semibold text-gray-900">₹{parseFloat(purchaseData.final_amount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
            {purchaseData.is_credit && creditLedgers.length > 0 && (
              <div className="w-full sm:w-1/2">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Credit Summary</h2>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">Total Due</span>
                    <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(creditLedgers[0]?.due_amount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">Paid Amount</span>
                    <span className="text-[15px] font-medium text-zinc-900">₹{parseFloat(creditLedgers[0]?.paid_amount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">Remaining Due</span>
                    <span className="text-base font-semibold text-gray-900">
                      ₹{parseFloat(creditLedgers[0]?.balance_amount || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex justify-end space-x-4"
        >
          <button
            type="button"
            onClick={() =>

 navigate(-1)}
            className="btn btn-primary"
          >
            Back
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default PurchaseViewPage;