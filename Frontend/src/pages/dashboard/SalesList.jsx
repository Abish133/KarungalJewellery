

// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion } from 'framer-motion';
// import { FiPlus, FiUser, FiCalendar, FiDollarSign, FiPercent, FiCreditCard, FiFilter, FiRefreshCw, FiPhone, FiFileText, FiTrash } from 'react-icons/fi';
// import { format } from 'date-fns';
// import DataTable from '../../components/ui/DataTable';
// import toast from 'react-hot-toast';
// import { useGetAllSalesQuery, useCancelSaleMutation } from '../../store/api/salesApi';

// const SalesListPage = () => {
//   const navigate = useNavigate();
//   const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'credit', 'non-credit'
//   const [paymentFilter, setPaymentFilter] = useState('all');
//   const [phoneSearch, setPhoneSearch] = useState('');
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [selectedSale, setSelectedSale] = useState(null);

//   // Fetch sales using RTK Query
//   const { data: sales = [], isLoading, isError, refetch } = useGetAllSalesQuery();
//   const [deleteSale] = useDeleteSaleMutation();

//   // Format currency for Indian Rupees
//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat('en-IN', {
//       style: 'currency',
//       currency: 'INR',
//       minimumFractionDigits: 2,
//     }).format(amount);
//   };

//   // Get unique payment modes for filter
//   const getUniquePaymentModes = () => {
//     const paymentModes = new Set(sales.map((sale) => sale.payment_mode));
//     return Array.from(paymentModes);
//   };

//   // Filter sales based on all filters
//   const filteredSales = sales.filter((sale) => {
//     if (sale.is_deleted) return false;

//     if (statusFilter === 'credit' && !sale.is_credit) return false;
//     if (statusFilter === 'non-credit' && sale.is_credit) return false;

//     if (paymentFilter !== 'all' && sale.payment_mode !== paymentFilter) return false;

//     if (phoneSearch.trim() !== '') {
//       if (!sale.Customer || !sale.Customer.phone.includes(phoneSearch.trim())) return false;
//     }

//     return true;
//   });

//   // Handle edit sale
//   const handleEdit = (sale) => {
//     navigate(`/sales/${sale.sale_id}`);
//   };

//   // Handle view invoice
//   const handleViewInvoice = (sale) => {
//     navigate(`/invoice/${sale.sale_id}`, { state: { saleData: sale } });
//     toast.success(`Viewing invoice for sale #${sale.sale_id}`);
//   };

//   // Handle delete sale
//   const handleDelete = async (saleId) => {
//     try {
//       await deleteSale(saleId).unwrap();
//       toast.success('Sale deleted successfully');
//       setIsDeleteModalOpen(false);
//     } catch (error) {
//       console.error('Error deleting sale:', error);
//       toast.error('Failed to delete sale');
//     }
//   };

//   // Open delete confirmation modal
//   const openDeleteModal = (sale) => {
//     setSelectedSale(sale);
//     setIsDeleteModalOpen(true);
//   };

//   // Refetch sales data
//   const refetchSales = async () => {
//     try {
//       await refetch();
//       toast.success('Sales data refreshed');
//     } catch (error) {
//       console.error('Error refetching sales:', error);
//       toast.error('Failed to refresh sales data');
//     }
//   };

//   // Reset all filters
//   const resetFilters = () => {
//     setStatusFilter('all');
//     setPaymentFilter('all');
//     setPhoneSearch('');
//     toast.success('All filters reset');
//   };

