


// import { useState, useEffect, useCallback, useMemo } from 'react';
// import { motion } from 'framer-motion';
// import { FiPlus, FiX } from 'react-icons/fi';
// import { Plus } from 'lucide-react';
// import { useParams, useNavigate } from 'react-router-dom';
// import FormField from './SalesFormField';
// import toast from 'react-hot-toast';
// import React from 'react';
// import {
//   useUpdateEstimateMutation,
//   useGetStoresQuery,
//   useSearchCustomersByPhoneMutation,
//   useGetEstimateByIdQuery,
//   useGetStoreByIdQuery,
//   useGetRatesQuery,
//   useGetInventoriesQuery,
// } from '../../store/api/estimateApi';
// import { useGetProductsQuery } from '../../store/api/productApi';
// import { useGetCategoriesQuery } from '../../store/api/categoryApi';
// import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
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
//           <p>Please check the estimate ID in the URL and try again.</p>
//           <button
//             className="mt-2 bg-red-500 text-white px-4 py-2 rounded-md"
//             onClick={() => {
//               this.setState({ hasError: false, error: null });
//               window.location.href = '/estimateslist';
//             }}
//           >
//             Go to Estimates
//           </button>
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }

// const UpdateEstimatePage = () => {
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
//   //     .product-select:focus, .product-select:hover, .product-select:active {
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
//   const { id } = useParams();
//   const [currentDate, setCurrentDate] = useState('');

//   // Validate estimate ID
//   if (!id || isNaN(id)) {
//     return (
//       <div className="container mx-auto px-4 py-6">
//         <p className="text-red-500">Invalid estimate ID</p>
//         <button
//           className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-md"
//           onClick={() => navigate('/estimateslist')}
//         >
//           Back to Estimates
//         </button>
//       </div>
//     );
//   }

//   // RTK Query hooks
//   const [updateEstimate, { isLoading: isUpdating, refetch }] = useUpdateEstimateMutation();
//   const { data: storeData = [], isLoading: isLoadingStores } = useGetStoresQuery();
//   const { data: productApiResponse, isLoading: isLoadingProducts } = useGetProductsQuery();
//   const { data: categoriesData = { results: [] }, isLoading: isLoadingCategories } = useGetCategoriesQuery();
//   const { data: subcategoriesData = { results: [] }, isLoading: isLoadingSubcategories } = useGetSubcategoriesQuery();
//   const [searchCustomers, { isLoading: isSearchingCustomers }] = useSearchCustomersByPhoneMutation();
//   const { data: estimateData, isLoading: isLoadingEstimate, error: estimateError, isFetching } = useGetEstimateByIdQuery(id, {
//     skip: !id,
//   });
//   const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventoriesQuery();
//   const { data: ratesData, isLoading: isLoadingRates } = useGetRatesQuery();

//   // Formatted products data
//   const products = useMemo(() => {
//     return productApiResponse?.results?.filter(p => !p.is_deleted) || [];
//   }, [productApiResponse]);

//   // Form states
//   const [estimateId, setEstimateId] = useState('');
//   const [estimateDate, setEstimateDate] = useState('');
//   const [selectedStore, setSelectedStore] = useState('');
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

//   // Get store data
//   const { data: selectedStoreData, isLoading: isLoadingSelectedStore } = useGetStoreByIdQuery(selectedStore, {
//     skip: !selectedStore,
//   });


// const userId = localStorage.getItem('userId');
// if (!userId || isNaN(parseInt(userId))) {
//   toast.error('Invalid user ID. Please log in again.');
//   navigate('/login');
//   return;
// }

//   // Debounced customer mobile
//   const debouncedCustomerMobile = useDebounce(customerMobile, 300);

//   // Initialize current date
//   useEffect(() => {
//     const now = new Date();
//     const formattedDate = now.toISOString().substring(0, 16);
//     setCurrentDate(formattedDate);
//     if (!estimateData) {
//       setEstimateDate(formattedDate);
//     }
//   }, [estimateData]);

//   // Load estimate data
//   useEffect(() => {
//     if (estimateData && !isFetching) {
//       try {
//         const estimate = estimateData;
//         if (!estimate.estimate_number) {
//           throw new Error('Missing estimate number');
//         }

//         setEstimateId(estimate.estimate_number);
//         setEstimateDate(
//           estimate.estimate_date
//             ? new Date(estimate.estimate_date).toISOString().substring(0, 16)
//             : new Date().toISOString().substring(0, 16)
//         );
//         setSelectedStore(estimate.store_id?.toString() || '');
//         setSelectedCustomer(estimate.customer_id?.toString() || '');
//         setPaymentMode(estimate.payment_mode || 'Cash');
//         setIsCreditEstimate(estimate.is_credit || false);
//         if (estimate.CreditLedger?.length > 0) {
//           setInitialPayment(estimate.CreditLedger[0].paid_amount?.toString() || '0.00');
//         }
//         setTotalAmount(parseFloat(estimate.total_amount || '0') || 0);
//         setDiscount(parseFloat(estimate.discount_amount || '0') || 0);

//         if (estimate.Customer) {
//           setCustomerName(estimate.Customer.name || '');
//           setCustomerMobile(estimate.Customer.phone || '');
//           setCustomerAddress(estimate.Customer.address || '');
//         }

//         if (Array.isArray(estimate.EstimateItems)) {
//           const mappedItems = estimate.EstimateItems.map(item => {
//             const product = products.find(p => p.product_id === item.product_id) || {};
//             return {
//               id: item.estimate_item_id,
//               estimate_item_id: item.estimate_item_id,
//               product_id: item.product_id?.toString(),
//               product_name: product.product_name || item.product_name || '',
//               product_code: item.product_code || product.product_code || '',
//               quantity: item.quantity || 1,
//               weight: item.weight || '0.00',
//               purity_percentage: item.purity_percentage || '91.6',
//               fine_weight: item.fine_weight || '0.00',
//               rate_per_gram: item.rate_per_gram || '0.00',
//               making_charges: item.making_charges || '0.00',
//               stone_charges: item.stone_charges || '0.00',
//               wastage_percentage: item.wastage_percentage || '0.00',
//               wastage_amount: item.wastage_amount || '0.00',
//               gst_percentage: item.gst_percentage || '0.00',
//               gst_amount: item.gst_amount || '0.00',
//               item_price: item.item_price || '0.00',
//               unit_price: item.item_price || '0.00',
//               total_price: item.item_price || '0.00',
//               hsn_code: item.hsn_code || '',
//             };
//           });
//           setEstimateItems(mappedItems);
//         }

//         if (Array.isArray(estimate.ExchangeProduct)) {
//           const mappedExchangeProducts = estimate.ExchangeProduct.map(item => ({
//             id: item.exchange_id,
//             exchange_id: item.exchange_id,
//             exchange_product_name: item.exchange_product_name || '',
//             category_id: item.category_id?.toString() || '',
//             subcategory_id: item.subcategory_id?.toString() || '',
//             weight: item.weight || '0.00',
//             value: item.value || '0.00',
//             rate_per_gram: item.rate_per_gram || '0.00',
//           }));
//           setExchangeProducts(mappedExchangeProducts);
//           setShowExchangeSection(mappedExchangeProducts.length > 0);
//           const exchangeVal = mappedExchangeProducts.reduce(
//             (sum, item) => sum + (parseFloat(item.value || '0') || 0),
//             0
//           );
//           setExchangeValue(exchangeVal);
//         }

//         setFinalAmount(parseFloat(estimate.final_amount || '0') || 0);
//         setValidityDays(estimate.validity_days);
//       } catch (error) {
//         console.error('Error processing estimate data:', error);
//         toast.error(`Failed to load estimate data: ${error.message}`);
//       }
//     }
//   }, [estimateData, isFetching, id, products]);

//   // Fetch customer details by phone
//   useEffect(() => {
//     const fetchCustomer = async () => {
//       if (debouncedCustomerMobile && debouncedCustomerMobile.length >= 3) {
//         try {
//           const response = await searchCustomers(debouncedCustomerMobile).unwrap();
//           if (response.success && Array.isArray(response.data)) {
//             setCustomerSearchResults(response.data);
//             setShowAddCustomer(response.data.length === 0);
//           } else {
//             setCustomerSearchResults([]);
//             setShowAddCustomer(true);
//           }
//         } catch (error) {
//           console.error('Error searching customers:', error);
//           setCustomerSearchResults([]);
//           setShowAddCustomer(true);
//         }
//       } else {
//         setCustomerSearchResults([]);
//         setShowAddCustomer(false);
//       }
//     };
//     fetchCustomer();
//   }, [debouncedCustomerMobile, searchCustomers]);

