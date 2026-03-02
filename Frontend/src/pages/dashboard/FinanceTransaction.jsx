import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTag, FiCalendar, FiUser, FiToggleRight, FiFilter } from 'react-icons/fi';
import { BiRupee } from 'react-icons/bi';
import { useGetFinanceTransactionsQuery, useAddFinanceTransactionMutation, useUpdateFinanceTransactionMutation, useDeleteFinanceTransactionMutation } from '../../store/api/financeTransactionApi';
import { useGetStoresQuery } from '../../store/api/storeApi';
import { useGetEmployeesQuery } from '../../store/api/employeeApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';
import { GiGoldBar, GiGoldNuggets, GiJewelCrown, GiDiamonds } from 'react-icons/gi';
import { Link } from 'react-router-dom';

// Luxury frame component
const LuxuryFrame = ({ children, className = "" }) => (
  <div className={`relative ${className}`}>
    {children}
  </div>
);

// StatCard component (modified for larger size)
const StatCard = ({ title, value, icon, color, isLoading }) => {
  return (
    <LuxuryFrame className="h-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5, transition: { duration: 0.2 } }}
        className="card-luxury hover:shadow-gold transition-all duration-300 group relative overflow-hidden p-8 rounded-lg"
      >
        <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg"></div>
        <div className="flex items-center relative z-10">
          <div className={`w-20 h-20 rounded-lg ${color} flex items-center justify-center mr-6 shadow-md group-hover:scale-105 transition-transform relative overflow-hidden`}>
            <motion.div
              className="absolute inset-0 bg-white/20 -translate-x-full"
              animate={{ x: ["100%", "-100%"] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 6 }}
              style={{ rotate: "35deg", width: "150%" }}
            />
            {icon}
          </div>
          <div>
            <h3 className="text-base font-medium text-luxury-charcoal uppercase tracking-wider">{title}</h3>
            {isLoading ? (
              <div className="h-8 w-24 bg-gold-lightest rounded animate-pulse mt-2"></div>
            ) : (
              <p className="text-3xl font-semibold text-luxury-charcoal font-display">{value}</p>
            )}
          </div>
        </div>
      </motion.div>
    </LuxuryFrame>
  );
};

