// import { useState, useEffect, useCallback } from 'react';
// import { motion } from 'framer-motion';
// import { FiPlus, FiMinus, FiX } from 'react-icons/fi';
// import { Plus } from 'lucide-react';
// import { useNavigate } from 'react-router-dom';
// import FormField from './SalesFormField';
// import toast from 'react-hot-toast';
// import { useDispatch } from 'react-redux';
// import React from 'react';

// import {
//   useAddEstimateMutation,
//   useGetStoreByIdQuery,
//   useSearchCustomersByPhoneMutation,
//   useGetRatesQuery,
//   useGetNextEstimateIdQuery,
//   useGetInventoriesQuery
// } from '../../store/api/estimateApi';
// import { useGetProductsQuery } from '../../store/api/productApi';
// import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
// import { useGetCategoriesQuery } from '../../store/api/categoryApi';
// import { v4 as uuidv4 } from 'uuid';

// // Custom debounce hook
// const useDebounce = (value, delay) => {
//   const [debouncedValue, setDebouncedValue] = useState(value);
//   useEffect(() => {
//     const handler = setTimeout(() => {
//       setDebouncedValue(value);
//     }, delay);
//     return () => clearTimeout(handler);
//   }, [value, delay]);
//   return debouncedValue;
// };

// // Error Boundary Component
// class ErrorBoundary extends React.Component {
//   state = { hasError: false, error: null };
//   static getDerivedStateFromError(error) {
//     return { hasError: true, error };
//   }
//   componentDidCatch(error, errorInfo) {
//     console.error('ErrorBoundary caught:', error, errorInfo);
//   }
//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="p-4 bg-red-100 text-red-700 rounded-md">
//           <p>Something went wrong: {this.state.error?.message || 'Unknown error'}</p>
//           <button
//             className="mt-2 bg-red-500 text-white px-4 py-2 rounded-md"
//             onClick={() => this.setState({ hasError: false, error: null })}
//           >
//             Retry
//           </button>
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }

// const EstimatePage = () => {
//   // Add style for custom focus color
//   // useEffect(() => {
//   //   const style = document.createElement('style');
//   //   style.innerHTML = `
//   //     input:focus, select:focus, textarea:focus {
//   //       --tw-ring-color: #f5d77f !important;
//   //       border-color: #f5d77f !important;
//   //     }
//   //     select:focus {
//   //       --tw-ring-color: #f5d77f !important;
//   //       border-color: #f5d77f !important;
//   //     }
//   //     .product-select {
//   //       --tw-ring-color: #f5d77f !important;
//   //       border-color: #f5d77f !important;
//   //       outline: none !important;
//   //       box-shadow: 0 0 0 2px #f5d77f !important;
//   //       background-color: white !important;
//   //     }
//   //     .product-select:focus {
//   //       --tw-ring-color: #f5d77f !important;
//   //       border-color: #f5d77f !important;
//   //       outline: none !important;
//   //       box-shadow: 0 0 0 2px #f5d77f !important;
//   //     }
//   //     .product-select:hover {
//   //       --tw-ring-color: #f5d77f !important;
//   //       border-color: #f5d77f !important;
//   //       outline: none !important;
//   //       box-shadow: 0 0 0 2px #f5d77f !important;
//   //     }
//   //     .product-select:active {
//   //       --tw-ring-color: #f5d77f !important;
//   //       border-color: #f5d77f !important;
//   //       outline: none !important;
//   //       box-shadow: 0 0 0 2px #f5d77f !important;
//   //     }
//   //   `;
//   //   document.head.appendChild(style);
//   //   return () => {
//   //     document.head.removeChild(style);
//   //   };
//   // }, []);

//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const [currentDate, setCurrentDate] = useState('');
//   const [isCustomerSelected, setIsCustomerSelected] = useState(false);

//   // RTK Query hooks
//   const [addEstimate, { isLoading: isSaving }] = useAddEstimateMutation();
//   const { data: productApiResponse, isLoading: isLoadingProducts } = useGetProductsQuery();
//   const [searchCustomers, { isLoading: isSearchingCustomers, error: searchError }] =
//     useSearchCustomersByPhoneMutation();
//   const { data: categoriesData = { results: [] }, isLoading: isLoadingCategories, error: categoriesError } = useGetCategoriesQuery();
//   const { data: allSubcategoriesData = { results: [] }, isLoading: isLoadingSubcategories, error: subcategoriesError } =
//     useGetSubcategoriesQuery();
//   const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventoriesQuery();
//   const { data: ratesData, isLoading: isLoadingRates } = useGetRatesQuery();
//   const { data: invoiceData, isLoading: isLoadingInvoiceId, error: invoiceError } = useGetNextEstimateIdQuery();

//   // Fetch store by ID from localStorage
//   const storedStoreId = localStorage.getItem('storeId') || '';
//   const { data: storeData, isLoading: isLoadingStore } = useGetStoreByIdQuery(storedStoreId, {
//     skip: !storedStoreId,
//   });



// const userId = localStorage.getItem('userId');
// if (!userId || isNaN(parseInt(userId))) {
//   toast.error('Invalid user ID. Please log in again.');
//   navigate('/login');
//   return;
// }
//   // Extract products from API response
//   const products = productApiResponse?.results || [];

//   // Form states
//   const [estimateId, setEstimateId] = useState('');
//   const [estimateDate, setEstimateDate] = useState('');
//   const [selectedStore, setSelectedStore] = useState(storedStoreId);
//   const [selectedCustomer, setSelectedCustomer] = useState('');
//   const [customerMobile, setCustomerMobile] = useState('');
//   const [customerName, setCustomerName] = useState('');
//   const [customerAddress, setCustomerAddress] = useState('');

//   const [customerSearchResults, setCustomerSearchResults] = useState([]);
//   const [showAddCustomer, setShowAddCustomer] = useState(false);
//   const [paymentMode, setPaymentMode] = useState('Cash');
//   const [isCreditEstimate, setIsCreditEstimate] = useState(false);
//   const [initialPayment, setInitialPayment] = useState('');
//   const [exchangeProducts, setExchangeProducts] = useState([]);
//   const [showExchangeSection, setShowExchangeSection] = useState(false);
//   const [estimateItems, setEstimateItems] = useState([]);
//   const [totalAmount, setTotalAmount] = useState(0);
//   const [discount, setDiscount] = useState(0);
//   const [exchangeValue, setExchangeValue] = useState(0);
//   const [finalAmount, setFinalAmount] = useState(0);
//   const [validityDays, setValidityDays] = useState(null);

//   // Update estimateId from API
//   useEffect(() => {
//     if (invoiceData?.success && invoiceData.data?.next_invoice_id) {
//       setEstimateId(invoiceData.data.next_invoice_id);
//     } else if (invoiceError) {
//       toast.error('Failed to fetch estimate ID');
//       setEstimateId('EST-0001');
//     }
//   }, [invoiceData, invoiceError]);

//   // Debounced customer mobile for search
//   const debouncedCustomerMobile = useDebounce(customerMobile, 300);

//   // Initialize form
//   useEffect(() => {
//     const now = new Date();
//     const formattedDate = now.toISOString().substring(0, 16);
//     setCurrentDate(formattedDate);
//     setEstimateDate(formattedDate);

//     // Get default rate from API if available
//     const defaultRate = ratesData?.data?.[0]?.rate_per_gram?.toString() || '1000.00';
//     console.log('Setting initial rate:', defaultRate);

//     setEstimateItems([
//       {
//         id: 1,
//         product_id: '',
//         product_code: '',
//         product_name: '', // Added product_name
//         quantity: '',
//         unit_price: '0.00',
//         total_price: '0.00',
//         weight: '',
//         purity_percentage: '91.6',
//         fine_weight: '0.00',
//         rate_per_gram: defaultRate,
//         making_charges: '0.00',
//         item_price: '0.00',
//         hsn_code: '',
//         stone_charges: '0.00',
//         wastage_percentage: '0.00',
//         wastage_amount: '0.00',
//         gst_percentage: '0.00',
//         gst_amount: '0.00',
//       },
//     ]);
//   }, [ratesData]);

//   // Calculate final amount
//   const calculateFinalAmount = useCallback(
//     (total, disc, exchange) => {
//       const numTotal = parseFloat(total) || 0;
//       const numDisc = parseFloat(disc) || 0;
//       const numExchange = parseFloat(exchange) || 0;
//       const final = numTotal - numDisc - numExchange;
//       setFinalAmount(final > 0 ? final : 0);
//     },
//     []
//   );

//   // Calculate totals
//   const calculateTotals = useCallback(
//     (items) => {
//       const total = items.reduce((sum, item) => {
//         return sum + (parseFloat(item.total_price) || 0);
//       }, 0);
//       setTotalAmount(total);
//       calculateFinalAmount(total, discount, exchangeValue);
//     },
//     [discount, exchangeValue, calculateFinalAmount]
//   );

//   // Calculate available inventory
//   const productInventory = useCallback(() => {
//     if (!inventoryData?.data) return {};

//     const inventory = {};

//     // Add a check to make sure data is an array
//     const inventories = Array.isArray(inventoryData.data)
//       ? inventoryData.data
//       : [inventoryData.data];

//     inventories.forEach((storeInventory) => {
//       if (storeInventory && storeInventory.store_id === parseInt(selectedStore)) {
//         console.log(`Found inventory for store ${selectedStore}:`, storeInventory);

//         // Check if inventory_records exists and is an array
//         if (storeInventory.inventory_records && Array.isArray(storeInventory.inventory_records)) {
//           storeInventory.inventory_records.forEach((item) => {
//             if (item && item.product_id) {
//               inventory[Number(item.product_id)] = Number(item.available_quantity || 0);
//             }
//           });
//         }
//       }
//     });

//     console.log('Processed inventory for selected store:', inventory);
//     return inventory;
//   }, [inventoryData, selectedStore]);

//   // Product options for dropdown
//   const productOptions = products
//     .filter((product) => !product.is_deleted)
//     .map((product) => ({
//       value: product.product_id.toString(),
//       label: product.product_name,
//       product_code: product.product_code,
//       weight: product.weight,
//       purity_percentage: product.purity_percentage,
//       making_charges: product.making_charges,
//       hsn_code: product.hsn_code || '',
//     }));

//   // Handle customer search with debounce
//   useEffect(() => {
//     const search = async () => {
//       // Skip search if a customer is already selected or mobile is too short
//       if (isCustomerSelected || debouncedCustomerMobile.length < 2) {
//         setCustomerSearchResults([]);
//         setShowAddCustomer(false);
//         return;
//       }

//       try {
//         const response = await searchCustomers(debouncedCustomerMobile).unwrap();
//         if (response.status === 'success') {
//           const customers = response.data.map((customer) => ({
//             id: customer.customer_id,
//             mobile: customer.phone,
//             name: customer.name,
//             email: customer.email,
//             address: customer.address,
//           }));
//           setCustomerSearchResults(customers);
//           setShowAddCustomer(customers.length === 0);
//         } else {
//           setCustomerSearchResults([]);
//           setShowAddCustomer(true);
//           toast.error(response.message || 'No customers found');
//         }
//       } catch (error) {
//         setCustomerSearchResults([]);
//         setShowAddCustomer(true);
//         toast.error(error?.data?.message || 'Failed to search customers');
//       }
//     };
//     search();
//   }, [debouncedCustomerMobile, searchCustomers, isCustomerSelected]);

//   const selectCustomer = useCallback((customer) => {
//     setCustomerMobile(customer.mobile);
//     setCustomerName(customer.name);
//     setCustomerAddress(customer.address);

//     setSelectedCustomer(customer.id.toString());
//     setCustomerSearchResults([]);
//     setShowAddCustomer(false);
//     setIsCustomerSelected(true); // Indicate a customer has been selected
//   }, []);

//   const handleCustomerMobileChange = (value) => {
//     setCustomerMobile(value);
//     setIsCustomerSelected(false); // Reset selection status when mobile input changes
//     setSelectedCustomer(''); // Clear selected customer
//     setCustomerName(''); // Clear customer name
//   };

//   // Handle estimate item change
//   const handleSaleItemChange = useCallback(
//     (id, field, value) => {
//       setEstimateItems((prevItems) => {
//         const updatedItems = prevItems.map((item) => {
//           if (item.id !== id) return item;
//           const updatedItem = { ...item, [field]: value };