//   // Add new estimate item
//   const addEstimateItem = () => {
//     const newItem = {
//       id: uuidv4(),
//       product_id: '',
//       product_name: '',
//       product_code: '',
//       quantity: 1,
//       unit_price: '0.00',
//       total_price: '0.00',
//       weight: '0.00',
//       purity_percentage: '91.6',
//       fine_weight: '0.00',
//       rate_per_gram: '1000.00',
//       making_charges: '0.00',
//       item_price: '0.00',
//       hsn_code: '',
//       stone_charges: '0.00',
//       wastage_percentage: '0.00',
//       wastage_amount: '0.00',
//       gst_percentage: '0.00',
//       gst_amount: '0.00',
//     };
//     setEstimateItems([...estimateItems, newItem]);
//   };

//   // Remove estimate item
//   const removeEstimateItem = (index) => {
//     if (estimateItems.length > 1) {
//       const updatedItems = estimateItems.filter((_, i) => i !== index);
//       setEstimateItems(updatedItems);
//       recalculateTotals(updatedItems);
//     } else {
//       toast.error('At least one item is required');
//     }
//   };

//   // Product inventory
//   const getProductInventory = useCallback(() => {
//     if (!inventoryData?.data) return {};
//     const inventory = {};
//     inventoryData.data.forEach((storeInventory) => {
//       if (storeInventory.store_id === parseInt(selectedStore)) {
//         storeInventory.inventory_records.forEach((item) => {
//           inventory[Number(item.product_id)] = Number(item.available_quantity || 0);
//         });
//       }
//     });
//     return inventory;
//   }, [inventoryData, selectedStore]);

//   // Get product availability
//   const getProductAvailability = useCallback(
//     (productId) => {
//       if (!inventoryData?.data) return 0;
//       const storeInventory = inventoryData.data.find(
//         (store) => store.store_id === parseInt(selectedStore)
//       );
//       if (!storeInventory) return 0;
//       const productRecord = storeInventory.inventory_records.find(
//         (record) => record.product_id === parseInt(productId)
//       );
//       return productRecord?.available_quantity || 0;
//     },
//     [inventoryData, selectedStore]
//   );

//   // Update estimate item

//   const updateEstimateItem = (index, field, value) => {
//   const updatedItems = [...estimateItems];
//   const updatedItem = { ...updatedItems[index] };
//   const productId = parseInt(updatedItem.product_id);

//   if (field === 'quantity') {
//     const quantity = parseInt(value) || 0;
    
//     if (productId && inventoryData?.data) {
//       const storeInventory = inventoryData.data.find(
//         inv => inv.store_id === parseInt(selectedStore)
//       );
      
//       if (storeInventory) {
//         const productInventory = storeInventory.inventory_records.find(
//           record => record.product_id === productId
//         );
        
//         if (productInventory) {
//           const availableQty = productInventory.available_quantity;
//           const originalQuantity = parseInt(updatedItem.estimate_item_id ? estimateData?.EstimateItems?.find(item => item.estimate_item_id === updatedItem.estimate_item_id)?.quantity || 0 : 0);
//           const effectiveAvailableQty = availableQty + originalQuantity;

//           if (quantity === 0) {
//             toast.error('Quantity cannot be zero');
//             updatedItem.quantity = '1';
//           }
//           else if (availableQty === 0 && quantity > originalQuantity) {
//             toast.error('Cannot increase quantity as product is out of stock');
//             updatedItem.quantity = originalQuantity.toString();
//           }
//           else if (quantity > effectiveAvailableQty) {
//             toast.error(`Quantity exceeds available stock (${effectiveAvailableQty}) for this product`);
//             updatedItem.quantity = effectiveAvailableQty.toString();
//           }
//           else {
//             updatedItem.quantity = quantity.toString();
//             if (quantity < originalQuantity) {
//               const quantityReduction = originalQuantity - quantity;
//               toast.success(`Reducing quantity by ${quantityReduction}. This will be added back to inventory.`);
//             }
//           }
//         } else {
//           const originalQuantity = parseInt(updatedItem.estimate_item_id ? estimateData?.EstimateItems?.find(item => item.estimate_item_id === updatedItem.estimate_item_id)?.quantity || 0 : 0);

//           if (quantity === 0) {
//             toast.error('Quantity cannot be zero');
//             updatedItem.quantity = '1';
//           }
//           else if (quantity > originalQuantity) {
//             toast.error('Cannot increase quantity as product is not in stock');
//             updatedItem.quantity = originalQuantity.toString();
//           }
//           else {
//             updatedItem.quantity = quantity.toString();
//             if (quantity < originalQuantity) {
//               const quantityReduction = originalQuantity - quantity;
//               toast.success(`Reducing quantity by ${quantityReduction}. This will be added back to inventory.`);
//             }
//           }
//         }
//       }
//     }
//   } else {
//     updatedItem[field] = value;
//   }

//   // Recalculate wastage_amount when relevant fields change
//   if (['wastage_percentage', 'weight', 'rate_per_gram'].includes(field)) {
//     const weight = parseFloat(updatedItem.weight) || 0;
//     const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 0;
//     const wastagePercentage = parseFloat(updatedItem.wastage_percentage) || 0;
//     updatedItem.wastage_amount = ((weight * ratePerGram * wastagePercentage) / 100).toFixed(2);
//   }

//   updatedItems[index] = updatedItem;
//   setEstimateItems(updatedItems);
// };
//   // const updateEstimateItem = (index, field, value) => {
//   //   const updatedItems = [...estimateItems];
//   //   const updatedItem = { ...updatedItems[index] };
//   //   const productId = parseInt(updatedItem.product_id);
    
//   //   if (field === 'quantity') {
//   //     const quantity = parseInt(value) || 0;
      
//   //     if (productId && inventoryData?.data) {
//   //       // Find inventory for the selected store and product
//   //       const storeInventory = inventoryData.data.find(
//   //         inv => inv.store_id === parseInt(selectedStore)
//   //       );
        
//   //       if (storeInventory) {
//   //         const productInventory = storeInventory.inventory_records.find(
//   //           record => record.product_id === productId
//   //         );
          
//   //         if (productInventory) {
//   //           const availableQty = productInventory.available_quantity;
//   //           const originalQuantity = parseInt(updatedItem.estimate_item_id ? estimateData?.EstimateItems?.find(item => item.estimate_item_id === updatedItem.estimate_item_id)?.quantity || 0 : 0);
//   //           const effectiveAvailableQty = availableQty + originalQuantity;

//   //           if (quantity === 0) {
//   //             toast.error('Quantity cannot be zero');
//   //             updatedItem.quantity = '1';
//   //           }
//   //           else if (availableQty === 0 && quantity > originalQuantity) {
//   //             toast.error('Cannot increase quantity as product is out of stock');
//   //             updatedItem.quantity = originalQuantity.toString();
//   //           }
//   //           else if (quantity > effectiveAvailableQty) {
//   //             toast.error(`Quantity exceeds available stock (${effectiveAvailableQty}) for this product`);
//   //             updatedItem.quantity = effectiveAvailableQty.toString();
//   //           }
//   //           else {
//   //             // Allow any valid quantity change
//   //             updatedItem.quantity = quantity.toString();
//   //             if (quantity < originalQuantity) {
//   //               const quantityReduction = originalQuantity - quantity;
//   //               toast.success(`Reducing quantity by ${quantityReduction}. This will be added back to inventory.`);
//   //             }
//   //           }
//   //         } else {
//   //           const originalQuantity = parseInt(updatedItem.estimate_item_id ? estimateData?.EstimateItems?.find(item => item.estimate_item_id === updatedItem.estimate_item_id)?.quantity || 0 : 0);

//   //           if (quantity === 0) {
//   //             toast.error('Quantity cannot be zero');
//   //             updatedItem.quantity = '1';
//   //           }
//   //           else if (quantity > originalQuantity) {
//   //             toast.error('Cannot increase quantity as product is not in stock');
//   //             updatedItem.quantity = originalQuantity.toString();
//   //           }
//   //           else {
//   //             updatedItem.quantity = quantity.toString();
//   //             if (quantity < originalQuantity) {
//   //               const quantityReduction = originalQuantity - quantity;
//   //               toast.success(`Reducing quantity by ${quantityReduction}. This will be added back to inventory.`);
//   //             }
//   //           }
//   //         }
//   //       }
//   //     }
      
//   //     // Update the item in the array
//   //     updatedItems[index] = updatedItem;
//   //   } else {
//   //     updatedItem[field] = value;
//   //   }

//   //   updatedItems[index] = updatedItem;
//   //   setEstimateItems(updatedItems);
//   // };

