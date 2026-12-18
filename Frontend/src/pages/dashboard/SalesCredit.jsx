import { toast } from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

// Mock database
const mockDatabase = {
  customers: [
    { customer_id: 1, name: "Acme Industries", phone: "555-1234", email: "contact@acme.com", address: "123 Main St, Business District" },
    { customer_id: 2, name: "Global Enterprises", phone: "555-5678", email: "info@global.com", address: "456 Commerce Ave, Downtown" },
    { customer_id: 3, name: "Tech Solutions", phone: "555-9012", email: "help@techsolutions.com", address: "789 Innovation Blvd, Tech Park" },
    { customer_id: 4, name: "SoftServe Inc", phone: "91-3456", email: "contact@softserve.com", address: "321 Developer Lane, Code Valley" },
    { customer_id: 5, name: "QuickBiz LLC", phone: "91-7890", email: "info@quickbiz.com", address: "567 Fast Track, Speed City" },
    { customer_id: 6, name: "Pinnacle Corp", phone: "91-2468", email: "hello@pinnacle.com", address: "890 Summit Road, Peak Town" }
  ],
  sales: [
    { sale_id: 1001, customer_id: 1, sale_date: "2025-03-15T10:30:00" },
    { sale_id: 1002, customer_id: 1, sale_date: "2025-03-28T14:15:00" },
    { sale_id: 1003, customer_id: 2, sale_date: "2025-03-20T11:45:00" },
    { sale_id: 1004, customer_id: 3, sale_date: "2025-04-05T09:30:00" },
    { sale_id: 1005, customer_id: 2, sale_date: "2025-04-10T16:00:00" }
  ],
  credit_ledger: [
    { credit_id: 101, customer_id: 1, reference_id: 1001, reference_type: "Sale", due_amount: 25000, paid_amount: 15000, balance_amount: 10000, payment_date: "2025-04-15T00:00:00", is_deleted: false },
    { credit_id: 102, customer_id: 1, reference_id: 1002, reference_type: "Sale", due_amount: 18000, paid_amount: 0, balance_amount: 18000, payment_date: "2025-04-28T00:00:00", is_deleted: false },
    { credit_id: 103, customer_id: 2, reference_id: 1003, reference_type: "Sale", due_amount: 35000, paid_amount: 35000, balance_amount: 0, payment_date: "2025-04-20T00:00:00", is_deleted: false },
    { credit_id: 104, customer_id: 3, reference_id: 1004, reference_type: "Sale", due_amount: 42000, paid_amount: 20000, balance_amount: 22000, payment_date: "2025-05-05T00:00:00", is_deleted: false },
    { credit_id: 105, customer_id: 2, reference_id: 1005, reference_type: "Sale", due_amount: 15000, paid_amount: 5000, balance_amount: 10000, payment_date: "2025-05-10T00:00:00", is_deleted: false }
  ],
  sales_payment_history: [
    { payment_id: 201, credit_id: 101, payment_date: "2025-03-20T12:30:00", amount: 15000, payment_mode: "Bank Transfer", reference: "BANK123456", created_by: "John Doe" },
    { payment_id: 202, credit_id: 103, payment_date: "2025-03-25T10:15:00", amount: 20000, payment_mode: "Cheque", reference: "CHQ000123", created_by: "Jane Smith" },
    { payment_id: 203, credit_id: 103, payment_date: "2025-04-05T14:45:00", amount: 15000, payment_mode: "UPI", reference: "UPI/12345678", created_by: "John Doe" },
    { payment_id: 204, credit_id: 104, payment_date: "2025-04-10T11:20:00", amount: 20000, payment_mode: "Cash", reference: "", created_by: "Jane Smith" },
    { payment_id: 205, credit_id: 105, payment_date: "2025-04-15T09:30:00", amount: 5000, payment_mode: "UPI", reference: "UPI/87654321", created_by: "John Doe" }
  ]
};

// Mock API functions
const mockApi = {
  recordSalesPayment: (creditId, paymentData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // In a real application, this would make an API call to save the payment
        console.log("Payment recorded for credit ID:", creditId, paymentData);
        resolve({ success: true });
      }, 800);
    });
  }
};