//           // If product_id changes, update related fields
//           if (field === 'product_id') {
//             // Find the complete product in the products array to get additional fields
//             const fullProduct = products.find((p) => p.product_id.toString() === value);
//             if (fullProduct) {
//               // Update all product fields
//               updatedItem.product_code = fullProduct.product_code || '';
//               updatedItem.product_name = fullProduct.product_name || ''; // Added product_name
//               updatedItem.weight = fullProduct.weight?.toString() || '0.00';
//               updatedItem.purity_percentage = fullProduct.purity_percentage?.toString() || '91.6';
//               updatedItem.making_charges = fullProduct.making_charges?.toString() || '0.00';
//               updatedItem.hsn_code = fullProduct.hsn_code || '';
//               updatedItem.stone_charges = fullProduct.stone_charges?.toString() || '0.00';
//               updatedItem.wastage_percentage = fullProduct.wastage_percentage?.toString() || '0.00';
//               updatedItem.gst_percentage = fullProduct.gst_percentage?.toString() || '0.00';

//               // Set rate_per_gram from rates API based on product's category
//               if (ratesData?.data && ratesData.data.length > 0) {
//                 if (fullProduct.category_id) {
//                   const matchingRate = ratesData.data.find(rate => 
//                     rate.category_id === fullProduct.category_id
//                   );
//                   if (matchingRate) {
//                     console.log(`Found rate for category ${fullProduct.category_id}: ${matchingRate.rate_per_gram}`);
//                     updatedItem.rate_per_gram = matchingRate.rate_per_gram.toString();
//                   } else {
//                     // Default to first rate if no matching category
//                     updatedItem.rate_per_gram = ratesData.data[0].rate_per_gram.toString();
//                     console.log(`Using default rate: ${updatedItem.rate_per_gram}`);
//                   }
//                 } else {
//                   // Default to first rate if product has no category
//                   updatedItem.rate_per_gram = ratesData.data[0].rate_per_gram.toString();
//                 }
//               }
//             }
//             console.log('Updated item with product:', updatedItem); // Debug log
//           }

//           // Calculate fine weight when weight or purity changes
//           if (field === 'weight' || field === 'purity_percentage') {
//             const weight = parseFloat(updatedItem.weight) || 0;
//             const purity = parseFloat(updatedItem.purity_percentage) || 0;
//             updatedItem.fine_weight = ((weight * purity) / 100).toFixed(2);
//           }

//           // Calculate item price when relevant fields change
//           if (['weight', 'purity_percentage', 'rate_per_gram', 'making_charges', 'quantity', 'stone_charges', 'wastage_percentage', 'gst_percentage'].includes(field)) {
//             const weight = parseFloat(updatedItem.weight) || 0;
//             const purityPercentage = parseFloat(updatedItem.purity_percentage) || 0;
//             const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 0;
//             const makingCharges = parseFloat(updatedItem.making_charges) || 0;
//             const stoneCharges = parseFloat(updatedItem.stone_charges) || 0;
//             const wastagePercentage = parseFloat(updatedItem.wastage_percentage) || 0;
//             const gstPercentage = parseFloat(updatedItem.gst_percentage) || 0;
//             const quantity = parseInt(updatedItem.quantity) || 1;

//             // Calculate fine weight
//             const fineWeight = (weight * purityPercentage) / 100;
//             updatedItem.fine_weight = fineWeight.toFixed(2);

//             // Calculate wastage amount
//             const wastageAmount = (weight * wastagePercentage) / 100;
//             updatedItem.wastage_amount = wastageAmount.toFixed(2);

//             // Calculate base price
//             const basePrice = (weight * ratePerGram) + makingCharges + stoneCharges;

//             // Calculate GST amount
//             const gstAmount = (basePrice * gstPercentage) / 100;
//             updatedItem.gst_amount = gstAmount.toFixed(2);

//             // Calculate unit price (including GST)
//             const unitPrice = basePrice + gstAmount;
//             updatedItem.unit_price = unitPrice.toFixed(2);

//             // Calculate total price
//             const totalPrice = unitPrice * quantity;
//             updatedItem.total_price = totalPrice.toFixed(2);
//             updatedItem.item_price = totalPrice.toFixed(2);
//           }

//           // Handle quantity changes with inventory validation
//           if (field === 'quantity') {
//             const quantity = parseInt(value) || 0;
//             const productId = parseInt(updatedItem.product_id);

//             if (productId && inventoryData?.data) {
//               // Find inventory for the selected store and product
//               const storeInventory = inventoryData.data.find(
//                 inv => inv.store_id === parseInt(selectedStore)
//               );

//               if (storeInventory) {
//                 const productInventory = storeInventory.inventory_records.find(
//                   record => record.product_id === productId
//                 );

//                 if (productInventory) {
//                   const availableQty = productInventory.available_quantity;
//                   if (availableQty === 0) {
//                     toast.error('This product is out of stock');
//                     updatedItem.quantity = '0';
//                   } else if (quantity > availableQty) {
//                     toast.error(`Quantity exceeds available stock (${availableQty}) for this product`);
//                     updatedItem.quantity = availableQty.toString();
//                   }
//                 } else {
//                   toast.error('No stock Available for this product');
//                   updatedItem.quantity = '0';
//                 }
//               }
//             }
//           }

//           return updatedItem;
//         });

//         // Recalculate totals
//         const total = updatedItems.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
//         setTotalAmount(total);
//         const final = total - (parseFloat(discount) || 0) - exchangeValue;
//         setFinalAmount(final > 0 ? final : 0);

//         return updatedItems;
//       });
//     },
//     [products, ratesData, discount, exchangeValue, inventoryData, selectedStore]
//   );

//   // Add new estimate item
//   const addEstimateItem = useCallback(() => {
//     const newId = estimateItems.length > 0 ? Math.max(...estimateItems.map((item) => item.id)) + 1 : 1;

//     // Get current rate from API if available
//     const currentRate = ratesData?.data?.[0]?.rate_per_gram || 1000;
//     console.log('Using rate for new item:', currentRate);

//     setEstimateItems([
//       ...estimateItems,
//       {
//         id: newId,
//         product_id: '',
//         product_code: '',
//         product_name: '', // Added product_name
//         quantity: 1,
//         unit_price: '0.00',
//         total_price: '0.00',
//         weight: '',
//         purity_percentage: '91.6',
//         fine_weight: '0.00',
//         rate_per_gram: currentRate.toString(),
//         making_charges: '0.00',
//         item_price: '0.00',
//         hsn_code: '',
//         stone_charges: '0.00',
//         wastage_percentage: '0.00',
//         wastage_amount: '0.00',
//         gst_percentage: '0.00',
//         gst_amount: '0.00',
//       },
//     ]);
//   }, [estimateItems, ratesData]);

//   // Remove estimate item
//   const removeEstimateItem = useCallback(
//     (id) => {
//       if (estimateItems.length <= 1) {
//         toast.error('You must have at least one item');
//         return;
//       }
//       const updatedItems = estimateItems.filter((item) => item.id !== id);
//       setEstimateItems(updatedItems);
//       calculateTotals(updatedItems);
//     },
//     [estimateItems, calculateTotals]
//   );

//   // Handle form submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm()) return;

//     const token = localStorage.getItem('token');
//     if (!token) {
//       toast.error('Please log in to continue');
//       navigate('/login');
//       return;
//     }

//     // Parse all numeric values to ensure they're valid numbers
//     const parsedTotalAmount = parseFloat(totalAmount) || 0;
//     const parsedFinalAmount = parseFloat(finalAmount) || 0;
//     const parsedInitialPayment = isCreditEstimate ? (parseFloat(initialPayment) || 0) : 0;

//     const requestData = {
//       estimate: {
//         estimate_date: new Date(estimateDate).toISOString(),
//         store_id: parseInt(selectedStore),
//         customer_id: parseInt(selectedCustomer),
//         customer_name: customerName,
//         customer_mobile: customerMobile,
//         customer_address: customerAddress || '',
//         employee_id: parseInt(userId),
//         payment_mode: paymentMode,
//         is_credit: isCreditEstimate,
//         initial_payment: parsedInitialPayment,
//         total_amount: parsedTotalAmount,
//         final_amount: parsedFinalAmount,
//         discount_amount: parseFloat(discount) || 0,
//         exchange_value: parseFloat(exchangeValue) || 0,
//         estimate_number: estimateId,
//         notes: '',
//         validity_days: validityDays,
//         expiry_date: validityDays
//           ? new Date(new Date(estimateDate).getTime() + validityDays * 24 * 60 * 60 * 1000).toISOString()
//           : null
//       },
//       estimate_items: estimateItems.map((item) => ({
//         product_id: parseInt(item.product_id) || null,
//         quantity: parseInt(item.quantity) || 1,
//         unit_price: parseFloat(item.unit_price) || 0,
//         total_price: parseFloat(item.total_price) || 0,
//         store_id: parseInt(selectedStore),
//         weight: parseFloat(item.weight) || 0,
//         purity_percentage: parseFloat(item.purity_percentage) || 0,
//         fine_weight: parseFloat(item.fine_weight) || 0,
//         rate_per_gram: parseFloat(item.rate_per_gram) || 0,
//         making_charges: parseFloat(item.making_charges) || 0,
//         item_price: parseFloat(item.item_price) || 0,
//         hsn_code: item.hsn_code || '',
//         stone_charges: parseFloat(item.stone_charges) || 0,
//         wastage_percentage: parseFloat(item.wastage_percentage) || 0,
//         wastage_amount: parseFloat(item.wastage_amount) || 0,
//         gst_percentage: parseFloat(item.gst_percentage) || 0,
//         gst_amount: parseFloat(item.gst_amount) || 0,
//       })),
//       exchange_products: exchangeProducts.length > 0
//         ? exchangeProducts.map((item) => ({
//             exchange_product_name: item.exchange_product_name || '',
//             customer_id: parseInt(selectedCustomer),
//             category_id: parseInt(item.category_id) || null,
//             subcategory_id: parseInt(item.subcategory_id) || null,
//             weight: parseFloat(item.weight) || 0,
//             store_id: parseInt(selectedStore),
//             value: parseFloat(item.value) || 0,
//           }))
//         : [],
//      created_by: parseInt(userId),
//     updated_by: null,
//     };

//     console.log('Request data:', requestData);

//     try {
//       const result = await addEstimate(requestData).unwrap();
//       console.log('API response:', result); // Log the response
//       toast.success('Estimate created successfully!');

//       // Transform the data for the invoice page
//       const invoiceData = {
//         invoice_id: result.estimate_number || result.estimateId || estimateId, // Fallback to local estimateId
//         estimate_id: result.estimate_id || '',
//         date: new Date(estimateDate).toLocaleDateString(),
//         customer: {
//           name: customerName,
//           mobile: customerMobile,
//           address: customerAddress,
//         },
//         items: estimateItems.map(item => ({
//           id: item.id,
//           name: item.product_name || 'Unknown Product', // Use product_name from estimateItems
//           quantity: item.quantity,
//           weight: parseFloat(item.weight),
//           purity: item.purity_percentage + '%',
//           price: parseFloat(item.total_price),
//           hsn_code: item.hsn_code,
//           product_code: item.product_code,
//           rate_per_gram: parseFloat(item.rate_per_gram),
//           making_charges: parseFloat(item.making_charges),
//           stone_charges: parseFloat(item.stone_charges),
//           wastage_percentage: parseFloat(item.wastage_percentage),
//           wastage_amount: parseFloat(item.wastage_amount),
//           gst_percentage: parseFloat(item.gst_percentage),
//           gst_amount: parseFloat(item.gst_amount),
//           unit_price: parseFloat(item.unit_price),
//           total_price: parseFloat(item.total_price),
//         })),
//         payment: {
//           subtotal: parsedTotalAmount,
//           discount: parseFloat(discount) || 0,
//           exchangeValue: parseFloat(exchangeValue) || 0,
//           total: parsedFinalAmount,
//           mode: paymentMode,
//           is_credit: isCreditEstimate,
//           initial_payment: parsedInitialPayment,
//           balance_due: isCreditEstimate ? parsedFinalAmount - parsedInitialPayment : 0,
//         },
//         store: {
//           name: storeData?.store_name || 'Jewelry Palace',
//           address: storeData?.address || '456 Jewelry Lane, Gold City, India',
//           phone: storeData?.phone || '+91 1234567890',
//           gst: storeData?.gst || 'GSTIN12345678901',
//         },
//         exchange_products: exchangeProducts.map(item => ({
//           name: item.exchange_product_name,
//           category: item.category_name,
//           subcategory: item.subcategory_name,
//           weight: parseFloat(item.weight),
//           value: parseFloat(item.value),
//         })),
//       };

