// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion } from 'framer-motion';
// import { FiPlus, FiUser, FiCalendar, FiDollarSign, FiPercent, FiCreditCard, FiFilter, FiRefreshCw, FiPhone, FiFileText, FiTrash } from 'react-icons/fi';
// import { format } from 'date-fns';
// import DataTable from '../../components/ui/DataTable';
// import toast from 'react-hot-toast';
// import { useGetAllEstimatesQuery, useDeleteEstimateMutation } from '../../store/api/estimateApi';

// const EstimatesListPage = () => {
//   const navigate = useNavigate();
//   const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'credit', 'non-credit'
//   const [paymentFilter, setPaymentFilter] = useState('all');
//   const [phoneSearch, setPhoneSearch] = useState('');
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [selectedEstimate, setSelectedEstimate] = useState(null);

//   // Fetch estimates using RTK Query
//   const { data: estimates = [], isLoading, isError, refetch } = useGetAllEstimatesQuery();
//   const [deleteEstimate] = useDeleteEstimateMutation();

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
//     const paymentModes = new Set(estimates.map((estimate) => estimate.payment_mode));
//     return Array.from(paymentModes);
//   };

//   // Filter estimates based on all filters
//   const filteredEstimates = estimates.filter((estimate) => {
//     if (estimate.is_deleted) return false;

//     if (statusFilter === 'credit' && !estimate.is_credit) return false;
//     if (statusFilter === 'non-credit' && estimate.is_credit) return false;

//     if (paymentFilter !== 'all' && estimate.payment_mode !== paymentFilter) return false;

//     if (phoneSearch.trim() !== '') {
//       if (!estimate.Customer || !estimate.Customer.phone.includes(phoneSearch.trim())) return false;
//     }

//     return true;
//   });

//   // Handle edit estimate
//   const handleEdit = (estimate) => {
//     navigate(`/estimateedit/${estimate.estimate_id}`);
//   };

//   // Handle view estimate
//   const handleViewEstimate = (estimate) => {
//     navigate(`/estimate/${estimate.estimate_id}`, { state: { estimateData: estimate } });
//     toast.success(`Viewing estimate #${estimate.estimate_id}`);
//   };

//   // Handle view invoice
//   const handleViewInvoice = (estimate) => {
//     navigate(`/estimateviewinvoice/${estimate.estimate_id}`, { state: { estimateData: estimate } });
//     toast.success(`Viewing invoice for estimate #${estimate.estimate_id}`);
//   };

//   // Handle delete estimate
//   const handleDelete = async (estimateId) => {
//     try {
//       await deleteEstimate(estimateId).unwrap();
//       toast.success('Estimate deleted successfully');
//       setIsDeleteModalOpen(false);
//     } catch (error) {
//       console.error('Error deleting estimate:', error);
//       toast.error('Failed to delete estimate');
//     }
//   };

//   // Open delete confirmation modal
//   const openDeleteModal = (estimate) => {
//     setSelectedEstimate(estimate);
//     setIsDeleteModalOpen(true);
//   };

//   // Refetch estimates data
//   const refetchEstimates = async () => {
//     try {
//       await refetch();
//       toast.success('Estimates data refreshed');
//     } catch (error) {
//       console.error('Error refetching estimates:', error);
//       toast.error('Failed to refresh estimates data');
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
//       key: 'estimate_id',
//       header: 'Estimate ID',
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
//       key: 'estimate_date',
//       header: 'Estimate Date',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiCalendar className="mr-2 text-gray-500" />
//           <span>{format(new Date(row.estimate_date), 'PPp')}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'total_amount',
//       header: 'Total Amount',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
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
//     // {
//     //   key: 'validity',
//     //   header: 'Validity',
//     //   sortable: true,
//     //   render: (row) => {
//     //     const expiryDate = new Date(row.expiry_date);
//     //     const today = new Date();
//     //     const isExpired = expiryDate < today;
        
//     //     return (
//     //       <div className="flex items-center">
//     //         <span
//     //           className={`px-2 py-1 text-xs font-medium rounded-md ${
//     //             isExpired ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
//     //           }`}
//     //         >
//     //           {isExpired ? 'Expired' : `Valid until ${format(expiryDate, 'PP')}`}
//     //         </span>
//     //       </div>
//     //     );
//     //   },
//     // },
//     {
//       key: 'actions',
//       header: 'Invoice',
//       sortable: false,
//       render: (row) => (
//         <div className="flex items-center space-x-2">
//           {/* <button
//             onClick={() => handleEdit(row)}
//             className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
//             title="Edit Estimate"
//           >
//             <FiFileText size={18} />
//           </button> */}
//           <button
//             onClick={() => handleViewInvoice(row)}
//             className="p-1 text-green-600 hover:text-green-800 transition-colors"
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
//     if (!selectedEstimate) return null;

