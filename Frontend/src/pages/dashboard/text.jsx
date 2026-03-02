import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';
import { Plus, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  useGetPurchasesQuery,
  useGetPurchaseByIdQuery,
  useAddPurchaseMutation,
  useUpdatePurchaseMutation,
  useDeletePurchaseMutation,
} from '../../store/api/purchaseApi';
import { useGetVendorsQuery } from '../../store/api/vendorApi';
import { useGetStoresQuery } from '../../store/api/storeApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
import { useGetRatesQuery } from '../../store/api/rateApi';
 
const PurchasePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const employee_id = localStorage.getItem('userId');
  const stored_store_id = localStorage.getItem('storeId');
 
  // Extract purchaseId and isEdit from location state
  const { purchaseId, isEdit } = location.state || {};
 
  // API Queries
  const {
    data: vendorsData,
    isLoading: isVendorsLoading,
    isError: isVendorsError,
    error: vendorsError,
  } = useGetVendorsQuery();
  const {
    data: storesData,
    isLoading: isStoresLoading,
    isError: isStoresError,
    error: storesError,
  } = useGetStoresQuery();
  const {
    data: categoriesData,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    error: categoriesError,
  } = useGetCategoriesQuery();
  const {
    data: subcategoriesData,
    isLoading: isSubcategoriesLoading,
    isError: isSubcategoriesError,
    error: subcategoriesError,
  } = useGetSubcategoriesQuery();
  const {
    data: ratesData,
    isLoading: isRatesLoading,
    isError: isRatesError,
    error: ratesError,
  } = useGetRatesQuery();
  const { data: purchases } = useGetPurchasesQuery();
 
  // Fetch purchase by ID if in edit mode
  const {
    data: purchaseByIdData,
    isLoading: isPurchaseByIdLoading,
    isError: isPurchaseByIdError,
    error: purchaseByIdError,
  } = useGetPurchaseByIdQuery(purchaseId, { skip: !isEdit || !purchaseId });
 
  // Ensure data is extracted from the 'results' property
  const vendors = Array.isArray(vendorsData) ? vendorsData : vendorsData?.results || [];
  const stores = Array.isArray(storesData) ? storesData : storesData?.results || [];
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.results || [];
  const subcategories = Array.isArray(subcategoriesData) ? subcategoriesData : subcategoriesData?.results || [];
  const rates = Array.isArray(ratesData) ? ratesData : ratesData?.results || [];
 
  // Log API data for debugging
  useEffect(() => {
    console.log('API Data:', {
      vendors,
      stores,
      categories,
      subcategories,
      rates,
      purchases,
      purchaseById: purchaseByIdData,
    });
    console.log('API Errors:', {
      vendorsError: isVendorsError && vendorsError,
      storesError: isStoresError && storesError,
      categoriesError: isCategoriesError && categoriesError,
      subcategoriesError: isSubcategoriesError && subcategoriesError,
      ratesError: isRatesError && ratesError,
      purchaseByIdError: isPurchaseByIdError && purchaseByIdError,
    });
  }, [
    vendors,
    stores,
    categories,
    subcategories,
    rates,
    purchases,
    purchaseByIdData,
    vendorsError,
    storesError,
    categoriesError,
    subcategoriesError,
    ratesError,
    purchaseByIdError,
    isVendorsError,
    isStoresError,
    isCategoriesError,
    isSubcategoriesError,
    isRatesError,
    isPurchaseByIdError,
  ]);
 
  // Find the store name for the stored_store_id
  const selectedStore = stores.find((store) => store.store_id === parseInt(stored_store_id)) || { store_name: 'N/A' };
 
  // API Mutations
  const [addPurchase, { isLoading: isAddingPurchase }] = useAddPurchaseMutation();
  const [updatePurchase, { isLoading: isUpdatingPurchase }] = useUpdatePurchaseMutation();
  const [deletePurchase] = useDeletePurchaseMutation();
 
  // State for purchase header
  const [purchaseData, setPurchaseData] = useState({
    purchase_id: isEdit && purchaseByIdData?.data?.purchase?.purchase_id ? purchaseByIdData.data.purchase.purchase_id : 'AUTO-GENERATED',
    store_id: stored_store_id || '',
    vendor_id: '',
    employee_id: employee_id || 1,
    purchase_date: format(new Date(), 'yyyy-MM-dd\'T\'HH:mm'),
    total_amount: 0,
    discount_amount: 0,
    final_amount: 0,
    payment_mode: 'Cash',
    is_credit: false,
    initial_payment: 0,
    payment_schedule: format(new Date(), 'yyyy-MM-dd'),
  });
 
  // State for purchase items
  const [purchaseItems, setPurchaseItems] = useState([
    {
      id: uuidv4(),
      category_id: '',
      subcategory_id: '',
      weight: '',
      purity_percentage: '0',
      fine_weight: '0.00',
      rate_per_gram: '0.00',
      making_charges: '0.00',
      stone_charges: '0.00',
      wastage_percentage: '0',
      wastage_amount: '0.00',
      gst_percentage: '3',
      gst_amount: '0.00',
      item_price: '0.00',
      quantity: '',
      hsn_code: '',
    },
  ]);
 
  // State for vendor search
  const [mobileSearch, setMobileSearch] = useState('');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
 
  // Initialize form with fetched purchase data in edit mode
  useEffect(() => {
    if (isEdit && purchaseByIdData?.data) {
      const { purchase, purchase_items, credit_ledger } = purchaseByIdData.data;
 
      // Update purchaseData
      setPurchaseData({
        purchase_id: purchase.purchase_id || 'AUTO-GENERATED',
        store_id: purchase.store_id || stored_store_id,
        vendor_id: purchase.vendor_id || '',
        employee_id: purchase.employee_id || employee_id || 1,
        purchase_date: format(new Date(purchase.purchase_date), 'yyyy-MM-dd\'T\'HH:mm') || format(new Date(), 'yyyy-MM-dd\'T\'HH:mm'),
        total_amount: parseFloat(purchase.total_amount || 0).toFixed(2),
        discount_amount: parseFloat(purchase.discount_amount || 0).toFixed(2),
        final_amount: parseFloat(purchase.final_amount || 0).toFixed(2),
        payment_mode: purchase.payment_mode || 'Cash',
        is_credit: purchase.is_credit || false,
        initial_payment: credit_ledger ? parseFloat(credit_ledger.paid_amount || 0).toFixed(2) : '0.00',
        payment_schedule: credit_ledger ? format(new Date(credit_ledger.payment_date || new Date()), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      });
 
      // Update purchaseItems
      const formattedItems = purchase_items.map((item) => ({
        id: uuidv4(),
        category_id: item.category_id?.toString() || '',
        subcategory_id: item.subcategory_id?.toString() || '',
        weight: item.weight?.toString() || '',
        purity_percentage: item.purity_percentage?.toString() || '0',
        fine_weight: parseFloat(item.fine_weight || 0).toFixed(2),
        rate_per_gram: parseFloat(item.rate_per_gram || 0).toFixed(2),
        making_charges: parseFloat(item.making_charges || 0).toFixed(2),
        stone_charges: parseFloat(item.stone_charges || 0).toFixed(2),
        wastage_percentage: item.wastage_percentage?.toString() || '0',
        wastage_amount: parseFloat(item.wastage_amount || 0).toFixed(2),
        gst_percentage: item.gst_percentage?.toString() || '3',
        gst_amount: parseFloat(item.gst_amount || 0).toFixed(2),
        item_price: parseFloat(item.item_price || 0).toFixed(2),
        quantity: item.quantity?.toString() || '',
        hsn_code: item.hsn_code || '',
      }));
      setPurchaseItems(formattedItems.length > 0 ? formattedItems : purchaseItems);
 
      // Set selected vendor
      const vendor = vendors.find((v) => v.vendor_id === purchase.vendor_id);
      if (vendor) {
        setSelectedVendor(vendor);
        setMobileSearch(vendor.phone || '');
      }
    }
  }, [purchaseByIdData, isEdit, vendors, stored_store_id, employee_id]);
 
  // Filter vendors based on mobile number
  const filteredVendors = mobileSearch
    ? vendors.filter((vendor) => vendor.phone && vendor.phone.includes(mobileSearch))
    : [];
 
  // Handle mobile search change
  const handleMobileSearchChange = (e) => {
    const value = e.target.value;
    setMobileSearch(value);
    setShowSuggestions(value.length > 0);
    if (!value) {
      setSelectedVendor(null);
      setPurchaseData((prev) => ({ ...prev, vendor_id: '' }));
    }
  };
 
  // Handle vendor selection from suggestions
  const handleVendorSelect = (vendor) => {
    setSelectedVendor(vendor);
    setPurchaseData((prev) => ({ ...prev, vendor_id: vendor.vendor_id }));
    setMobileSearch(vendor.phone);
    setShowSuggestions(false);
  };
 
  // Handle "Add Vendor" click
  const handleAddVendorClick = (e) => {
    e.stopPropagation();
    navigate('/vendor');
  };
 
  // Handle item change
  const handleItemChange = (id, field, value) => {
    const updatedItems = purchaseItems.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
 
        const weight = parseFloat(updatedItem.weight) || 0;
        const purity = parseFloat(updatedItem.purity_percentage) || 0;
        const rate = parseFloat(updatedItem.rate_per_gram) || 0;
        const making = parseFloat(updatedItem.making_charges) || 0;
        const stone = parseFloat(updatedItem.stone_charges) || 0;
        const wastagePercentage = parseFloat(updatedItem.wastage_percentage) || 0;
        const gstPercentage = parseFloat(updatedItem.gst_percentage) || 0;
        const quantity = parseInt(updatedItem.quantity) || 1;
 
        const fineWeight = weight * (purity / 100);
        updatedItem.fine_weight = fineWeight.toFixed(2);
 
        const wastageAmount = (fineWeight * rate * wastagePercentage) / 100;
        updatedItem.wastage_amount = wastageAmount.toFixed(2);
 
        const gstableAmount = making + stone + wastageAmount;
        const gstAmount = (gstableAmount * gstPercentage) / 100;
        updatedItem.gst_amount = gstAmount.toFixed(2);
 
        const itemPrice = (fineWeight * rate + making + stone + wastageAmount + gstAmount) * quantity;
        updatedItem.item_price = itemPrice.toFixed(2);
 
        return updatedItem;
      }
      return item;
    });
 
    setPurchaseItems(updatedItems);
  };
 
  // Add new item
  const addItem = () => {
    const newItem = {
      id: uuidv4(),
      category_id: '',
      subcategory_id: '',
      weight: '',
      purity_percentage: selectedVendor ? selectedVendor.purity_percentage?.toString() || '91.6' : '91.6',
      fine_weight: '0.00',
      rate_per_gram: '0.00',
      making_charges: '0.00',
      stone_charges: '0.00',
      wastage_percentage: '0',
      wastage_amount: '0.00',
      gst_percentage: '3',
      gst_amount: '0.00',
      item_price: '0.00',
      quantity: '',
      hsn_code: '',
    };
    setPurchaseItems([...purchaseItems, newItem]);
  };
 
  // Remove item
  const removeItem = (id) => {
    if (purchaseItems.length <= 1) {
      alert('You must have at least one item');
      return;
    }
    setPurchaseItems(purchaseItems.filter((item) => item.id !== id));
  };
 
  // Handle category change
  const handleCategoryChange = (id, categoryId) => {
    const rate = rates.find((r) => r.category_id === parseInt(categoryId));
    const updatedItems = purchaseItems.map((item) =>
      item.id === id
        ? {
            ...item,
            category_id: categoryId,
            rate_per_gram: rate ? rate.rate_per_gram.toString() : '0.00',
            subcategory_id: '',
          }
        : item
    );
    setPurchaseItems(updatedItems);
  };
 
  // Update purity when vendor changes
  useEffect(() => {
    if (selectedVendor && selectedVendor.purity_percentage) {
      const updatedItems = purchaseItems.map((item) => ({
        ...item,
        purity_percentage: selectedVendor.purity_percentage.toString(),
      }));
      setPurchaseItems(updatedItems);
    }
  }, [selectedVendor]);
 
  // Calculate totals
  useEffect(() => {
    const total = purchaseItems.reduce(
      (sum, item) => sum + parseFloat(item.item_price || 0),
      0
    );
    const discount = parseFloat(purchaseData.discount_amount) || 0;
    const final = total - discount;
 
    setPurchaseData((prev) => ({
      ...prev,
      total_amount: total.toFixed(2),
      final_amount: final.toFixed(2),
    }));
  }, [purchaseItems, purchaseData.discount_amount]);
 
  // Filter subcategories
  const getFilteredSubcategories = (categoryId) =>
    subcategories.filter((sub) => sub.category_id === parseInt(categoryId));
 
  // Handle header change
  const handleHeaderChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPurchaseData({
      ...purchaseData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };
 
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare the purchase object
      const purchase = {
        vendor_id: parseInt(purchaseData.vendor_id),
        store_id: parseInt(purchaseData.store_id),
        employee_id: parseInt(purchaseData.employee_id),
        purchase_date: purchaseData.purchase_date.split('T')[0], // Extract date part
        total_amount: parseFloat(purchaseData.total_amount),
        discount_amount: parseFloat(purchaseData.discount_amount),
        final_amount: parseFloat(purchaseData.final_amount),
        payment_mode: purchaseData.payment_mode,
        is_credit: purchaseData.is_credit,
      };
 
      // Prepare purchase items with store_id and item_description
      const purchaseItemsFormatted = purchaseItems.map((item) => ({
        store_id: parseInt(purchaseData.store_id),
        category_id: parseInt(item.category_id),
        subcategory_id: parseInt(item.subcategory_id),
        item_description: `${categories.find(cat => cat.category_id === parseInt(item.category_id))?.category_name || 'Item'} - ${subcategories.find(sub => sub.subcategory_id === parseInt(item.subcategory_id))?.subcategory_name || 'Variant'}`,
        weight: parseFloat(item.weight),
        purity_percentage: parseFloat(item.purity_percentage),
        fine_weight: parseFloat(item.fine_weight),
        rate_per_gram: parseFloat(item.rate_per_gram),
        making_charges: parseFloat(item.making_charges),
        stone_charges: parseFloat(item.stone_charges),
        wastage_percentage: parseFloat(item.wastage_percentage),
        wastage_amount: parseFloat(item.wastage_amount),
        gst_percentage: parseFloat(item.gst_percentage),
        gst_amount: parseFloat(item.gst_amount),
        item_price: parseFloat(item.item_price),
        quantity: parseInt(item.quantity),
        hsn_code: item.hsn_code,
      }));
 
      // Prepare credit_ledger if is_credit is true
      const creditLedger = purchaseData.is_credit
        ? {
            store_id: parseInt(purchaseData.store_id),
            reference_type: "Purchase",
            vendor_id: parseInt(purchaseData.vendor_id),
            due_amount: parseFloat(purchaseData.final_amount),
            paid_amount: parseFloat(purchaseData.initial_payment || 0),
            balance_amount: parseFloat(purchaseData.final_amount) - parseFloat(purchaseData.initial_payment || 0),
            payment_date: purchaseData.payment_schedule || null,
          }
        : undefined;
 
      // Construct the final payload
      const purchasePayload = {
        purchase: isEdit ? { ...purchase, purchase_id: purchaseId } : purchase,
        purchase_items: purchaseItemsFormatted,
        ...(creditLedger && { credit_ledger: creditLedger }),
        created_by: parseInt(employee_id),
        updated_by: parseInt(employee_id),
      };
 
      console.log('Submitting payload:', purchasePayload);
 
      if (isEdit) {
        // Update existing purchase
        await updatePurchase({ id: purchaseId, ...purchasePayload }).unwrap();
        alert('Purchase updated successfully!');
      } else {
        // Add new purchase
        await addPurchase(purchasePayload).unwrap();
        alert('Purchase completed successfully!');
      }
      navigate('/purchases');
    } catch (error) {
      console.error('Error saving purchase:', error);
      alert(`Error ${isEdit ? 'updating' : 'saving'} purchase. Please try again.`);
    }
  };
 
  // Handle delete purchase
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this purchase?')) {
      try {
        await deletePurchase(purchaseId).unwrap();
        alert('Purchase deleted successfully!');
        navigate('/purchases');
      } catch (error) {
        console.error('Error deleting purchase:', error);
        alert('Error deleting purchase. Please try again.');
      }
    }
  };
 
  // Handle cancel
  const handleCancel = () => {
    navigate('/purchases');
  };
 
  // Handle save as draft
  const handleSaveDraft = () => {
    alert('Saved as draft (placeholder functionality)');
  };
 
  // Loading state
  if (isVendorsLoading || isStoresLoading || isCategoriesLoading || isSubcategoriesLoading || isRatesLoading || (isEdit && isPurchaseByIdLoading)) {
    return (
      <div className="flex justify-center items-center h-64">
        <svg
          className="animate-spin h-8 w-8 text-blue-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    );
  }
 
  // Error state
  if (isVendorsError || isStoresError || isCategoriesError || isSubcategoriesError || isRatesError || (isEdit && isPurchaseByIdError)) {
    console.error('API Errors:', {
      vendorsError,
      storesError,
      categoriesError,
      subcategoriesError,
      ratesError,
      purchaseByIdError,
    });
    return (
      <div className="text-red-600 p-4">
        <p className="font-semibold">Error loading data:</p>
        {isVendorsError && <p>Vendors: {JSON.stringify(vendorsError)}</p>}
        {isStoresError && <p>Stores: {JSON.stringify(storesError)}</p>}
        {isCategoriesError && <p>Categories: {JSON.stringify(categoriesError)}</p>}
        {isSubcategoriesError && <p>Subcategories: {JSON.stringify(subcategoriesError)}</p>}
        {isRatesError && <p>Rates: {JSON.stringify(ratesError)}</p>}
        {isPurchaseByIdError && <p>Purchase: {JSON.stringify(purchaseByIdError)}</p>}
      </div>
    );
  }
 
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">{isEdit ? 'Edit Purchase' : 'New Purchase'}</h1>
 
      <form onSubmit={handleSubmit}>
        {/* Purchase Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-md shadow-sm p-6 mb-6"
        >
          <h2 className="text-lg font-medium text-gray-700 mb-4">Purchase Information</h2>
 
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchase ID</label>
              <input
                type="text"
                value={purchaseData.purchase_id}
                disabled
                className="input-field w-full bg-gray-100"
              />
            </div>
 
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Date</label>
              <input
                type="datetime-local"
                name="purchase_date"
                value={purchaseData.purchase_date}
                onChange={handleHeaderChange}
                className="input-field w-full"
                required
              />
            </div>
 
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store Location</label>
              <input
                type="text"
                value={selectedStore.store_name}
                disabled
                className="input-field w-full bg-gray-100"
              />
            </div>
          </div>
 
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor Mobile</label>
              <input
                type="text"
                value={mobileSearch}
                onChange={handleMobileSearchChange}
                onFocus={() => setShowSuggestions(mobileSearch.length > 0)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="input-field w-full"
                placeholder="Enter mobile number"
              />
              {showSuggestions && (
                <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                  {filteredVendors.length > 0 ? (
                    filteredVendors.map((vendor) => (
                      <li
                        key={vendor.vendor_id}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleVendorSelect(vendor)}
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        {vendor.name} ({vendor.phone})
                      </li>
                    ))
                  ) : (
                    <li
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleAddVendorClick}
                      className="px-4 py-2 text-purple-600 hover:bg-gray-100 cursor-pointer flex items-center"
                    >
                      <Plus size={16} className="mr-2" /> Add Vendor
                    </li>
                  )}
                </ul>
              )}
            </div>
 
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor Name</label>
              <input
                type="text"
                value={selectedVendor ? selectedVendor.name : ''}
                className="input-field w-full bg-gray-100"
                readOnly
              />
            </div>
          </div>
 
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
              <div className="flex items-center space-x-6">
                <select
                  name="payment_mode"
                  value={purchaseData.payment_mode}
                  onChange={handleHeaderChange}
                  className="input-field w-full"
                  required
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Mixed">Mixed</option>
                </select>
 
                <div className="flex items-center ml-4">
                  <input
                    type="checkbox"
                    id="is_credit"
                    name="is_credit"
                    checked={purchaseData.is_credit}
                    onChange={handleHeaderChange}
                    className="mr-2"
                  />
                  <label htmlFor="is_credit" className="text-sm font-medium text-gray-700">
                    Credit Purchase
                  </label>
                </div>
              </div>
            </div>
          </div>
 
          {selectedVendor && (
            <div className="mt-4 bg-gray-50 p-4 rounded-md">
              <h3 className="text-md font-medium text-gray-700 mb-2">Vendor Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-500">Phone</label>
                  <p className="text-sm">{selectedVendor.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500">Email</label>
                  <p className="text-sm">{selectedVendor.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500">Address</label>
                  <p className="text-sm">{selectedVendor.address || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
 
        {/* Credit Payment Details */}
        {purchaseData.is_credit && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-md shadow-sm p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-700 mb-4">Credit Payment Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Initial Payment</label>
                <input
                  type="text"
                  name="initial_payment"
                  value={purchaseData.initial_payment}
                  onChange={handleHeaderChange}
                  className="input-field w-full"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Schedule</label>
                <input
                  type="date"
                  name="payment_schedule"
                  value={purchaseData.payment_schedule}
                  onChange={handleHeaderChange}
                  className="input-field w-full"
                />
              </div>
            </div>
          </motion.div>
        )}
 
        {/* Purchase Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-md shadow-sm p-6 mb-6"
        >
          <h2 className="text-lg font-medium text-gray-700 mb-4">Purchase Items</h2>
 
          {purchaseItems.map((item, index) => (
            <div key={item.id} className="mb-6 border-b pb-6 last:border-0 last:pb-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-md font-medium text-gray-700">Item {index + 1}</h3>
                {purchaseItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiX size={20} />
                  </button>
                )}
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    name="category_id"
                    value={item.category_id}
                    onChange={(e) => handleCategoryChange(item.id, e.target.value)}
                    className="input-field w-full"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <option key={category.category_id} value={category.category_id}>
                          {category.category_name}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        No categories available
                      </option>
                    )}
                  </select>
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
                  <select
                    name="subcategory_id"
                    value={item.subcategory_id}
                    onChange={(e) => handleItemChange(item.id, 'subcategory_id', e.target.value)}
                    className="input-field w-full"
                    required
                  >
                    <option value="">Select Subcategory</option>
                    {getFilteredSubcategories(item.category_id).length > 0 ? (
                      getFilteredSubcategories(item.category_id).map((subcategory) => (
                        <option key={subcategory.subcategory_id} value={subcategory.subcategory_id}>
                          {subcategory.subcategory_name}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        No subcategories available
                      </option>
                    )}
                  </select>
                </div>
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                    className="input-field w-full"
                    min="1"
                    required
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
                  <input
                    type="text"
                    name="weight"
                    value={item.weight}
                    onChange={(e) => handleItemChange(item.id, 'weight', e.target.value)}
                    className="input-field w-full"
                    placeholder="0"
                    required
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purity (%)</label>
                  <input
                    type="text"
                    name="purity_percentage"
                    value={item.purity_percentage}
                    onChange={(e) => handleItemChange(item.id, 'purity_percentage', e.target.value)}
                    className="input-field w-full"
                    placeholder="91.6"
                    required
                  />
                </div>
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fine Weight</label>
                  <input
                    type="text"
                    value={item.fine_weight}
                    className="input-field w-full bg-gray-100"
                    readOnly
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rate (₹/gram)</label>
                  <input
                    type="text"
                    name="rate_per_gram"
                    value={item.rate_per_gram}
                    onChange={(e) => handleItemChange(item.id, 'rate_per_gram', e.target.value)}
                    className="input-field w-full"
                    placeholder="0"
                    required
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">HSN Code</label>
                  <input
                    type="text"
                    name="hsn_code"
                    value={item.hsn_code}
                    onChange={(e) => handleItemChange(item.id, 'hsn_code', e.target.value)}
                    className="input-field w-full"
                    placeholder="Enter HSN Code"
                  />
                </div>
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Making Charges</label>
                  <input
                    type="text"
                    name="making_charges"
                    value={item.making_charges}
                    onChange={(e) => handleItemChange(item.id, 'making_charges', e.target.value)}
                    className="input-field w-full"
                    placeholder="0"
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stone Charges</label>
                  <input
                    type="text"
                    name="stone_charges"
                    value={item.stone_charges}
                    onChange={(e) => handleItemChange(item.id, 'stone_charges', e.target.value)}
                    className="input-field w-full"
                    placeholder="0"
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Wastage (%)</label>
                  <input
                    type="text"
                    name="wastage_percentage"
                    value={item.wastage_percentage}
                    onChange={(e) => handleItemChange(item.id, 'wastage_percentage', e.target.value)}
                    className="input-field w-full"
                    placeholder="0"
                  />
                </div>
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Wastage Amount</label>
                  <input
                    type="text"
                    value={item.wastage_amount}
                    className="input-field w-full bg-gray-100"
                    readOnly
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GST (%)</label>
                  <input
                    type="text"
                    name="gst_percentage"
                    value={item.gst_percentage}
                    onChange={(e) => handleItemChange(item.id, 'gst_percentage', e.target.value)}
                    className="input-field w-full"
                    placeholder="3"
                  />
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GST Amount</label>
                  <input
                    type="text"
                    value={item.gst_amount}
                    className="input-field w-full bg-gray-100"
                    readOnly
                  />
                </div>
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Item Price (₹)</label>
                  <input
                    type="text"
                    value={item.item_price}
                    className="input-field w-full bg-gray-100"
                    readOnly
                  />
                </div>
              </div>
            </div>
          ))}
 
          <button
            type="button"
            onClick={addItem}
            className="flex items-center text-blue-600 hover:text-blue-800 mt-4"
          >
            <Plus size={16} className="mr-1" /> Add Another Item
          </button>
        </motion.div>
 
        {/* Purchase Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-md shadow-sm p-6 mb-6"
        >
          <div className="flex justify-between">
            <div className={purchaseData.is_credit ? 'w-1/2' : 'w-full'}>
              <h2 className="text-lg font-medium text-gray-700 mb-4">Purchase Summary</h2>
 
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
                <div className="input-field bg-gray-100 p-2 text-right">
                  ₹{parseFloat(purchaseData.total_amount).toFixed(2)}
                </div>
              </div>
 
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount Amount</label>
                <input
                  type="text"
                  name="discount_amount"
                  value={purchaseData.discount_amount}
                  onChange={handleHeaderChange}
                  className="input-field w-full"
                  placeholder="0.00"
                />
              </div>
 
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Final Amount</label>
                <div className="input-field bg-gray-100 p-2 text-right font-bold">
                  ₹{parseFloat(purchaseData.final_amount).toFixed(2)}
                </div>
              </div>
            </div>
 
            {purchaseData.is_credit && (
              <div className="w-1/2 ml-8">
                <h2 className="text-lg font-medium text-gray-700 mb-4">Credit Summary</h2>
 
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Due</label>
                  <div className="input-field bg-gray-100 p-2 text-right">
                    ₹{parseFloat(purchaseData.final_amount).toFixed(2)}
                  </div>
                </div>
 
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Initial Payment</label>
                  <div className="input-field bg-gray-100 p-2 text-right">
                    ₹{parseFloat(purchaseData.initial_payment || 0).toFixed(2)}
                  </div>
                </div>
 
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remaining Due</label>
                  <div className="input-field bg-gray-100 p-2 text-right font-bold">
                    ₹{(parseFloat(purchaseData.final_amount) - parseFloat(purchaseData.initial_payment || 0)).toFixed(2)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
 
        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 mt-6">
          <button
            type="button"
            onClick={handleCancel}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
          >
            Cancel
          </button>
 
          {isEdit && (
            <button
              type="button"
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              Delete Purchase
            </button>
          )}
 
          <button
            type="button"
            onClick={handleSaveDraft}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-md transition-colors"
          >
            Save as Draft
          </button>
 
          <button
            type="submit"
            disabled={isAddingPurchase || isUpdatingPurchase}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50"
          >
            {isEdit ? 'Update Purchase' : 'Complete Purchase'}
          </button>
        </div>
      </form>
    </div>
  );
};
 
export default PurchasePage;