import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import FormField from '../../components/ui/FormField';
import { FiCreditCard, FiCalendar, FiHash, FiEdit } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import { useGetCustomersQuery } from '../../store/api/customerApi';
import {
  useGetCustomerCreditLedgersQuery,
  useGetCustomerPaymentHistoryQuery,
  useMakeCustomerPaymentMutation
} from '../../store/api/estimateCreditApi';
import { useSelector } from 'react-redux';

const CustomerEstimateSettlement = () => {
  // Get current user from auth state
  const { user } = useSelector((state) => state.auth);
 
  // States for settlement
  const [customerId, setCustomerId] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [creditHistory, setCreditHistory] = useState([]);
  const [selectedCredit, setSelectedCredit] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentDate, setPaymentDate] = useState(format(new Date(), 'yyyy-MM-dd\'T\'HH:mm'));
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCredits, setFilteredCredits] = useState([]);
  const [settlementNotes, setSettlementNotes] = useState('');
  const [actionType, setActionType] = useState(null);
  const [phoneMatches, setPhoneMatches] = useState([]); // State for phone search suggestions

  // Use the RTK Query hook to fetch customers
  const {
    data: customersData,
    isFetching: isCustomersLoading,
    isError: isCustomersError
  } = useGetCustomersQuery();

  // Fetch credit ledgers for selected customer
  const {
    data: creditLedgers,
    error: creditLedgersError,
    isLoading: creditLedgersLoading,
    refetch: refetchCreditLedgers
  } = useGetCustomerCreditLedgersQuery(customerId, {
    skip: !customerId,
    refetchOnMountOrArgChange: true
  });

  // Fetch payment history for selected credit
  const {
    data: paymentHistoryData,
    error: paymentHistoryError,
    isLoading: paymentHistoryLoading,
    refetch: refetchPaymentHistory
  } = useGetCustomerPaymentHistoryQuery(selectedCredit?.credit_id, {
    skip: !selectedCredit?.credit_id,
    refetchOnMountOrArgChange: true
  });

  // Mutation hook for making payments
  const [makePayment, { isLoading: makePaymentLoading }] = useMakeCustomerPaymentMutation();

  // Extract customers array from the response, handling different API response formats
  const customers = React.useMemo(() => {
    if (!customersData) return [];
   
    // Check if customersData has a 'results' property (paginated response)
    if (customersData.results && Array.isArray(customersData.results)) {
      return customersData.results.filter(customer => !customer.is_deleted);
    }
   
    // Direct array response
    if (Array.isArray(customersData)) {
      return customersData.filter(customer => !customer.is_deleted);
    }
   
    return [];
  }, [customersData]);

  // Handle phone number change
  const handlePhoneChange = (e) => {
    const newPhone = e.target.value;
    // Store previous phone number to detect re-searches
    const prevPhone = phone;
    setPhone(newPhone);
   
    // Clear suggestions if input is empty
    if (!newPhone.trim()) {
      console.log('Phone input cleared - resetting all related state');
      setPhoneMatches([]);
      // Don't directly set these states here - use the clearPhoneSearch function
      clearPhoneSearch();
      return;
    }
   
    // Detect if this is a re-search of the same phone (after clearing)
    if (newPhone === prevPhone && !customerId) {
      console.log('Re-searching with the same phone number - forcing fresh search');
      // Force a new search by briefly clearing the phone and then setting it back
      setTimeout(() => {
        // This will trigger a fresh search with the same number
        forceRefresh(newPhone);
      }, 50);
      return;
    }
   
    // Find matching customers for suggestions
    if (newPhone.length >= 2 && customers.length > 0) {
      const normalizedSearch = newPhone.replace(/[^0-9]/g, '');
      const matches = customers.filter(c => {
        const normalizedCustomerPhone = c.phone ? c.phone.replace(/[^0-9]/g, '') : '';
        const normalizedCustomerMobile = c.mobile ? c.mobile.replace(/[^0-9]/g, '') : '';
        return normalizedCustomerPhone.includes(normalizedSearch) ||
               normalizedCustomerMobile.includes(normalizedSearch);
      }).slice(0, 5); // Limit to 5 suggestions
     
      setPhoneMatches(matches);
    } else {
      setPhoneMatches([]);
    }
  };

  // Force a refresh for the same phone number
  const forceRefresh = (phoneNumber) => {
    // First ensure all state is cleared
    clearPhoneSearch();
   
    // Force cache invalidation for RTK Query - use the dispatch approach
    // This will trigger re-fetching when the customer ID is set again
    setTimeout(() => {
      // Now set the phone number to trigger a fresh search
      setPhone(phoneNumber);
     
      console.log('Forced fresh search with phone number:', phoneNumber);
     
      // Find the customer again
      const normalizedSearch = phoneNumber.replace(/[^0-9]/g, '');
      const customer = customers.find(c => {
        const normalizedCustomerPhone = c.phone ? c.phone.replace(/[^0-9]/g, '') : '';
        const normalizedCustomerMobile = c.mobile ? c.mobile.replace(/[^0-9]/g, '') : '';
        return normalizedCustomerPhone.includes(normalizedSearch) ||
               normalizedCustomerMobile.includes(normalizedSearch);
      });
     
      if (customer) {
        console.log('Re-found customer by phone:', customer.name);
        // Set the customer ID which will trigger a fresh data fetch
        setCustomerId(customer.customer_id.toString());
      }
    }, 100);
  };

  // New function to clear phone search state consistently
  const clearPhoneSearch = () => {
    // Reset state in a consistent order
    setCustomerId('');
    setSelectedCustomer(null);
    setCreditHistory([]);
    setFilteredCredits([]);
    setSelectedCredit(null);
    setPaymentHistory([]);
    setActionType(null);
    setSearchTerm('');
    console.log('Phone search state reset completed');
  };

  // Select a customer from phone suggestions
  const selectCustomerFromSuggestion = (customer) => {
    console.log('Customer selected from suggestion:', customer.name);
    // Clear everything first to ensure fresh state
    clearPhoneSearch();
    setPhoneMatches([]); // Clear suggestions after selection
    setSearchTerm(''); // Clear credit search when customer is selected
   
    // Set customer data
    setPhone(customer.phone || customer.mobile || '');
   
    // Set customer ID last - this triggers the data fetch
    setTimeout(() => {
      setCustomerId(customer.customer_id.toString());
    }, 50);
  };

  // Auto-search customer by phone as user types
  useEffect(() => {
    // Skip if phone is empty
    if (!phone) {
      return;
    }

    // Skip if phone is too short
    if (phone.length < 3) {
      return;
    }

    console.log('Searching for customer by phone:', phone);
   
    // Normalize phone number for comparison (remove non-digits)
    const normalizedSearch = phone.replace(/[^0-9]/g, '');
   
    // Find customer by phone number
    const customer = customers.find(c => {
      const normalizedCustomerPhone = c.phone ? c.phone.replace(/[^0-9]/g, '') : '';
      const normalizedCustomerMobile = c.mobile ? c.mobile.replace(/[^0-9]/g, '') : '';
      return normalizedCustomerPhone.includes(normalizedSearch) ||
             normalizedCustomerMobile.includes(normalizedSearch);
    });

    if (customer) {
      console.log('Customer found by phone:', customer.name);
      // Only update customerId if it's actually changing
      const newCustomerId = customer.customer_id.toString();
      if (newCustomerId !== customerId) {
        // Reset related state before changing customer
        setSelectedCredit(null);
        setPaymentHistory([]);
        setActionType(null);
        setSearchTerm(''); // Clear credit search when customer changes
       
        // Add a slight delay to ensure reset operations complete first
        setTimeout(() => {
          // Update customerId which will trigger the useEffect that loads customer details
          setCustomerId(newCustomerId);
        }, 50);
      }
    } else if (phone.length >= 9) {
      console.log('No customer found for phone number with 9+ digits');
      // For longer phone searches that don't match, clear customer selection
      clearPhoneSearch();
    }
  }, [phone, customers, customerId]);

  // Effect to load customer data when customerId changes
  useEffect(() => {
    if (!customerId) {
      console.log('No customer ID - clearing customer-related state');
      setSelectedCustomer(null);
      setCreditHistory([]);
      setFilteredCredits([]);
      setSelectedCredit(null);
      setPaymentHistory([]);
      setActionType(null);
      setLoading(false);
      return;
    }

    console.log('Loading customer data for ID:', customerId);
    // Find the selected customer from the fetched customers list
    const customer = customers.find(c =>
      c.customer_id === parseInt(customerId) ||
      c.customer_id.toString() === customerId
    );
   
    if (!customer) {
      console.error('Customer not found for ID:', customerId);
      setCustomerId(''); // This will trigger this effect again and clear state
      return;
    }
   
    // Reset all state when customer changes
    setSelectedCredit(null);
    setPaymentHistory([]);
    setActionType(null);
    setPaymentAmount('');
    setPaymentReference('');
    setSettlementNotes('');
   
    // Set the new customer
    setSelectedCustomer(customer);
   
    if (customer && customer.phone) {
      console.log('Setting phone from customer:', customer.phone);
      setPhone(customer.phone);
      setPhoneMatches([]); // Clear phone suggestions
    }
   
    // Manually trigger refetch of credit ledgers
    console.log('Triggering credit ledger refetch for customer ID:', customerId);
    setLoading(true);
    refetchCreditLedgers()
      .then(result => {
        if (!result.data) {
          console.error('Failed to fetch credit ledgers:', result.error);
          toast.error('Failed to load credit data. Please try again.');
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching credit ledgers:', error);
        toast.error('An error occurred while loading credit data.');
        setLoading(false);
      });
  }, [customerId, customers, refetchCreditLedgers]);

  // Update credit history when credit ledgers are loaded
  useEffect(() => {
    if (creditLedgers && Array.isArray(creditLedgers)) {
      console.log('Processing credit ledgers:', creditLedgers);
     
      // If no ledgers, clear credit history
      if (creditLedgers.length === 0) {
        console.log('No credit ledgers found - clearing credit history');
        setCreditHistory([]);
        setFilteredCredits([]);
        setLoading(false);
        return;
      }
     
      // Group ledgers by reference_id to handle related entries
      const ledgersByRef = {};
      creditLedgers.forEach(ledger => {
        const refId = ledger.reference_id;
        if (!ledgersByRef[refId]) {
          ledgersByRef[refId] = [];
        }
        ledgersByRef[refId].push(ledger);
      });
     
      const formattedCreditHistory = [];
     
      // Process each group to calculate accurate totals
      Object.keys(ledgersByRef).forEach(refId => {
        const relatedLedgers = ledgersByRef[refId];
       
        // Find the main credit record (parent - no parent_credit_id)
        const mainLedger = relatedLedgers.find(l => !l.parent_credit_id) || relatedLedgers[0];
       
        if (mainLedger) {
          // Find all child records (additional payments)
          const childLedgers = relatedLedgers.filter(l =>
            l.parent_credit_id === mainLedger.credit_id
          );
         
          // Parse numerical values
          const dueAmount = parseFloat(mainLedger.due_amount) || 0;
          const initialPaidAmount = parseFloat(mainLedger.paid_amount) || 0;
          const reportedBalanceAmount = parseFloat(mainLedger.balance_amount) || 0;
         
          // Calculate additional payments from child records
          const additionalPaidAmount = childLedgers.reduce(
            (sum, ledger) => sum + (parseFloat(ledger.paid_amount) || 0),
            0
          );
         
          // Calculate total paid (initial + additional)
          let totalPaidAmount = initialPaidAmount + additionalPaidAmount;
         
          // For fully paid credits, ensure paid amount equals due amount
          if (reportedBalanceAmount <= 0) {
            totalPaidAmount = dueAmount;
          }
         
          // Recalculate balance based on due amount and total paid
          let calculatedBalanceAmount = Math.max(0, dueAmount - totalPaidAmount);
         
          // For consistency, use the reported balance if it exists
          let finalBalanceAmount;
          if (reportedBalanceAmount <= 0) {
            // If reported as fully paid, trust that
            finalBalanceAmount = 0;
          } else if (Math.abs(reportedBalanceAmount - calculatedBalanceAmount) > 1) {
            // If there's a significant discrepancy, use the reported balance for consistency
            finalBalanceAmount = reportedBalanceAmount;
           
            // Also adjust the paid amount to be consistent with due and balance
            if (dueAmount > 0) {
              totalPaidAmount = dueAmount - reportedBalanceAmount;
            }
          } else {
            // Otherwise use calculated balance
            finalBalanceAmount = calculatedBalanceAmount;
          }
         
          // Determine status based on final balance
          const status = finalBalanceAmount <= 0 ? 'Fully Paid' :
                         totalPaidAmount > 0 ? 'Partially Paid' : 'Pending';
         
          // Get actual estimate data from the Estimate relationship if available
          const estimate = mainLedger.Estimate || {};
          // Use proper values for estimate_id and estimate_number from the Estimate object
          const actualEstimateId = estimate.estimate_id ? `EST-${estimate.estimate_id}` : `EST-${mainLedger.reference_id}`;
          const actualEstimateNumber = estimate.estimate_number || 'N/A';
         
          formattedCreditHistory.push({
            credit_id: mainLedger.credit_id,
            estimate_id: actualEstimateId,
            estimate_number: actualEstimateNumber,
            estimate_date: estimate.estimate_date || mainLedger.created_at,
            due_amount: dueAmount,
            paid_amount: totalPaidAmount,
            balance_amount: finalBalanceAmount,
            payment_date: mainLedger.payment_date || mainLedger.due_date,
            status: status,
            reference_id: mainLedger.reference_id,
            // Store original values for reference
            original_paid_amount: initialPaidAmount,
            original_balance_amount: reportedBalanceAmount,
            // Include child credits for reference
            child_credit_ids: childLedgers.map(c => c.credit_id),
            is_parent: true
          });
        }
      });
     
      console.log('Formatted credit history with corrected paid amounts:', formattedCreditHistory);
     
      setCreditHistory(formattedCreditHistory);
      setFilteredCredits(formattedCreditHistory);
      setLoading(false);
    }
  }, [creditLedgers]);

  // Update payment history when payment history data is loaded
  useEffect(() => {
    if (!selectedCredit) {
      console.log('No credit selected, clearing payment history');
      setPaymentHistory([]);
      return;
    }
 
    if (paymentHistoryData && Array.isArray(paymentHistoryData)) {
      console.log('Raw payment history data:', paymentHistoryData);
     
      // First, calculate the total of subsequent payments
      const subsequentPaymentsTotal = paymentHistoryData.reduce(
        (sum, payment) => sum + parseFloat(payment.amount || 0),
        0
      );
     
      // Check if initial payment exists in the history
      const hasInitialPayment = paymentHistoryData.some(payment => payment.is_initial_payment);
     
      // If there's no initial payment record, we need to create one
      if (!hasInitialPayment) {
        // For records with a calculated paid amount, determine the initial payment
        let initialAmount = 0;
       
        // Check if this is a "Fully Paid" credit (with balance=0)
        if (selectedCredit.status === 'Fully Paid') {
          // For fully paid credits, the initial amount is (due - subsequent payments)
          initialAmount = selectedCredit.due_amount - subsequentPaymentsTotal;
        }
        else {
          // For non-fully paid credits:
          // 1. Use the original paid amount if it exists
          if (selectedCredit.original_paid_amount !== undefined) {
            initialAmount = selectedCredit.original_paid_amount;
          }
          // 2. Otherwise calculate from paid amount - subsequent payments
          else if (selectedCredit.paid_amount > subsequentPaymentsTotal) {
            initialAmount = selectedCredit.paid_amount - subsequentPaymentsTotal;
          }
        }
       
        // Ensure initialAmount is not negative
        initialAmount = Math.max(0, initialAmount);
       
        console.log('Calculated initial amount:', initialAmount);
       
        // Always create the initial payment record, even if amount is 0
        const initialPayment = {
          payment_id: 'initial',
          credit_id: selectedCredit.credit_id,
          amount: initialAmount,
          payment_date: selectedCredit.estimate_date,
          payment_mode: 'Initial Credit',
          reference: selectedCredit.estimate_number || selectedCredit.estimate_id,
          notes: 'Initial payment at time of sale',
          is_initial_payment: true,
          created_by: 'System',
          creator_name: 'System'
        };
       
        console.log('Adding initial payment record to history');
        // Add initial payment at the beginning of the history
        setPaymentHistory([initialPayment, ...paymentHistoryData]);
      } else {
        console.log('Initial payment already exists in history');
        // Initial payment already exists in the history
        setPaymentHistory(paymentHistoryData);
      }
    } else {
      console.log('No payment history data available');
      // No payment history data, but we have a selected credit
      // Create a default payment history with just an initial payment
      if (selectedCredit) {
        const initialPayment = {
          payment_id: 'initial',
          credit_id: selectedCredit.credit_id,
          amount: selectedCredit.original_paid_amount || 0,
          payment_date: selectedCredit.estimate_date,
          payment_mode: 'Initial Credit',
          reference: selectedCredit.estimate_number || selectedCredit.estimate_id,
          notes: 'Initial payment at time of sale',
          is_initial_payment: true,
          created_by: 'System',
          creator_name: 'System'
        };
       
        setPaymentHistory([initialPayment]);
      } else {
        setPaymentHistory([]);
      }
    }
  }, [paymentHistoryData, selectedCredit]);

  // Filter credits based on search term
  useEffect(() => {
    // Make sure we have credit history to filter
    if (!creditHistory || creditHistory.length === 0) {
      console.log('No credit history to filter');
      setFilteredCredits([]);
      return;
    }
   
    if (!searchTerm.trim()) {
      console.log('No search term - showing all credit history:', creditHistory.length, 'items');
      setFilteredCredits(creditHistory);
      return;
    }
 
    // Convert search term to lowercase for case-insensitive matching
    const lowerSearchTerm = searchTerm.toLowerCase();
   
    const filtered = creditHistory.filter(credit =>
      (credit.estimate_id && credit.estimate_id.toLowerCase().includes(lowerSearchTerm)) ||
      (credit.estimate_number && credit.estimate_number.toLowerCase().includes(lowerSearchTerm)) ||
      credit.status.toLowerCase().includes(lowerSearchTerm) ||
      (credit.estimate_date && new Date(credit.estimate_date).toLocaleDateString().includes(lowerSearchTerm))
    );
   
    console.log(`Search term: "${searchTerm}" - filtered ${filtered.length} of ${creditHistory.length} items`);
    setFilteredCredits(filtered);
  }, [searchTerm, creditHistory]);

  // Handle credit selection (used for both "Select" and "View" buttons)
  const handleCreditSelect = (credit, action) => {
    // If trying to select for payment but credit has no balance, switch to view only
    if (action === 'select' && (credit.status === 'Fully Paid' || credit.balance_amount <= 0)) {
      toast.info('This sale is fully paid or has no balance. Showing payment history instead.');
      setSelectedCredit(credit);
      setActionType('view');
      return;
    }
   
    setSelectedCredit(credit);
    setActionType(action); // Set action type ("select" or "view")
   
    // Set default payment amount to balance only for "select" action
    if (action === 'select') {
      // Ensure we're getting a valid number for the balance amount
      const balanceAmount = parseFloat(credit.balance_amount) || 0;
     
      // Make sure we don't set a negative or zero payment amount
      if (balanceAmount > 0) {
        setPaymentAmount(balanceAmount.toString());
      } else {
        // If balance is 0 or negative, set a default minimum payment
        setPaymentAmount('0');
      }
     
      // Set default payment date to today
      setPaymentDate(format(new Date(), 'yyyy-MM-dd\'T\'HH:mm'));
    }
  };

  // Function to refresh all data
  const refreshAllData = async () => {
    try {
      console.log('Refreshing all data for customer ID:', customerId);
      setLoading(true);
      let refreshedData = {};
     
      if (!customerId) {
        console.log('No customer ID - nothing to refresh');
        setLoading(false);
        return null;
      }
     
      // Refresh credit ledgers
      console.log('Refreshing credit ledgers...');
      const refreshedLedgersResult = await refetchCreditLedgers();
     
      if (!refreshedLedgersResult.data) {
        console.error('Failed to refresh credit ledgers:', refreshedLedgersResult.error);
        toast.error('Failed to refresh credit data. Please try again.');
        setLoading(false);
        return null;
      }
     
      console.log('Credit ledgers refreshed successfully:', refreshedLedgersResult.data?.length, 'records');
      refreshedData.creditLedgers = refreshedLedgersResult.data;
     
      // If we have refreshed ledger data, update our local state
      if (refreshedLedgersResult.data && Array.isArray(refreshedLedgersResult.data)) {
        // Group ledgers by reference_id to handle related entries
        const ledgersByRef = {};
        refreshedLedgersResult.data.forEach(ledger => {
          const refId = ledger.reference_id;
          if (!ledgersByRef[refId]) {
            ledgersByRef[refId] = [];
          }
          ledgersByRef[refId].push(ledger);
        });
       
        const formattedCreditHistory = [];
       
        // Process each group to calculate accurate totals
        Object.keys(ledgersByRef).forEach(refId => {
          const relatedLedgers = ledgersByRef[refId];
         
          // Find the main credit record (parent - no parent_credit_id)
          const mainLedger = relatedLedgers.find(l => !l.parent_credit_id) || relatedLedgers[0];
         
          if (mainLedger) {
            // Find all child records (additional payments)
            const childLedgers = relatedLedgers.filter(l =>
              l.parent_credit_id === mainLedger.credit_id
            );
           
            // Parse numerical values
            const dueAmount = parseFloat(mainLedger.due_amount) || 0;
            const initialPaidAmount = parseFloat(mainLedger.paid_amount) || 0;
            const reportedBalanceAmount = parseFloat(mainLedger.balance_amount) || 0;
           
            // Calculate additional payments from child records
            const additionalPaidAmount = childLedgers.reduce(
              (sum, ledger) => sum + (parseFloat(ledger.paid_amount) || 0),
              0
            );
           
            // Calculate total paid (initial + additional)
            let totalPaidAmount = initialPaidAmount + additionalPaidAmount;
           
            // For fully paid credits, ensure paid amount equals due amount
            if (reportedBalanceAmount <= 0) {
              totalPaidAmount = dueAmount;
            }
           
            // Recalculate balance based on due amount and total paid
            let calculatedBalanceAmount = Math.max(0, dueAmount - totalPaidAmount);
           
            // For consistency, use the reported balance if it exists
            let finalBalanceAmount;
            if (reportedBalanceAmount <= 0) {
              // If reported as fully paid, trust that
              finalBalanceAmount = 0;
            } else if (Math.abs(reportedBalanceAmount - calculatedBalanceAmount) > 1) {
              // If there's a significant discrepancy, use the reported balance for consistency
              finalBalanceAmount = reportedBalanceAmount;
             
              // Also adjust the paid amount to be consistent with due and balance
              if (dueAmount > 0) {
                totalPaidAmount = dueAmount - reportedBalanceAmount;
              }
            } else {
              // Otherwise use calculated balance
              finalBalanceAmount = calculatedBalanceAmount;
            }
           
            // Determine status based on final balance
            const status = finalBalanceAmount <= 0 ? 'Fully Paid' :
                          totalPaidAmount > 0 ? 'Partially Paid' : 'Pending';
           
            // Get actual estimate data from the Estimate relationship if available
            const estimate = mainLedger.Estimate || {};
           
            // Use proper values for estimate_id and estimate_number from the Estimate object
            const actualEstimateId = estimate.estimate_id ? `EST-${estimate.estimate_id}` : `EST-${mainLedger.reference_id}`;
            const actualEstimateNumber = estimate.estimate_number || 'N/A';
           
            formattedCreditHistory.push({
              credit_id: mainLedger.credit_id,
              estimate_id: actualEstimateId,
              estimate_number: actualEstimateNumber,
              estimate_date: estimate.estimate_date || mainLedger.created_at,
              due_amount: dueAmount,
              paid_amount: totalPaidAmount,
              balance_amount: finalBalanceAmount,
              payment_date: mainLedger.payment_date || mainLedger.due_date,
              status: status,
              reference_id: mainLedger.reference_id,
              // Store original values for reference
              original_paid_amount: initialPaidAmount,
              original_balance_amount: reportedBalanceAmount,
              // Include child credits for reference
              child_credit_ids: childLedgers.map(c => c.credit_id),
              is_parent: true
            });
          }
        });
       
        // Update our local state with the refreshed data
        setCreditHistory(formattedCreditHistory);
        setFilteredCredits(formattedCreditHistory);
       
        // If we have a selected credit, update it too
        if (selectedCredit) {
          const updatedSelectedCredit = formattedCreditHistory.find(
            credit => credit.credit_id === selectedCredit.credit_id
          );
          if (updatedSelectedCredit) {
            setSelectedCredit(updatedSelectedCredit);
            // If we're in payment mode, update payment amount
            if (actionType === 'select') {
              setPaymentAmount(updatedSelectedCredit.balance_amount.toString());
            }
          }
        }
      }
     
      // If we have a selected credit, refresh its payment history
      if (selectedCredit && selectedCredit.credit_id) {
        console.log('Refreshing payment history for credit ID:', selectedCredit.credit_id);
        const refreshedHistoryResult = await refetchPaymentHistory();
       
        if (!refreshedHistoryResult.data) {
          console.error('Failed to refresh payment history:', refreshedHistoryResult.error);
          // Don't show error toast here since we successfully refreshed credit ledgers
        } else {
          console.log('Payment history refreshed successfully:', refreshedHistoryResult.data?.length, 'records');
          refreshedData.paymentHistory = refreshedHistoryResult.data;
         
          // If we have refreshed history data, update our local state
          if (refreshedHistoryResult.data && Array.isArray(refreshedHistoryResult.data)) {
            // First, calculate the total of subsequent payments
            const subsequentPaymentsTotal = refreshedHistoryResult.data.reduce(
              (sum, payment) => sum + parseFloat(payment.amount || 0),
              0
            );
           
            // Check if initial payment exists in the history
            const hasInitialPayment = refreshedHistoryResult.data.some(
              payment => payment.is_initial_payment
            );
           
            // If there's no initial payment record, we need to create one
            if (!hasInitialPayment) {
              // For records with a calculated paid amount, determine the initial payment
              let initialAmount = 0;
             
              // Check if this is a "Fully Paid" credit (with balance=0)
              if (selectedCredit.status === 'Fully Paid') {
                // For fully paid credits, the initial amount is (due - subsequent payments)
                initialAmount = selectedCredit.due_amount - subsequentPaymentsTotal;
              }
              else {
                // For non-fully paid credits:
                // 1. Use the original paid amount if it exists
                if (selectedCredit.original_paid_amount !== undefined) {
                  initialAmount = selectedCredit.original_paid_amount;
                }
                // 2. Otherwise calculate from paid amount - subsequent payments
                else if (selectedCredit.paid_amount > subsequentPaymentsTotal) {
                  initialAmount = selectedCredit.paid_amount - subsequentPaymentsTotal;
                }
              }
             
              // Ensure initialAmount is not negative
              initialAmount = Math.max(0, initialAmount);
             
              // Always create the initial payment record, even if amount is 0
              const initialPayment = {
                payment_id: 'initial',
                credit_id: selectedCredit.credit_id,
                amount: initialAmount,
                payment_date: selectedCredit.estimate_date,
                payment_mode: 'Initial Credit',
                reference: selectedCredit.estimate_number || selectedCredit.estimate_id,
                notes: 'Initial payment at time of sale',
                is_initial_payment: true,
                created_by: 'System',
                creator_name: 'System'
              };
             
              // Add initial payment at the beginning of the history
              setPaymentHistory([initialPayment, ...refreshedHistoryResult.data]);
            } else {
              // Initial payment already exists in the history
              setPaymentHistory(refreshedHistoryResult.data);
            }
          }
        }
      }
     
      toast.success('Data refreshed successfully');
      setLoading(false);
      return refreshedData;
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh data. Please try again.');
      setLoading(false);
      return null;
    }
  };

  // Handle payment submission
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();

    // Convert payment amount to number for validation
    const numericAmount = parseFloat(paymentAmount);

    if (!selectedCredit || !numericAmount || numericAmount <= 0) {
      toast.error('Please select a valid credit and enter payment amount');
      return;
    }

    if (numericAmount > selectedCredit.balance_amount) {
      toast.error('Payment amount cannot exceed balance amount');
      return;
    }

    setLoading(true);
   
    // Show processing toast
    const processingToast = toast.loading('Processing payment...');

    try {
      // Prepare payment data - ensure amount is converted to number
      const paymentData = {
        payment_amount: numericAmount,
        payment_mode: paymentMode,
        payment_date: paymentDate,
        payment_reference: paymentReference,
        notes: settlementNotes,
        updated_by: user?.id // Use logged in user ID
      };

      // Call the API to record payment
      const result = await makePayment({
        creditId: selectedCredit.credit_id,
        paymentData
      }).unwrap();
     
      // Handle success
      if (result && result.status === 'success') {
        // Update the toast
        toast.update(processingToast, {
          render: 'Payment recorded successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 3000
        });
       
        // First, locally update the selected credit to show immediate feedback
        const newPaidAmount = selectedCredit.paid_amount + numericAmount;
        const newBalanceAmount = selectedCredit.balance_amount - numericAmount;
        const newStatus = newBalanceAmount <= 0 ? 'Fully Paid' : 'Partially Paid';
       
        const updatedCredit = {
          ...selectedCredit,
          paid_amount: newPaidAmount,
          balance_amount: newBalanceAmount,
          status: newStatus
        };
       
        setSelectedCredit(updatedCredit);
       
        // Update the credit in the credit history array
        const updatedCreditHistory = creditHistory.map(credit =>
          credit.credit_id === selectedCredit.credit_id ? updatedCredit : credit
        );
       
        setCreditHistory(updatedCreditHistory);
        setFilteredCredits(updatedCreditHistory);
       
        // Add the new payment to the payment history array for immediate display
        const newPayment = {
          payment_id: 'temp-' + Date.now(), // Temporary ID until refresh
          credit_id: selectedCredit.credit_id,
          amount: numericAmount,
          payment_date: paymentDate,
          payment_mode: paymentMode,
          reference: paymentReference,
          notes: settlementNotes,
          is_initial_payment: false
        };
       
        // Update payment history with new payment
        setPaymentHistory(prevHistory => [...prevHistory, newPayment]);
       
        // Immediate refresh of payment history
        const historyResult = await refetchPaymentHistory();
       
        if (historyResult?.data) {
          setPaymentHistory(historyResult.data);
        }
       
        // Queue a background refresh of all data for completeness
        setTimeout(() => {
          refreshAllData();
        }, 500);
       
        // If credit is now fully paid, switch to view mode
        if (newStatus === 'Fully Paid') {
          setActionType('view');
          toast.info('Credit fully paid! Showing payment history.');
        } else {
          // Reset form fields but keep the selected credit
          setPaymentAmount('');
          setPaymentReference('');
          setSettlementNotes('');
        }
      } else {
        // Update the toast for error
        toast.update(processingToast, {
          render: result?.message || 'Error recording payment. Please try again.',
          type: 'error',
          isLoading: false,
          autoClose: 3000
        });
      }
    } catch (error) {
      console.error('Error recording payment:', error);
      toast.error(error.message || 'Error recording payment. Please try again.');
      setLoading(false);
    }
  };

  // Helper functions to get totals from payment history
  const getTotalPaidFromHistory = () => {
    if (!paymentHistory || paymentHistory.length === 0) return 0;
   
    // Get total from payment history
    const historyTotal = paymentHistory.reduce(
      (sum, payment) => sum + parseFloat(payment.amount || 0), 0
    );
   
    return historyTotal;
  };

  // Helper function to determine if a credit is fully paid based on payment history
  const isFullyPaidFromHistory = () => {
    if (!selectedCredit) return false;
   
    const dueAmount = parseFloat(selectedCredit.due_amount) || 0;
    const totalPaid = getTotalPaidFromHistory();
   
    // Credit is fully paid if total paid >= due amount or if balance is 0
    return totalPaid >= dueAmount || parseFloat(selectedCredit.balance_amount) <= 0;
  };

  // Helper function to get remaining balance for payment history section
  const getRemainingBalanceFromHistory = () => {
    if (!selectedCredit) return 0;
   
    // If credit is fully paid, balance is 0
    if (isFullyPaidFromHistory()) {
      return 0;
    }
   
    const dueAmount = parseFloat(selectedCredit.due_amount) || 0;
    const totalPaid = getTotalPaidFromHistory();
   
    return Math.max(0, dueAmount - totalPaid);
  };

  // Helper function to get status based on payment history
  const getStatusFromHistory = () => {
    if (!selectedCredit) return 'Unknown';
   
    if (isFullyPaidFromHistory()) {
      return 'Fully Paid';
    }
   
    const totalPaid = getTotalPaidFromHistory();
   
    if (totalPaid > 0) {
      return 'Partially Paid';
    }
   
    return 'Pending';
  };

  // Clear customer selection - fully reset all state
  const clearSelection = () => {
    console.log('Full reset of all customer selection state');
    setPhone('');
    setCustomerId('');
    setSelectedCustomer(null);
    setCreditHistory([]);
    setFilteredCredits([]);
    setSelectedCredit(null);
    setPaymentHistory([]);
    setActionType(null);
    setSearchTerm('');
    setPhoneMatches([]);
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Customer Credit Settlement</h1>
     
      {/* Toast Container */}
      <ToastContainer />

      {/* Customer Credit Summary Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Customer Credit Summary</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-4 bg-purple-50 rounded-md">
            <p className="text-sm text-gray-600">Total Outstanding</p>
            <p className="text-2xl font-bold text-purple-600">
              {creditLedgersLoading ? (
                <span className="text-sm text-gray-500">Loading...</span>
              ) : (
                `₹${selectedCustomer && creditHistory.length > 0
                ? creditHistory
                    .reduce((sum, credit) => sum + credit.balance_amount, 0)
                    .toLocaleString('en-IN')
                  : '0'}`
              )}
            </p>
          </div>

          <div className="p-4 bg-green-50 rounded-md">
            <p className="text-sm text-gray-600">Fully Paid</p>
            <p className="text-2xl font-bold text-green-600">
              {creditLedgersLoading ? (
                <span className="text-sm text-gray-500">Loading...</span>
              ) : (
                selectedCustomer && creditHistory.length > 0
                ? creditHistory.filter(credit => credit.status === 'Fully Paid').length
                  : 0
              )}
            </p>
          </div>

          <div className="p-4 bg-yellow-50 rounded-md">
            <p className="text-sm text-gray-600">Pending Credits</p>
            <p className="text-2xl font-bold text-yellow-600">
              {creditLedgersLoading ? (
                <span className="text-sm text-gray-500">Loading...</span>
              ) : (
                selectedCustomer && creditHistory.length > 0
                ? creditHistory.filter(credit => credit.status !== 'Fully Paid').length
                : 0
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Selection Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Select Customer</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer
            </label>
            <select
              value={customerId}
              onChange={(e) => {
                const newCustomerId = e.target.value;
                console.log('Customer selected from dropdown, ID:', newCustomerId);
               
                // If clearing selection
                if (!newCustomerId) {
                  clearSelection();
                  return;
                }
               
                // Reset all state when customer changes
                setSelectedCredit(null);
                setPaymentHistory([]);
                setActionType(null);
                setPaymentAmount('');
                setPaymentReference('');
                setSettlementNotes('');
                setSearchTerm(''); // Clear search term when customer changes
               
                // Set the new customer ID
                setCustomerId(newCustomerId);
               
                // Update phone search when selecting customer from dropdown
                if (newCustomerId) {
                  const selectedCustomer = customers.find(c => c.customer_id.toString() === newCustomerId);
                  if (selectedCustomer) {
                    console.log('Updating phone with selected customer phone:', selectedCustomer.phone || selectedCustomer.mobile);
                    setPhone(selectedCustomer.phone || selectedCustomer.mobile || '');
                  }
                }
              }}
              className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
              disabled={isCustomersLoading}
            >
              <option value="">Select Customer</option>
              {isCustomersLoading ? (
                <option disabled>Loading customers...</option>
              ) : isCustomersError ? (
                <option disabled>Error loading customers</option>
              ) : customers && customers.length > 0 ? (
                customers.map(customer => (
                  <option key={customer.customer_id} value={customer.customer_id}>
                    {customer.name}
                  </option>
                ))
              ) : (
                <option disabled>No customers available</option>
              )}
            </select>
          </div>
         
          <div>
            <FormField
              label="Phone"
              name="Phone"
              type="tel"
              value={phone}
              onChange={handlePhoneChange}
              placeholder="Enter Mobile (e.g., 123-456-7890)"
            />
            {/* Phone suggestions dropdown */}
            {phoneMatches.length > 0 && (
              <div className="relative z-10">
                <ul className="absolute w-full mt-1 bg-white shadow-lg max-h-56 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                  {phoneMatches.map((customer) => (
                    <li
                      key={customer.customer_id}
                      className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-gray-100"
                      onClick={() => selectCustomerFromSuggestion(customer)}
                    >
                      <div className="flex items-center">
                        <span className="font-medium block truncate">{customer.name}</span>
                      </div>
                      <div className="text-xs text-gray-500 ml-2">
                        {customer.phone || customer.mobile}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
         
          <div className="flex items-end">
            <button
              type="button"
              onClick={clearSelection}
              className="btn btn-secondary"
              disabled={isCustomersLoading || !customerId}
            >
              Clear Selection
            </button>
          </div>
        </div>

        {/* Customer Details (if selected) */}
        {selectedCustomer && (
          <div className="mt-6 p-4 bg-gray-50 rounded-md">
            <h3 className="text-md font-medium mb-2">Customer Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-500">Phone</label>
                <p className="text-sm">{selectedCustomer.phone || selectedCustomer.mobile || phone}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500">Email</label>
                <p className="text-sm">{selectedCustomer.email || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500">Address</label>
                <p className="text-sm">{selectedCustomer.address || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Credit History Section */}
      {selectedCustomer && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Credit History</h2>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search credits..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="p-2 pl-8 border border-gray-300 rounded-md w-64 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                <svg
                  className="w-4 h-4 absolute left-2.5 top-3 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                    title="Clear search"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                )}
              </div>

              <button
                onClick={refreshAllData}
                className="p-2 text-purple-600 hover:text-purple-800 flex items-center"
                title="Refresh data"
              >
                <svg
                  className={`w-5 h-5 ${creditLedgersLoading ? 'animate-spin' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span className="ml-1 text-sm">Refresh</span>
              </button>
            </div>
          </div>

          {searchTerm && creditHistory.length > 0 && filteredCredits.length === 0 && (
            <div className="text-sm text-amber-600 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
              No matches for search "{searchTerm}" -
              <button
                onClick={() => setSearchTerm('')}
                className="ml-1 underline text-blue-600 hover:text-blue-800"
              >
                clear search
              </button>
            </div>
          )}

          {loading || creditLedgersLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
            </div>
          ) : filteredCredits.length === 0 ? (
            <div className="bg-gray-50 py-12 text-center rounded-md">
              <p className="text-gray-500 font-medium">No credit records found</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your search or select a different customer</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 shadow-sm border border-gray-200 rounded-md">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        <div className="flex items-center">
                          Estimate ID
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        <div className="flex items-center">
                          Estimate Number
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        <div className="flex items-center">
                          Estimate Date
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        Due Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        Paid Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        <div className="flex items-center">
                          Balance
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        <div className="flex items-center">
                          Status
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                        Payment History
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredCredits.map((credit) => (
                      <tr
                        key={credit.credit_id}
                        className={`${selectedCredit && selectedCredit.credit_id === credit.credit_id ? 'bg-blue-50' : ''} hover:bg-gray-50 transition-colors duration-150`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">{credit.estimate_id}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">{credit.estimate_number || 'N/A'}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-500">
                            {credit.estimate_date ? new Date(credit.estimate_date).toLocaleDateString() : 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ₹{credit.due_amount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ₹{credit.paid_amount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">₹{credit.balance_amount.toLocaleString('en-IN')}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${credit.status === 'Fully Paid' ? 'bg-green-100 text-green-800' :
                              credit.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'}`}
                          >
                            <svg className={`mr-1.5 h-2 w-2 ${credit.status === 'Fully Paid' ? 'text-green-400' :
                              credit.status === 'Partially Paid' ? 'text-yellow-400' :
                                'text-red-400'
                              }`} fill="currentColor" viewBox="0 0 8 8">
                              <circle cx="4" cy="4" r="3" />
                            </svg>
                            {credit.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleCreditSelect(credit, 'view')}
                            className="text-green-600 hover:text-green-900 inline-flex items-center"
                            title="View payment history"
                          >
                            <svg className="mr-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2V5m-6 0a2 2 0 002-2V5" />
                            </svg>
                            View
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleCreditSelect(credit, 'select')}
                            disabled={credit.balance_amount <= 0}
                            className={`${credit.balance_amount <= 0 ? 'opacity-50 cursor-not-allowed text-gray-400' : 'text-purple-600 hover:text-purple-900'} inline-flex items-center`}
                            title={credit.balance_amount <= 0 ? 'No balance to settle' : 'Make payment against this credit'}
                          >
                            <FaRupeeSign className="mr-1 h-4 w-4" />
                            {selectedCredit && selectedCredit.credit_id === credit.credit_id && actionType === 'select' ? 'Selected' : 'Settle'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>


              {/* Pagination */}
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between mt-4">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredCredits.length}</span> of{' '}
                    <span className="font-medium">{filteredCredits.length}</span> results
                  </p>
                </div>
              </div>

            </>
          )}
        </div>
      )}

      {/* Payment Details Section (only show if a credit is selected for payment) */}
      {selectedCredit && actionType === 'select' && selectedCredit.balance_amount > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Make Payment</h2>

          <div className="p-4 mb-6 bg-blue-50 rounded-md">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Estimate ID</p>
                <p className="font-medium">{selectedCredit.estimate_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Estimate Number</p>
                <p className="font-medium">{selectedCredit.estimate_number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Outstanding Balance</p>
                <p className="font-medium text-lg text-blue-600">₹{selectedCredit.balance_amount.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <form onSubmit={handlePaymentSubmit} className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FormField
                  label="Payment Amount (₹)"
                  icon={<FaRupeeSign className="text-gray-400" />}
                  name="paymentAmount"
                  type="text"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div>
                <FormField
                  label="Payment Mode"
                  icon={<FiCreditCard className="text-gray-400" />}
                  name="paymentMode"
                  type="select"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  required
                  options={[
                    { value: 'Cash', label: 'Cash' },
                    { value: 'Bank Transfer', label: 'Bank Transfer' },
                    { value: 'UPI', label: 'UPI' },
                    { value: 'Card', label: 'Card' },
                    { value: 'Cheque', label: 'Cheque' },
                    { value: 'Mixed', label: 'Mixed' }
                  ]}
                />
              </div>

              <div>
                <FormField
                  label="Payment Date"
                  icon={<FiCalendar className="text-gray-400" />}
                  name="paymentDate"
                  type="datetime-local"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <FormField
                  label="Reference Number"
                  icon={<FiHash className="text-gray-400" />}
                  name="paymentReference"
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Transaction ID, Cheque no. etc."
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <FormField
                  label="Payment Notes"
                  icon={<FiEdit className="h-5 w-5 text-gray-400" />}
                  name="settlementNotes"
                  type="textarea"
                  value={settlementNotes}
                  onChange={(e) => setSettlementNotes(e.target.value)}
                  placeholder="Add any notes regarding this payment"
                  rows={3}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setActionType(null);
                  setSelectedCredit(null);
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-150 flex items-center"
                disabled={loading || makePaymentLoading || !paymentAmount || parseFloat(paymentAmount) <= 0 || parseFloat(paymentAmount) > selectedCredit.balance_amount}
              >
                {loading || makePaymentLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <FaRupeeSign className="mr-2 h-5 w-5" />
                    Record Payment
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedCredit && (actionType === 'view' || paymentHistory.length > 0) && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Payment History</h2>
           
            <button
              onClick={refreshAllData}
              className="p-2 text-purple-600 hover:text-purple-800 flex items-center"
              title="Refresh payment history"
              disabled={paymentHistoryLoading}
            >
              <svg
                className={`w-5 h-5 ${paymentHistoryLoading ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span className="ml-1 text-sm">Refresh</span>
            </button>
          </div>
         
          <div className="bg-blue-50 p-4 rounded-md mb-6">
            <h3 className="text-md font-semibold mb-2">Credit Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div>
                <p className="text-sm text-gray-600">Sales ID</p>
                <p className="text-md font-medium">{selectedCredit.estimate_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Estimate Number</p>
                <p className="text-md font-medium">{selectedCredit.estimate_number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-md font-medium">₹{selectedCredit.due_amount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className={`text-md font-medium ${
                  getStatusFromHistory() === 'Fully Paid' ? 'text-green-600' :
                  getStatusFromHistory() === 'Partially Paid' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {getStatusFromHistory()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Paid Amount</p>
                <p className="text-md font-medium text-green-600">₹{getTotalPaidFromHistory().toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Balance</p>
                <p className="text-md font-medium text-yellow-600">₹{getRemainingBalanceFromHistory().toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Sale Date</p>
                <p className="text-md font-medium">
                  {selectedCredit.estimate_date ? new Date(selectedCredit.estimate_date).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div>
            {paymentHistoryLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 shadow-sm border border-gray-200 rounded-md">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Mode</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created By</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paymentHistory.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                          No payment records found
                        </td>
                      </tr>
                    ) : (
                      paymentHistory.map((payment, index) => (
                        <tr
                          key={payment.payment_id || index}
                          className={`${payment.is_initial_payment ? 'bg-blue-50' : 'hover:bg-gray-50'} transition-colors duration-150`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payment.payment_date ? new Date(payment.payment_date).toLocaleString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <span className={payment.is_initial_payment ? 'text-blue-700' : 'text-green-600'}>
                              ₹{parseFloat(payment.amount).toLocaleString('en-IN')}
                              {payment.is_initial_payment && <span className="text-xs ml-1">(Initial)</span>}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payment.payment_mode}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payment.reference || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payment.notes || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payment.created_by_name || payment.creator_name || payment.created_by || 'System'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                    <tr>
                      <td className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</td>
                      <td className="px-6 py-3 text-left text-xs font-medium text-gray-900">
                        {/* <span className="text-blue-600">Initial: ₹{selectedCredit.due_amount.toLocaleString('en-IN')}</span>
                        <br /> */}
                        <span className="text-green-600">Paid: ₹{getTotalPaidFromHistory().toLocaleString('en-IN')}</span>
                        <br />
                        <span className="text-red-600">Balance: ₹{getRemainingBalanceFromHistory().toLocaleString('en-IN')}</span>
                      </td>
                      <td colSpan="4"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
           
            {/* Action buttons under payment history */}
            {actionType === 'view' && getRemainingBalanceFromHistory() > 0 && (
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setActionType(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors duration-150 flex items-center"
                >
                  <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back
                </button>
                <button
                  onClick={() => setActionType('select')}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-150 flex items-center"
                >
                  <FaRupeeSign className="mr-2 h-5 w-5" />
                  Make Payment
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4 mt-6">
        <button
          type="button"
          onClick={clearSelection}
          className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors duration-150"
        >
          Clear Form
        </button>
       
        <button
          type="button"
          onClick={() => {
            // Clear all state before navigating to prevent state persistence issues
            clearSelection();
            window.location.href = '/sale-list';
          }}
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-150"
        >
          Back to Sales
        </button>
      </div>

    </div>

  );
};

export default CustomerEstimateSettlement;