//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//         <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
//           <h2 className="text-xl font-semibold mb-4">Delete Estimate</h2>
//           <p className="text-gray-600">
//             Are you sure you want to delete estimate <span className="font-semibold">#{selectedEstimate.estimate_id}</span> for
//             customer <span className="font-semibold">{selectedEstimate.Customer?.name || 'Unknown'}</span>?
//             This action cannot be undone.
//           </p>
//           <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
//             <p className="text-sm">
//               <strong>Warning:</strong> Deleting this estimate may affect reports and financial records.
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
//               className="btn bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
//               onClick={() => handleDelete(selectedEstimate.estimate_id)}
//             >
//               Delete Estimate
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   if (isError) {
//     return (
//       <div className="card p-6">
//         <p className="text-red-500">Error loading estimates. Please try again later.</p>
//         <button onClick={refetchEstimates} className="btn btn-primary mt-2">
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
//         <h1 className="text-2xl font-semibold text-gray-800">Estimates Management</h1>
//         <div className="flex items-center gap-4">
//           <button
//             className="btn btn-secondary flex items-center"
//             onClick={refetchEstimates}
//             disabled={isLoading}
//           >
//             <FiRefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>
//           <button
//             className="btn btn-primary flex items-center"
//             onClick={() => navigate('/estimate')}
//           >
//             <FiPlus className="mr-2" />
//             Add Estimate
//           </button>
//         </div>
//       </div>

//       {/* Filters Section */}
//       <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
//         <div className="flex flex-wrap items-center gap-4">
//           {/* Credit Status Filter */}
//           <div className="flex items-center">
//             <FiFilter className="text-gray-500 mr-2" />
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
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
//               className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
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
//               className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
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
//               Showing {filteredEstimates.length} of {estimates.filter((e) => !e.is_deleted).length} estimates
//             </span>
//           </div>
//         )}
//       </div>

//       <DataTable
//         data={filteredEstimates}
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

// export default EstimatesListPage; 


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiCalendar, FiDollarSign, FiPercent, FiCreditCard, FiFilter, FiRefreshCw, FiPhone, FiFileText, FiTrash } from 'react-icons/fi';
import { format } from 'date-fns';
import DataTable from '../../components/ui/DataTable';
import toast from 'react-hot-toast';
import { useGetAllEstimatesQuery, useDeleteEstimateMutation } from '../../store/api/estimateApi';