const FinanceTransactions = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    transaction_date: '',
    type: 'Income',
    description: '',
    amount: '',
    is_deleted: false
  });
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // RTK Query hooks
  const { data: transactionResponse, isLoading, isError, refetch } = useGetFinanceTransactionsQuery({ page: currentPage, limit: pageSize });
  const { data: storesResponse } = useGetStoresQuery();
  const { data: employeesResponse } = useGetEmployeesQuery();
  const [addTransaction, { isLoading: isAdding }] = useAddFinanceTransactionMutation();
  const [updateTransaction, { isLoading: isUpdating }] = useUpdateFinanceTransactionMutation();
  const [deleteTransaction, { isLoading: isDeleting }] = useDeleteFinanceTransactionMutation();

  // Extract data from API responses
  const transactions = transactionResponse?.results || [];
  const totalCount = transactionResponse?.count || 0;
  const totalPages = transactionResponse?.totalPages || 1;
  const stores = storesResponse?.results || [];
  const employees = employeesResponse?.results || [];

  // Get userId, username, and storeId from localStorage
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username');
  const storeId = localStorage.getItem('storeId');

  // Helper function to convert is_deleted to boolean
  const isDeleted = (value) => {
    if (typeof value === 'string') {
      return value === '1' || value === 'true';
    }
    if (typeof value === 'number') {
      return value === 1;
    }
    return Boolean(value);
  };

  // Calculate total income and expenses
  const totalIncome = transactions
    .filter(t => t.type === 'Income' && !isDeleted(t.is_deleted))
    .reduce((sum, t) => sum + Number(t.amount), 0)
    .toFixed(2);
  const totalExpenses = transactions
    .filter(t => t.type === 'Expense' && !isDeleted(t.is_deleted))
    .reduce((sum, t) => sum + Number(t.amount), 0)
    .toFixed(2);

  // Force refetch on initial load
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching transactions...');
      try {
        const result = await refetch();
        console.log('Refetch result:', result);
      } catch (error) {
        console.error('Error refetching:', error);
      }
    };
    
    loadData();
  }, [refetch]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, typeFilter, fromDate, toDate]);

  // Filter transactions based on status, type, and date range
  const filteredTransactions = transactions.filter(transaction => {
    const statusMatch = statusFilter === 'all' ||
      (statusFilter === 'active' && !isDeleted(transaction.is_deleted)) ||
      (statusFilter === 'inactive' && isDeleted(transaction.is_deleted));

    const typeMatch = typeFilter === 'all' ||
      (typeFilter === 'income' && transaction.type === 'Income') ||
      (typeFilter === 'expense' && transaction.type === 'Expense');

    let dateMatch = true;
    if (fromDate || toDate) {
      const transactionDate = new Date(transaction.transaction_date).setHours(0, 0, 0, 0);
      const from = fromDate ? new Date(fromDate).setHours(0, 0, 0, 0) : -Infinity;
      const to = toDate ? new Date(toDate).setHours(23, 59, 59, 999) : Infinity;
      dateMatch = transactionDate >= from && transactionDate <= to;
    }

    return statusMatch && typeMatch && dateMatch;
  });

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: null });
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!userId) {
      errors.user_id = 'User ID not found in session. Please log in again or set a default value for testing.';
    }
    if (!storeId) {
      errors.store_id = 'Store ID not found in session. Please log in again.';
    }
    if (!formData.transaction_date) {
      errors.transaction_date = 'Transaction date is required';
    }
    if (!formData.type) {
      errors.type = 'Type is required';
    }
    if (!formData.amount || isNaN(formData.amount) || Number(formData.amount) <= 0) {
      errors.amount = 'Valid amount is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (transaction = null) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    if (!hasWritePermission) {
      toast.error("You don't have permission to create or edit transactions.");
      return;
    }
    
    if (transaction) {
      setSelectedTransaction(transaction);
      setFormData({
        transaction_date: transaction.transaction_date.split('T')[0],
        type: transaction.type,
        description: transaction.description || '',
        amount: transaction.amount,
        is_deleted: isDeleted(transaction.is_deleted)
      });
    } else {
      setSelectedTransaction(null);
      setFormData({
        transaction_date: '',
        type: 'Income',
        description: '',
        amount: '',
        is_deleted: false
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (transaction) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    if (!hasDeletePermission) {
      toast.error("You don't have permission to delete transactions.");
      return;
    }
    
    setSelectedTransaction(transaction);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (transaction) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    if (!hasWritePermission) {
      toast.error("You don't have permission to change transaction status.");
      return;
    }
    
    try {
      const currentIsDeleted = isDeleted(transaction.is_deleted);
      const newStatus = !currentIsDeleted;
      
      await updateTransaction({
        id: transaction.transaction_id,
        is_deleted: newStatus
      }).unwrap();
      
      setStatusFilter('all');
      toast.success(`Transaction ${newStatus ? 'deactivated' : 'activated'} successfully`);
      await refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    if (!hasWritePermission) {
      toast.error("You don't have permission to create or edit transactions.");
      setIsModalOpen(false);
      return;
    }
    
    if (!validateForm()) {
      toast.error('Please fix form errors before submitting.');
      return;
    }
    
    try {
      const transactionData = {
        ...formData,
        store_id: storeId,
        employee_id: userId,
        amount: Number(formData.amount),
        is_deleted: Boolean(formData.is_deleted)
      };
      
      if (selectedTransaction) {
        await updateTransaction({
          id: selectedTransaction.transaction_id,
          ...transactionData,
        }).unwrap();
        toast.success('Transaction updated successfully');
      } else {
        await addTransaction(transactionData).unwrap();
        toast.success('Transaction added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred during submission');
    }
  };

  // Handle transaction deletion
  const handleDelete = async () => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    if (!hasDeletePermission) {
      toast.error("You don't have permission to delete transactions.");
      setIsDeleteModalOpen(false);
      return;
    }
    
    try {
      await deleteTransaction(selectedTransaction.transaction_id).unwrap();
      toast.success('Transaction deleted successfully');
      setIsDeleteModalOpen(false);
      
      // Refetch and check if we need to go back a page
      const result = await refetch();
      const newCount = result.data?.results?.length || 0;
      if (newCount === 0 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        refetch();
      }
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handler to reset page when changing page size
  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Table columns
  const columns = [
    {
      key: 'transaction_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'store_id',
      header: 'Store',
      sortable: true,
      render: (row) => {
        const store = stores.find(s => s.store_id === row.store_id);
        return (
          <div className="flex items-center">
            <FiTag className="mr-2 text-primary-500" />
            <span>{store?.store_name || `ID: ${row.store_id}`}</span>
          </div>
        );
      },
    },
    {
      key: 'transaction_date',
      header: 'Date',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-400" />
          <span>{new Date(row.transaction_date).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      sortable: true,
      render: (row) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-md ${
          row.type === 'Income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {row.type}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      sortable: true,
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      render: (row) => (
        <span>₹{Number(row.amount).toFixed(2)}</span>
      ),
    },
    {
      key: 'employee_id',
      header: 'Employee',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUser className="mr-2 text-gray-400" />
          <span>{username || `ID: ${row.employee_id}`}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => {
        const isActive = !isDeleted(row.is_deleted);
        return (
          <div className="flex items-center">
            <button 
              onClick={() => handleToggleStatus(row)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                isActive 
                  ? 'bg-green-500 hover:bg-green-600 focus:ring-green-400' 
                  : 'bg-red-500 hover:bg-red-600 focus:ring-red-400'
              }`}
              title={`Status: ${isActive ? 'Active' : 'Inactive'} (click to toggle)`}
            >
              <span 
                className={`absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200 ease-in-out ${
                  isActive ? 'translate-x-5' : 'translate-x-0'
                }`} 
              />
            </button>
            <span 
              className={`ml-2 px-2 py-1 text-xs font-medium rounded-md ${
                isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        );
      },
    },
  ];

  // Modal footer buttons
  const modalFooter = (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setIsModalOpen(false)}
        disabled={isAdding || isUpdating}
      >
        Cancel
      </button>
      <button
        type="submit"
        form="transactionForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedTransaction ? 'Updating...' : 'Adding...'}`
          : `${selectedTransaction ? 'Update' : 'Add'} Transaction`
        }
      </button>
    </>
  );

  // Delete modal footer
  const deleteModalFooter = (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setIsDeleteModalOpen(false)}
        disabled={isDeleting}
      >
        Cancel
      </button>
      <button
        type="button"
        className="btn bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? 'Deleting...' : 'Delete Transaction'}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      {formErrors.user_id && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="text-sm">{formErrors.user_id}</p>
        </div>
      )}
      {formErrors.store_id && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="text-sm">{formErrors.store_id}</p>
        </div>
      )}

      <FormField
        label="Transaction Date"
        name="transaction_date"
        type="date"
        value={formData.transaction_date}
        onChange={handleChange}
        error={formErrors.transaction_date}
        required
        icon={<FiCalendar className="h-5 w-5 text-gray-400" />}
      />

      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Type
        </label>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
        >
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>
        {formErrors.type && (
          <p className="mt-1 text-sm text-red-600">{formErrors.type}</p>
        )}
      </div>

      <FormField
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Enter transaction description"
        error={formErrors.description}
        icon={<FiTag className="h--matrix w-5 text-gray-400" />}
      />

      <FormField
        label="Amount"
        name="amount"
        type="number"
        value={formData.amount}
        onChange={handleChange}
        placeholder="Enter amount"
        error={formErrors.amount}
        required
        icon={<FiTag className="h-5 w-5 text-gray-400" />}
      />

      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          name="is_deleted"
          value={formData.is_deleted ? "true" : "false"}
          onChange={(e) => {
            const value = e.target.value === "true";
            setFormData({ ...toDate, is_deleted: value });
          }}
          className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
        >
          <option value="false">Active</option>
          <option value="true">Inactive</option>
        </select>
        <div className="mt-1 text-sm text-gray-500">
          {formData.is_deleted ? "This transaction will be marked as inactive" : "This transaction will be active"}
        </div>
      </div>
    </>
  );

  // Stats for Income and Expenses
  const statsItems = [
    { 
      title: 'Total Income',
      value: `₹${totalIncome}`,
      icon: <BiRupee className="h-6 w-6 text-white" />,
      color: 'bg-gradient-luxury',
      isLoading: isLoading,
    },
    { 
      title: 'Total Expenses',
      value: `₹${totalExpenses}`,
      icon: <BiRupee className="h-6 w-6 text-white" />,
      color: 'bg-gradient-luxury',
      isLoading: isLoading,
    },
  ];

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading transactions. Please try again later.</p>
        <button onClick={refetch} className="btn btn-primary mt-2">
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-2xl font-semibold text-gray-800">Finance Transactions</h1>
      <div className="absolute top-20 right-0 w-60 h-60 bg-gold/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-gold/5 rounded-full blur-3xl -z-10" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {statsItems.map((item, index) => (
          <Link key={index} to={item.link} className="block">
            <StatCard
              title={item.title}
              value={item.value}
              icon={item.icon}
              color={item.color}
              isLoading={item.isLoading}
            />
          </Link>
        ))}
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-md shadow-sm p-1">
            <FiCalendar className="text-gray-500 ml-2" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2"
              placeholder="From Date"
            />
            <span className="text-gray-500">-</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2"
              placeholder="To Date"
            />
          </div>
          {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
            >
              <FiPlus className="mr-2" />
              Add Transaction
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredTransactions}
        columns={columns}
        isLoading={isLoading}
        onEdit={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') ? openModal : null}
        onDelete={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'delete' || p === 'admin') ? openDeleteModal : null}
        searchable
        pagination
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        itemsPerPage={pageSize}
        onItemsPerPageChange={handlePageSizeChange}
        totalCount={totalCount}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedTransaction ? 'Edit Transaction' : 'Add New Transaction'}
        footer={modalFooter}
      >
        <form id="transactionForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Transaction"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the transaction <span className="font-semibold">{selectedTransaction?.description || 'ID: ' + selectedTransaction?.transaction_id}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this transaction may affect financial records.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default FinanceTransactions;