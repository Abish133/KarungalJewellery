import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';
import { Plus } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import FormField from './SalesFormField';
import PaymentSplit, { sumPayments } from '../../components/ui/PaymentSplit';
import toast from 'react-hot-toast';
import React from 'react';
import {
  useUpdateSaleMutation,
  useGetStoreByIdQuery,
  useSearchCustomersByPhoneMutation,
  useGetSaleByIdQuery,
  useGetInventoriesQuery,
  useGetRatesQuery,
} from '../../store/api/salesApi';
import { priceLine, pickRate } from '../../utils/pricing';
import ApprovalPrompt from '../../components/ApprovalPrompt';
import { useLazyLookupPieceQuery } from '../../store/api/opsApi';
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
          <p>Please check the sale ID in the URL and try again.</p>
          <button
            className="btn btn-danger mt-2"
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = '/sales';
            }}
          >
            Go to Sales
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const UpdateSalePage = () => {
  // Add style for custom focus color
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      input:focus, select:focus, textarea:focus {
        --tw-ring-color: #18181b !important;
        border-color: #18181b !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const navigate = useNavigate();
  const { id } = useParams();
  const [currentDate, setCurrentDate] = useState('');

  // Validate sale ID
  if (!id || isNaN(id)) {
    return (
      <div className="w-full">
        <p className="text-red-500">Invalid sale ID</p>
        <button
          className="btn btn-primary mt-2"
          onClick={() => navigate('/sales')}
        >
          Back to Sales
        </button>
      </div>
    );
  }

  // RTK Query hooks
  const [updateSale, { isLoading: isUpdating }] = useUpdateSaleMutation();
  const { data: saleData, isLoading: isLoadingSale, error: saleError, isFetching } = useGetSaleByIdQuery(id, {
    skip: !id,
  });
  const { data: storeData, isLoading: isLoadingStore } = useGetStoreByIdQuery(saleData?.store_id, {
    skip: !saleData?.store_id,
  });
  const { data: productApiResponse, isLoading: isLoadingProducts } = useGetProductsQuery();
  const [searchCustomers, { isLoading: isSearchingCustomers, error: searchError }] =
    useSearchCustomersByPhoneMutation();
  const { data: categoriesData = { results: [] }, isLoading: isLoadingCategories } = useGetCategoriesQuery();
  const { data: allSubcategoriesData = { results: [] }, isLoading: isLoadingSubcategories } =
    useGetSubcategoriesQuery();
  const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventoriesQuery();
  const { data: ratesData } = useGetRatesQuery();

  // Form states
  const [saleId, setSaleId] = useState('');
  const [saleDate, setSaleDate] = useState('');
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [isCreditSale, setIsCreditSale] = useState(false);
  const [initialPayment, setInitialPayment] = useState('');
  const [splitRows, setSplitRows] = useState([
    { payment_mode: 'Cash', amount: '', reference_no: '' },
    { payment_mode: 'UPI', amount: '', reference_no: '' },
  ]);
  const [isInterstate, setIsInterstate] = useState(false);
  const [exchangeProducts, setExchangeProducts] = useState([]);
  const [showExchangeSection, setShowExchangeSection] = useState(false);
  const [saleItems, setSaleItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [exchangeValue, setExchangeValue] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const payableAmount = Math.round(finalAmount);
  const roundOff = Math.round((payableAmount - finalAmount) * 100) / 100;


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
    if (!saleData) {
      setSaleDate(formattedDate);
    }
  }, [saleData]);

  // Load sale data
  useEffect(() => {
    if (saleData && !isFetching) {
      console.log('Received saleData:', JSON.stringify(saleData, null, 2));
      try {
        // Validate essential fields
        if (!saleData.sale_id) {
          throw new Error('Missing sale_id in saleData');
        }

        setSaleId(saleData.sale_id?.toString() || id);
        setSaleDate(
          saleData.sale_date
            ? new Date(saleData.sale_date).toISOString().substring(0, 16)
            : new Date().toISOString().substring(0, 16)
        );
        setSelectedStore(saleData.store_id?.toString() || '');
        setSelectedCustomer(saleData.customer_id?.toString() || '');
        setPaymentMode(saleData.payment_mode || 'Cash');
        setIsInterstate(!!saleData.is_interstate);
        if (Array.isArray(saleData.Payments) && saleData.Payments.length > 0 && saleData.payment_mode === 'Mixed') {
          setSplitRows(saleData.Payments.map((p) => ({
            payment_mode: p.payment_mode,
            amount: String(p.amount),
            reference_no: p.reference_no || '',
          })));
        }
        setIsCreditSale(saleData.is_credit || false);
        setInitialPayment(saleData.CreditLedgers?.[0]?.paid_amount?.toString() || '0.00');
        setTotalAmount(parseFloat(saleData.total_amount || '0') || 0);
        setDiscount(parseFloat(saleData.discount_amount || '0') || 0);
        const exchangeVal = (Array.isArray(saleData.ExchangeProducts) ? saleData.ExchangeProducts : []).reduce(
          (sum, item) => sum + (parseFloat(item.value || '0') || 0),
          0
        );
        setExchangeValue(exchangeVal);
        setFinalAmount(parseFloat(saleData.final_amount || '0') || 0);
        setShowExchangeSection((saleData.ExchangeProducts || []).length > 0);

        // Map SaleItems
        const mappedSaleItems = (Array.isArray(saleData.SaleItems) ? saleData.SaleItems : []).map((item, index) => {
          const quantity = parseInt(item.quantity || '1') || 1;
          const linePrice = parseFloat(item.item_price || '0') || 0;
          const product = products.find((p) => String(p.product_id) === String(item.product_id));
          // Lines keep the price they were billed at until something on them is changed
          return {
            id: index + 1,
            sale_item_id: item.sale_item_id || undefined,
            product_id: item.product_id?.toString() || '',
            product_code: item.product_code || product?.product_code || '',
            category_id: product?.category_id,
            quantity,
            unit_price: (linePrice / quantity).toFixed(2),
            total_price: linePrice.toFixed(2),
            item_price: linePrice.toFixed(2),
            weight: item.weight?.toString() || '0.00',
            stone_weight: item.stone_weight?.toString() || '0.00',
            net_weight: item.net_weight?.toString() || '0.00',
            purity_percentage: item.purity_percentage?.toString() || '91.6',
            fine_weight: item.fine_weight?.toString() || '0.00',
            rate_per_gram: item.rate_per_gram?.toString() || '0.00',
            rate_basis: item.rate_basis || 'fine',
        piece_id: item.piece_id || null,
        huid: item.huid || undefined,
            value_added: item.value_added?.toString() || '0.00',
            discount_amount: item.discount_amount?.toString() || '0.00',
            hsn_code: item.hsn_code || '',
            stone_charges: item.stone_charges?.toString() || '0.00',
            gst_percentage: item.gst_percentage?.toString() || '3.00',
            gst_amount: item.gst_amount?.toString() || '0.00',
          };
        });
        setSaleItems(mappedSaleItems);
        console.log('Mapped SaleItems:', JSON.stringify(mappedSaleItems, null, 2));

        // Map ExchangeProducts
        const mappedExchangeProducts = (Array.isArray(saleData.ExchangeProducts) ? saleData.ExchangeProducts : []).map(
          (item) => ({
            id: item.exchange_id?.toString() || uuidv4(),
            exchange_id: item.exchange_id || undefined,
            exchange_product_name: item.exchange_product_name || '',
            category_id: item.category_id?.toString() || '',
            subcategory_id: item.subcategory_id?.toString() || '',
            weight: item.weight?.toString() || '0.00',
            value: item.value?.toString() || '0.00',
          })
        );
        setExchangeProducts(mappedExchangeProducts);
        console.log('Mapped ExchangeProducts:', JSON.stringify(mappedExchangeProducts, null, 2));
      } catch (error) {
        console.error('Error processing sale data:', error);
        toast.error('Failed to load sale data');
      }
    }
  }, [saleData, isFetching, id]);

  // Fetch customer details
  useEffect(() => {
    if (saleData?.customer_id && !customerMobile) {
      if (saleData.Customer) {
        // Use the Customer data already included in the saleData response
        setCustomerMobile(saleData.Customer.phone || '');
        setCustomerName(saleData.Customer.name || '');
      } else {
        // Fallback to API call if Customer data is not included
        const fetchCustomer = async () => {
          try {
            const response = await searchCustomers(saleData.customer_id.toString()).unwrap();
            console.log('Customer response:', response);
            if (response.status === 'success' && response.data?.length > 0) {
              const customer = response.data[0];
              setCustomerMobile(customer.phone || '');
              setCustomerName(customer.name || '');
            } else {
              toast.error('Customer not found');
            }
          } catch (error) {
            console.error('Error fetching customer:', error);
            toast.error('Failed to fetch customer details');
          }
        };
        fetchCustomer();
      }
    }
  }, [saleData, searchCustomers, customerMobile]);

  // Customer search
  useEffect(() => {
    const search = async () => {
      if (debouncedCustomerMobile.length >= 2) {
        try {
          // Don't show results if a customer is already selected
          if (selectedCustomer) {
            setCustomerSearchResults([]);
            setShowAddCustomer(false);
            return;
          }
          
          const response = await searchCustomers(debouncedCustomerMobile).unwrap();
          if (response.status === 'success') {
            setCustomerSearchResults(
              response.data.map((customer) => ({
                id: customer.customer_id,
                mobile: customer.phone,
                name: customer.name,
                email: customer.email,
                address: customer.address,
              }))
            );
            setShowAddCustomer(response.data.length === 0);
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
      } else {
        setCustomerSearchResults([]);
        setShowAddCustomer(false);
      }
    };
    search();
  }, [debouncedCustomerMobile, searchCustomers, selectedCustomer]);

  // Extract products and log to check if product_code exists
  const products = productApiResponse?.results || [];
  
  // Add console log to debug product data
  useEffect(() => {
    if (productApiResponse?.results?.length > 0) {
      console.log('Product API Response sample:', productApiResponse.results.slice(0, 2));
    }
  }, [productApiResponse]);

  // Product inventory
  const productInventory = useCallback(() => {
    if (!inventoryData?.data) return {};
    const inventory = {};
    
    console.log('Inventory data format:', inventoryData);
    
    inventoryData.data.forEach((storeInventory) => {
      if (storeInventory.store_id === parseInt(selectedStore)) {
        console.log(`Found inventory for store ${selectedStore}:`, storeInventory);
        storeInventory.inventory_records.forEach((item) => {
          // Use product_id as NUMBER for the key to ensure consistency
          inventory[Number(item.product_id)] = Number(item.available_quantity || 0);
        });
      }
    });
    
    console.log('Processed inventory for selected store:', inventory);
    return inventory;
  }, [inventoryData, selectedStore]);

  // Product options with added console logs
  const productOptions = useMemo(
    () => {
      console.log('Raw products from API:', products.slice(0, 3)); // Show first 3 products
      
      const options = products
        .filter((product) => !product.is_deleted)
        .map((product) => {
          const option = {
            value: product.product_id.toString(),
            label: product.product_name,
            product_code: product.product_code || '',
            weight: product.weight,
            purity_percentage: product.purity_percentage,
            making_charges: product.making_charges,
            hsn_code: product.hsn_code || '',
          };
          return option;
        });
      
      console.log('Mapped product options sample:', options.slice(0, 3)); // Show first 3 options
      return options;
    },
    [products]
  );

  // Add a useEffect for updating product_code
  useEffect(() => {
    if (saleItems.length > 0 && productOptions.length > 0) {
      const updatedItems = saleItems.map(item => {
        if (item.product_id) {
          const matchingProduct = productOptions.find(p => p.value === item.product_id);
          if (matchingProduct && matchingProduct.product_code && !item.product_code) {
            console.log(`Updating product code for item ${item.id} to ${matchingProduct.product_code}`);
            return {
              ...item,
              product_code: matchingProduct.product_code
            };
          }
        }
        return item;
      });
      
      // Only update if there are changes
      const hasChanges = JSON.stringify(updatedItems) !== JSON.stringify(saleItems);
      if (hasChanges) {
        console.log("Updating sale items with product codes");
        setSaleItems(updatedItems);
      }
    }
  }, [saleItems, productOptions]);

  // Select customer
  const selectCustomer = useCallback((customer) => {
    setCustomerMobile(customer.mobile);
    setCustomerName(customer.name);
    setSelectedCustomer(customer.id.toString());
    setCustomerSearchResults([]);
    setShowAddCustomer(false);
  }, []);

  // Handle sale item change
  const handleSaleItemChange = useCallback(
    (id, field, value) => {
      setSaleItems((prevItems) => {
        const updatedItems = prevItems.map((item) => {
          if (item.id !== id) return item;
          const updatedItem = { ...item, [field]: value };

          // If product_id changes, update related fields
          if (field === 'product_id' && String(item.product_id) !== String(value)) {
            updatedItem.piece_id = null;
            updatedItem.huid = '';
          }
          if (field === 'product_id') {
            const fullProduct = products.find((p) => p.product_id.toString() === value);
            if (fullProduct) {
              updatedItem.product_code = fullProduct.product_code || '';
              updatedItem.weight = fullProduct.weight?.toString() || '0.00';
              updatedItem.purity_percentage = fullProduct.purity_percentage?.toString() || '91.6';
              updatedItem.hsn_code = fullProduct.hsn_code || '';
              updatedItem.stone_charges = fullProduct.stone_charges?.toString() || '0.00';
              updatedItem.stone_weight = fullProduct.stone_weight?.toString() || '0.00';
              updatedItem.value_added = fullProduct.value_added?.toString() || '0.00';
              updatedItem.gst_percentage = '3.00';
              updatedItem.category_id = fullProduct.category_id;
              const picked = pickRate(ratesData, fullProduct.category_id, updatedItem.purity_percentage);
              if (picked) {
                updatedItem.rate_per_gram = picked.rate.toFixed(2);
                updatedItem.rate_basis = picked.basis;
              }
            }
          }

          // A different purity may have its own rate
          if (field === 'purity_percentage' && !updatedItem.category_id) {
            updatedItem.category_id = products.find((p) => String(p.product_id) === String(updatedItem.product_id))?.category_id;
          }
          if (field === 'purity_percentage' && updatedItem.category_id) {
            const picked = pickRate(ratesData, updatedItem.category_id, value);
            if (picked) {
              updatedItem.rate_per_gram = picked.rate.toFixed(2);
              updatedItem.rate_basis = picked.basis;
            }
          }

          // Handle quantity changes with inventory validation
          if (field === 'quantity') {
            const quantity = parseInt(value) || 0;
            const productId = parseInt(updatedItem.product_id);
            
            if (productId && inventoryData?.data) {
              // Find inventory for the selected store and product
              const storeInventory = inventoryData.data.find(
                inv => inv.store_id === parseInt(selectedStore)
              );
              
              if (storeInventory) {
                const productInventory = storeInventory.inventory_records.find(
                  record => record.product_id === productId
                );
                
                if (productInventory) {
                  const availableQty = productInventory.available_quantity;
                  // Get the original quantity from the sale item
                  const originalQuantity = parseInt(updatedItem.sale_item_id ? saleData?.SaleItems?.find(item => item.sale_item_id === updatedItem.sale_item_id)?.quantity || 0 : 0);
                  
                  // Calculate the effective available quantity by adding back the original quantity
                  const effectiveAvailableQty = availableQty + originalQuantity;
                  
                  // If trying to set quantity to 0
                  if (quantity === 0) {
                    toast.error('Quantity cannot be zero');
                    updatedItem.quantity = '1';
                  }
                  // If trying to increase quantity when current inventory is 0
                  else if (availableQty === 0 && quantity > originalQuantity) {
                    toast.error('Cannot increase quantity as product is out of stock');
                    updatedItem.quantity = originalQuantity.toString();
                  }
                  // If trying to increase beyond effective available quantity
                  else if (quantity > effectiveAvailableQty) {
                    toast.error(`Quantity exceeds available stock (${effectiveAvailableQty}) for this product`);
                    updatedItem.quantity = effectiveAvailableQty.toString();
                  }
                  // If trying to reduce quantity (allow this even if current inventory is 0)
                  else if (quantity <= originalQuantity) {
                    updatedItem.quantity = quantity.toString();
                  }
                } else {
                  // If no inventory record found, check against original quantity
                  const originalQuantity = parseInt(updatedItem.sale_item_id ? saleData?.SaleItems?.find(item => item.sale_item_id === updatedItem.sale_item_id)?.quantity || 0 : 0);
                  
                  if (quantity === 0) {
                    toast.error('Quantity cannot be zero');
                    updatedItem.quantity = '1';
                  }
                  else if (quantity > originalQuantity) {
                    toast.error('Cannot increase quantity as product is not in stock');
                    updatedItem.quantity = originalQuantity.toString();
                  }
                }
              }
            }
          }

          // Same calculation as the new-sale screen
          return priceLine(updatedItem);
        });

        // Recalculate totals after updating items
        const total = updatedItems.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
        setTotalAmount(total);
        const final = total - (parseFloat(discount) || 0) - exchangeValue;
        setFinalAmount(final > 0 ? final : 0);

        return updatedItems;
      });
    },
    [products, ratesData, inventoryData, selectedStore, discount, exchangeValue, saleData]
  );

  // Add sale item

  // A scanned piece tag (e.g. RING01-003) brings in that one piece: its own weight and HUID
  const [lookupPiece] = useLazyLookupPieceQuery();
  // a bill over the discount / rate limit waits for a manager's approval
  const [approvalAsk, setApprovalAsk] = useState(null);
  const scanPieceTag = async (itemId, code) => {
    const tag = String(code || '').trim();
    if (!tag) return;
    if (products.some((p) => String(p.product_code || '').toLowerCase() === tag.toLowerCase())) return;
    try {
      const piece = await lookupPiece(tag).unwrap();
      if (!piece) return;
      if (piece.status !== 'In Stock' && !saleItems.some((i) => i.id === itemId && String(i.piece_id) === String(piece.piece_id))) {
        toast.error(`${piece.tag_code} is ${piece.status === 'Sold' ? 'already sold' : 'not in stock'}`);
        return;
      }
      if (saleItems.some((i) => i.id !== itemId && String(i.piece_id) === String(piece.piece_id))) {
        toast.error(`${piece.tag_code} is already on this bill`);
        return;
      }
      handleSaleItemChange(itemId, 'product_id', String(piece.product_id));
      handleSaleItemChange(itemId, 'quantity', '1');
      handleSaleItemChange(itemId, 'stone_weight', String(piece.stone_weight ?? '0'));
      handleSaleItemChange(itemId, 'weight', String(piece.gross_weight ?? '0'));
      handleSaleItemChange(itemId, 'huid', piece.huid || '');
      handleSaleItemChange(itemId, 'piece_id', piece.piece_id);
      handleSaleItemChange(itemId, 'product_code', piece.tag_code);
      toast.success(`Piece ${piece.tag_code} added`);
    } catch (err) {
      if (err?.status === 404) toast.error('No product or piece tag with that code');
      else toast.error(err?.data?.message || 'Could not look up the tag');
    }
  };

  const addSaleItem = useCallback(() => {
    const newId = saleItems.length > 0 ? Math.max(...saleItems.map((item) => item.id)) + 1 : 1;
    setSaleItems([
      ...saleItems,
      {
        id: newId,
        product_id: '',
        product_code: '',
        quantity: 1,
        unit_price: '0.00',
        total_price: '0.00',
        weight: '0.00',
        purity_percentage: '91.6',
        fine_weight: '0.00',
        rate_per_gram: '0.00',
        rate_basis: 'fine',
        value_added: '0.00',
        stone_weight: '0.00',
        net_weight: '0.00',
        discount_amount: '0.00',
        item_price: '0.00',
        hsn_code: '',
        stone_charges: '0.00',
        gst_percentage: '3.00',
        gst_amount: '0.00',
      },
    ]);
  }, [saleItems]);

  // Remove sale item
  const removeSaleItem = useCallback(
    (id) => {
      if (saleItems.length <= 1) {
        toast.error('At least one item is required');
        return;
      }
      const updatedItems = saleItems.filter((item) => item.id !== id);
      setSaleItems(updatedItems);
      calculateTotals(updatedItems);
    },
    [saleItems]
  );

  // Calculate final amount
  const calculateFinalAmount = useCallback(
    (total, disc, exchange) => {
      const final = (parseFloat(total || '0') || 0) - (parseFloat(disc || '0') || 0) - (parseFloat(exchange || '0') || 0);
      setFinalAmount(final > 0 ? final : 0);
    },
    []
  );

  // Handle exchange product change
  const handleExchangeProductChange = useCallback(
    (id, field, value) => {
      const updatedProducts = exchangeProducts.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          // If category changes, update the rate and recalculate value
          if (field === 'category_id') {
            updatedItem.subcategory_id = '';
            // Find matching rate for the category
            if (categoriesData?.results && categoriesData.results.length > 0) {
              const matchingCategory = categoriesData.results.find(
                cat => cat.category_id.toString() === value
              );
              if (matchingCategory && matchingCategory.rate_per_gram) {
                updatedItem.rate_per_gram = matchingCategory.rate_per_gram.toString();
                // Recalculate value based on new rate and existing weight
                const weight = parseFloat(updatedItem.weight) || 0;
                const rate = parseFloat(updatedItem.rate_per_gram) || 0;
                updatedItem.value = (weight * rate).toFixed(2);
              }
            }
          }

          // If weight changes, recalculate value
          if (field === 'weight') {
            const weight = parseFloat(value) || 0;
            const rate = parseFloat(updatedItem.rate_per_gram) || 0;
            updatedItem.value = (weight * rate).toFixed(2);
          }

          // If value is directly changed, validate it's a number
          if (field === 'value') {
            updatedItem.value = parseFloat(value) ? value : '0.00';
          }

          return updatedItem;
        }
        return item;
      });

      setExchangeProducts(updatedProducts);
      
      // Calculate total exchange value
      const totalExchangeValue = updatedProducts.reduce(
        (sum, item) => sum + (parseFloat(item.value) || 0),
        0
      );
      setExchangeValue(totalExchangeValue);
      
      // Recalculate final amount
      calculateFinalAmount(totalAmount, discount, totalExchangeValue);
    },
    [exchangeProducts, totalAmount, discount, calculateFinalAmount, categoriesData]
  );

  // Add exchange product
  const addExchangeProduct = useCallback(() => {
    setExchangeProducts([
      ...exchangeProducts,
      {
        id: uuidv4(),
        exchange_product_name: '',
        category_id: '',
        subcategory_id: '',
        weight: '0.00',
        value: '0.00',
      },
    ]);
  }, [exchangeProducts]);

  // Remove exchange product
  const removeExchangeProduct = useCallback(
    (id) => {
      const updatedProducts = exchangeProducts.filter((item) => item.id !== id);
      setExchangeProducts(updatedProducts);
      const totalExchangeValue = updatedProducts.reduce((sum, item) => sum + (parseFloat(item.value || '0') || 0), 0);
      setExchangeValue(totalExchangeValue);
      calculateFinalAmount(totalAmount, discount, totalExchangeValue);
    },
    [exchangeProducts, totalAmount, discount]
  );

  // Toggle exchange section
  const toggleExchangeSection = useCallback(() => {
    setShowExchangeSection((prev) => !prev);
  }, []);

  // Calculate totals
  const calculateTotals = useCallback(
    (items) => {
      const total = items.reduce((sum, item) => {
        const itemTotal = parseFloat(item.total_price || '0') || 0;
        return sum + itemTotal;
      }, 0);
      setTotalAmount(total);
      calculateFinalAmount(total, discount, exchangeValue);
    },
    [discount, exchangeValue]
  );

  // Handle discount change
  const handleDiscountChange = useCallback(
    (value) => {
      // Store the input value as string to allow typing decimals
      setDiscount(value);
      // Only convert to float for calculations
      const disc = parseFloat(value || '0') || 0;
      calculateFinalAmount(totalAmount, disc, exchangeValue);
    },
    [totalAmount, exchangeValue, calculateFinalAmount]
  );

  // Handle cancel
  const handleCancel = useCallback(() => {
    navigate('/sales');
  }, [navigate]);

  // Validate form
  const validateForm = useCallback(() => {
    if (!selectedStore) {
      toast.error('Please select a store');
      return false;
    }
    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return false;
    }
    if (!customerMobile || !customerName) {
      toast.error('Customer mobile and name are required');
      return false;
    }
    if (!saleDate) {
      toast.error('Please select a sale date');
      return false;
    }
    if (!saleItems.some((item) => item.product_id)) {
      toast.error('At least one product is required');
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
    if (isCreditSale && (initialPayment < 0 || initialPayment > payableAmount)) {
      toast.error('Initial payment must be between 0 and final amount');
      return false;
    }
    if (paymentMode === 'Mixed') {
      const paidNow = isCreditSale ? parseFloat(initialPayment) || 0 : payableAmount;
      if (Math.abs(sumPayments(splitRows) - paidNow) > 0.5) {
        toast.error(`Payment split must add up to ₹${paidNow.toFixed(2)}`);
        return false;
      }
    }
    if (showExchangeSection && exchangeProducts.length > 0) {
      if (!exchangeProducts.every((item) => item.exchange_product_name && parseFloat(item.value) > 0)) {
        toast.error('All exchange products must have a name and valid value');
        return false;
      }
    }
    return true;
  }, [
    selectedStore,
    selectedCustomer,
    customerMobile,
    customerName,
    saleDate,
    saleItems,
    totalAmount,
    finalAmount,
    payableAmount,
    paymentMode,
    splitRows,
    isCreditSale,
    initialPayment,
    showExchangeSection,
    exchangeProducts,
  ]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please log in');
      navigate('/login');
      return;
    }

    const formData = {
      sale: {
        sale_id: parseInt(saleId),
        store_id: parseInt(selectedStore),
        customer_id: parseInt(selectedCustomer),
       employee_id: parseInt(userId),
        sale_date: new Date(saleDate).toISOString(),
        total_amount: totalAmount,
        discount_amount: discount,
        final_amount: payableAmount,
        round_off: roundOff,
        is_interstate: isInterstate,
        payment_mode: paymentMode,
        payments: paymentMode === 'Mixed' ? splitRows : undefined,
        initial_payment: isCreditSale ? parseFloat(initialPayment || '0') || 0 : 0,
        is_credit: isCreditSale
      },
      sale_items: saleItems.map((item) => ({
        sale_item_id: item.sale_item_id || undefined,
        product_id: parseInt(item.product_id) || null,
        store_id: parseInt(selectedStore),
        weight: parseFloat(item.weight || '0') || 0,
        hsn_code: item.hsn_code || null,
        purity_percentage: parseFloat(item.purity_percentage || '91.6') || 91.6,
        fine_weight: parseFloat(item.fine_weight || '0') || 0,
        rate_per_gram: parseFloat(item.rate_per_gram || '0') || 0,
        rate_basis: item.rate_basis || 'fine',
        piece_id: item.piece_id || null,
        huid: item.huid || undefined,
        value_added: parseFloat(item.value_added || '0') || 0,
        stone_weight: parseFloat(item.stone_weight || '0') || 0,
        net_weight: parseFloat(item.net_weight || '0') || 0,
        discount_amount: parseFloat(item.discount_amount || '0') || 0,
        item_price: parseFloat(item.item_price || '0') || 0,
        quantity: parseInt(item.quantity || '1') || 1,
        stone_charges: parseFloat(item.stone_charges || '0') || 0,
        gst_percentage: parseFloat(item.gst_percentage || '0') || 0,
        gst_amount: parseFloat(item.gst_amount || '0') || 0,
      })),
      exchange_products: exchangeProducts.map((item) => ({
        exchange_id: item.exchange_id || undefined,
        exchange_product_name: item.exchange_product_name,
        category_id: parseInt(item.category_id) || null,
        subcategory_id: parseInt(item.subcategory_id) || null,
        weight: parseFloat(item.weight || '0') || 0,
        value: parseFloat(item.value || '0') || 0,
        store_id: parseInt(selectedStore),
        customer_id: parseInt(selectedCustomer),
      })),
      credit_ledger: isCreditSale
        ? {
            credit_id: saleData?.CreditLedgers?.[0]?.credit_id,
            store_id: parseInt(selectedStore),
            customer_id: parseInt(selectedCustomer),
            due_amount: finalAmount - (parseFloat(initialPayment || '0') || 0),
            paid_amount: parseFloat(initialPayment || '0') || 0,
            balance_amount: finalAmount - (parseFloat(initialPayment || '0') || 0),
            payment_date: new Date().toISOString().split('T')[0]
          }
        : null,
      created_by: saleData?.created_by || parseInt(userId), // Preserve original created_by, fallback to userId
  updated_by: parseInt(userId),
    };

    try {
      const result = await updateSale({ id, ...formData }).unwrap();
      toast.success('Sale updated successfully!');
      navigate(`/invoice/${id}`);
      // Add a small delay before refreshing the page
    
    } catch (error) {
      if (error?.status === 409 && error?.data?.data?.approval_required) {
        setApprovalAsk({ payload: { kind: 'Sale edit', sale: formData.sale, sale_items: formData.sale_items }, info: error.data.data });
        return;
      }
      console.error('Error updating sale:', error);
      toast.error(error?.data?.message || 'Failed to update sale');
    }
  };

  // Filter subcategories
  const getFilteredSubcategories = useCallback(() => {
    if (!allSubcategoriesData?.results) {
      console.log('No subcategories data available');
      return [];
    }
    
    const filtered = allSubcategoriesData.results.filter(subcategory => !subcategory.is_deleted);
    console.log('Available subcategories:', filtered);
    return filtered;
  }, [allSubcategoriesData]);

  // Render loading for dependencies
  if (isLoadingStore || isLoadingProducts || isLoadingCategories || isLoadingSubcategories || isLoadingInventory) {
    return <div className="w-full">Loading dependencies...</div>;
  }

  // Render loading, error, or main content
  if (isLoadingSale || isFetching) {
    return <div className="w-full">Loading sale data...</div>;
  }

  if (saleError) {
    console.error('Sale query error:', saleError);
    return (
      <div className="w-full">
        <p className="text-red-500">Error: {saleError?.data?.message || 'Failed to load sale data'}</p>
        <button
          className="btn btn-primary mt-2"
          onClick={() => navigate('/sales')}
        >
          Back to Sales
        </button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="w-full">
        <h1 className="page-title-bar">Edit Sale</h1>
        <form onSubmit={handleSubmit}>
          {/* Sale Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card mb-6"
          >
            <h2 className="section-title">Sale Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <FormField label="Invoice ID" value={saleData?.invoice_id || saleId} disabled readOnly />
              <FormField
                label="Sale Date"
                type="datetime-local"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                max={currentDate}
                required
              />
              <div>
                <label className="label">Store Location</label>
                <input
                  type="text"
                  className="input-field"
                  value={storeData?.store_name || 'Loading...'}
                  disabled
                  readOnly
                />
                {isLoadingStore && <p className="text-sm text-gray-500 mt-1">Loading store...</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="label">Customer Mobile</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Enter Customer Mobile"
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                  disabled={isSearchingCustomers}
                />
                {isSearchingCustomers && <p className="text-sm text-gray-500 mt-1">Searching...</p>}
                {searchError && <p className="text-sm text-red-500 mt-1">Failed to search customers</p>}
                {customerSearchResults.length > 0 && (
                  <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-xl shadow-black/10">
                    {customerSearchResults.map((customer) => (
                      <div
                        key={customer.id}
                        className="mx-1 cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-zinc-50"
                        onClick={() => selectCustomer(customer)}
                      >
                        {customer.mobile} - {customer.name}
                      </div>
                    ))}
                  </div>
                )}
                {showAddCustomer && customerMobile.length >= 2 && (
                  <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-xl shadow-black/10">
                    <div
                      className="mx-1 flex cursor-pointer items-center rounded-lg px-3 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-50"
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
                <label className="label">Payment Mode</label>
                <div className="flex items-center space-x-6">
                  <select
                    className="input-field"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Mixed">Mixed (split)</option>
                  </select>
                  <div className="flex items-center ml-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      id="interstate-sale"
                      className="mr-2"
                      checked={isInterstate}
                      onChange={(e) => setIsInterstate(e.target.checked)}
                    />
                    <label htmlFor="interstate-sale" className="text-sm font-medium text-gray-700">Inter-state (IGST)</label>
                  </div>
                  <div className="flex items-center ml-4">
                    <input
                      type="checkbox"
                      id="credit-sale"
                      className="mr-2"
                      checked={isCreditSale}
                      onChange={(e) => setIsCreditSale(e.target.checked)}
                    />
                    <label htmlFor="credit-sale" className="text-sm font-medium text-gray-700">Credit Sale</label>
                  </div>
                </div>
                {paymentMode === 'Mixed' && (
                  <div className="mt-3">
                    <PaymentSplit
                      rows={splitRows}
                      onChange={setSplitRows}
                      amountDue={isCreditSale ? parseFloat(initialPayment) || 0 : payableAmount}
                    />
                  </div>
                )}
              </div>
            </div>
            {selectedCustomer && (
              <div className="mt-4 bg-gray-50 p-4 rounded-md">
                <h3 className="text-md font-medium text-gray-700 mb-2">Customer Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-500">Name</label>
                    <p className="text-sm">{customerName}</p>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-500">Mobile</label>
                    <p className="text-sm">{customerMobile}</p>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-500">Customer ID</label>
                    <p className="text-sm">{selectedCustomer}</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Credit Payment Details */}
          {isCreditSale && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card mb-6"
            >
              <h2 className="section-title">Credit Payment Details</h2>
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
                  value={(finalAmount - (parseFloat(initialPayment || '0') || 0)).toFixed(2)}
                  readOnly
                  placeholder="0.00"
                />
              </div>
            </motion.div>
          )}

          {/* Sale Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card mb-6"
          >
            <h2 className="section-title">Sale Items</h2>
            {saleItems.map((item, index) => (
              <div key={item.id} className="mb-6 border-b pb-6 last:border-0 last:pb-0">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-md font-medium text-gray-700">Product {index + 1}</h3>
                  {saleItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSaleItem(item.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FiX size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Product</label>
                    <select
                      className="input-field"
                      value={item.product_id}
                      onChange={(e) => handleSaleItemChange(item.id, 'product_id', e.target.value)}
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
                    <label className="label">Product Code</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        className="input-field"
                        placeholder="Enter or scan product code"
                        value={item.product_code}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            scanPieceTag(item.id, e.currentTarget.value);
                          }
                        }}
                        onChange={(e) => {
                          const code = e.target.value;
                          handleSaleItemChange(item.id, 'product_code', code);
                          const product = products.find((p) => p.product_code === code);
                          if (product) {
                            console.log('Found product by code:', product);
                            handleSaleItemChange(item.id, 'product_id', product.product_id.toString());
                          }
                        }}
                         style={{
                        border: '1px solid #18181b',
                        boxShadow: '0 0 0 3px rgb(24 24 27 / 0.12)',
                        outline: 'none',
                        backgroundColor: 'white'
                      }}
                      />
                      <button
                        type="button"
                        className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-md"
                        title="Put the cursor in the code box to scan"
                        onClick={(e) => e.currentTarget.parentElement.querySelector('input')?.focus()}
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
                      {/* Debug button to update product code directly */}
                      {item.product_id && !item.product_code && (
                        <button
                          type="button"
                          className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-md"
                          onClick={() => {
                            const matchingProduct = productOptions.find(p => p.value === item.product_id);
                            if (matchingProduct) {
                              // Force direct update of product_code field
                              console.log('Directly updating product code to:', matchingProduct.product_code);
                              setSaleItems(prevItems => 
                                prevItems.map(i => 
                                  i.id === item.id 
                                    ? {...i, product_code: matchingProduct.product_code || ''} 
                                    : i
                                )
                              );
                              toast.success('Product code updated');
                            } else {
                              toast.error('No product code found');
                            }
                          }}
                        >
                          Fix Code
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Quantity"
                    type="text"
                    value={item.quantity}
                    onChange={(e) => handleSaleItemChange(item.id, 'quantity', e.target.value)}
                    min="1"
                  />
                  <FormField
                    label="Weight (grams)"
                    value={item.weight}
                    onChange={(e) => handleSaleItemChange(item.id, 'weight', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Purity (%)"
                    value={item.purity_percentage}
                    onChange={(e) => handleSaleItemChange(item.id, 'purity_percentage', e.target.value)}
                    placeholder="91.6"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Fine Weight"
                    value={item.fine_weight}
                    readOnly
                    placeholder="0.00"
                  />
                  <FormField
                    label={`Rate (₹/gram) ${item.rate_basis === 'purity' ? '· on net wt' : '· on fine wt'}`}
                    value={item.rate_per_gram}
                    onChange={(e) => handleSaleItemChange(item.id, 'rate_per_gram', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Value Added (%)"
                    value={item.value_added}
                    onChange={(e) => handleSaleItemChange(item.id, 'value_added', e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="HSN Code"
                    value={item.hsn_code}
                    onChange={(e) => handleSaleItemChange(item.id, 'hsn_code', e.target.value)}
                    placeholder="Enter HSN Code"
                  />
                  
<FormField
                    label="GST (%)"
                    value={item.gst_percentage}
                    onChange={(e) => handleSaleItemChange(item.id, 'gst_percentage', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="GST Amount (₹)"
                    value={item.gst_amount}
                    readOnly
                    placeholder="0.00"
                  />
                
                 
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    label="Stone Charges (₹)"
                    value={item.stone_charges}
                    onChange={(e) => handleSaleItemChange(item.id, 'stone_charges', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Stone Weight"
                    value={item.stone_weight}
                    onChange={(e) => handleSaleItemChange(item.id, 'stone_weight', e.target.value)}
                    placeholder="0.00"
                  />
                  <FormField
                    label="Discount on this item (₹)"
                    value={item.discount_amount}
                    onChange={(e) => handleSaleItemChange(item.id, 'discount_amount', e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="0.00"
                  />




                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <FormField
                    label="Unit Price (₹)"
                    value={item.unit_price}
                    readOnly
                    placeholder="0.00"
                  />
                   <FormField
                    label="Total Price (₹)"
                    value={item.total_price}
                    readOnly
                    placeholder="0.00"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addSaleItem}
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
              className="btn btn-secondary"
            >
              {showExchangeSection ? 'Hide Exchange Products' : 'Add Exchange Products'}
            </button>
          </div>
          {showExchangeSection && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card mb-6"
            >
              <h2 className="section-title">Exchange Products</h2>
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
                      <label className="label">Item Name</label>
                      <input
                        type="text"
                        className="input-field"
                        value={item.exchange_product_name}
                        onChange={(e) => handleExchangeProductChange(item.id, 'exchange_product_name', e.target.value)}
                        placeholder="Enter item name"
                      />
                    </div>
                    <div>
                      <label className="label">Category</label>
                      <select
                        className="input-field"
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
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="label">Subcategory</label>
                      <select
                        className="input-field"
                        value={item.subcategory_id}
                        onChange={(e) => handleExchangeProductChange(item.id, 'subcategory_id', e.target.value)}
                        disabled={isLoadingSubcategories || !item.category_id}
                      >
                        <option value="">Select Subcategory</option>
                        {getFilteredSubcategories(item.category_id).map((subcategory) => (
                          <option key={subcategory.subcategory_id} value={subcategory.subcategory_id}>
                            {subcategory.subcategory_name}
                          </option>
                        ))}
                      </select>
                      {isLoadingSubcategories && <p className="text-sm text-gray-500 mt-1">Loading subcategories...</p>}
                    </div>
                    <div>
                      <label className="label">Weight (grams)</label>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="0.00"
                        value={item.weight}
                        onChange={(e) => handleExchangeProductChange(item.id, 'weight', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div style={{ display: item.exchange_id ? 'none' : 'block' }}>
                      <label className="label">Rate (₹/gram)</label>
                      <input
                        type="text"
                        className="input-field w-full border border-gray-300 rounded-md p-2 bg-gray-100"
                        value={item.rate_per_gram}
                        readOnly
                        placeholder="0.00"
                      />
                    </div>
                    <div style={{ gridColumn: item.exchange_id ? 'span 2' : 'span 1' }}>
                      <label className="label">Value (₹)</label>
                      <input
                        type="text"
                        className="input-field"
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

          {/* Sale Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card mb-6"
          >
            <div className="flex justify-between">
              <div className={isCreditSale ? 'w-1/2' : 'w-full'}>
                <h2 className="section-title">Sale Summary</h2>
                <div className="mb-4">
                  <label className="label">Total Amount</label>
                  <div className="input-field num bg-zinc-50 text-right">₹{totalAmount.toFixed(2)}</div>
                </div>
                <div className="mb-4">
                  <label className="label">Discount Amount</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="0.00"
                    value={discount}
                    onChange={(e) => handleDiscountChange(e.target.value)}
                  />
                </div>
                <div className="mb-4">
                  <label className="label">Exchange Value</label>
                  <div className="input-field num bg-zinc-50 text-right">₹{exchangeValue.toFixed(2)}</div>
                </div>
                <div className="mb-4">
                  <label className="label">Round Off</label>
                  <div className="input-field num bg-zinc-50 text-right">{roundOff >= 0 ? '+' : '−'}₹{Math.abs(roundOff).toFixed(2)}</div>
                </div>
                <div>
                  <label className="label">Net Payable</label>
                  <div className="input-field num bg-zinc-50 text-right font-semibold text-zinc-900">₹{payableAmount.toFixed(2)}</div>
                </div>
              </div>
              {isCreditSale && (
                <div className="w-1/2 ml-8">
                  <h2 className="section-title">Credit Summary</h2>
                  <div className="mb-4">
                    <label className="label">Total Due</label>
                    <div className="input-field num bg-zinc-50 text-right">₹{payableAmount.toFixed(2)}</div>
                  </div>
                  <div className="mb-4">
                    <label className="label">Initial Payment</label>
                    <div className="input-field num bg-zinc-50 text-right">
                      ₹{(parseFloat(initialPayment || '0') || 0).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <label className="label">Remaining Due</label>
                    <div className="input-field num bg-zinc-50 text-right font-semibold text-zinc-900">
                      ₹{(payableAmount - (parseFloat(initialPayment || '0') || 0)).toFixed(2)}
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
              className="btn btn-secondary"
              disabled={isUpdating}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUpdating}
            >
              {isUpdating ? 'Updating...' : 'Update Sale'}
            </button>
          </div>
        </form>
      </div>
      <ApprovalPrompt ask={approvalAsk} onClose={() => setApprovalAsk(null)} onApproved={() => handleSubmit({ preventDefault() {} })} />
    </ErrorBoundary>
  );
};

export default UpdateSalePage;