const EstimatesListPage = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'credit', 'non-credit'
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEstimate, setSelectedEstimate] = useState(null);

  // Fetch estimates using RTK Query
  const { data: estimates = [], isLoading, isError, refetch } = useGetAllEstimatesQuery();
  const [deleteEstimate] = useDeleteEstimateMutation();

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
    const paymentModes = new Set(estimates.map((estimate) => estimate.payment_mode));
    return Array.from(paymentModes);
  };

  // Filter estimates based on all filters
  const filteredEstimates = estimates.filter((estimate) => {
    if (estimate.is_deleted) return false;

    if (statusFilter === 'credit' && !estimate.is_credit) return false;
    if (statusFilter === 'non-credit' && estimate.is_credit) return false;

    if (paymentFilter !== 'all' && estimate.payment_mode !== paymentFilter) return false;

    if (phoneSearch.trim() !== '') {
      if (!estimate.Customer || !estimate.Customer.phone.includes(phoneSearch.trim())) return false;
    }

    return true;
  });

  // Handle edit estimate
  const handleEdit = (estimate) => {
    navigate(`/estimateedit/${estimate.estimate_id}`);
  };

  // Handle view estimate
  const handleViewEstimate = (estimate) => {
    navigate(`/estimate/${estimate.estimate_id}`, { state: { estimateData: estimate } });
    toast.success(`Viewing estimate #${estimate.estimate_id}`);
  };

  // Handle view invoice
  const handleViewInvoice = (estimate) => {
    navigate(`/estimateviewinvoice/${estimate.estimate_id}`, { state: { estimateData: estimate } });
    toast.success(`Viewing invoice for estimate #${estimate.estimate_id}`);
  };

  // Handle delete estimate
  const handleDelete = async (estimateId) => {
    try {
      await deleteEstimate(estimateId).unwrap();
      toast.success('Estimate deleted successfully');
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Error deleting estimate:', error);
      toast.error('Failed to delete estimate');
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (estimate) => {
    setSelectedEstimate(estimate);
    setIsDeleteModalOpen(true);
  };

  // Refetch estimates data
  const refetchEstimates = async () => {
    try {
      await refetch();
      toast.success('Estimates data refreshed');
    } catch (error) {
      console.error('Error refetching estimates:', error);
      toast.error('Failed to refresh estimates data');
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
      key: 'estimate_id',
      header: 'Estimate ID',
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
      key: 'estimate_date',
      header: 'Estimate Date',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-500" />
          <span>{format(new Date(row.estimate_date), 'PPp')}</span>
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Total Amount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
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
          <span
            className={`px-2 py-1 text-xs font-medium rounded-md ${
              row.is_credit ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
            }`}
          >
            {row.is_credit ? 'Credit' : 'Paid'}
          </span>
        </div>
      ),
    },
    // {
    //   key: 'validity',
    //   header: 'Validity',
    //   sortable: true,
    //   render: (row) => {
    //     const expiryDate = new Date(row.expiry_date);
    //     const today = new Date();
    //     const isExpired = expiryDate < today;
        
    //     return (
    //       <div className="flex items-center">
    //         <span
    //           className={`px-2 py-1 text-xs font-medium rounded-md ${
    //             isExpired ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
    //           }`}
    //         >
    //           {isExpired ? 'Expired' : `Valid until ${format(expiryDate, 'PP')}`}
    //         </span>
    //       </div>
    //     );
    //   },
    // },
    {
      key: 'actions',
      header: 'Invoice',
      sortable: false,
      render: (row) => (
        <div className="flex items-center space-x-2">
          {/* <button
            onClick={() => handleEdit(row)}
            className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
            title="Edit Estimate"
          >
            <FiFileText size={18} />
          </button> */}
          <button
            onClick={() => handleViewInvoice(row)}
            className="p-1 text-green-600 hover:text-green-800 transition-colors"
            title="View Invoice"
          >
            <FiFileText size={18} />
          </button>
        </div>
      ),
    },
  ];

  // Generate payment mode options
  const paymentModes = getUniquePaymentModes();

  // Delete modal content
  const DeleteConfirmationModal = () => {
    if (!selectedEstimate) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4">Delete Estimate</h2>
          <p className="text-gray-600">
            Are you sure you want to delete estimate <span className="font-semibold">#{selectedEstimate.estimate_id}</span> for
            customer <span className="font-semibold">{selectedEstimate.Customer?.name || 'Unknown'}</span>?
            This action cannot be undone.
          </p>
          <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
            <p className="text-sm">
              <strong>Warning:</strong> Deleting this estimate may affect reports and financial records.
            </p>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <button
              className="btn btn-secondary"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="btn bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
              onClick={() => handleDelete(selectedEstimate.estimate_id)}
            >
              Delete Estimate
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading estimates. Please try again later.</p>
        <button onClick={refetchEstimates} className="btn btn-primary mt-2">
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Estimates Management</h1>
        <div className="flex items-center gap-4">
          <button
            className="btn btn-secondary flex items-center"
            onClick={refetchEstimates}
            disabled={isLoading}
          >
            <FiRefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            className="btn btn-primary flex items-center"
            onClick={() => navigate('/estimate')}
          >
            <FiPlus className="mr-2" />
            Add Estimate
          </button>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* Credit Status Filter */}
          <div className="flex items-center">
            <FiFilter className="text-gray-500 mr-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="all">All Credit Status</option>
              <option value="credit">Credit Only</option>
              <option value="non-credit">Non-Credit Only</option>
            </select>
          </div>

          {/* Payment Mode Filter */}
          <div className="flex items-center">
            <FiCreditCard className="text-gray-500 mr-2" />
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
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
              className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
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
              Showing {filteredEstimates.length} of {estimates.filter((e) => !e.is_deleted).length} estimates
            </span>
          </div>
        )}
      </div>

      <DataTable
        data={filteredEstimates}
        columns={columns}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={openDeleteModal}
        searchable
        pagination
      />

      {isDeleteModalOpen && <DeleteConfirmationModal />}
    </motion.div>
  );
};

export default EstimatesListPage; 