//       console.log('Constructed invoiceData:', invoiceData); // Debug log
//       console.log('Products array:', products); // Debug log for products

//       // Navigate to the estimate invoice page with the data
//       navigate(`/estimate-invoice`, { 
//         state: { 
//           invoiceData,
//           fromList: false
//         }
//       });
//     } catch (error) {
//       console.error('Error creating estimate:', error);
//       const errorMessage = error?.data?.message || error?.data?.error || 'Failed to create estimate';
//       toast.error(errorMessage);
//     }
//   };

//   // Handle exchange product change
//   const handleExchangeProductChange = useCallback(
//     (id, field, value) => {
//       setExchangeProducts((prevProducts) => {
//         const updatedProducts = prevProducts.map((item) => {
//           if (item.id !== id) return item;
//           const updatedItem = { ...item, [field]: value };

//           // Validate numeric inputs
//           if (field === 'rate_per_gram' || field === 'value' || field === 'weight') {
//             const numValue = parseFloat(value);
//             if (isNaN(numValue) || numValue < 0) {
//               toast.error(`${field === 'rate_per_gram' ? 'Rate' : field === 'value' ? 'Value' : 'Weight'} must be a non-negative number`);
//               return item; // Revert to previous state
//             }
//           }

//           // Handle category_id change to fetch rate_per_gram
//           if (field === 'category_id') {
//             updatedItem.subcategory_id = '';
//             if (ratesData?.data && ratesData.data.length > 0 && value) {
//               const matchingRate = ratesData.data.find(rate => rate.category_id === parseInt(value));
//               if (matchingRate) {
//                 console.log(`Found rate for category ${value}: ${matchingRate.rate_per_gram}`);
//                 updatedItem.rate_per_gram = matchingRate.rate_per_gram.toString();
//               } else {
//                 console.log(`No matching rate found for category ${value}, using default rate`);
//                 updatedItem.rate_per_gram = ratesData.data[0].rate_per_gram.toString();
//               }
//             } else {
//               updatedItem.rate_per_gram = '1000.00';
//             }
//             // Calculate value based on weight and rate
//             const weight = parseFloat(updatedItem.weight) || 0;
//             const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
//             updatedItem.value = (weight * ratePerGram).toFixed(2);
//           }

//           // Handle weight change
//           if (field === 'weight') {
//             const weight = parseFloat(value) || 0;
//             const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
//             updatedItem.value = (weight * ratePerGram).toFixed(2);
//           }

//           // Handle rate_per_gram change
//           if (field === 'rate_per_gram') {
//             const weight = parseFloat(updatedItem.weight) || 0;
//             const ratePerGram = parseFloat(value) || 1000;
//             updatedItem.value = (weight * ratePerGram).toFixed(2);
//           }

//           return updatedItem;
//         });

//         // Calculate total exchange value
//         const totalExchangeValue = updatedProducts.reduce(
//           (sum, item) => sum + (parseFloat(item.value || '0') || 0),
//           0
//         );
//         setExchangeValue(totalExchangeValue);

//         // Recalculate final amount
//         const final = totalAmount - (parseFloat(discount) || 0) - totalExchangeValue;
//         setFinalAmount(final > 0 ? final : 0);

//         return updatedProducts;
//       });
//     },
//     [ratesData, totalAmount, discount]
//   );

//   // Add new exchange product
//   const addExchangeProduct = useCallback(() => {
//     try {
//       // Get default rate from API if available
//       const defaultRate = ratesData?.data?.[0]?.rate_per_gram || 1000;
//       setExchangeProducts([
//         ...exchangeProducts,
//         {
//           id: uuidv4(),
//           exchange_product_name: '',
//           category_id: '',
//           subcategory_id: '',
//           weight: '',
//           rate_per_gram: defaultRate.toString(),
//           value: '0.00',
//           isValueManuallyEdited: false,
//         },
//       ]);
//     } catch (error) {
//       console.error('Error in addExchangeProduct:', error);
//       toast.error('Failed to add exchange product');
//     }
//   }, [exchangeProducts, ratesData]);

//   // Remove exchange product
//   const removeExchangeProduct = useCallback(
//     (id) => {
//       const updatedProducts = exchangeProducts.filter((item) => item.id !== id);
//       setExchangeProducts(updatedProducts);
//       const totalExchangeValue = updatedProducts.reduce((sum, item) => {
//         return sum + (parseFloat(item.value) || 0);
//       }, 0);
//       setExchangeValue(totalExchangeValue);
//       calculateFinalAmount(totalAmount, discount, totalExchangeValue);
//     },
//     [exchangeProducts, totalAmount, discount, calculateFinalAmount]
//   );

//   // Toggle exchange section
//   const toggleExchangeSection = useCallback(() => {
//     setShowExchangeSection((prev) => !prev);
//   }, []);

//   // Handle discount change
//   const handleDiscountChange = useCallback(
//     (value) => {
//       const numValue = parseFloat(value);
//       if (isNaN(numValue) || numValue < 0) {
//         toast.error('Discount must be a non-negative number');
//         return;
//       }
//       setDiscount(value);
//       const disc = numValue || 0;
//       calculateFinalAmount(totalAmount, disc, exchangeValue);
//     },
//     [totalAmount, exchangeValue, calculateFinalAmount]
//   );

//   // Handle cancel
//   const handleCancel = useCallback(() => {
//     navigate('/estimateslist');
//   }, [navigate]);

//   // Validate form
//   const validateForm = useCallback(() => {
//     if (!selectedStore || isNaN(parseInt(selectedStore))) {
//       toast.error('Please select a valid store');
//       return false;
//     }
//     if (!selectedCustomer || isNaN(parseInt(selectedCustomer))) {
//       toast.error('Please select a valid customer');
//       return false;
//     }
//     if (!customerMobile || !customerName) {
//       toast.error('Please enter customer mobile and name');
//       return false;
//     }
//     const hasProducts = estimateItems.some((item) => item.product_id);
//     if (!hasProducts) {
//       toast.error('Please select at least one product');
//       return false;
//     }
//     if (totalAmount <= 0) {
//       toast.error('Total amount must be greater than zero');
//       return false;
//     }
//     if (finalAmount < 0) {
//       toast.error('Final amount cannot be negative');
//       return false;
//     }
//     for (const item of estimateItems) {
//       if (item.product_id && !item.hsn_code) {
//         toast.error('HSN code is required for all selected products');
//         return false;
//       }
//     }
//     if (isCreditEstimate && (initialPayment < 0 || initialPayment > finalAmount)) {
//       toast.error('Initial payment must be between 0 and the final amount');
//       return false;
//     }
//     if (showExchangeSection && exchangeProducts.length > 0) {
//       const hasValidExchangeProducts = exchangeProducts.every(
//         (item) => item.exchange_product_name && parseFloat(item.value) >= 0
//       );
//       if (!hasValidExchangeProducts) {
//         toast.error('Please ensure all exchange products have a name and valid value');
//         return false;
//       }
//     }
//     if (validityDays !== null && validityDays <= 0) {
//       toast.error('Validity days must be a positive number');
//       return false;
//     }
//     return true;
//   }, [
//     selectedStore,
//     selectedCustomer,
//     customerMobile,
//     customerName,
//     estimateItems,
//     totalAmount,
//     finalAmount,
//     isCreditEstimate,
//     initialPayment,
//     showExchangeSection,
//     exchangeProducts,
//     validityDays
//   ]);

//   // Filter subcategories
//   const getFilteredSubcategories = () => {
//     if (!allSubcategoriesData?.results) return [];
//     return allSubcategoriesData.results.filter(subcategory => !subcategory.is_deleted);
//   };

//   // Add logging for rates data
//   useEffect(() => {
//     if (ratesData) {
//       console.log('Rates data:', ratesData);
//     }
//   }, [ratesData]);

//   return (
//     <ErrorBoundary>
//       <div className="container mx-auto px-4 py-6">
//         <h1 className="text-2xl font-semibold text-gray-800 mb-6">New Estimate</h1>

//         <form onSubmit={handleSubmit}>
//           {/* Estimate Information */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white rounded-md shadow-sm p-6 mb-6"
//           >
//             <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Information</h2>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//               <FormField
//                 label="Estimate Number"
//                 value={isLoadingInventory ? 'Loading...' : estimateId}
//                 disabled
//                 readOnly
//               />
//               <FormField
//                 label="Estimate Date"
//                 type="datetime-local"
//                 value={estimateDate}
//                 onChange={(e) => setEstimateDate(e.target.value)}
//                 max={currentDate}
//               />
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Store Location</label>
//                 <input
//                   type="text"
//                   className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                   value={storeData?.store_name || (isLoadingStore ? 'Loading...' : 'No store selected')}
//                   disabled
//                   readOnly
//                 />
//                 {isLoadingStore && <p className="text-sm text-gray-500 mt-1">Loading store...</p>}
//               </div>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4"></div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="relative">
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Customer Mobile</label>
//                 <input
//                   type="text"
//                   className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                   placeholder="Enter Customer Mobile"
//                   value={customerMobile}
//                   onChange={(e) => handleCustomerMobileChange(e.target.value)}
//                   disabled={isSearchingCustomers}
//                 />
//                 {isSearchingCustomers && <p className="text-sm text-gray-500 mt-1">Searching customers...</p>}
//                 {customerSearchResults.length > 0 && (
//                   <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
//                     {customerSearchResults.map((customer) => (
//                       <div
//                         key={customer.id}
//                         className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
//                         onClick={() => selectCustomer(customer)}
//                       >
//                         {customer.mobile} - {customer.name}
//                       </div>
//                     ))}
//                   </div>
//                 )}
//                 {showAddCustomer && customerMobile.length >= 2 && (
//                   <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
//                     <div
//                       className="px-4 py-2 text-primary-600 hover:bg-gray-100 cursor-pointer flex items-center"
//                       onClick={() => navigate('/customer')}
//                     >
//                       <FiPlus size={16} className="mr-2" /> Add New Customer
//                     </div>
//                   </div>
//                 )}
//               </div>
//               <FormField
//                 label="Customer Name"
//                 value={customerName}
//                 onChange={(e) => setCustomerName(e.target.value)}
//                 readOnly={selectedCustomer !== ''}
//               />
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
//                 <div className="flex items-center space-x-6">
//                   <select
//                     className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                     value={paymentMode}
//                     onChange={(e) => setPaymentMode(e.target.value)}
//                   >
//                     <option value="Cash">Cash</option>
//                     <option value="UPI">UPI</option>
//                     <option value="Credit Card">Credit Card</option>
//                     <option value="Debit Card">Debit Card</option>
//                     <option value="Card">Card</option>
//                   </select>
//                   <div className="flex items-center ml-4">
//                     <input
//                       type="checkbox"
//                       id="credit-estimate"
//                       className="mr-2"
//                       checked={isCreditEstimate}
//                       onChange={(e) => setIsCreditEstimate(e.target.checked)}
//                     />
//                     <label htmlFor="credit-estimate" className="text-sm font-medium text-gray-700">Credit Estimate</label>
//                   </div>
//                 </div>
//               </div>
//             </div>
//             {selectedCustomer && (
//               <div className="mt-4 bg-gray-50 p-4 rounded-md">
//                 <h3 className="text-md font-medium text-gray-700 mb-2">Customer Details</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   <div>
//                     <label className="block text-xs text-gray-500">Name</label>
//                     <p className="text-sm">{customerName}</p>
//                   </div>
//                   <div>
//                     <label className="block text-xs text-gray-500">Mobile</label>
//                     <p className="text-sm">{customerMobile}</p>
//                   </div>
//                   <div>
//                     <label className="block text-xs text-gray-500">Address</label>
//                     <p className="text-sm">{customerAddress || 'No address available'}</p>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </motion.div>