//  const recalculateTotals = useCallback(
//   (items = estimateItems, discountOverride = discount) => {
//     const total = items.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
//     setTotalAmount(total);
//     const final = total - (parseFloat(discountOverride) || 0) - exchangeValue;
//     setFinalAmount(final > 0 ? final : 0);
//   },
//   [exchangeValue] // Remove `discount` from dependencies since we'll pass it explicitly
// );

//   // Handle discount change
//  const handleDiscountChange = useCallback(
//   (value) => {
//     const numValue = parseFloat(value);
//     if (isNaN(numValue) || numValue < 0) {
//       toast.error('Discount must be a non-negative number');
//       return;
//     }
//     setDiscount(value);
//     recalculateTotals(estimateItems, value); // Pass the new discount value
//   },
//   [recalculateTotals, estimateItems]
// );
//   // Filter subcategories
//   const getFilteredSubcategories = useCallback(() => {
//     return subcategoriesData?.results?.filter((subcategory) => !subcategory.is_deleted) || [];
//   }, [subcategoriesData]);

//   // Exchange product functions
//   const toggleExchangeSection = useCallback(() => {
//     setShowExchangeSection(!showExchangeSection);
//   }, [showExchangeSection]);

//   const addExchangeProduct = useCallback(() => {
//     const defaultRate = ratesData?.data?.[0]?.rate_per_gram || 1000;
//     const newProduct = {
//       id: uuidv4(),
//       exchange_product_name: '',
//       category_id: '',
//       subcategory_id: '',
//       weight: '0.00',
//       value: '0.00',
//       rate_per_gram: defaultRate.toString(),
//     };
//     setExchangeProducts([...exchangeProducts, newProduct]);
//     setShowExchangeSection(true);
//   }, [exchangeProducts, ratesData]);

//   const removeExchangeProduct = useCallback(
//     (id) => {
//       const updatedProducts = exchangeProducts.filter((product) => product.id !== id);
//       setExchangeProducts(updatedProducts);
//       const newExchangeVal = updatedProducts.reduce(
//         (sum, item) => sum + (parseFloat(item.value || '0') || 0),
//         0
//       );
//       setExchangeValue(newExchangeVal);
//       recalculateTotals();
//     },
//     [exchangeProducts, recalculateTotals]
//   );

//   const handleExchangeProductChange = useCallback(
//     (id, field, value) => {
//       setExchangeProducts((prevProducts) => {
//         const updatedProducts = prevProducts.map((item) => {
//           if (item.id !== id) return item;
//           const updatedItem = { ...item, [field]: value };
//           if (field === 'category_id') {
//             updatedItem.subcategory_id = '';
//             const matchingRate = ratesData?.data?.find((rate) => rate.category_id === parseInt(value));
//             updatedItem.rate_per_gram = matchingRate
//               ? matchingRate.rate_per_gram.toString()
//               : ratesData?.data?.[0]?.rate_per_gram.toString() || '1000';
//             const weight = parseFloat(updatedItem.weight) || 0;
//             const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
//             updatedItem.value = (weight * ratePerGram).toFixed(2);
//           } else if (field === 'weight') {
//             const weight = parseFloat(value) || 0;
//             const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
//             updatedItem.value = (weight * ratePerGram).toFixed(2);
//           }
//           return updatedItem;
//         });
//         const totalExchangeValue = updatedProducts.reduce(
//           (sum, item) => sum + (parseFloat(item.value || '0') || 0),
//           0
//         );
//         setExchangeValue(totalExchangeValue);
//         recalculateTotals();
//         return updatedProducts;
//       });
//     },
//     [ratesData, recalculateTotals]
//   );

//   // Handle form submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const estimateId = parseInt(id);
//     if (!estimateId || isNaN(estimateId)) {
//       toast.error('Invalid estimate ID');
//       return;
//     }

//     try {
//       // Validate inputs
//       if (!selectedCustomer || !selectedStore) {
//         toast.error('Please select customer and store');
//         return;
//       }
//       if (estimateItems.length === 0) {
//         toast.error('Please add at least one item to the estimate');
//         return;
//       }

//       // Calculate inventory adjustments
//       const inventoryAdjustments = estimateItems.map(item => {
//         const originalItem = estimateData?.EstimateItems?.find(
//           estItem => estItem.product_id === parseInt(item.product_id)
//         );
//         const originalQuantity = parseInt(originalItem?.quantity || 0);
//         const newQuantity = parseInt(item.quantity || 0);
//         const quantityDifference = originalQuantity - newQuantity;

//         return {
//           product_id: parseInt(item.product_id),
//           quantity_difference: quantityDifference,
//         };
//       });

//       const updateData = {
//         id: estimateId,
//         estimate: {
//           estimate_id: estimateId,
//           customer_id: parseInt(selectedCustomer),
//           store_id: parseInt(selectedStore),
//           employee_id: parseInt(userId),
//           estimate_date: new Date(estimateDate).toISOString(),
//           total_amount: parseFloat(totalAmount),
//           discount_amount: parseFloat(discount) || 0,
//           final_amount: parseFloat(finalAmount),
//           payment_mode: paymentMode,
//           is_credit: isCreditEstimate,
//           initial_payment: isCreditEstimate ? parseFloat(initialPayment || 0) : 0,
//           validity_days: validityDays,
//           status: null,
//           expiry_date: null,
//           notes: null,
//           exchange_value: parseFloat(exchangeValue) || 0,
//         },
//         estimate_items: estimateItems.map((item) => ({
//           estimate_item_id: item.estimate_item_id || null,
//           product_id: parseInt(item.product_id),
//           product_name: item.product_name,
//           store_id: parseInt(selectedStore),
//           weight: parseFloat(item.weight || 0),
//           purity_percentage: parseFloat(item.purity_percentage || 0),
//           fine_weight: parseFloat(item.fine_weight || 0),
//           rate_per_gram: parseFloat(item.rate_per_gram || 0),
//           making_charges: parseFloat(item.making_charges || 0),
//           stone_charges: parseFloat(item.stone_charges || 0),
//           wastage_percentage: parseFloat(item.wastage_percentage || 0),
//           wastage_amount: parseFloat(item.wastage_amount || 0),
//           gst_percentage: parseFloat(item.gst_percentage || 0),
//           gst_amount: parseFloat(item.gst_amount || 0),
//           item_price: parseFloat(item.item_price || 0),
//           quantity: parseInt(item.quantity || 1),
//           hsn_code: item.hsn_code || '',
//         })),
//         exchange_products: exchangeProducts.map((item) => ({
//           exchange_id: item.exchange_id || null,
//           exchange_product_name: item.exchange_product_name,
//           category_id: parseInt(item.category_id) || null,
//           subcategory_id: parseInt(item.subcategory_id) || null,
//           weight: parseFloat(item.weight) || 0,
//           value: parseFloat(item.value) || 0,
//           store_id: parseInt(selectedStore),
//           customer_id: parseInt(selectedCustomer),
//         })),
//         credit_ledger: isCreditEstimate
//           ? {
//               total_amount: parseFloat(finalAmount),
//               paid_amount: parseFloat(initialPayment || 0),
//               due_amount: parseFloat(finalAmount) - parseFloat(initialPayment || 0),
//               payment_mode: paymentMode,
//               reference_id: estimateId,
//               reference_type: 'Estimate',
//               customer_id: parseInt(selectedCustomer),
//               store_id: parseInt(selectedStore),
//               created_by: 1,
//               updated_by: 1,
//             }
//           : null,
//         inventory_adjustments: inventoryAdjustments,
//        created_by: estimateData?.created_by || parseInt(userId),
//       updated_by: parseInt(userId),
//       };

//       const response = await updateEstimate({ id: estimateId, ...updateData }).unwrap();
//       if (response.status === 'success') {
//         toast.success('Estimate updated successfully!');
        
//         // Refresh the estimates list
//         try {
//           await refetch();
//           toast.success('Estimates list refreshed');
//         } catch (error) {
//           console.error('Error refreshing estimates:', error);
//         }