//   // DataTable columns
//   const columns = [
//     {
//       key: 'sale_id',
//       header: 'Sale ID',
//       sortable: true,
//     },
//     {
//       key: 'customer',
//       header: 'Customer',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiUser className="mr-2 text-primary-500" />
//           <span>{row.Customer?.name || 'Unknown'}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'phone',
//       header: 'Phone',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiPhone className="mr-2 text-gray-500" />
//           <span>{row.Customer?.phone || 'N/A'}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'sale_date',
//       header: 'Sale Date',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiCalendar className="mr-2 text-gray-500" />
//           <span>{format(new Date(row.sale_date), 'PPp')}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'total_amount',
//       header: 'Total Amount',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           {/* <FiDollarSign className="mr-2 text-green-500" /> */}
//           <span>{formatCurrency(row.total_amount)}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'discount_amount',
//       header: 'Discount',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiPercent className="mr-2 text-yellow-500" />
//           <span>{formatCurrency(row.discount_amount)}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'final_amount',
//       header: 'Final Amount',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           {/* <FiDollarSign className="mr-2 text-green-500" /> */}
//           <span>{formatCurrency(row.final_amount)}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'payment_mode',
//       header: 'Payment',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiCreditCard className="mr-2 text-purple-500" />
//           <span>{row.payment_mode}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'credit_status',
//       header: 'Credit Status',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <span
//             className={`px-2 py-1 text-xs font-medium rounded-md ${
//               row.is_credit ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
//             }`}
//           >
//             {row.is_credit ? 'Credit' : 'Paid'}
//           </span>
//         </div>
//       ),
//     },
//     {
//       key: 'actions',
//       header: 'Actions',
//       sortable: false,
//       render: (row) => (
//         <div className="flex items-center space-x-2">
        
          
//           <button
//             onClick={() => handleViewInvoice(row)}
//             className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
//             title="View Invoice"
//           >
//             <FiFileText size={18} />
//           </button>
//         </div>
//       ),
//     },
//   ];

//   // Generate payment mode options
//   const paymentModes = getUniquePaymentModes();

//   // Delete modal content
//   const DeleteConfirmationModal = () => {
//     if (!selectedSale) return null;