//           {/* Credit Payment Details */}
//           {isCreditEstimate && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white rounded-md shadow-sm p-6 mb-6"
//             >
//               <h2 className="text-lg font-medium text-gray-700 mb-4">Credit Payment Details</h2>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <FormField
//                   label="Initial Payment"
//                   type="text"
//                   value={initialPayment}
//                   onChange={(e) => setInitialPayment(e.target.value)}
//                   placeholder="0.00"
//                   min="0"
//                   max={finalAmount}
//                 />
//                 <FormField
//                   label="Balance Amount"
//                   value={(finalAmount - (parseFloat(initialPayment) || 0)).toFixed(2)}
//                   readOnly
//                   placeholder="0.00"
//                 />
//               </div>
//             </motion.div>
//           )}

//           {/* Estimate Items */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.1 }}
//             className="bg-white rounded-md shadow-sm p-6 mb-6"
//           >
//             <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Items</h2>
//             {estimateItems.map((item, index) => (
//               <div key={item.id} className="mb-6 border-b pb-6 last:border-0 last:pb-0">
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-md font-medium text-gray-700">Product {index + 1}</h3>
//                   {estimateItems.length > 1 && (
//                     <button
//                       type="button"
//                       onClick={() => removeEstimateItem(item.id)}
//                       className="text-red-600 hover:text-red-800"
//                     >
//                       <FiX size={20} />
//                     </button>
//                   )}
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
//                     <select
//                       className="input-field w-full border border-gray-300 rounded-md p-2 product-select"
//                       value={item.product_id}
//                       onChange={(e) => {
//                         console.log('Selected product_id:', e.target.value); // Debug log
//                         handleSaleItemChange(item.id, 'product_id', e.target.value);
//                       }}
//                       disabled={isLoadingProducts}
//                       // style={{
//                       //   borderColor: '#f5d77f',
//                       //   boxShadow: '0 0 0 2px #f5d77f',
//                       //   outline: 'none'
//                       // }}
//                     >
//                       <option value="">Select Product</option>
//                       {productOptions.map((option) => (
//                         <option key={option.value} value={option.value}>
//                           {option.label}
//                         </option>
//                       ))}
//                     </select>
//                     {isLoadingProducts && (
//                       <p className="text-sm text-gray-500 mt-1">Loading products...</p>
//                     )}
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Product Code</label>
//                     <div className="flex items-center gap-2">
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         placeholder="Enter or scan product code"
//                         value={item.product_code}
//                         onChange={(e) => {
//                           const code = e.target.value;
//                           handleSaleItemChange(item.id, 'product_code', code);
//                           let product = products.find((p) => p.product_code === code);
//                           if (!product && code) {
//                             product = products.find((p) =>
//                               p.product_code && p.product_code.toLowerCase() === code.toLowerCase()
//                             );
//                           }
//                           if (product) {
//                             handleSaleItemChange(item.id, 'product_id', product.product_id.toString());
//                             toast.success(`Product found: ${product.product_name || 'Unknown'}`);
//                           }
//                         }}
//                          style={{
//                         border: '2px solid #f5d77f',
//                         boxShadow: '0 0 0 2px #f5d77f',
//                         outline: 'none',
//                         backgroundColor: 'white'
//                       }}
//                       />
//                       <button
//                         type="button"
//                         className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-md"
//                         onClick={() => {
//                           toast.info('Scanning product code...');
//                           setTimeout(() => {
//                             const randomIndex = Math.floor(Math.random() * productOptions.length);
//                             const randomProduct = productOptions[randomIndex | 0];
//                             if (randomProduct) {
//                               handleSaleItemChange(item.id, 'product_code', randomProduct.product_code);
//                               handleSaleItemChange(item.id, 'product_id', randomProduct.value);
//                               toast.success(`Product scanned: ${randomProduct.label}`);
//                             }
//                           }, 1000);
//                         }}
//                       >
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           width="24"
//                           height="24"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="2"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <path d="M2 4h2"></path>
//                           <path d="M22 4h-2"></path>
//                           <path d="M4 4v16"></path>
//                           <path d="M20 4v16"></path>
//                           <path d="M2 20h2"></path>
//                           <path d="M22 20h-2"></path>
//                           <path d="M8 4v4"></path>
//                           <path d="M14 4v4"></path>
//                           <path d="M8 12v8"></path>
//                           <path d="M14 12v8"></path>
//                           <path d="M10 4v16"></path>
//                           <path d="M12 4v16"></path>
//                         </svg>
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                   <FormField
//                     label="Quantity"
//                     type="text"
//                     value={item.quantity}
//                     onChange={(e) => handleSaleItemChange(item.id, 'quantity', e.target.value)}
//                   />
//                   <FormField
//                     label="Weight (grams)"
//                     type="text"
//                     value={item.weight}
//                     onChange={(e) => handleSaleItemChange(item.id, 'weight', e.target.value)}
//                     placeholder="0"
//                   />
//                   <FormField
//                     label="Purity (%)"
//                     type="text"
//                     value={item.purity_percentage}
//                     onChange={(e) => handleSaleItemChange(item.id, 'purity_percentage', e.target.value)}
//                     placeholder="91.6"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                   <FormField
//                     label="Fine Weight"
//                     type="text"
//                     value={item.fine_weight}
//                     readOnly
//                     disabled={true}
//                     placeholder="0"
//                   />
//                   <FormField
//                     label={`Rate (₹/gram) ${isLoadingRates ? '(Loading...)' : ''}`}
//                     type="text"
//                     value={item.rate_per_gram}
//                     onChange={(e) => handleSaleItemChange(item.id, 'rate_per_gram', e.target.value)}
//                     placeholder="0"
//                   />
//                   <FormField
//                     label="Making Charges"
//                     type="text"
//                     value={item.making_charges}
//                     onChange={(e) => handleSaleItemChange(item.id, 'making_charges', e.target.value)}
//                     placeholder="0"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                   <FormField
//                     label="Stone Charges"
//                     type="text"
//                     value={item.stone_charges}
//                     onChange={(e) => handleSaleItemChange(item.id, 'stone_charges', e.target.value)}
//                     placeholder="0.00"
//                   />
//                   <FormField
//                     label="Wastage (%)"
//                     type="text"
//                     value={item.wastage_percentage}
//                     onChange={(e) => handleSaleItemChange(item.id, 'wastage_percentage', e.target.value)}
//                     placeholder="0.00"
//                   />
//                   <FormField
//                     label="Wastage Amount"
//                     type="text"
//                     value={item.wastage_amount}
//                     readOnly
//                     placeholder="0.00"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                   <FormField
//                     label="GST (%)"
//                     type="text"
//                     value={item.gst_percentage}
//                     onChange={(e) => handleSaleItemChange(item.id, 'gst_percentage', e.target.value)}
//                     placeholder="0.00"
//                   />
//                   <FormField
//                     label="GST Amount"
//                     type="text"
//                     value={item.gst_amount}
//                     readOnly
//                     placeholder="0.00"
//                   />
//                   <FormField
//                     label="HSN Code"
//                     type="text"
//                     value={item.hsn_code}
//                     onChange={(e) => handleSaleItemChange(item.id, 'hsn_code', e.target.value)}
//                     placeholder="Enter HSN Code"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//                   <FormField
//                     label="Unit Price (₹)"
//                     type="text"
//                     value={item.unit_price}
//                     readOnly
//                     placeholder="0"
//                   />
//                   <FormField
//                     label="Total Price (₹)"
//                     type="text"
//                     value={item.total_price}
//                     readOnly
//                     placeholder="0"
//                   />
//                 </div>
//               </div>
//             ))}
//             <button
//               type="button"
//               onClick={addEstimateItem}
//               className="flex items-center text-primary-600 hover:text-primary-800 mt-4"
//             >
//               <FiPlus size={16} className="mr-1" /> Add Another Item
//             </button>
//           </motion.div>

//           {/* Exchange Section */}
//           <div className="flex justify-between items-center mb-4">
//             <button
//               type="button"
//               onClick={toggleExchangeSection}
//               className="flex items-center text-blue-600 hover:text-blue-800 bg Umbelliferoneblue-50 px-4 py-2 rounded-md"
//             >
//               {showExchangeSection ? 'Hide Exchange Products' : 'Add Exchange Products'}
//             </button>
//           </div>
//           {showExchangeSection && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white rounded-md shadow-sm p-6 mb-6"
//             >
//               <h2 className="text-xl font-semibold mb-4">Exchange Products</h2>
//               {exchangeProducts.map((item, index) => (
//                 <div key={item.id} className="border p-4 rounded-md mb-4 relative">
//                   <button
//                     className="absolute top-2 right-2 text-red-500 hover:text-red-700"
//                     onClick={() => removeExchangeProduct(item.id)}
//                   >
//                     <FiX size={20} />
//                   </button>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         value={item.exchange_product_name}
//                         onChange={(e) => handleExchangeProductChange(item.id, 'exchange_product_name', e.target.value)}
//                         placeholder="Enter item name"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
//                       <select
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         value={item.category_id}
//                         onChange={(e) => handleExchangeProductChange(item.id, 'category_id', e.target.value)}
//                         disabled={isLoadingCategories}
//                       >
//                         <option value="">Select Category</option>
//                         {categoriesData.results?.length > 0 ? (
//                           categoriesData.results
//                             .filter(category => !category.is_deleted)
//                             .map((category) => (
//                               <option key={category.category_id} value={category.category_id}>
//                                 {category.category_name}
//                               </option>
//                             ))
//                         ) : (
//                           <option value="" disabled>
//                             No categories available
//                           </option>
//                         )}
//                       </select>
//                       {isLoadingCategories && <p className="text-sm text-gray-500 mt-1">Loading categories...</p>}
//                       {categoriesError && (
//                         <p className="text-sm text-red-500 mt-1">
//                           Error loading categories: {categoriesError.message || 'Unknown error'}
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
//                       <select
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         value={item.subcategory_id}
//                         onChange={(e) => handleExchangeProductChange(item.id, 'subcategory_id', e.target.value)}
//                         disabled={isLoadingSubcategories}
//                       >
//                         <option value="">Select Subcategory</option>
//                         {getFilteredSubcategories().length > 0 ? (
//                           getFilteredSubcategories().map((subcategory) => (
//                             <option key={subcategory.subcategory_id} value={subcategory.subcategory_id}>
//                               {subcategory.subcategory_name}
//                             </option>
//                           ))
//                         ) : (
//                           <option value="" disabled>
//                             No subcategories available
//                           </option>
//                         )}
//                       </select>
//                       {isLoadingSubcategories && (
//                         <p className="text-sm text-gray-500 mt-1">Loading subcategories...</p>
//                       )}
//                       {subcategoriesError && (
//                         <p className="text-sm text-red-500 mt-1">
//                           Error loading subcategories: {subcategoriesError.message || 'Unknown error'}
//                         </p>
//                       )}
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         placeholder="0.00"
//                         value={item.weight}
//                         onChange={(e) => handleExchangeProductChange(item.id, 'weight', e.target.value)}
//                       />
//                     </div>
//                   </div>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Rate (₹/gram)</label>
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 bg-gray-100"
//                         value={item.rate_per_gram}
//                         readOnly
//                         placeholder="0.00"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Value (₹)</label>
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         value={item.value}
//                         onChange={(e) => handleExchangeProductChange(item.id, 'value', e.target.value)}
//                         placeholder="0.00"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               ))}
//               <button
//                 type="button"
//                 onClick={addExchangeProduct}
//                 className="flex items-center text-blue-600 hover:text-blue-800 mt-4"
//               >
//                 <Plus size={16} className="mr-1" /> Add Exchange Product
//               </button>
//             </motion.div>
//           )}