//         const invoiceData = {
//           invoice_id: estimateId,
//           estimate_id: estimateId,
//           date: new Date(estimateDate).toLocaleDateString(),
//           customer: {
//             name: customerName,
//             mobile: customerMobile,
//             address: customerAddress,
//           },
//           items: estimateItems.map((item) => ({
//             id: item.id,
//             name: item.product_name || 'Unknown Product',
//             quantity: item.quantity,
//             weight: parseFloat(item.weight),
//             purity: item.purity_percentage + '%',
//             price: parseFloat(item.total_price),
//             hsn_code: item.hsn_code,
//             product_code: item.product_code,
//             rate_per_gram: parseFloat(item.rate_per_gram),
//             making_charges: parseFloat(item.making_charges),
//             stone_charges: parseFloat(item.stone_charges),
//             wastage_percentage: parseFloat(item.wastage_percentage),
//             wastage_amount: parseFloat(item.wastage_amount),
//             gst_percentage: parseFloat(item.gst_percentage),
//             gst_amount: parseFloat(item.gst_amount),
//             unit_price: parseFloat(item.unit_price),
//             total_price: parseFloat(item.total_price),
//           })),
//           payment: {
//             subtotal: parseFloat(totalAmount),
//             discount: parseFloat(discount) || 0,
//             exchangeValue: parseFloat(exchangeValue) || 0,
//             total: parseFloat(finalAmount),
//             mode: paymentMode,
//             is_credit: isCreditEstimate,
//             initial_payment: parseFloat(initialPayment) || 0,
//             balance_due: isCreditEstimate ? parseFloat(finalAmount) - parseFloat(initialPayment || 0) : 0,
//           },
//           store: {
//             name: selectedStoreData?.store_name || 'Jewelry Palace',
//             address: selectedStoreData?.address || '456 Jewelry Lane, Gold City, India',
//             phone: selectedStoreData?.phone || '+91 1234567890',
//             gst: selectedStoreData?.gst || 'GSTIN12345678901',
//           },
//           exchange_products: exchangeProducts.map((item) => ({
//             name: item.exchange_product_name,
//             category: categoriesData?.results?.find((c) => c.category_id === parseInt(item.category_id))
//               ?.category_name,
//             subcategory: subcategoriesData?.results?.find(
//               (s) => s.subcategory_id === parseInt(item.subcategory_id)
//             )?.subcategory_name,
//             weight: parseFloat(item.weight),
//             value: parseFloat(item.value),
//           })),
//         };
//         navigate(`/estimate-invoice/${estimateId}`, {
//           state: { invoiceData, fromList: false },
//         });
//       } else {
//         toast.error(response.message || 'Failed to update estimate');
//       }
//     } catch (error) {
//       console.error('Error updating estimate:', error);
//       toast.error(error.data?.message || error.message || 'An error occurred');
//     }
//   };

//   // Product options for dropdown
//   const productOptions = useMemo(() => {
//     return products.map((product) => ({
//       value: product.product_id.toString(),
//       label: product.product_name,
//       product_code: product.product_code || '',
//       weight: product.weight,
//       purity_percentage: product.purity_percentage,
//       making_charges: product.making_charges,
//       hsn_code: product.hsn_code || '',
//       stone_charges: product.stone_charges || '0.00',
//       wastage_percentage: product.wastage_percentage || '0.00',
//       gst_percentage: product.gst_percentage || '0.00',
//     }));
//   }, [products]);

//   // Render loading, error, or main content
//   if (isLoadingEstimate) {
//     return <div className="container mx-auto px-4 py-6">Loading estimate data...</div>;
//   }

//   if (estimateError) {
//     return (
//       <div className="container mx-auto px-4 py-6">
//         <p className="text-red-500">Error loading estimate data: {estimateError.message}</p>
//         <button
//           className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-md"
//           onClick={() => navigate('/estimateslist')}
//         >
//           Back to Estimates
//         </button>
//       </div>
//     );
//   }

//   return (
//     <ErrorBoundary>
//       <div className="container mx-auto px-4 py-6">
//         <h1 className="text-2xl font-semibold text-gray-800 mb-6">Edit Estimate</h1>
//         <form onSubmit={handleSubmit}>
//           {/* Estimate Information */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white rounded-md shadow-sm p-6 mb-6"
//           >
//             <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Information</h2>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//               <FormField label="Estimate Number" value={estimateId} disabled readOnly />
//               <FormField
//                 label="Estimate Date"
//                 type="datetime-local"
//                 value={estimateDate}
//                 onChange={(e) => setEstimateDate(e.target.value)}
//                 max={currentDate}
//                 required
//               />
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Store Location</label>
//                 <input
//                   type="text"
//                   className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                   value={selectedStoreData?.store_name || (isLoadingSelectedStore ? 'Loading...' : 'No store selected')}
//                   disabled
//                   readOnly
//                 />
//               </div>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="relative">
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Customer Mobile</label>
//                 <input
//                   type="text"
//                   className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                   placeholder="Enter Customer Mobile"
//                   value={customerMobile}
//                   onChange={(e) => setCustomerMobile(e.target.value)}
//                   disabled={isSearchingCustomers}
//                 />
//                 {isSearchingCustomers && <p className="text-sm text-gray-500 mt-1">Searching...</p>}
//                 {customerSearchResults.length > 0 && (
//                   <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
//                     {customerSearchResults.map((customer) => (
//                       <div
//                         key={customer.customer_id}
//                         className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
//                         onClick={() => {
//                           setSelectedCustomer(customer.customer_id);
//                           setCustomerMobile(customer.phone);
//                           setCustomerName(customer.name);
//                           setCustomerAddress(customer.address || '');
//                           setCustomerSearchResults([]);
//                           setShowAddCustomer(false);
//                         }}
//                       >
//                         {customer.phone} - {customer.name}
//                       </div>
//                     ))}
//                   </div>
//                 )}
//                 {showAddCustomer && customerMobile.length >= 2 && (
//                   <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
//                     <div
//                       className="px-4 py-2 text-blue-600 hover:bg-gray-100 cursor-pointer flex items-center"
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
//                     <label htmlFor="credit-estimate" className="text-sm font-medium text-gray-700">
//                       Credit Estimate
//                     </label>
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
//                     <p className="text-sm">{customerAddress}</p>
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
//                       onClick={() => removeEstimateItem(index)}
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
//                       onChange={(e) => updateEstimateItem(index, 'product_id', e.target.value)}
//                       disabled={isLoadingProducts || isLoadingInventory}
//                     >
//                       <option value="">Select Product</option>
//                       {productOptions.map((option) => (
//                         <option key={option.value} value={option.value}>
//                           {option.label}
//                         </option>
//                       ))}
//                     </select>
//                     {(isLoadingProducts || isLoadingInventory) && (
//                       <p className="text-sm text-gray-500 mt-1">Loading products...</p>
//                     )}
//                     {/* {item.product_id && (
//                       <p className="text-sm text-gray-500 mt-1">
//                         Available: {getProductAvailability(item.product_id)} units
//                       </p>
//                     )} */}
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Product Code</label>
//                     <div className="flex items-center gap-2">
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         placeholder="Enter or scan product code"
//                         value={item.product_code}
//                         onChange={(e) => updateEstimateItem(index, 'product_code', e.target.value)}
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
//                             const randomProduct = productOptions[Math.floor(Math.random() * productOptions.length)];
//                             if (randomProduct) {
//                               updateEstimateItem(index, 'product_code', randomProduct.product_code);
//                               updateEstimateItem(index, 'product_id', randomProduct.value);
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
//                     onChange={(e) => {
//                       const value = e.target.value;
//                       // Only allow positive integers
//                       if (value === '' || /^\d+$/.test(value)) {
//                         updateEstimateItem(index, 'quantity', value);
//                       }
//                     }}
//                     min="1"
//                     max={
//                       item.product_id
//                         ? (estimateData?.EstimateItems?.find((estItem) => estItem.product_id === parseInt(item.product_id))?.quantity || 0) +
//                           getProductAvailability(item.product_id)
//                         : 1
//                     }
//                     onKeyPress={(e) => {
//                       // Prevent non-numeric input
//                       if (!/^\d$/.test(e.key)) {
//                         e.preventDefault();
//                       }
//                     }}
//                     onPaste={(e) => {
//                       // Prevent paste if content is not numeric
//                       const pastedText = e.clipboardData.getData('text');
//                       if (!/^\d+$/.test(pastedText)) {
//                         e.preventDefault();
//                       }
//                     }}
//                   />
//                   <FormField
//                     label="Weight (grams)"
//                     type="text"
//                     value={item.weight}
//                     onChange={(e) => updateEstimateItem(index, 'weight', e.target.value)}
//                     placeholder="0"
//                   />
//                   <FormField
//                     label="Purity (%)"
//                     type="text"
//                     value={item.purity_percentage}
//                     onChange={(e) => updateEstimateItem(index, 'purity_percentage', e.target.value)}
//                     placeholder="91.6"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                   <FormField
//                     label="Fine Weight"
//                     type="text"
//                     value={item.fine_weight}
//                     readOnly
//                     placeholder="0"
//                   />
//                   <FormField
//                     label={`Rate (₹/gram) ${isLoadingRates ? '(Loading...)' : ''}`}
//                     type="text"
//                     value={item.rate_per_gram}
//                     onChange={(e) => updateEstimateItem(index, 'rate_per_gram', e.target.value)}
//                     placeholder="0"
//                   />
//                   <FormField
//                     label="Making Charges"
//                     type="text"
//                     value={item.making_charges}
//                     onChange={(e) => updateEstimateItem(index, 'making_charges', e.target.value)}
//                     placeholder="0"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                   <FormField
//                     label="Stone Charges"
//                     type="text"
//                     value={item.stone_charges}
//                     onChange={(e) => updateEstimateItem(index, 'stone_charges', e.target.value)}
//                     placeholder="0.00"
//                   />
//                   <FormField
//                     label="Wastage (%)"
//                     type="text"
//                     value={item.wastage_percentage}
//                     onChange={(e) => updateEstimateItem(index, 'wastage_percentage', e.target.value)}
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
//                     onChange={(e) => updateEstimateItem(index, 'gst_percentage', e.target.value)}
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
//                     value={item.hsn_code}
//                     onChange={(e) => updateEstimateItem(index, 'hsn_code', e.target.value)}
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
//               className="flex items-center text-blue-600 hover:text-blue-800 mt-4"
//             >
//               <FiPlus size={16} className="mr-1" /> Add Another Item
//             </button>
//           </motion.div>