//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//         <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
//           <h2 className="section-title">Delete Sale</h2>
//           <p className="text-gray-600">
//             Are you sure you want to delete sale <span className="font-semibold">#{selectedSale.sale_id}</span> for
//             customer <span className="font-semibold">{selectedSale.Customer?.name || 'Unknown'}</span>?
//             This action cannot be undone.
//           </p>
//           <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
//             <p className="text-sm">
//               <strong>Warning:</strong> Deleting this sale may affect reports and financial records.
//             </p>
//           </div>
//           <div className="mt-6 flex justify-end space-x-3">
//             <button
//               className="btn btn-secondary"
//               onClick={() => setIsDeleteModalOpen(false)}
//             >
//               Cancel
//             </button>
//             <button
//               className="btn btn-danger"
//               onClick={() => handleDelete(selectedSale.sale_id)}
//             >
//               Delete Sale
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   if (isError) {
//     return (
//       <div className="card">
//         <p className="text-red-500">Error loading sales. Please try again later.</p>
//         <button onClick={refetchSales} className="btn btn-primary mt-2">
//           Retry
//         </button>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-semibold text-gray-800">Sales Management</h1>
//         <div className="flex items-center gap-4">
//           <button
//             className="btn btn-secondary flex items-center"
//             onClick={refetchSales}
//             disabled={isLoading}
//           >
//             <FiRefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>
//           <button
//             className="btn btn-primary flex items-center"
//             onClick={() => navigate('/salescreate')}
//           >
//             <FiPlus className="mr-2" />
//             Add Sale
//           </button>
//         </div>
//       </div>

//       {/* Filters Section */}
//       <div className="card mb-6 !p-4">
//         <div className="flex flex-wrap items-center gap-4">
//           {/* Credit Status Filter */}
//           <div className="flex items-center">
//             <FiFilter className="text-gray-500 mr-2" />
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="h-10 rounded-xl border-zinc-300 text-sm"
//             >
//               <option value="all">All Credit Status</option>
//               <option value="credit">Credit Only</option>
//               <option value="non-credit">Non-Credit Only</option>
//             </select>
//           </div>

//           {/* Payment Mode Filter */}
//           <div className="flex items-center">
//             <FiCreditCard className="text-gray-500 mr-2" />
//             <select
//               value={paymentFilter}
//               onChange={(e) => setPaymentFilter(e.target.value)}
//               className="h-10 rounded-xl border-zinc-300 text-sm"
//             >
//               <option value="all">All Payment Methods</option>
//               {paymentModes.map((mode) => (
//                 <option key={mode} value={mode}>{mode}</option>
//               ))}
//             </select>
//           </div>

//           {/* Phone Search */}
//           <div className="flex items-center">
//             <FiPhone className="text-gray-500 mr-2" />
//             <input
//               type="text"
//               placeholder="Search by phone number"
//               value={phoneSearch}
//               onChange={(e) => setPhoneSearch(e.target.value)}
//               className="h-10 rounded-xl border-zinc-300 text-sm"
//             />
//           </div>

//           {/* Reset Filters Button */}
//           <button
//             className="ml-auto btn btn-secondary btn-sm flex items-center"
//             onClick={resetFilters}
//           >
//             <FiRefreshCw className="mr-1" />
//             Reset Filters
//           </button>
//         </div>

//         {/* Filter Summary */}
//         {(statusFilter !== 'all' || paymentFilter !== 'all' || phoneSearch.trim() !== '') && (
//           <div className="mt-3 flex items-center text-sm text-gray-600">
//             <span className="font-medium mr-2">Active Filters:</span>
//             {statusFilter !== 'all' && (
//               <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md mr-2">
//                 {statusFilter === 'credit' ? 'Credit Only' : 'Non-Credit Only'}
//               </span>
//             )}
//             {paymentFilter !== 'all' && (
//               <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-md mr-2">
//                 Payment: {paymentFilter}
//               </span>
//             )}
//             {phoneSearch.trim() !== '' && (
//               <span className="bg-green-100 text-green-800 px-2 py-1 rounded-md mr-2">
//                 Phone: {phoneSearch}
//               </span>
//             )}
//             <span className="ml-auto">
//               Showing {filteredSales.length} of {sales.filter((s) => !s.is_deleted).length} sales
//             </span>
//           </div>
//         )}
//       </div>

//       <DataTable
//         data={filteredSales}
//         columns={columns}
//         isLoading={isLoading}
//         onEdit={handleEdit}
//         onDelete={openDeleteModal}
//         searchable
//         pagination
//       />

//       {isDeleteModalOpen && <DeleteConfirmationModal />}
//     </motion.div>
//   );
// };

// export default SalesListPage;





import { ConfirmDrawer } from '../../components/ui/ConfirmDrawer';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiCalendar, FiDollarSign, FiPercent, FiCreditCard, FiFilter, FiRefreshCw, FiPhone, FiFileText, FiTrash, FiCornerUpLeft } from 'react-icons/fi';
import { format } from 'date-fns';
import DataTable from '../../components/ui/DataTable';
import toast from 'react-hot-toast';
import { useGetAllSalesQuery, useCancelSaleMutation } from '../../store/api/salesApi';