//           {/* Estimate Summary */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.3 }}
//             className="bg-white rounded-md shadow-sm p-6 mb-6"
//           >
//             <div className="flex justify-between">
//               <div className={isCreditEstimate ? 'w-1/2' : 'w-full'}>
//                 <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Summary</h2>
//                 <div className="mb-4">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
//                   <div className="input-field bg-gray-100 p-2 text-right">₹{totalAmount.toFixed(2)}</div>
//                 </div>
//                 <div className="mb-4">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Discount Amount</label>
//                   <input
//                     type="text"
//                     className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                     placeholder="0.00"
//                     value={discount}
//                     onChange={(e) => handleDiscountChange(e.target.value)}
//                   />
//                 </div>
//                 <div className="mb-4">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Exchange Value</label>
//                   <div className="input-field bg-gray-100 p-2 text-right">₹{exchangeValue.toFixed(2)}</div>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Final Amount</label>
//                   <div className="input-field bg-gray-100 p-2 text-right font-bold">₹{finalAmount.toFixed(2)}</div>
//                 </div>
//               </div>
//               {isCreditEstimate && (
//                 <div className="w-1/2 ml-8">
//                   <h2 className="text-lg font-medium text-gray-700 mb-4">Credit Summary</h2>
//                   <div className="mb-4">
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Total Due</label>
//                     <div className="input-field bg-gray-100 p-2 text-right">₹{finalAmount.toFixed(2)}</div>
//                   </div>
//                   <div className="mb-4">
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Initial Payment</label>
//                     <div className="input-field bg-gray-100 p-2 text-right">
//                       ₹{(parseFloat(initialPayment) || 0).toFixed(2)}
//                     </div>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Remaining Due</label>
//                     <div className="input-field bg-gray-100 p-2 text-right font-bold">
//                       ₹{(finalAmount - (parseFloat(initialPayment) || 0)).toFixed(2)}
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </motion.div>

//           {/* Action Buttons */}
//           <div className="flex justify-end space-x-4 mt-6">
//             <button
//               type="button"
//               onClick={handleCancel}
//               className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
//               disabled={isSaving}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md transition-colors"
//               disabled={isSaving}
//             >
//               {isSaving ? 'Saving...' : 'Create Estimate'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </ErrorBoundary>
//   );
// };

// export default EstimatePage;


import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiMinus, FiX } from 'react-icons/fi';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FormField from './SalesFormField';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import React from 'react';

import {
  useAddEstimateMutation,
  useGetStoreByIdQuery,
  useSearchCustomersByPhoneMutation,
  useGetRatesQuery,
  useGetNextEstimateIdQuery,
  useGetInventoriesQuery
} from '../../store/api/estimateApi';
import { useGetProductsQuery } from '../../store/api/productApi';
import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { v4 as uuidv4 } from 'uuid';