//           {/* Exchange Section */}
//           <div className="flex justify-between items-center mb-4">
//             <button
//               type="button"
//               onClick={toggleExchangeSection}
//               className="flex items-center text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-md"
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
//               {exchangeProducts.map((item) => (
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
//                         {categoriesData.results
//                           ?.filter((category) => !category.is_deleted)
//                           .map((category) => (
//                             <option key={category.category_id} value={category.category_id}>
//                               {category.category_name}
//                             </option>
//                           ))}
//                       </select>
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
//                         {getFilteredSubcategories().map((subcategory) => (
//                           <option key={subcategory.subcategory_id} value={subcategory.subcategory_id}>
//                             {subcategory.subcategory_name}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
//                       <input
//                         type="text"
//                         className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
//                         placeholder="0"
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
//                         placeholder="0"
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
//               onClick={() => navigate('/estimateslist')}
//               className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
//               disabled={isUpdating}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
//               disabled={isUpdating}
//             >
//               {isUpdating ? 'Updating...' : 'Update Estimate'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </ErrorBoundary>
//   );
// };

// export default UpdateEstimatePage;



import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';
import { Plus } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import FormField from './SalesFormField';
import toast from 'react-hot-toast';
import React from 'react';
import {
  useUpdateEstimateMutation,
  useGetStoresQuery,
  useSearchCustomersByPhoneMutation,
  useGetEstimateByIdQuery,
  useGetStoreByIdQuery,
  useGetRatesQuery,
  useGetInventoriesQuery,
} from '../../store/api/estimateApi';
import { useGetProductsQuery } from '../../store/api/productApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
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
          <p>Please check the estimate ID in the URL and try again.</p>
          <button
            className="mt-2 bg-red-500 text-white px-4 py-2 rounded-md"
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = '/estimateslist';
            }}
          >
            Go to Estimates
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const UpdateEstimatePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [currentDate, setCurrentDate] = useState('');

  // Validate estimate ID
  if (!id || isNaN(id)) {
    return (
      <div className="container mx-auto px-4 py-6">
        <p className="text-red-500">Invalid estimate ID</p>
        <button
          className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-md"
          onClick={() => navigate('/estimateslist')}
        >
          Back to Estimates
        </button>
      </div>
    );
  }

  // RTK Query hooks
  const [updateEstimate, { isLoading: isUpdating, refetch }] = useUpdateEstimateMutation();
  const { data: storeData = [], isLoading: isLoadingStores } = useGetStoresQuery();
  const { data: productApiResponse, isLoading: isLoadingProducts } = useGetProductsQuery();
  const { data: categoriesData = { results: [] }, isLoading: isLoadingCategories } = useGetCategoriesQuery();
  const { data: subcategoriesData = { results: [] }, isLoading: isLoadingSubcategories } = useGetSubcategoriesQuery();
  const [searchCustomers, { isLoading: isSearchingCustomers }] = useSearchCustomersByPhoneMutation();
  const { data: estimateData, isLoading: isLoadingEstimate, error: estimateError, isFetching } = useGetEstimateByIdQuery(id, {
    skip: !id,
  });
  const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventoriesQuery();
  const { data: ratesData, isLoading: isLoadingRates } = useGetRatesQuery();

  // Formatted products data
  const products = useMemo(() => {
    return productApiResponse?.results?.filter(p => !p.is_deleted) || [];
  }, [productApiResponse]);

  // Form states
  const [estimateId, setEstimateId] = useState('');
  const [estimateDate, setEstimateDate] = useState('');
  const [selectedStore, setSelectedStore] = useState('');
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

  // Get store data
  const { data: selectedStoreData, isLoading: isLoadingSelectedStore } = useGetStoreByIdQuery(selectedStore, {
    skip: !selectedStore,
  });

  const userId = localStorage.getItem('userId');
  if (!userId || isNaN(parseInt(userId))) {
    toast.error('Invalid user ID. Please log in again.');
    navigate('/login');
    return;
  }

  // Debounced customer mobile
  const debouncedCustomerMobile = useDebounce(customerMobile, 300);

  // Initialize current date
  useEffect(() => {
    const now = new Date();
    const formattedDate = now.toISOString().substring(0, 16);
    setCurrentDate(formattedDate);
    if (!estimateData) {
      setEstimateDate(formattedDate);
    }
  }, [estimateData]);

  // Load estimate data
  useEffect(() => {
    if (estimateData && !isFetching) {
      try {
        const estimate = estimateData;
        if (!estimate.estimate_number) {
          throw new Error('Missing estimate number');
        }

        setEstimateId(estimate.estimate_number);
        setEstimateDate(
          estimate.estimate_date
            ? new Date(estimate.estimate_date).toISOString().substring(0, 16)
            : new Date().toISOString().substring(0, 16)
        );
        setSelectedStore(estimate.store_id?.toString() || '');
        setSelectedCustomer(estimate.customer_id?.toString() || '');
        setPaymentMode(estimate.payment_mode || 'Cash');
        setIsCreditEstimate(estimate.is_credit || false);
        if (estimate.CreditLedger?.length > 0) {
          setInitialPayment(estimate.CreditLedger[0].paid_amount?.toString() || '0.00');
        }
        setTotalAmount(parseFloat(estimate.total_amount || '0') || 0);
        setDiscount(parseFloat(estimate.discount_amount || '0') || 0);

        if (estimate.Customer) {
          setCustomerName(estimate.Customer.name || '');
          setCustomerMobile(estimate.Customer.phone || '');
          setCustomerAddress(estimate.Customer.address || '');
        }

        if (Array.isArray(estimate.EstimateItems)) {
          const mappedItems = estimate.EstimateItems.map(item => {
            const product = products.find(p => p.product_id === item.product_id) || {};
            return {
              id: item.estimate_item_id,
              estimate_item_id: item.estimate_item_id,
              product_id: item.product_id?.toString(),
              product_name: product.product_name || item.product_name || '',
              product_code: item.product_code || product.product_code || '',
              quantity: item.quantity || 1,
              weight: item.weight || '0.00',
              purity_percentage: item.purity_percentage || '91.6',
              fine_weight: item.fine_weight || '0.00',
              rate_per_gram: item.rate_per_gram || '0.00',
              making_charges: item.making_charges || '0.00',
              stone_charges: item.stone_charges || '0.00',
              wastage_percentage: item.wastage_percentage || '0.00',
              wastage_amount: item.wastage_amount || '0.00',
              gst_percentage: item.gst_percentage || '0.00',
              gst_amount: item.gst_amount || '0.00',
              item_price: item.item_price || '0.00',
              unit_price: item.item_price || '0.00',
              total_price: item.item_price || '0.00',
              hsn_code: item.hsn_code || '',
            };
          });
          setEstimateItems(mappedItems);
        }

        if (Array.isArray(estimate.ExchangeProduct)) {
          const mappedExchangeProducts = estimate.ExchangeProduct.map(item => ({
            id: item.exchange_id,
            exchange_id: item.exchange_id,
            exchange_product_name: item.exchange_product_name || '',
            category_id: item.category_id?.toString() || '',
            subcategory_id: item.subcategory_id?.toString() || '',
            weight: item.weight || '0.00',
            value: item.value || '0.00',
            rate_per_gram: item.rate_per_gram || '0.00',
          }));
          setExchangeProducts(mappedExchangeProducts);
          setShowExchangeSection(mappedExchangeProducts.length > 0);
          const exchangeVal = mappedExchangeProducts.reduce(
            (sum, item) => sum + (parseFloat(item.value || '0') || 0),
            0
          );
          setExchangeValue(exchangeVal);
        }

        setFinalAmount(parseFloat(estimate.final_amount || '0') || 0);
        setValidityDays(estimate.validity_days);
      } catch (error) {
        console.error('Error processing estimate data:', error);
        toast.error(`Failed to load estimate data: ${error.message}`);
      }
    }
  }, [estimateData, isFetching, id, products]);

  // Fetch следую

  // Fetch customer details by phone
  useEffect(() => {
    const fetchCustomer = async () => {
      if (debouncedCustomerMobile && debouncedCustomerMobile.length >= 3) {
        try {
          const response = await searchCustomers(debouncedCustomerMobile).unwrap();
          if (response.success && Array.isArray(response.data)) {
            setCustomerSearchResults(response.data);
            setShowAddCustomer(response.data.length === 0);
          } else {
            setCustomerSearchResults([]);
            setShowAddCustomer(true);
          }
        } catch (error) {
          console.error('Error searching customers:', error);
          setCustomerSearchResults([]);
          setShowAddCustomer(true);
        }
      } else {
        setCustomerSearchResults([]);
        setShowAddCustomer(false);
      }
    };
    fetchCustomer();
  }, [debouncedCustomerMobile, searchCustomers]);

  // Add new estimate item
  const addEstimateItem = () => {
    const newItem = {
      id: uuidv4(),
      product_id: '',
      product_name: '',
      product_code: '',
      quantity: 1,
      unit_price: '0.00',
      total_price: '0.00',
      weight: '0.00',
      purity_percentage: '91.6',
      fine_weight: '0.00',
      rate_per_gram: '1000.00',
      making_charges: '0.00',
      item_price: '0.00',
      hsn_code: '',
      stone_charges: '0.00',
      wastage_percentage: '0.00',
      wastage_amount: '0.00',
      gst_percentage: '0.00',
      gst_amount: '0.00',
    };
    setEstimateItems([...estimateItems, newItem]);
  };

  // Remove estimate item
  const removeEstimateItem = (index) => {
    if (estimateItems.length > 1) {
      const updatedItems = estimateItems.filter((_, i) => i !== index);
      setEstimateItems(updatedItems);
      recalculateTotals(updatedItems);
    } else {
      toast.error('At least one item is required');
    }
  };

  // Product inventory
  const getProductInventory = useCallback(() => {
    if (!inventoryData?.data) return {};
    const inventory = {};
    inventoryData.data.forEach((storeInventory) => {
      if (storeInventory.store_id === parseInt(selectedStore)) {
        storeInventory.inventory_records.forEach((item) => {
          inventory[Number(item.product_id)] = Number(item.available_quantity || 0);
        });
      }
    });
    return inventory;
  }, [inventoryData, selectedStore]);

  // Get product availability
  const getProductAvailability = useCallback(
    (productId) => {
      if (!inventoryData?.data) return 0;
      const storeInventory = inventoryData.data.find(
        (store) => store.store_id === parseInt(selectedStore)
      );
      if (!storeInventory) return 0;
      const productRecord = storeInventory.inventory_records.find(
        (record) => record.product_id === parseInt(productId)
      );
      return productRecord?.available_quantity || 0;
    },
    [inventoryData, selectedStore]
  );

  // Helper function to calculate item totals
  const calculateItemTotals = (item) => {
    const weight = parseFloat(item.weight) || 0;
    const purityPercentage = parseFloat(item.purity_percentage) || 0;
    const ratePerGram = parseFloat(item.rate_per_gram) || 0;
    const makingCharges = parseFloat(item.making_charges) || 0;
    const stoneCharges = parseFloat(item.stone_charges) || 0;
    const wastagePercentage = parseFloat(item.wastage_percentage) || 0;
    const gstPercentage = parseFloat(item.gst_percentage) || 0;
    const quantity = parseInt(item.quantity) || 1;

    // Calculate fine weight
    const fineWeight = (weight * (purityPercentage / 100)).toFixed(2);

    // Calculate wastage amount
    const wastageAmount = ((weight * ratePerGram * wastagePercentage) / 100).toFixed(2);

    // Calculate base price (weight * rate per gram + making charges + stone charges + wastage amount)
    const basePrice = (weight * ratePerGram) + makingCharges + stoneCharges + parseFloat(wastageAmount);

    // Calculate GST amount
    const gstAmount = ((basePrice * gstPercentage) / 100).toFixed(2);

    // Calculate unit price (base price + GST)
    const unitPrice = (basePrice + parseFloat(gstAmount)).toFixed(2);

    // Calculate total price (unit price * quantity)
    const totalPrice = (unitPrice * quantity).toFixed(2);

    return {
      ...item,
      fine_weight: fineWeight,
      wastage_amount: wastageAmount,
      gst_amount: gstAmount,
      unit_price: unitPrice,
      item_price: unitPrice,
      total_price: totalPrice,
    };
  };

  // Update estimate item
  const updateEstimateItem = (index, field, value) => {
    const updatedItems = [...estimateItems];
    const updatedItem = { ...updatedItems[index] };
    const productId = parseInt(updatedItem.product_id);

    if (field === 'quantity') {
      const quantity = parseInt(value) || 0;

      if (productId && inventoryData?.data) {
        const storeInventory = inventoryData.data.find(
          (inv) => inv.store_id === parseInt(selectedStore)
        );

        if (storeInventory) {
          const productInventory = storeInventory.inventory_records.find(
            (record) => record.product_id === productId
          );

          if (productInventory) {
            const availableQty = productInventory.available_quantity;
            const originalQuantity = parseInt(
              updatedItem.estimate_item_id
                ? estimateData?.EstimateItems?.find(
                    (item) => item.estimate_item_id === updatedItem.estimate_item_id
                  )?.quantity || 0
                : 0
            );
            const effectiveAvailableQty = availableQty + originalQuantity;

            if (quantity === 0) {
              toast.error('Quantity cannot be zero');
              updatedItem.quantity = '1';
            } else if (availableQty === 0 && quantity > originalQuantity) {
              toast.error('Cannot increase quantity as product is out of stock');
              updatedItem.quantity = originalQuantity.toString();
            } else if (quantity > effectiveAvailableQty) {
              toast.error(
                `Quantity exceeds available stock (${effectiveAvailableQty}) for this product`
              );
              updatedItem.quantity = effectiveAvailableQty.toString();
            } else {
              updatedItem.quantity = quantity.toString();
              if (quantity < originalQuantity) {
                const quantityReduction = originalQuantity - quantity;
                toast.success(
                  `Reducing quantity by ${quantityReduction}. This will be added back to inventory.`
                );
              }
            }
          } else {
            const originalQuantity = parseInt(
              updatedItem.estimate_item_id
                ? estimateData?.EstimateItems?.find(
                    (item) => item.estimate_item_id === updatedItem.estimate_item_id
                  )?.quantity || 0
                : 0
            );

            if (quantity === 0) {
              toast.error('Quantity cannot be zero');
              updatedItem.quantity = '1';
            } else if (quantity > originalQuantity) {
              toast.error('Cannot increase quantity as product is not in stock');
              updatedItem.quantity = originalQuantity.toString();
            } else {
              updatedItem.quantity = quantity.toString();
              if (quantity < originalQuantity) {
                const quantityReduction = originalQuantity - quantity;
                toast.success(
                  `Reducing quantity by ${quantityReduction}. This will be added back to inventory.`
                );
              }
            }
          }
        }
      }
    } else if (field === 'product_id') {
      // When product_id changes, update related fields from product data
      const selectedProduct = productOptions.find((p) => p.value === value);
      if (selectedProduct) {
        updatedItem.product_id = value;
        updatedItem.product_name = selectedProduct.label;
        updatedItem.product_code = selectedProduct.product_code;
        updatedItem.weight = selectedProduct.weight?.toString() || '0.00';
        updatedItem.purity_percentage = selectedProduct.purity_percentage?.toString() || '91.6';
        updatedItem.making_charges = selectedProduct.making_charges?.toString() || '0.00';
        updatedItem.hsn_code = selectedProduct.hsn_code || '';
        updatedItem.stone_charges = selectedProduct.stone_charges?.toString() || '0.00';
        updatedItem.wastage_percentage = selectedProduct.wastage_percentage?.toString() || '0.00';
        updatedItem.gst_percentage = selectedProduct.gst_percentage?.toString() || '0.00';
      }
    } else {
      updatedItem[field] = value;
    }

    // Recalculate all dependent fields
    const recalculatedItem = calculateItemTotals(updatedItem);
    updatedItems[index] = recalculatedItem;
    setEstimateItems(updatedItems);
    recalculateTotals(updatedItems);
  };

  // Recalculate totals
  const recalculateTotals = useCallback(
    (items = estimateItems, discountOverride = discount) => {
      // Ensure all items have updated calculations
      const recalculatedItems = items.map((item) => calculateItemTotals(item));
      setEstimateItems(recalculatedItems);

      // Sum total_price of all items
      const total = recalculatedItems.reduce(
        (sum, item) => sum + (parseFloat(item.total_price) || 0),
        0
      );
      setTotalAmount(total);

      // Calculate final amount
      const final = total - (parseFloat(discountOverride) || 0) - (parseFloat(exchangeValue) || 0);
      setFinalAmount(final > 0 ? final : 0);
    },
    [exchangeValue]
  );

  // Handle discount change
  const handleDiscountChange = useCallback(
    (value) => {
      const numValue = parseFloat(value);
      if (isNaN(numValue) || numValue < 0) {
        toast.error('Discount must be a non-negative number');
        return;
      }
      setDiscount(value);
      recalculateTotals(estimateItems, value);
    },
    [recalculateTotals, estimateItems]
  );

  // Filter subcategories
  const getFilteredSubcategories = useCallback(() => {
    return subcategoriesData?.results?.filter((subcategory) => !subcategory.is_deleted) || [];
  }, [subcategoriesData]);

  // Exchange product functions
  const toggleExchangeSection = useCallback(() => {
    setShowExchangeSection(!showExchangeSection);
  }, [showExchangeSection]);

  const addExchangeProduct = useCallback(() => {
    const defaultRate = ratesData?.data?.[0]?.rate_per_gram || 1000;
    const newProduct = {
      id: uuidv4(),
      exchange_product_name: '',
      category_id: '',
      subcategory_id: '',
      weight: '0.00',
      value: '0.00',
      rate_per_gram: defaultRate.toString(),
    };
    setExchangeProducts([...exchangeProducts, newProduct]);
    setShowExchangeSection(true);
  }, [exchangeProducts, ratesData]);

  const removeExchangeProduct = useCallback(
    (id) => {
      const updatedProducts = exchangeProducts.filter((product) => product.id !== id);
      setExchangeProducts(updatedProducts);
      const newExchangeVal = updatedProducts.reduce(
        (sum, item) => sum + (parseFloat(item.value || '0') || 0),
        0
      );
      setExchangeValue(newExchangeVal);
      recalculateTotals();
    },
    [exchangeProducts, recalculateTotals]
  );

  const handleExchangeProductChange = useCallback(
    (id, field, value) => {
      setExchangeProducts((prevProducts) => {
        const updatedProducts = prevProducts.map((item) => {
          if (item.id !== id) return item;
          const updatedItem = { ...item, [field]: value };
          if (field === 'category_id') {
            updatedItem.subcategory_id = '';
            const matchingRate = ratesData?.data?.find((rate) => rate.category_id === parseInt(value));
            updatedItem.rate_per_gram = matchingRate
              ? matchingRate.rate_per_gram.toString()
              : ratesData?.data?.[0]?.rate_per_gram.toString() || '1000';
            const weight = parseFloat(updatedItem.weight) || 0;
            const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
            updatedItem.value = (weight * ratePerGram).toFixed(2);
          } else if (field === 'weight') {
            const weight = parseFloat(value) || 0;
            const ratePerGram = parseFloat(updatedItem.rate_per_gram) || 1000;
            updatedItem.value = (weight * ratePerGram).toFixed(2);
          }
          return updatedItem;
        });
        const totalExchangeValue = updatedProducts.reduce(
          (sum, item) => sum + (parseFloat(item.value || '0') || 0),
          0
        );
        setExchangeValue(totalExchangeValue);
        recalculateTotals();
        return updatedProducts;
      });
    },
    [ratesData, recalculateTotals]
  );

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const estimateId = parseInt(id);
    if (!estimateId || isNaN(estimateId)) {
      toast.error('Invalid estimate ID');
      return;
    }

    try {
      // Validate inputs
      if (!selectedCustomer || !selectedStore) {
        toast.error('Please select customer and store');
        return;
      }
      if (estimateItems.length === 0) {
        toast.error('Please add at least one item to the estimate');
        return;
      }

      // Calculate inventory adjustments
      const inventoryAdjustments = estimateItems.map(item => {
        const originalItem = estimateData?.EstimateItems?.find(
          estItem => estItem.product_id === parseInt(item.product_id)
        );
        const originalQuantity = parseInt(originalItem?.quantity || 0);
        const newQuantity = parseInt(item.quantity || 0);
        const quantityDifference = originalQuantity - newQuantity;

        return {
          product_id: parseInt(item.product_id),
          quantity_difference: quantityDifference,
        };
      });

      const updateData = {
        id: estimateId,
        estimate: {
          estimate_id: estimateId,
          customer_id: parseInt(selectedCustomer),
          store_id: parseInt(selectedStore),
          employee_id: parseInt(userId),
          estimate_date: new Date(estimateDate).toISOString(),
          total_amount: parseFloat(totalAmount),
          discount_amount: parseFloat(discount) || 0,
          final_amount: parseFloat(finalAmount),
          payment_mode: paymentMode,
          is_credit: isCreditEstimate,
          initial_payment: isCreditEstimate ? parseFloat(initialPayment || 0) : 0,
          validity_days: validityDays,
          status: null,
          expiry_date: null,
          notes: null,
          exchange_value: parseFloat(exchangeValue) || 0,
        },
        estimate_items: estimateItems.map((item) => ({
          estimate_item_id: item.estimate_item_id || null,
          product_id: parseInt(item.product_id),
          product_name: item.product_name,
          store_id: parseInt(selectedStore),
          weight: parseFloat(item.weight || 0),
          purity_percentage: parseFloat(item.purity_percentage || 0),
          fine_weight: parseFloat(item.fine_weight || 0),
          rate_per_gram: parseFloat(item.rate_per_gram || 0),
          making_charges: parseFloat(item.making_charges || 0),
          stone_charges: parseFloat(item.stone_charges || 0),
          wastage_percentage: parseFloat(item.wastage_percentage || 0),
          wastage_amount: parseFloat(item.wastage_amount || 0),
          gst_percentage: parseFloat(item.gst_percentage || 0),
          gst_amount: parseFloat(item.gst_amount || 0),
          item_price: parseFloat(item.item_price || 0),
          quantity: parseInt(item.quantity || 1),
          hsn_code: item.hsn_code || '',
        })),
        exchange_products: exchangeProducts.map((item) => ({
          exchange_id: item.exchange_id || null,
          exchange_product_name: item.exchange_product_name,
          category_id: parseInt(item.category_id) || null,
          subcategory_id: parseInt(item.subcategory_id) || null,
          weight: parseFloat(item.weight) || 0,
          value: parseFloat(item.value) || 0,
          store_id: parseInt(selectedStore),
          customer_id: parseInt(selectedCustomer),
        })),
        credit_ledger: isCreditEstimate
          ? {
              total_amount: parseFloat(finalAmount),
              paid_amount: parseFloat(initialPayment || 0),
              due_amount: parseFloat(finalAmount) - parseFloat(initialPayment || 0),
              payment_mode: paymentMode,
              reference_id: estimateId,
              reference_type: 'Estimate',
              customer_id: parseInt(selectedCustomer),
              store_id: parseInt(selectedStore),
              created_by: 1,
              updated_by: 1,
            }
          : null,
        inventory_adjustments: inventoryAdjustments,
        created_by: estimateData?.created_by || parseInt(userId),
        updated_by: parseInt(userId),
      };

      const response = await updateEstimate({ id: estimateId, ...updateData }).unwrap();
      if (response.status === 'success') {
        toast.success('Estimate updated successfully!');
        
        // Refresh the estimates list
        try {
          await refetch();
          toast.success('Estimates list refreshed');
        } catch (error) {
          console.error('Error refreshing estimates:', error);
        }

        const invoiceData = {
          invoice_id: estimateId,
          estimate_id: estimateId,
          date: new Date(estimateDate).toLocaleDateString(),
          customer: {
            name: customerName,
            mobile: customerMobile,
            address: customerAddress,
          },
          items: estimateItems.map((item) => ({
            id: item.id,
            name: item.product_name || 'Unknown Product',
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
          })),
          payment: {
            subtotal: parseFloat(totalAmount),
            discount: parseFloat(discount) || 0,
            exchangeValue: parseFloat(exchangeValue) || 0,
            total: parseFloat(finalAmount),
            mode: paymentMode,
            is_credit: isCreditEstimate,
            initial_payment: parseFloat(initialPayment) || 0,
            balance_due: isCreditEstimate ? parseFloat(finalAmount) - parseFloat(initialPayment || 0) : 0,
          },
          store: {
            name: selectedStoreData?.store_name || 'Jewelry Palace',
            address: selectedStoreData?.address || '456 Jewelry Lane, Gold City, India',
            phone: selectedStoreData?.phone || '+91 1234567890',
            gst: selectedStoreData?.gst || 'GSTIN12345678901',
          },
          exchange_products: exchangeProducts.map((item) => ({
            name: item.exchange_product_name,
            category: categoriesData?.results?.find((c) => c.category_id === parseInt(item.category_id))
              ?.category_name,
            subcategory: subcategoriesData?.results?.find(
              (s) => s.subcategory_id === parseInt(item.subcategory_id)
            )?.subcategory_name,
            weight: parseFloat(item.weight),
            value: parseFloat(item.value),
          })),
        };
        navigate(`/estimate-invoice/${estimateId}`, {
          state: { invoiceData, fromList: false },
        });
      } else {
        toast.error(response.message || 'Failed to update estimate');
      }
    } catch (error) {
      console.error('Error updating estimate:', error);
      toast.error(error.data?.message || error.message || 'An error occurred');
    }
  };

  // Product options for dropdown
  const productOptions = useMemo(() => {
    return products.map((product) => ({
      value: product.product_id.toString(),
      label: product.product_name,
      product_code: product.product_code || '',
      weight: product.weight,
      purity_percentage: product.purity_percentage,
      making_charges: product.making_charges,
      hsn_code: product.hsn_code || '',
      stone_charges: product.stone_charges || '0.00',
      wastage_percentage: product.wastage_percentage || '0.00',
      gst_percentage: product.gst_percentage || '0.00',
    }));
  }, [products]);

  // Render loading, error, or main content
  if (isLoadingEstimate) {
    return <div className="container mx-auto px-4 py-6">Loading estimate data...</div>;
  }

  if (estimateError) {
    return (
      <div className="container mx-auto px-4 py-6">
        <p className="text-red-500">Error loading estimate data: {estimateError.message}</p>
        <button
          className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-md"
          onClick={() => navigate('/estimateslist')}
        >
          Back to Estimates
        </button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Edit Estimate</h1>
        <form onSubmit={handleSubmit}>
          {/* Estimate Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-md shadow-sm p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-700 mb-4">Estimate Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <FormField label="Estimate Number" value={estimateId} disabled readOnly />
              <FormField
                label="Estimate Date"
                type="datetime-local"
                value={estimateDate}
                onChange={(e) => setEstimateDate(e.target.value)}
                max={currentDate}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Location</label>
                <input
                  type="text"
                  className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                  value={selectedStoreData?.store_name || (isLoadingSelectedStore ? 'Loading...' : 'No store selected')}
                  disabled
                  readOnly
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Mobile</label>
                <input
                  type="text"
                  className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                  placeholder="Enter Customer Mobile"
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                  disabled={isSearchingCustomers}
                />
                {isSearchingCustomers && <p className="text-sm text-gray-500 mt-1">Searching...</p>}
                {customerSearchResults.length > 0 && (
                  <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
                    {customerSearchResults.map((customer) => (
                      <div
                        key={customer.customer_id}
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                        onClick={() => {
                          setSelectedCustomer(customer.customer_id);
                          setCustomerMobile(customer.phone);
                          setCustomerName(customer.name);
                          setCustomerAddress(customer.address || '');
                          setCustomerSearchResults([]);
                          setShowAddCustomer(false);
                        }}
                      >
                        {customer.phone} - {customer.name}
                      </div>
                    ))}
                  </div>
                )}
                {showAddCustomer && customerMobile.length >= 2 && (
                  <div className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border border-gray-200">
                    <div
                      className="px-4 py-2 text-blue-600 hover:bg-gray-100 cursor-pointer flex items-center"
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
                    <label htmlFor="credit-estimate" className="text-sm font-medium text-gray-700">
                      Credit Estimate
                    </label>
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
                    <p className="text-sm">{customerAddress}</p>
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
                      onClick={() => removeEstimateItem(index)}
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
                      className="input-field w-full border border-gray-300 rounded-md p-2 product-select"
                      value={item.product_id}
                      onChange={(e) => updateEstimateItem(index, 'product_id', e.target.value)}
                      disabled={isLoadingProducts || isLoadingInventory}
                    >
                      <option value="">Select Product</option>
                      {productOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {(isLoadingProducts || isLoadingInventory) && (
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
                        onChange={(e) => updateEstimateItem(index, 'product_code', e.target.value)}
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
                            const randomProduct = productOptions[Math.floor(Math.random() * productOptions.length)];
                            if (randomProduct) {
                              updateEstimateItem(index, 'product_code', randomProduct.product_code);
                              updateEstimateItem(index, 'product_id', randomProduct.value);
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
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Quantity"
                    type="text"
                    value={item.quantity}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d+$/.test(value)) {
                        updateEstimateItem(index, 'quantity', value);
                      }
                    }}
                    min="1"
                    max={
                      item.product_id
                        ? (estimateData?.EstimateItems?.find((estItem) => estItem.product_id === parseInt(item.product_id))?.quantity || 0) +
                          getProductAvailability(item.product_id)
                        : 1
                    }
                    onKeyPress={(e) => {
                      if (!/^\d$/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onPaste={(e) => {
                      const pastedText = e.clipboardData.getData('text');
                      if (!/^\d+$/.test(pastedText)) {
                        e.preventDefault();
                      }
                    }}
                  />
                  <FormField
                    label="Weight (grams)"
                    type="text"
                    value={item.weight}
                    onChange={(e) => updateEstimateItem(index, 'weight', e.target.value)}
                    placeholder="0"
                  />
                  <FormField
                    label="Purity (%)"
                    type="text"
                    value={item.purity_percentage}
                    onChange={(e) => updateEstimateItem(index, 'purity_percentage', e.target.value)}
                    placeholder="91.6"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Fine Weight"
                    type="text"
                    value={item.fine_weight}
                    readOnly
                    placeholder="0"
                  />
                  <FormField
                    label={`Rate (₹/gram) ${isLoadingRates ? '(Loading...)' : ''}`}
                    type="text"
                    value={item.rate_per_gram}
                    onChange={(e) => updateEstimateItem(index, 'rate_per_gram', e.target.value)}
                    placeholder="0"
                  />
                  <FormField
                    label="Making Charges"
                    type="text"
                    value={item.making_charges}
                    onChange={(e) => updateEstimateItem(index, 'making_charges', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Stone Charges"
                    type="text"
                    value={item.stone_charges}
                    onChange={(e) => updateEstimateItem(index, 'stone_charges', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Wastage (%)"
                    type="text"
                    value={item.wastage_percentage}
                    onChange={(e) => updateEstimateItem(index, 'wastage_percentage', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Wastage Amount"
                    type="text"
                    value={item.wastage_amount}
                    readOnly
                    placeholder="0.00"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="GST (%)"
                    type="text"
                    value={item.gst_percentage}
                    onChange={(e) => updateEstimateItem(index, 'gst_percentage', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="GST Amount"
                    type="text"
                    value={item.gst_amount}
                    readOnly
                    placeholder="0.00"
                  />
                  <FormField
                    label="HSN Code"
                    value={item.hsn_code}
                    onChange={(e) => updateEstimateItem(index, 'hsn_code', e.target.value)}
                    placeholder="Enter HSN Code"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <FormField
                    label="Unit Price (₹)"
                    type="text"
                    value={item.unit_price}
                    readOnly
                    placeholder="0"
                  />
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
              className="flex items-center text-blue-600 hover:text-blue-800 mt-4"
            >
              <FiPlus size={16} className="mr-1" /> Add Another Item
            </button>
          </motion.div>

          {/* Exchange Section */}
          <div className="flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={toggleExchangeSection}
              className="flex items-center text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-md"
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
              {exchangeProducts.map((item) => (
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
                        {categoriesData.results
                          ?.filter((category) => !category.is_deleted)
                          .map((category) => (
                            <option key={category.category_id} value={category.category_id}>
                              {category.category_name}
                            </option>
                          ))}
                      </select>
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
                        {getFilteredSubcategories().map((subcategory) => (
                          <option key={subcategory.subcategory_id} value={subcategory.subcategory_id}>
                            {subcategory.subcategory_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#f5d77f]"
                        placeholder="0"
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
                        placeholder="0"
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
              onClick={() => navigate('/estimateslist')}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
              disabled={isUpdating}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              disabled={isUpdating}
            >
              {isUpdating ? 'Updating...' : 'Update Estimate'}
            </button>
          </div>
        </form>
      </div>
    </ErrorBoundary>
  );
};

export default UpdateEstimatePage;