const SalesCreditSettlementPage = () => {
  const [customerId, setCustomerId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneSearchResults, setPhoneSearchResults] = useState([]);
  const [showPhoneSearchResults, setShowPhoneSearchResults] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [creditHistory, setCreditHistory] = useState([]);
  const [selectedCredit, setSelectedCredit] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentDate, setPaymentDate] = useState(format(new Date(), 'yyyy-MM-dd\'T\'HH:mm'));
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCredits, setFilteredCredits] = useState([]);
  const [settlementNotes, setSettlementNotes] = useState('');
  const [customerExists, setCustomerExists] = useState(true);

  useEffect(() => {
    if (customerId) {
      setLoading(true);
      const customer = mockDatabase.customers.find(c => c.customer_id === parseInt(customerId));
      setSelectedCustomer(customer);
      
      if (customer) {
        setPhoneNumber(customer.phone);
        setCustomerExists(true);
      }

      setTimeout(() => {
        const credits = mockDatabase.credit_ledger.filter(
          ledger => ledger.customer_id === parseInt(customerId) && !ledger.is_deleted && ledger.reference_type === 'Sale'
        ).map(ledger => ({
          ...ledger,
          sale_id: ledger.reference_id,
          sale_date: mockDatabase.sales.find(sale => sale.sale_id === ledger.reference_id)?.sale_date,
          status: ledger.balance_amount <= 0 ? 'Fully Paid' : ledger.paid_amount > 0 ? 'Partially Paid' : 'Pending',
        }));
        setCreditHistory(credits);
        setFilteredCredits(credits);
        setLoading(false);
      }, 500);
    } else {
      setSelectedCustomer(null);
      setCreditHistory([]);
      setFilteredCredits([]);
      setSelectedCredit(null);
    }
  }, [customerId]);

  useEffect(() => {
    if (phoneNumber) {
      // Search for customers with matching phone numbers
      const matchingCustomers = mockDatabase.customers.filter(customer => 
        customer.phone.toLowerCase().includes(phoneNumber.toLowerCase())
      );
      
      setPhoneSearchResults(matchingCustomers);
      setShowPhoneSearchResults(matchingCustomers.length > 0);
      
      // If there's an exact match, select that customer
      const exactMatch = matchingCustomers.find(c => c.phone.toLowerCase() === phoneNumber.toLowerCase());
      if (exactMatch) {
        setCustomerId(exactMatch.customer_id.toString());
        setCustomerExists(true);
        setShowPhoneSearchResults(false);
      } else {
        setCustomerExists(matchingCustomers.length > 0);
      }
    } else {
      setPhoneSearchResults([]);
      setShowPhoneSearchResults(false);
      setCustomerExists(true);
    }
  }, [phoneNumber]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCredits(creditHistory);
      return;
    }

    const filtered = creditHistory.filter(credit =>
      String(credit.sale_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      credit.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      new Date(credit.sale_date).toLocaleDateString().includes(searchTerm)
    );
    setFilteredCredits(filtered);
  }, [searchTerm, creditHistory]);

  const handleCreditSelect = (credit) => {
    setSelectedCredit(credit);
    setPaymentAmount(credit.balance_amount);

    const history = mockDatabase.sales_payment_history.filter(
      payment => payment.credit_id === credit.credit_id
    );
    setPaymentHistory(history);
  };

  const handlePhoneNumberChange = (e) => {
    setPhoneNumber(e.target.value);
    if (!e.target.value) {
      setCustomerId('');
    }
  };

  const selectCustomerByPhone = (customer) => {
    setCustomerId(customer.customer_id.toString());
    setPhoneNumber(customer.phone);
    setShowPhoneSearchResults(false);
  };

  const handleAddNewCustomer = () => {
    toast(`Adding new customer with phone number: ${phoneNumber}`);
    // In a real application, this would navigate to a customer creation form
    // or open a modal with the phone number pre-filled
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCredit || !paymentAmount || paymentAmount <= 0) {
      toast.error('Please select a valid credit and enter payment amount');
      return;
    }

    if (paymentAmount > selectedCredit.balance_amount) {
      toast.error('Payment amount cannot exceed balance amount');
      return;
    }

    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const updatedCredit = {
        ...selectedCredit,
        paid_amount: selectedCredit.paid_amount + parseFloat(paymentAmount),
        balance_amount: selectedCredit.balance_amount - parseFloat(paymentAmount),
        status: selectedCredit.balance_amount - parseFloat(paymentAmount) <= 0 ? 'Fully Paid' : 'Partially Paid',
      };

      const updatedHistory = creditHistory.map(credit =>
        credit.credit_id === selectedCredit.credit_id ? updatedCredit : credit
      );

      const newPayment = {
        payment_id: Math.max(...paymentHistory.map(p => p.payment_id), 0) + 1,
        credit_id: selectedCredit.credit_id,
        payment_date: paymentDate,
        amount: parseFloat(paymentAmount),
        payment_mode: paymentMode,
        reference: paymentReference,
        created_by: 'John Doe',
      };

      await mockApi.recordSalesPayment(selectedCredit.credit_id, newPayment);

      setCreditHistory(updatedHistory);
      setFilteredCredits(updatedHistory);
      setSelectedCredit(updatedCredit);
      setPaymentHistory([...paymentHistory, newPayment]);

      setPaymentAmount(0);
      setPaymentReference('');
      setSettlementNotes('');

      toast.success('Payment recorded successfully!');
    } catch (error) {
      console.error('Error recording payment:', error);
      toast.error('Error recording payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <h1 className="page-title-bar">Sales Credit Settlement</h1>
      
      <div className="card mb-6">
        <h2 className="section-title">Select Customer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Customer</label>
            <select 
              value={customerId} 
              onChange={(e) => setCustomerId(e.target.value)} 
              className="w-full p-2 border border-gray-300 rounded-md" 
            >
              <option value="">Select Customer</option>
              {mockDatabase.customers.map(customer => (
                <option key={customer.customer_id} value={customer.customer_id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>
          <div className="relative">
            <label className="label">Search by Phone Number</label>
            <input 
              type="text" 
              value={phoneNumber} 
              onChange={handlePhoneNumberChange} 
              placeholder="Enter phone number" 
              className="w-full p-2 border border-gray-300 rounded-md" 
            />
            {showPhoneSearchResults && (
              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                {phoneSearchResults.map(customer => (
                  <div 
                    key={customer.customer_id} 
                    className="p-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => selectCustomerByPhone(customer)}
                  >
                    <div className="font-medium">{customer.name}</div>
                    <div className="text-sm text-gray-600">{customer.phone}</div>
                  </div>
                ))}
              </div>
            )}
            {phoneNumber && !customerExists && (
              <div className="mt-2">
                <p className="text-sm text-red-600 mb-2">No customer found with this phone number.</p>
                <button 
                  type="button" 
                  onClick={handleAddNewCustomer} 
                  className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                >
                  Add New Customer
                </button>
              </div>
            )}
          </div>
          <div className="flex items-end md:col-span-2">
            <button 
              type="button" 
              onClick={() => {
                setCustomerId('');
                setPhoneNumber('');
              }} 
              className="p-2 bg-gray-100 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-200"
            >
              Clear Selection
            </button>
          </div>
        </div>

        {selectedCustomer && (
          <div className="mt-6 p-4 bg-gray-50 rounded-md">
            <h3 className="text-md font-medium mb-2">Customer Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-medium text-zinc-500">Phone</label>
                <p className="text-sm">{selectedCustomer.phone}</p>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500">Email</label>
                <p className="text-sm">{selectedCustomer.email}</p>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500">Address</label>
                <p className="text-sm">{selectedCustomer.address}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Credit History</h2>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search credits..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="p-2 pl-8 border border-gray-300 rounded-md w-64" 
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
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : filteredCredits.length === 0 ? (
            <div className="text-center py-4 text-gray-500">No credit records found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Sale ID</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Sale Date</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Due Amount</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Paid Amount</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Balance</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Payment Date</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Status</th>
                    <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {filteredCredits.map((credit) => (
                    <tr 
                      key={credit.credit_id} 
                      className={`${selectedCredit && selectedCredit.credit_id === credit.credit_id ? 'bg-blue-50' : ''} hover:bg-gray-50`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{credit.sale_id}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">{new Date(credit.sale_date).toLocaleDateString()}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">₹{credit.due_amount.toLocaleString('en-IN')}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">₹{credit.paid_amount.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">₹{credit.balance_amount.toLocaleString('en-IN')}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">{new Date(credit.payment_date).toLocaleDateString()}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          credit.status === 'Fully Paid' ? 'bg-green-100 text-green-800' : 
                          credit.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}
                        >
                          {credit.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          onClick={() => handleCreditSelect(credit)} 
                          disabled={credit.balance_amount <= 0} 
                          className={`text-blue-600 hover:text-blue-900 ${credit.balance_amount <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {selectedCredit && selectedCredit.credit_id === credit.credit_id ? 'Selected' : 'Select'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {selectedCredit && selectedCredit.balance_amount > 0 && (
        <div className="card mb-6">
          <h2 className="section-title">Settle Credit</h2>
          <div className="p-4 mb-4 bg-blue-50 rounded-md">
            <div className="flex flex-col md:flex-row md:justify-between">
              <div>
                <p className="text-sm text-gray-600">Selected Sale:</p>
                <p className="font-medium">{selectedCredit.sale_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Outstanding Balance:</p>
                <p className="font-medium text-xl text-blue-600">₹{selectedCredit.balance_amount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Due Date:</p>
                <p className="font-medium">{new Date(selectedCredit.payment_date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
          
          <form onSubmit={handlePaymentSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Payment Amount</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">₹</span>
                  </div>
                  <input 
                    type="number" 
                    value={paymentAmount} 
                    onChange={(e) => setPaymentAmount(e.target.value)} 
                    min="0" 
                    max={selectedCredit.balance_amount} 
                    step="0.01" 
                    className="pl-7 w-full p-2 border border-gray-300 rounded-md" 
                    required 
                  />
                </div>
              </div>
              <div>
                <label className="label">Payment Mode</label>
                <select 
                  value={paymentMode} 
                  onChange={(e) => setPaymentMode(e.target.value)} 
                  className="w-full p-2 border border-gray-300 rounded-md" 
                  required
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className="label">Payment Date</label>
                <input 
                  type="datetime-local" 
                  value={paymentDate} 
                  onChange={(e) => setPaymentDate(e.target.value)} 
                  className="w-full p-2 border border-gray-300 rounded-md" 
                  required 
                />
              </div>
              <div>
                <label className="label">Reference Number</label>
                <input 
                  type="text" 
                  value={paymentReference} 
                  onChange={(e) => setPaymentReference(e.target.value)} 
                  placeholder="Transaction ID, Cheque No., etc." 
                  className="w-full p-2 border border-gray-300 rounded-md" 
                />
              </div>
              <div className="md:col-span-2">
                <label className="label">Settlement Notes</label>
                <textarea 
                  value={settlementNotes} 
                  onChange={(e) => setSettlementNotes(e.target.value)} 
                  rows="3" 
                  className="w-full p-2 border border-gray-300 rounded-md" 
                  placeholder="Add any notes regarding this payment..." 
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button 
                type="submit" 
                disabled={loading} 
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300"
              >
                {loading ? 'Processing...' : 'Record Payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedCredit && paymentHistory.length > 0 && (
        <div className="card mb-6">
          <h2 className="section-title">Payment History</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Date</th>
                  <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Amount</th>
                  <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Payment Mode</th>
                  <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Reference</th>
                  <th className="whitespace-nowrap bg-zinc-50 px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {paymentHistory.map((payment) => (
                  <tr key={payment.payment_id}>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">{new Date(payment.payment_date).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">₹{payment.amount.toLocaleString('en-IN')}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">{payment.payment_mode}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">{payment.reference || '-'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600">{payment.created_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedCustomer && creditHistory.length > 0 && (
        <div className="card mb-6">
          <h2 className="section-title">Customer Credit Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="p-4 bg-blue-50 rounded-md">
              <p className="text-sm text-gray-600">Total Outstanding</p>
              <p className="text-2xl font-bold text-blue-600">
                ₹{creditHistory.reduce((sum, credit) => sum + credit.balance_amount, 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-md">
              <p className="text-sm text-gray-600">Fully Paid</p>
              <p className="text-2xl font-bold text-green-600">
                {creditHistory.filter(credit => credit.status === 'Fully Paid').length}
              </p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-md">
              <p className="text-sm text-gray-600">Pending Credits</p>
              <p className="text-2xl font-bold text-yellow-600">
              {creditHistory.filter(credit => credit.status !== 'Fully Paid').length}
              </p>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-md text-sm">
            <div className="font-medium mb-2">Credit Status Summary</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Credits with upcoming due dates:</span>
                  <span className="font-medium">
                    {creditHistory.filter(credit => credit.status !== 'Fully Paid' && new Date(credit.payment_date) > new Date()).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Credits with overdue payments:</span>
                  <span className="font-medium text-red-600">
                    {creditHistory.filter(credit => credit.status !== 'Fully Paid' && new Date(credit.payment_date) < new Date()).length}
                  </span>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Total credit amount:</span>
                  <span className="font-medium">
                    ₹{creditHistory.reduce((sum, credit) => sum + credit.due_amount, 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Total paid amount:</span>
                  <span className="font-medium">
                    ₹{creditHistory.reduce((sum, credit) => sum + credit.paid_amount, 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-4">
        <button 
          type="button" 
          onClick={() => window.location.href = '/sales'} 
          className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
        >
          Back to Sales
        </button>
        {selectedCustomer && (
          <button 
            type="button" 
            onClick={() => window.print()} 
            className="px-6 py-2 bg-blue-100 text-blue-700 border border-blue-300 rounded-md hover:bg-blue-200"
          >
            Print Summary
          </button>
        )}
      </div>
    </div>
  );
};

export default SalesCreditSettlementPage;