// Custom debounce hook
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-100 text-red-700 rounded-md">
          <p>Something went wrong: {this.state.error?.message || 'Unknown error'}</p>
          <button
            className="mt-2 bg-red-500 text-white px-4 py-2 rounded-md"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const EstimatePage = () => {
  // Add style for custom focus color
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      input:focus, select:focus, textarea:focus {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
      }
      select:focus {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
      }
      .product-select {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
        background-color: white !important;
      }
      .product-select:focus {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
      }
      .product-select:hover {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
      }
      .product-select:active {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
      }
      .input-field:focus {
        --tw-ring-color: #f5d77f !important;
        border-color: #f5d77f !important;
        outline: none !important;
        box-shadow: 0 0 0 2px #f5d77f !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentDate, setCurrentDate] = useState('');
  const [isCustomerSelected, setIsCustomerSelected] = useState(false);

  // RTK Query hooks
  const [addEstimate, { isLoading: isSaving }] = useAddEstimateMutation();
  const { data: productApiResponse, isLoading: isLoadingProducts } = useGetProductsQuery();
  const [searchCustomers, { isLoading: isSearchingCustomers, error: searchError }] =
    useSearchCustomersByPhoneMutation();
  const { data: categoriesData = { results: [] }, isLoading: isLoadingCategories, error: categoriesError } = useGetCategoriesQuery();
  const { data: allSubcategoriesData = { results: [] }, isLoading: isLoadingSubcategories, error: subcategoriesError } =
    useGetSubcategoriesQuery();
  const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventoriesQuery();
  const { data: ratesData, isLoading: isLoadingRates } = useGetRatesQuery();
  const { data: invoiceData, isLoading: isLoadingInvoiceId, error: invoiceError } = useGetNextEstimateIdQuery();

  // Fetch store by ID from localStorage
  const storedStoreId = localStorage.getItem('storeId') || '';
  const { data: storeData, isLoading: isLoadingStore } = useGetStoreByIdQuery(storedStoreId, {
    skip: !storedStoreId,
  });



  const userId = localStorage.getItem('userId');
  if (!userId || isNaN(parseInt(userId))) {
    toast.error('Invalid user ID. Please log in again.');
    navigate('/login');
    return;
  }
  // Extract products from API response
  const products = productApiResponse?.results || [];

  // Form states
  const [estimateId, setEstimateId] = useState('');
  const [estimateDate, setEstimateDate] = useState('');
  const [selectedStore, setSelectedStore] = useState(storedStoreId);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [isCreditEstimate, setIsCreditEstimate] = useState(false);
  const [initialPayment, setInitialPayment] = useState('');
  const [exchangeProducts, setExchangeProducts] = useState([]);
  const [showExchangeSection, setShowExchangeSection] = useState(false);
  const [estimateItems, setEstimateItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [exchangeValue, setExchangeValue] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const [validityDays, setValidityDays] = useState(null);

  // Update estimateId from API
  useEffect(() => {
    if (invoiceData?.success && invoiceData.data?.next_invoice_id) {
      setEstimateId(invoiceData.data.next_invoice_id);
    } else if (invoiceError) {
      toast.error('Failed to fetch estimate ID');
      setEstimateId('EST-0001');
    }
  }, [invoiceData, invoiceError]);

  // Debounced customer mobile for search
  const debouncedCustomerMobile = useDebounce(customerMobile, 300);

  // Initialize form
  useEffect(() => {
    const now = new Date();
    const formattedDate = now.toISOString().substring(0, 16);
    setCurrentDate(formattedDate);
    setEstimateDate(formattedDate);

    // Get default rate from API if available
    const defaultRate = ratesData?.data?.[0]?.rate_per_gram?.toString() || '1000.00';
    console.log('Setting initial rate:', defaultRate);

    setEstimateItems([
      {
        id: 1,
        product_id: '',
        product_code: '',
        product_name: '',
        quantity: '',
        unit_price: '0.00',
        total_price: '0.00',
        weight: '',
        purity_percentage: '91.6',
        fine_weight: '0.00',
        rate_per_gram: defaultRate,
        making_charges: '0.00',
        item_price: '0.00',
        hsn_code: '',
        stone_charges: '0.00',
        stone_weight: '0.00',
        net_weight: '0.00',
        value_added: '0.00',
        gst_percentage: '3.00',
        gst_amount: '0.00',
      },
    ]);
  }, [ratesData]);

  // Calculate final amount
  const calculateFinalAmount = useCallback(
    (total, disc, exchange) => {
      const numTotal = parseFloat(total) || 0;
      const numDisc = parseFloat(disc) || 0;
      const numExchange = parseFloat(exchange) || 0;
      const final = numTotal - numDisc - numExchange;
      setFinalAmount(final > 0 ? final : 0);
    },
    []
  );

  // Calculate totals
  const calculateTotals = useCallback(
    (items) => {
      const total = items.reduce((sum, item) => {
        return sum + (parseFloat(item.total_price) || 0);
      }, 0);
      setTotalAmount(total);
      calculateFinalAmount(total, discount, exchangeValue);
    },
    [discount, exchangeValue, calculateFinalAmount]
  );

  // Calculate available inventory
  // const productInventory = useCallback(() => {
  //   if (!inventoryData?.data) return {};

  //   const inventory = {};

  //   // Add a check to make sure data is an array
  //   const inventories = Array.isArray(inventoryData.data)
  //     ? inventoryData.data
  //     : [inventoryData.data];

  //   inventories.forEach((storeInventory) => {
  //     if (storeInventory && storeInventory.store_id === parseInt(selectedStore)) {
  //       console.log(`Found inventory for store ${selectedStore}:`, storeInventory);

  //       // Check if inventory_records exists and is an array
  //       if (storeInventory.inventory_records && Array.isArray(storeInventory.inventory_records)) {
  //         storeInventory.inventory_records.forEach((item) => {
  //           if (item && item.product_id) {
  //             inventory[Number(item.product_id)] = Number(item.available_quantity || 0);
  //           }
  //         });
  //       }
  //     }
  //   });

  //   console.log('Processed inventory for selected store:', inventory);
  //   return inventory;
  // }, [inventoryData, selectedStore]);


  const productInventory = useCallback(() => {
    if (!inventoryData?.data) {
      console.log('No inventory data available');
      return {};
    }

    const inventory = {};
    console.log('=== Calculating Product Inventory ===');
    console.log('Raw inventory data:', inventoryData.data);

    // Add a check to make sure data is an array
    const inventories = Array.isArray(inventoryData.data)
      ? inventoryData.data
      : [inventoryData.data];

    inventories.forEach((storeInventory) => {
      if (storeInventory && storeInventory.store_id === parseInt(selectedStore)) {
        console.log(`Processing inventory for store ${selectedStore}:`, storeInventory);

        // Check if inventory_records exists and is an array
        if (storeInventory.inventory_records && Array.isArray(storeInventory.inventory_records)) {
          console.log('Inventory records:', storeInventory.inventory_records);

          storeInventory.inventory_records.forEach((item) => {
            if (item && item.product_id) {
              const productId = Number(item.product_id);
              const availableQty = Number(item.available_quantity || 0);

              console.log(`Product ${productId}: adding ${availableQty} to inventory`);

              // Sum up quantities if multiple records exist for the same product
              if (inventory[productId]) {
                inventory[productId] += availableQty;
                console.log(`Product ${productId}: updated total to ${inventory[productId]}`);
              } else {
                inventory[productId] = availableQty;
                console.log(`Product ${productId}: initial quantity ${availableQty}`);
              }
            }
          });
        } else {
          console.log('No inventory_records found or not an array');
        }
      }
    });

    console.log('Final processed inventory for selected store:', inventory);
    console.log('=== End Product Inventory Calculation ===\n');
    return inventory;
  }, [inventoryData, selectedStore]);





  // Add this debug function to log inventory state when products change
  const debugInventoryForProduct = useCallback((productId) => {
    if (!productId || !inventoryData?.data) return;

    console.log(`=== Debug Inventory for Product ${productId} ===`);

    const storeInventory = inventoryData.data.find(
      inv => inv.store_id === parseInt(selectedStore)
    );

    if (storeInventory?.inventory_records) {
      const productRecords = storeInventory.inventory_records.filter(
        record => record.product_id === parseInt(productId)
      );

      console.log(`Found ${productRecords.length} inventory records for product ${productId}:`);
      productRecords.forEach((record, index) => {
        console.log(`  Record ${index + 1}:`, {
          inventory_id: record.inventory_id,
          available_quantity: record.available_quantity,
          reserved_quantity: record.reserved_quantity,
          overall_weight: record.overall_weight
        });
      });

      const totalAvailable = productRecords.reduce((sum, record) =>
        sum + (parseInt(record.available_quantity) || 0), 0
      );
      console.log(`Total available quantity: ${totalAvailable}`);
    }

    console.log(`=== End Debug ===\n`);
  }, [inventoryData, selectedStore]);



  // Product options for dropdown
  const productOptions = products
    .filter((product) => !product.is_deleted)
    .map((product) => ({
      value: product.product_id.toString(),
      label: product.product_name,
      product_code: product.product_code,
      weight: product.weight,
      purity_percentage: product.purity_percentage,
      making_charges: product.making_charges,
      hsn_code: product.hsn_code || '',
    }));

  // Handle customer search with debounce
  useEffect(() => {
    const search = async () => {
      // Skip search if a customer is already selected or mobile is too short
      if (isCustomerSelected || debouncedCustomerMobile.length < 2) {
        setCustomerSearchResults([]);
        setShowAddCustomer(false);
        return;
      }

      try {
        const response = await searchCustomers(debouncedCustomerMobile).unwrap();
        if (response.status === 'success') {
          const customers = response.data.map((customer) => ({
            id: customer.customer_id,
            mobile: customer.phone,
            name: customer.name,
            email: customer.email,
            address: customer.address,
          }));
          setCustomerSearchResults(customers);
          setShowAddCustomer(customers.length === 0);
        } else {
          setCustomerSearchResults([]);
          setShowAddCustomer(true);
          toast.error(response.message || 'No customers found');
        }
      } catch (error) {
        setCustomerSearchResults([]);
        setShowAddCustomer(true);
        toast.error(error?.data?.message || 'Failed to search customers');
      }
    };
    search();
  }, [debouncedCustomerMobile, searchCustomers, isCustomerSelected]);

  const selectCustomer = useCallback((customer) => {
    setCustomerMobile(customer.mobile);
    setCustomerName(customer.name);
    setCustomerAddress(customer.address);

    setSelectedCustomer(customer.id.toString());
    setCustomerSearchResults([]);
    setShowAddCustomer(false);
    setIsCustomerSelected(true); // Indicate a customer has been selected
  }, []);

  const handleCustomerMobileChange = (value) => {
    setCustomerMobile(value);
    setIsCustomerSelected(false); // Reset selection status when mobile input changes
    setSelectedCustomer(''); // Clear selected customer
    setCustomerName(''); // Clear customer name
  };

  // Handle estimate item change
  const handleSaleItemChange = useCallback(
    (id, field, value) => {
      setEstimateItems((prevItems) => {
        const updatedItems = prevItems.map((item) => {
          if (item.id !== id) return item;
          const updatedItem = { ...item, [field]: value };

          // If product_id changes, update related fields
          if (field === 'product_id') {
            const fullProduct = products.find((p) => p.product_id.toString() === value);
            if (fullProduct) {
              updatedItem.product_code = fullProduct.product_code || '';
              updatedItem.product_name = fullProduct.product_name || '';
              updatedItem.weight = fullProduct.weight?.toString() || '0.00';
              updatedItem.purity_percentage = fullProduct.purity_percentage?.toString() || '91.6';
              updatedItem.hsn_code = fullProduct.hsn_code || '';
              updatedItem.stone_charges = fullProduct.stone_charges?.toString() || '0.00';
              updatedItem.stone_weight = fullProduct.stone_weight?.toString() || '0.00';
              updatedItem.value_added = fullProduct.value_added?.toString() || '0.00';
              updatedItem.gst_percentage = '3.00'; // Set default GST to 3%

              // Set rate_per_gram from rates API based on product's category
              if (ratesData?.data && ratesData.data.length > 0) {
                if (fullProduct.category_id) {
                  const matchingRate = ratesData.data.find(rate =>
                    rate.category_id === fullProduct.category_id
                  );
                  if (matchingRate) {
                    updatedItem.rate_per_gram = matchingRate.rate_per_gram.toString();
                  } else {
                    updatedItem.rate_per_gram = ratesData.data[0].rate_per_gram.toString();
                  }
                } else {
                  updatedItem.rate_per_gram = ratesData.data[0].rate_per_gram.toString();
                }
              }
            }
          }

          if (field === 'product_id' && value) {
            debugInventoryForProduct(value);
          }

          // Calculate fine weight when weight or purity changes
          if (field === 'weight' || field === 'purity_percentage') {
            const weight = parseFloat(updatedItem.weight) || 0;
            const purity = parseFloat(updatedItem.purity_percentage) || 0;
            updatedItem.fine_weight = ((weight * purity) / 100).toFixed(2);

            // Calculate net weight after fine weight is updated
            const fineWeight = parseFloat(updatedItem.fine_weight) || 0;
            const stoneWeight = parseFloat(updatedItem.stone_weight) || 0;
            updatedItem.net_weight = (fineWeight - stoneWeight).toFixed(2);
          }

          // Calculate net weight when stone weight changes
          if (field === 'stone_weight') {
            const fineWeight = parseFloat(updatedItem.fine_weight) || 0;
            const stoneWeight = parseFloat(value) || 0;
            updatedItem.net_weight = (fineWeight - stoneWeight).toFixed(2);
          }

          // Handle quantity changes with inventory validation
          // if (field === 'quantity') {
          //   const quantity = parseInt(value) || 0;
          //   const productId = parseInt(updatedItem.product_id);

          //   if (productId && inventoryData?.data) {
          //     // Find inventory for the selected store and product
          //     const storeInventory = inventoryData.data.find(
          //       inv => inv.store_id === parseInt(selectedStore)
          //     );

          //     if (storeInventory) {
          //       const productInventory = storeInventory.inventory_records.find(
          //         record => record.product_id === productId
          //       );

          //       if (productInventory) {
          //         const availableQty = productInventory.available_quantity;
          //         if (availableQty === 0) {
          //           toast.error('This product is out of stock');
          //           updatedItem.quantity = '0';
          //         } else if (quantity > availableQty) {
          //           toast.error(`Quantity exceeds available stock (${availableQty}) for this product`);
          //           updatedItem.quantity = availableQty.toString();
          //         }
          //       } else {
          //         toast.error('No stock Available for this product');
          //         updatedItem.quantity = '0';
          //       }
          //     }
          //   }
          // }


          if (field === 'quantity') {
            const quantity = parseInt(value) || 0;
            const productId = parseInt(updatedItem.product_id);

            console.log(`=== Quantity Validation for Product ${productId} ===`);
            console.log(`Requested quantity: ${quantity}`);
            console.log(`Selected store: ${selectedStore}`);

            if (productId && inventoryData?.data) {
              console.log('Full inventory data:', inventoryData.data);

              // Find inventory records for the selected store and product
              const storeInventory = inventoryData.data.find(
                inv => inv.store_id === parseInt(selectedStore)
              );

              console.log(`Store inventory found:`, storeInventory);

              if (storeInventory && storeInventory.inventory_records) {
                // Find ALL inventory records for this product (there might be multiple)
                const productInventoryRecords = storeInventory.inventory_records.filter(
                  record => record.product_id === productId
                );

                console.log(`Product inventory records found:`, productInventoryRecords);

                if (productInventoryRecords.length > 0) {
                  // Sum up all available quantities for this product
                  const totalAvailableQty = productInventoryRecords.reduce((total, record) => {
                    const qty = parseInt(record.available_quantity) || 0;
                    console.log(`Record ${record.inventory_id}: ${qty} available`);
                    return total + qty;
                  }, 0);

                  console.log(`Total available quantity: ${totalAvailableQty}`);

                  if (totalAvailableQty === 0) {
                    console.log('❌ Product is out of stock');
                    toast.error('This product is out of stock');
                    updatedItem.quantity = '0';
                  } else if (quantity > totalAvailableQty) {
                    console.log(`❌ Quantity ${quantity} exceeds available stock ${totalAvailableQty}`);
                    toast.error(`Quantity exceeds available stock (${totalAvailableQty}) for this product`);
                    updatedItem.quantity = totalAvailableQty.toString();
                  } else {
                    console.log(`✅ Quantity ${quantity} is valid (available: ${totalAvailableQty})`);
                  }
                } else {
                  console.log('❌ No inventory records found for this product');
                  toast.error('No stock available for this product');
                  updatedItem.quantity = '0';
                }
              } else {
                console.log('❌ No store inventory found or no inventory records');
                toast.error('No inventory data found for this store');
                updatedItem.quantity = '0';
              }
            } else {
              console.log('❌ Missing product ID or inventory data');
              if (!productId) console.log('Product ID is missing or invalid');
              if (!inventoryData?.data) console.log('Inventory data is not available');
            }

            console.log(`=== End Quantity Validation ===\n`);
          }





          // Calculate item price when relevant fields change
          if ([
            'weight',
            'purity_percentage',
            'rate_per_gram',
            'quantity',
            'stone_charges',
            'gst_percentage',
            'value_added',
            'stone_weight'
          ].includes(field)) {
            const weight = parseFloat(updatedItem.weight) || 0;
            const stoneWeight = parseFloat(updatedItem.stone_weight) || 0;
            const purityPercentage = parseFloat(updatedItem.purity_percentage) || 0;
            const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 0;
            const valueAddedPercent = parseFloat(updatedItem.value_added) || 0;
            const gstPercentage = parseFloat(updatedItem.gst_percentage) || 0;
            const stoneCharges = parseFloat(updatedItem.stone_charges) || 0;
            const quantity = parseInt(updatedItem.quantity) || 1;

            // Net Weight
            const netWeight = weight - stoneWeight;
            updatedItem.net_weight = netWeight.toFixed(2);

            // Fine Weight
            const fineWeight = (netWeight * purityPercentage) / 100;
            updatedItem.fine_weight = fineWeight.toFixed(2);

            // Gold Value
            const goldValue = fineWeight * ratePerGram;
            updatedItem.gold_value = goldValue.toFixed(2); // (optional, for debug)

            // Value Added Amount
            const valueAddedAmount = (goldValue * valueAddedPercent) / 100;
            updatedItem.value_added_amount = valueAddedAmount.toFixed(2); // (optional, for debug)

            // GST Amount
            const gstAmount = (goldValue + valueAddedAmount + stoneCharges) * (gstPercentage / 100);
            updatedItem.gst_amount = gstAmount.toFixed(2);

            // Total Price
            const totalPrice = goldValue + valueAddedAmount + stoneCharges + gstAmount;
            updatedItem.total_price = (totalPrice * quantity).toFixed(2);
            updatedItem.item_price = (totalPrice * quantity).toFixed(2);
          }

          return updatedItem;
        });

        // Recalculate totals
        const total = updatedItems.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
        setTotalAmount(total);
        const final = total - (parseFloat(discount) || 0) - exchangeValue;
        setFinalAmount(final > 0 ? final : 0);

        return updatedItems;
      });
    },
    [products, ratesData, discount, exchangeValue, inventoryData, selectedStore]
  );

  // Add new estimate item
  const addEstimateItem = useCallback(() => {
    const newId = estimateItems.length > 0 ? Math.max(...estimateItems.map((item) => item.id)) + 1 : 1;
    const currentRate = ratesData?.data?.[0]?.rate_per_gram || 1000;

    setEstimateItems([
      ...estimateItems,
      {
        id: newId,
        product_id: '',
        product_code: '',
        product_name: '',
        quantity: 1,
        unit_price: '0.00',
        total_price: '0.00',
        weight: '',
        purity_percentage: '91.6',
        fine_weight: '0.00',
        rate_per_gram: currentRate.toString(),
        making_charges: '0.00',
        item_price: '0.00',
        hsn_code: '',
        stone_charges: '0.00',
        stone_weight: '0.00',
        net_weight: '0.00',
        value_added: '0.00',
        gst_percentage: '3.00',
        gst_amount: '0.00',
      },
    ]);
  }, [estimateItems, ratesData]);

  // Remove estimate item
  const removeEstimateItem = useCallback(
    (id) => {
      if (estimateItems.length <= 1) {
        toast.error('You must have at least one item');
        return;
      }
      const updatedItems = estimateItems.filter((item) => item.id !== id);
      setEstimateItems(updatedItems);
      calculateTotals(updatedItems);
    },
    [estimateItems, calculateTotals]
  );

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please log in to continue');
      navigate('/login');
      return;
    }

    // Parse all numeric values to ensure they're valid numbers
    const parsedTotalAmount = parseFloat(totalAmount) || 0;
    const parsedFinalAmount = parseFloat(finalAmount) || 0;
    const parsedInitialPayment = isCreditEstimate ? (parseFloat(initialPayment) || 0) : 0;

    const requestData = {
      estimate: {
        estimate_date: new Date(estimateDate).toISOString(),
        store_id: parseInt(selectedStore),
        customer_id: parseInt(selectedCustomer),
        customer_name: customerName,
        customer_mobile: customerMobile,
        customer_address: customerAddress || '',
        employee_id: parseInt(userId),
        payment_mode: paymentMode,
        is_credit: isCreditEstimate,
        initial_payment: parsedInitialPayment,
        total_amount: parsedTotalAmount,
        final_amount: parsedFinalAmount,
        discount_amount: parseFloat(discount) || 0,
        exchange_value: parseFloat(exchangeValue) || 0,
        estimate_number: estimateId,
        notes: '',
        validity_days: validityDays,
        expiry_date: validityDays
          ? new Date(new Date(estimateDate).getTime() + validityDays * 24 * 60 * 60 * 1000).toISOString()
          : null
      },
      estimate_items: estimateItems.map((item) => ({
        product_id: parseInt(item.product_id) || null,
        quantity: parseInt(item.quantity) || 1,
        unit_price: parseFloat(item.unit_price) || 0,
        total_price: parseFloat(item.total_price) || 0,
        store_id: parseInt(selectedStore),
        weight: parseFloat(item.weight) || 0,
        purity_percentage: parseFloat(item.purity_percentage) || 0,
        fine_weight: parseFloat(item.fine_weight) || 0,
        rate_per_gram: parseFloat(item.rate_per_gram) || 0,
        making_charges: parseFloat(item.making_charges) || 0,
        item_price: parseFloat(item.item_price) || 0,
        hsn_code: item.hsn_code || '',
        stone_charges: parseFloat(item.stone_charges) || 0,
        stone_weight: parseFloat(item.stone_weight) || 0,
        net_weight: parseFloat(item.net_weight) || 0,
        value_added: parseFloat(item.value_added) || 0,
        gst_percentage: parseFloat(item.gst_percentage) || 0,
        gst_amount: parseFloat(item.gst_amount) || 0,
      })),
      exchange_products: exchangeProducts.length > 0
        ? exchangeProducts.map((item) => ({
          exchange_product_name: item.exchange_product_name || '',
          customer_id: parseInt(selectedCustomer),
          category_id: parseInt(item.category_id) || null,
          subcategory_id: parseInt(item.subcategory_id) || null,
          weight: parseFloat(item.weight) || 0,
          store_id: parseInt(selectedStore),
          value: parseFloat(item.value) || 0,
        }))
        : [],
      created_by: parseInt(userId),
      updated_by: null,
    };

    console.log('Request data:', requestData);

    try {
      const result = await addEstimate(requestData).unwrap();
      console.log('API response:', result); // Log the response
      toast.success('Estimate created successfully!');

      // Transform the data for the invoice page
      const invoiceData = {
        invoice_id: result.estimate_number || result.estimateId || estimateId, // Fallback to local estimateId
        estimate_id: result.estimate_id || '',
        date: estimateDate,
        customer: {
          name: customerName,
          mobile: customerMobile,
          address: customerAddress,
        },
        items: estimateItems.map(item => ({
          id: item.id,
          name: item.product_name || 'Unknown Product', // Use product_name from estimateItems
          quantity: item.quantity,
          weight: parseFloat(item.weight),
          purity: item.purity_percentage + '%',
          price: parseFloat(item.total_price),
          hsn_code: item.hsn_code,
          product_code: item.product_code,
          rate_per_gram: parseFloat(item.rate_per_gram),
          making_charges: parseFloat(item.making_charges),
          stone_charges: parseFloat(item.stone_charges),
          wastage_percentage: parseFloat(item.wastage_percentage),
          wastage_amount: parseFloat(item.wastage_amount),
          gst_percentage: parseFloat(item.gst_percentage),
          gst_amount: parseFloat(item.gst_amount),
          unit_price: parseFloat(item.unit_price),
          total_price: parseFloat(item.total_price),
          value_added: parseFloat(item.value_added),
        })),
        payment: {
          subtotal: parsedTotalAmount,
          discount: parseFloat(discount) || 0,
          exchangeValue: parseFloat(exchangeValue) || 0,
          total: parsedFinalAmount,
          mode: paymentMode,
          is_credit: isCreditEstimate,
          initial_payment: parsedInitialPayment,
          balance_due: isCreditEstimate ? parsedFinalAmount - parsedInitialPayment : 0,
        },
        store: {
          name: storeData?.store_name || 'Jewelry Palace',
          address: storeData?.address || '456 Jewelry Lane, Gold City, India',
          phone: storeData?.phone || '+91 1234567890',
          gst: storeData?.gst || 'GSTIN12345678901',
        },
        exchange_products: exchangeProducts.map(item => ({
          name: item.exchange_product_name,
          category: item.category_name,
          subcategory: item.subcategory_name,
          weight: parseFloat(item.weight),
          value: parseFloat(item.value),
        })),
      };

      console.log('Constructed invoiceData:', invoiceData); // Debug log
      console.log('Products array:', products); // Debug log for products

      // Navigate to the estimate invoice page with the data
      navigate(`/estimate-invoice`, {
        state: {
          invoiceData,
          fromList: false
        }
      });
    } catch (error) {
      console.error('Error creating estimate:', error);
      const errorMessage = error?.data?.message || error?.data?.error || 'Failed to create estimate';
      toast.error(errorMessage);
    }
  };

  // Handle exchange product change
  const handleExchangeProductChange = useCallback(
    (id, field, value) => {
      setExchangeProducts((prevProducts) => {
        const updatedProducts = prevProducts.map((item) => {
          if (item.id !== id) return item;
          const updatedItem = { ...item, [field]: value };

          // Validate numeric inputs
          if (field === 'rate_per_gram' || field === 'value' || field === 'weight') {
            const numValue = parseFloat(value);
            if (isNaN(numValue) || numValue < 0) {
              toast.error(`${field === 'rate_per_gram' ? 'Rate' : field === 'value' ? 'Value' : 'Weight'} must be a non-negative number`);
              return item; // Revert to previous state
            }
          }

          // Handle category_id change to fetch rate_per_gram
          if (field === 'category_id') {
            updatedItem.subcategory_id = '';
            if (ratesData?.data && ratesData.data.length > 0 && value) {
              const matchingRate = ratesData.data.find(rate => rate.category_id === parseInt(value));
              if (matchingRate) {
                console.log(`Found rate for category ${value}: ${matchingRate.rate_per_gram}`);
                updatedItem.rate_per_gram = matchingRate.rate_per_gram.toString();
              } else {
                console.log(`No matching rate found for category ${value}, using default rate`);
                updatedItem.rate_per_gram = ratesData.data[0].rate_per_gram.toString();
              }
            } else {
              updatedItem.rate_per_gram = '1000.00';
            }
            // Calculate value based on weight and rate
            const weight = parseFloat(updatedItem.weight) || 0;
            const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
            updatedItem.value = (weight * ratePerGram).toFixed(2);
          }

          // Handle weight change
          if (field === 'weight') {
            const weight = parseFloat(value) || 0;
            const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
            updatedItem.value = (weight * ratePerGram).toFixed(2);
          }

          // Handle rate_per_gram change
          if (field === 'rate_per_gram') {
            const weight = parseFloat(updatedItem.weight) || 0;
            const ratePerGram = parseFloat(value) || 1000;
            updatedItem.value = (weight * ratePerGram).toFixed(2);
          }

          return updatedItem;
        });

        // Calculate total exchange value
        const totalExchangeValue = updatedProducts.reduce(
          (sum, item) => sum + (parseFloat(item.value || '0') || 0),
          0
        );
        setExchangeValue(totalExchangeValue);

        // Recalculate final amount
        const final = totalAmount - (parseFloat(discount) || 0) - totalExchangeValue;
        setFinalAmount(final > 0 ? final : 0);

        return updatedProducts;
      });
    },
    [ratesData, totalAmount, discount]
  );

  // Add new exchange product
  const addExchangeProduct = useCallback(() => {
    try {
      // Get default rate from API if available
      const defaultRate = ratesData?.data?.[0]?.rate_per_gram || 1000;
      setExchangeProducts([
        ...exchangeProducts,
        {
          id: uuidv4(),
          exchange_product_name: '',
          category_id: '',
          subcategory_id: '',
          weight: '',
          rate_per_gram: defaultRate.toString(),
          value: '0.00',
          isValueManuallyEdited: false,
        },
      ]);
    } catch (error) {
      console.error('Error in addExchangeProduct:', error);
      toast.error('Failed to add exchange product');
    }
  }, [exchangeProducts, ratesData]);

  // Remove exchange product
  const removeExchangeProduct = useCallback(
    (id) => {
      const updatedProducts = exchangeProducts.filter((item) => item.id !== id);
      setExchangeProducts(updatedProducts);
      const totalExchangeValue = updatedProducts.reduce((sum, item) => {
        return sum + (parseFloat(item.value) || 0);
      }, 0);
      setExchangeValue(totalExchangeValue);
      calculateFinalAmount(totalAmount, discount, totalExchangeValue);
    },
    [exchangeProducts, totalAmount, discount, calculateFinalAmount]
  );

  // Toggle exchange section
  const toggleExchangeSection = useCallback(() => {
    setShowExchangeSection((prev) => !prev);
  }, []);

  // Handle discount change
  const handleDiscountChange = useCallback(
    (value) => {
      const numValue = parseFloat(value);
      if (isNaN(numValue) || numValue < 0) {
        toast.error('Discount must be a non-negative number');
        return;
      }
      setDiscount(value);
      const disc = numValue || 0;
      calculateFinalAmount(totalAmount, disc, exchangeValue);
    },
    [totalAmount, exchangeValue, calculateFinalAmount]
  );

  // Handle cancel
  const handleCancel = useCallback(() => {
    navigate('/estimateslist');
  }, [navigate]);

  // Validate form
  const validateForm = useCallback(() => {
    if (!selectedStore || isNaN(parseInt(selectedStore))) {
      toast.error('Please select a valid store');
      return false;
    }
    if (!selectedCustomer || isNaN(parseInt(selectedCustomer))) {
      toast.error('Please select a valid customer');
      return false;
    }
    if (!customerMobile || !customerName) {
      toast.error('Please enter customer mobile and name');
      return false;
    }
    const hasProducts = estimateItems.some((item) => item.product_id);
    if (!hasProducts) {
      toast.error('Please select at least one product');
      return false;
    }
    if (totalAmount <= 0) {
      toast.error('Total amount must be greater than zero');
      return false;
    }
    if (finalAmount < 0) {
      toast.error('Final amount cannot be negative');
      return false;
    }
    for (const item of estimateItems) {
      if (item.product_id && !item.hsn_code) {
        toast.error('HSN code is required for all selected products');
        return false;
      }
    }
    if (isCreditEstimate && (initialPayment < 0 || initialPayment > finalAmount)) {
      toast.error('Initial payment must be between 0 and the final amount');
      return false;
    }
    if (showExchangeSection && exchangeProducts.length > 0) {
      const hasValidExchangeProducts = exchangeProducts.every(
        (item) => item.exchange_product_name && parseFloat(item.value) >= 0
      );
      if (!hasValidExchangeProducts) {
        toast.error('Please ensure all exchange products have a name and valid value');
        return false;
      }
    }
    if (validityDays !== null && validityDays <= 0) {
      toast.error('Validity days must be a positive number');
      return false;
    }
    return true;
  }, [
    selectedStore,
    selectedCustomer,
    customerMobile,
    customerName,
    estimateItems,
    totalAmount,
    finalAmount,
    isCreditEstimate,
    initialPayment,
    showExchangeSection,
    exchangeProducts,
    validityDays
  ]);

  // Filter subcategories
  const getFilteredSubcategories = () => {
    if (!allSubcategoriesData?.results) return [];
    return allSubcategoriesData.results.filter(subcategory => !subcategory.is_deleted);
  };

  // Add logging for rates data
  useEffect(() => {
    if (ratesData) {
      console.log('Rates data:', ratesData);
    }
  }, [ratesData]);

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">New Estimate</h1>

        <form onSubmit={handleSubmit}>
          {/* Estimate Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-md shadow-sm p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <FormField
                label="Estimate Number"
                value={isLoadingInventory ? 'Loading...' : estimateId}
                disabled
                readOnly
              />
              <FormField
                label="Estimate Date"
                type="datetime-local"
                value={estimateDate}
                onChange={(e) => setEstimateDate(e.target.value)}
                max={currentDate}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Location</label>
                <input
                  type="text"
                  className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                  value={storeData?.store_name || (isLoadingStore ? 'Loading...' : 'No store selected')}
                  disabled
                  readOnly
                />
                {isLoadingStore && <p className="text-sm text-gray-500 mt-1">Loading store...</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Mobile</label>
                <input
                  type="text"
                  className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                  placeholder="Enter Customer Mobile"
                  value={customerMobile}
                  onChange={(e) => handleCustomerMobileChange(e.target.value)}
                  disabled={isSearchingCustomers}
                />
                {isSearchingCustomers && <p className="text-sm text-gray-500 mt-1">Searching customers...</p>}
                {customerSearchResults.length > 0 && (
                  <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
                    {customerSearchResults.map((customer) => (
                      <div
                        key={customer.id}
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                        onClick={() => selectCustomer(customer)}
                      >
                        {customer.mobile} - {customer.name}
                      </div>
                    ))}
                  </div>
                )}
                {showAddCustomer && customerMobile.length >= 2 && (
                  <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
                    <div
                      className="px-4 py-2 text-primary-600 hover:bg-gray-100 cursor-pointer flex items-center"
                      onClick={() => navigate('/customer')}
                    >
                      <FiPlus size={16} className="mr-2" /> Add New Customer
                    </div>
                  </div>
                )}
              </div>
              <FormField
                label="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                readOnly={selectedCustomer !== ''}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                <div className="flex items-center space-x-6">
                  <select
                    className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Card">Card</option>
                  </select>
                  <div className="flex items-center ml-4">
                    <input
                      type="checkbox"
                      id="credit-estimate"
                      className="mr-2"
                      checked={isCreditEstimate}
                      onChange={(e) => setIsCreditEstimate(e.target.checked)}
                    />
                    <label htmlFor="credit-estimate" className="text-sm font-medium text-gray-700">Credit Estimate</label>
                  </div>
                </div>
              </div>
            </div>
            {selectedCustomer && (
              <div className="mt-4 bg-gray-50 p-4 rounded-md">
                <h3 className="text-md font-medium text-gray-700 mb-2">Customer Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500">Name</label>
                    <p className="text-sm">{customerName}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500">Mobile</label>
                    <p className="text-sm">{customerMobile}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500">Address</label>
                    <p className="text-sm">{customerAddress || 'No address available'}</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Credit Payment Details */}
          {isCreditEstimate && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-md shadow-sm p-6 mb-6"
            >
              <h2 className="text-lg font-medium text-gray-700 mb-4">Credit Payment Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Initial Payment"
                  type="text"
                  value={initialPayment}
                  onChange={(e) => setInitialPayment(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  max={finalAmount}
                />
                <FormField
                  label="Balance Amount"
                  value={(finalAmount - (parseFloat(initialPayment) || 0)).toFixed(2)}
                  readOnly
                  placeholder="0.00"
                />
              </div>
            </motion.div>
          )}

          {/* Estimate Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-md shadow-sm p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Items</h2>
            {estimateItems.map((item, index) => (
              <div key={item.id} className="mb-6 border-b pb-6 last:border-0 last:pb-0">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-md font-medium text-gray-700">Product {index + 1}</h3>
                  {estimateItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEstimateItem(item.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FiX size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                    <select
                      className="input-field w-full border border-gray-300 rounded-md p-2 "
                      value={item.product_id}
                      onChange={(e) => {
                        console.log('Selected product_id:', e.target.value); // Debug log
                        handleSaleItemChange(item.id, 'product_id', e.target.value);
                      }}
                      disabled={isLoadingProducts}
                    // style={{
                    //   borderColor: '#f5d77f',
                    //   boxShadow: '0 0 0 2px #f5d77f',
                    //   outline: 'none'
                    // }}
                    >
                      <option value="">Select Product</option>
                      {productOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {isLoadingProducts && (
                      <p className="text-sm text-gray-500 mt-1">Loading products...</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Code</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        placeholder="Enter or scan product code"
                        value={item.product_code}
                        onChange={(e) => {
                          const code = e.target.value;
                          handleSaleItemChange(item.id, 'product_code', code);
                          let product = products.find((p) => p.product_code === code);
                          if (!product && code) {
                            product = products.find((p) =>
                              p.product_code && p.product_code.toLowerCase() === code.toLowerCase()
                            );
                          }
                          if (product) {
                            handleSaleItemChange(item.id, 'product_id', product.product_id.toString());
                            toast.success(`Product found: ${product.product_name || 'Unknown'}`);
                          }
                        }}
                        style={{
                          border: '2px solid #f5d77f',
                          boxShadow: '0 0 0 2px #f5d77f',
                          outline: 'none',
                          backgroundColor: 'white'
                        }}
                      />
                      <button
                        type="button"
                        className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-md"
                        onClick={() => {
                          toast.info('Scanning product code...');
                          setTimeout(() => {
                            const randomIndex = Math.floor(Math.random() * productOptions.length);
                            const randomProduct = productOptions[randomIndex | 0];
                            if (randomProduct) {
                              handleSaleItemChange(item.id, 'product_code', randomProduct.product_code);
                              handleSaleItemChange(item.id, 'product_id', randomProduct.value);
                              toast.success(`Product scanned: ${randomProduct.label}`);
                            }
                          }, 1000);
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M2 4h2"></path>
                          <path d="M22 4h-2"></path>
                          <path d="M4 4v16"></path>
                          <path d="M20 4v16"></path>
                          <path d="M2 20h2"></path>
                          <path d="M22 20h-2"></path>
                          <path d="M8 4v4"></path>
                          <path d="M14 4v4"></path>
                          <path d="M8 12v8"></path>
                          <path d="M14 12v8"></path>
                          <path d="M10 4v16"></path>
                          <path d="M12 4v16"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="HSN Code"
                    type="text"
                    value={item.hsn_code}
                    onChange={(e) => handleSaleItemChange(item.id, 'hsn_code', e.target.value)}
                    placeholder="Enter HSN code"
                  />
                  <FormField
                    label="Quantity"
                    type="text"
                    value={item.quantity}
                    onChange={(e) => handleSaleItemChange(item.id, 'quantity', e.target.value)}
                  />
                  <FormField
                    label="Weight (grams)"
                    type="text"
                    value={item.weight}
                    onChange={(e) => handleSaleItemChange(item.id, 'weight', e.target.value)}
                    placeholder="0"
                  />

                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

                  <FormField
                    label="Stone Weight"
                    type="text"
                    value={item.stone_weight}
                    onChange={(e) => handleSaleItemChange(item.id, 'stone_weight', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Net Weight"
                    type="text"
                    value={item.net_weight}
                    onChange={(e) => handleSaleItemChange(item.id, 'net_weight', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Purity (%)"
                    type="text"
                    value={item.purity_percentage}
                    onChange={(e) => handleSaleItemChange(item.id, 'purity_percentage', e.target.value)}
                    placeholder="91.6"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Fine Weight"
                    type="text"
                    value={item.fine_weight}
                    readOnly
                    disabled={true}
                    placeholder="0"
                  />
                  <FormField
                    label={`Rate (₹/gram) ${isLoadingRates ? '(Loading...)' : ''}`}
                    type="text"
                    value={item.rate_per_gram}
                    onChange={(e) => handleSaleItemChange(item.id, 'rate_per_gram', e.target.value)}
                    placeholder="0"
                  />
                  <FormField
                    label="Value Added (%)"
                    type="text"
                    value={item.value_added}
                    onChange={(e) => handleSaleItemChange(item.id, 'value_added', e.target.value)}
                    placeholder="0.00"
                  />

                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

                  <FormField
                    label="Stone Charges"
                    type="text"
                    value={item.stone_charges}
                    onChange={(e) => handleSaleItemChange(item.id, 'stone_charges', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="GST (%)"
                    type="text"
                    value={item.gst_percentage}
                    onChange={(e) => handleSaleItemChange(item.id, 'gst_percentage', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="GST Amount"
                    type="text"
                    value={item.gst_amount}
                    readOnly
                    disabled={true}
                    placeholder="0.00"
                  />

                </div>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-4">
                  <FormField
                    label="Total Price (₹)"
                    type="text"
                    value={item.total_price}
                    readOnly
                    placeholder="0"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addEstimateItem}
              className="flex items-center text-primary-600 hover:text-primary-800 mt-4"
            >
              <FiPlus size={16} className="mr-1" /> Add Another Item
            </button>
          </motion.div>

          {/* Exchange Section */}
          <div className="flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={toggleExchangeSection}
              className="flex items-center text-blue-600 hover:text-blue-800 bg Umbelliferoneblue-50 px-4 py-2 rounded-md"
            >
              {showExchangeSection ? 'Hide Exchange Products' : 'Add Exchange Products'}
            </button>
          </div>
          {showExchangeSection && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-md shadow-sm p-6 mb-6"
            >
              <h2 className="text-xl font-semibold mb-4">Exchange Products</h2>
              {exchangeProducts.map((item, index) => (
                <div key={item.id} className="border p-4 rounded-md mb-4 relative">
                  <button
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                    onClick={() => removeExchangeProduct(item.id)}
                  >
                    <FiX size={20} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        value={item.exchange_product_name}
                        onChange={(e) => handleExchangeProductChange(item.id, 'exchange_product_name', e.target.value)}
                        placeholder="Enter item name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        value={item.category_id}
                        onChange={(e) => handleExchangeProductChange(item.id, 'category_id', e.target.value)}
                        disabled={isLoadingCategories}
                      >
                        <option value="">Select Category</option>
                        {categoriesData.results?.length > 0 ? (
                          categoriesData.results
                            .filter(category => !category.is_deleted)
                            .map((category) => (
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
                      {isLoadingCategories && <p className="text-sm text-gray-500 mt-1">Loading categories...</p>}
                      {categoriesError && (
                        <p className="text-sm text-red-500 mt-1">
                          Error loading categories: {categoriesError.message || 'Unknown error'}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
                      <select
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        value={item.subcategory_id}
                        onChange={(e) => handleExchangeProductChange(item.id, 'subcategory_id', e.target.value)}
                        disabled={isLoadingSubcategories}
                      >
                        <option value="">Select Subcategory</option>
                        {getFilteredSubcategories().length > 0 ? (
                          getFilteredSubcategories().map((subcategory) => (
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
                      {isLoadingSubcategories && (
                        <p className="text-sm text-gray-500 mt-1">Loading subcategories...</p>
                      )}
                      {subcategoriesError && (
                        <p className="text-sm text-red-500 mt-1">
                          Error loading subcategories: {subcategoriesError.message || 'Unknown error'}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        placeholder="0.00"
                        value={item.weight}
                        onChange={(e) => handleExchangeProductChange(item.id, 'weight', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rate (₹/gram)</label>
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 bg-gray-100"
                        value={item.rate_per_gram}
                        readOnly
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Value (₹)</label>
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        value={item.value}
                        onChange={(e) => handleExchangeProductChange(item.id, 'value', e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addExchangeProduct}
                className="flex items-center text-blue-600 hover:text-blue-800 mt-4"
              >
                <Plus size={16} className="mr-1" /> Add Exchange Product
              </button>
            </motion.div>
          )}

          {/* Estimate Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-md shadow-sm p-6 mb-6"
          >
            <div className="flex justify-between">
              <div className={isCreditEstimate ? 'w-1/2' : 'w-full'}>
                <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Summary</h2>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
                  <div className="input-field bg-gray-100 p-2 text-right">₹{totalAmount.toFixed(2)}</div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount Amount</label>
                  <input
                    type="text"
                    className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                    placeholder="0.00"
                    value={discount}
                    onChange={(e) => handleDiscountChange(e.target.value)}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Exchange Value</label>
                  <div className="input-field bg-gray-100 p-2 text-right">₹{exchangeValue.toFixed(2)}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Final Amount</label>
                  <div className="input-field bg-gray-100 p-2 text-right font-bold">₹{finalAmount.toFixed(2)}</div>
                </div>
              </div>
              {isCreditEstimate && (
                <div className="w-1/2 ml-8">
                  <h2 className="text-lg font-medium text-gray-700 mb-4">Credit Summary</h2>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Due</label>
                    <div className="input-field bg-gray-100 p-2 text-right">₹{finalAmount.toFixed(2)}</div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Initial Payment</label>
                    <div className="input-field bg-gray-100 p-2 text-right">
                      ₹{(parseFloat(initialPayment) || 0).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Remaining Due</label>
                    <div className="input-field bg-gray-100 p-2 text-right font-bold">
                      ₹{(finalAmount - (parseFloat(initialPayment) || 0)).toFixed(2)}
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
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md transition-colors"
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Create Estimate'}
            </button>
          </div>
        </form>
      </div>
    </ErrorBoundary>
  );
};

export default EstimatePage;