const SalesListPage = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'credit', 'non-credit'
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  // Fetch sales using RTK Query
  const { data: sales = [], isLoading, isError, refetch } = useGetAllSalesQuery();
  const [cancelSale, { isLoading: isCancelling }] = useCancelSaleMutation();

  // Format currency for Indian Rupees
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Get unique payment modes for filter
  const getUniquePaymentModes = () => {
    const paymentModes = new Set(sales.map((sale) => sale.payment_mode));
    return Array.from(paymentModes);
  };

  // Filter sales based on all filters
  const filteredSales = sales.filter((sale) => {
    if (sale.is_deleted) return false;

    const isCancelled = sale.status === 'Cancelled';
    if (statusFilter === 'cancelled' && !isCancelled) return false;
    if ((statusFilter === 'credit' || statusFilter === 'non-credit') && isCancelled) return false;
    if (statusFilter === 'credit' && !sale.is_credit) return false;
    if (statusFilter === 'non-credit' && sale.is_credit) return false;

    if (paymentFilter !== 'all' && sale.payment_mode !== paymentFilter) return false;

    if (phoneSearch.trim() !== '') {
      if (!sale.Customer || !sale.Customer.phone.includes(phoneSearch.trim())) return false;
    }

    return true;
  });

  // Handle edit sale
  const handleEdit = (sale) => {
    if (sale.status === 'Cancelled') {
      toast.error('This invoice is cancelled and cannot be edited');
      return;
    }
    navigate(`/sales/${sale.sale_id}`);
  };

  // Handle view invoice
  const handleViewInvoice = (sale) => {
    navigate(`/invoice/${sale.sale_id}`, { state: { saleData: sale } });
    toast.success(`Viewing invoice for sale #${sale.sale_id}`);
  };

  // Handle delete sale
  const handleDelete = async (saleId) => {
    if (!cancelReason.trim()) {
      toast.error('Please enter a reason for cancelling');
      return;
    }
    try {
      await cancelSale({ id: saleId, reason: cancelReason.trim() }).unwrap();
      toast.success('Invoice cancelled and stock restored');
      setIsDeleteModalOpen(false);
      setCancelReason('');
    } catch (error) {
      console.error('Error cancelling sale:', error);
      toast.error(error?.data?.message || 'Failed to cancel invoice');
    }
  };

  // Open cancel drawer
  const openDeleteModal = (sale) => {
    if (sale.status === 'Cancelled') {
      toast.error('This invoice is already cancelled');
      return;
    }
    setSelectedSale(sale);
    setCancelReason('');
    setIsDeleteModalOpen(true);
  };

  // Refetch sales data
  const refetchSales = async () => {
    try {
      await refetch();
      toast.success('Sales data refreshed');
    } catch (error) {
      console.error('Error refetching sales:', error);
      toast.error('Failed to refresh sales data');
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setStatusFilter('all');
    setPaymentFilter('all');
    setPhoneSearch('');
    toast.success('All filters reset');
  };

  // DataTable columns
  const columns = [
    {
      key: 'sale_id',
      header: 'Sale ID',
      sortable: true,
    },
    {
      key: 'customer',
      header: 'Customer',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUser className="mr-2 text-primary-500" />
          <span>{row.Customer?.name || 'Unknown'}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiPhone className="mr-2 text-gray-500" />
          <span>{row.Customer?.phone || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'sale_date',
      header: 'Sale Date',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-500" />
          <span>{format(new Date(row.sale_date), 'PPp')}</span>
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Total Amount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          {/* <FiDollarSign className="mr-2 text-green-500" /> */}
          <span>{formatCurrency(row.total_amount)}</span>
        </div>
      ),
    },
    {
      key: 'discount_amount',
      header: 'Discount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiPercent className="mr-2 text-yellow-500" />
          <span>{formatCurrency(row.discount_amount)}</span>
        </div>
      ),
    },
    {
      key: 'final_amount',
      header: 'Final Amount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          {/* <FiDollarSign className="mr-2 text-green-500" /> */}
          <span>{formatCurrency(row.final_amount)}</span>
        </div>
      ),
    },
    {
      key: 'payment_mode',
      header: 'Payment',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCreditCard className="mr-2 text-purple-500" />
          <span>{row.payment_mode}</span>
        </div>
      ),
    },
    {
      key: 'credit_status',
      header: 'Credit Status',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          {row.status === 'Cancelled' ? (
            <span
              className="px-2 py-1 text-xs font-medium rounded-md bg-rose-100 text-rose-700"
              title={row.cancel_reason || ''}
            >
              Cancelled
            </span>
          ) : (
            <span
              className={`px-2 py-1 text-xs font-medium rounded-md ${
                row.is_credit ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
              }`}
            >
              {row.is_credit ? 'Credit' : 'Paid'}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      render: (row) => (
        <div className="flex items-center space-x-2">
        
          
          <button
            onClick={() => handleViewInvoice(row)}
            className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
            title="View Invoice"
          >
            <FiFileText size={18} />
          </button>
          {row.status !== 'Cancelled' && (
            <button
              onClick={() => navigate(`/returns?sale=${row.sale_id}`)}
              className="p-1 text-zinc-500 hover:text-zinc-900 transition-colors"
              title="Return items (credit note)"
            >
              <FiCornerUpLeft size={18} />
            </button>
          )}
        </div>
      ),
    },
  ];

  // Generate payment mode options
  const paymentModes = getUniquePaymentModes();

  // Delete modal content
  const DeleteConfirmationModal = () => {
    return (
      <ConfirmDrawer
        open={isDeleteModalOpen && !!selectedSale}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => handleDelete(selectedSale?.sale_id)}
        title="Cancel Invoice"
        confirmText="Cancel Invoice"
        cancelText="Keep Invoice"
        tone="danger"
        loading={isCancelling}
        message={
          <>
            Cancel invoice <span className="font-semibold text-zinc-900">{selectedSale?.invoice_id || `#${selectedSale?.sale_id}`}</span> for
            customer <span className="font-semibold text-zinc-900">{selectedSale?.Customer?.name || 'Unknown'}</span>?
            The bill stays on record marked as cancelled, its items go back into stock and any pending dues are closed.
          </>
        }
      >
        <label className="label" htmlFor="cancelReason">Reason for cancelling</label>
        <textarea
          id="cancelReason"
          rows={3}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          className="input-field"
          placeholder="e.g. Customer returned the item / billing mistake"
          autoFocus
        />
      </ConfirmDrawer>
    );
  };

  if (isError) {
    return (
      <div className="card">
        <p className="text-red-500">Error loading sales. Please try again later.</p>
        <button onClick={refetchSales} className="btn btn-primary mt-2">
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
      <div className="page-head">
        <h1 className="page-title">Sales Management</h1>
        <div className="flex items-center gap-4">
          <button
            className="btn btn-secondary flex items-center"
            onClick={refetchSales}
            disabled={isLoading}
          >
            <FiRefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            className="btn btn-primary flex items-center"
            onClick={() => navigate('/salescreate')}
          >
            <FiPlus className="mr-2" />
            Add Sale
          </button>
        </div>
      </div>

      {/* Filters Section */}
      <div className="card mb-6 !p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Credit Status Filter */}
          <div className="flex items-center">
            <FiFilter className="text-gray-500 mr-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-xl border-zinc-300 text-sm"
            >
              <option value="all">All Credit Status</option>
              <option value="credit">Credit Only</option>
              <option value="non-credit">Non-Credit Only</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Payment Mode Filter */}
          <div className="flex items-center">
            <FiCreditCard className="text-gray-500 mr-2" />
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="h-10 rounded-xl border-zinc-300 text-sm"
            >
              <option value="all">All Payment Methods</option>
              {paymentModes.map((mode) => (
                <option key={mode} value={mode}>{mode}</option>
              ))}
            </select>
          </div>

          {/* Phone Search */}
          <div className="flex items-center">
            <FiPhone className="text-gray-500 mr-2" />
            <input
              type="text"
              placeholder="Search by phone number"
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
              className="h-10 rounded-xl border-zinc-300 text-sm"
            />
          </div>

          {/* Reset Filters Button */}
          <button
            className="ml-auto btn btn-secondary btn-sm flex items-center"
            onClick={resetFilters}
          >
            <FiRefreshCw className="mr-1" />
            Reset Filters
          </button>
        </div>

        {/* Filter Summary */}
        {(statusFilter !== 'all' || paymentFilter !== 'all' || phoneSearch.trim() !== '') && (
          <div className="mt-3 flex items-center text-sm text-gray-600">
            <span className="font-medium mr-2">Active Filters:</span>
            {statusFilter !== 'all' && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md mr-2">
                {statusFilter === 'credit' ? 'Credit Only' : 'Non-Credit Only'}
              </span>
            )}
            {paymentFilter !== 'all' && (
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-md mr-2">
                Payment: {paymentFilter}
              </span>
            )}
            {phoneSearch.trim() !== '' && (
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-md mr-2">
                Phone: {phoneSearch}
              </span>
            )}
            <span className="ml-auto">
              Showing {filteredSales.length} of {sales.filter((s) => !s.is_deleted).length} sales
            </span>
          </div>
        )}
      </div>

      <DataTable
        data={filteredSales}
        columns={columns}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={openDeleteModal}
        searchable
        pagination
      />

      {DeleteConfirmationModal()}
    </motion.div>
  );
};

export default SalesListPage;