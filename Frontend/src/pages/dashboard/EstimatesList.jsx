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
//           <h2 className="section-title">Delete Estimate</h2>
//           <p className="text-gray-600">
//             Are you sure you want to delete estimate <span className="font-semibold">#{selectedEstimate.estimate_id}</span> for
//             customer <span className="font-semibold">{selectedEstimate.Customer?.name || 'Unknown'}</span>?
//             This action cannot be undone.
//           </p>
//           <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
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
//               className="btn btn-danger"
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
//       <div className="card">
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


import { ConfirmDrawer } from '../../components/ui/ConfirmDrawer';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiCalendar, FiDollarSign, FiPercent, FiCreditCard, FiFilter, FiRefreshCw, FiPhone, FiFileText, FiTrash, FiRepeat } from 'react-icons/fi';
import { format } from 'date-fns';
import DataTable from '../../components/ui/DataTable';
import toast from 'react-hot-toast';
import { useGetAllEstimatesQuery, useDeleteEstimateMutation, useConvertEstimateMutation } from '../../store/api/estimateApi';

const EstimatesListPage = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'credit', 'non-credit'
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [convertTarget, setConvertTarget] = useState(null);
  const [convertGst, setConvertGst] = useState('3');
  const [convertInterstate, setConvertInterstate] = useState(false);

  // Fetch estimates using RTK Query
  const { data: estimates = [], isLoading, isError, refetch } = useGetAllEstimatesQuery();
  const [deleteEstimate, { isLoading: isCancelling }] = useDeleteEstimateMutation();
  const [convertEstimate, { isLoading: isConverting }] = useConvertEstimateMutation();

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

    const st = estimate.status || 'Active';
    if (['Active', 'Converted', 'Cancelled'].includes(statusFilter) && st !== statusFilter) return false;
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
    if (estimate.status === 'Converted' || estimate.status === 'Cancelled') {
      toast.error(`This estimate is ${estimate.status.toLowerCase()} and cannot be edited`);
      return;
    }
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
      await deleteEstimate({ id: estimateId, reason: cancelReason.trim() }).unwrap();
      toast.success('Estimate cancelled and stock released');
      setIsDeleteModalOpen(false);
      setCancelReason('');
      refetch();
    } catch (error) {
      console.error('Error cancelling estimate:', error);
      toast.error(error?.data?.message || 'Failed to cancel estimate');
    }
  };

  // Open cancel drawer
  const openDeleteModal = (estimate) => {
    if (estimate.status === 'Cancelled' || estimate.status === 'Converted') {
      toast.error(`This estimate is already ${estimate.status.toLowerCase()}`);
      return;
    }
    setSelectedEstimate(estimate);
    setCancelReason('');
    setIsDeleteModalOpen(true);
  };

  // Convert an estimate into a GST sale invoice
  const handleConvert = async () => {
    if (!convertTarget) return;
    const pct = parseFloat(convertGst);
    if (isNaN(pct) || pct < 0) {
      toast.error('Enter a valid GST %');
      return;
    }
    try {
      const res = await convertEstimate({
        id: convertTarget.estimate_id,
        gst_percentage: pct,
        is_interstate: convertInterstate,
      }).unwrap();
      toast.success(res?.message || 'Estimate converted to invoice');
      setConvertTarget(null);
      refetch();
      const saleId = res?.data?.sale_id;
      if (saleId) navigate(`/invoice/${saleId}`);
    } catch (error) {
      toast.error(error?.data?.message || 'Could not convert the estimate');
    }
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
          {row.status === 'Cancelled' || row.status === 'Converted' ? (
            <span
              className={`px-2 py-1 text-xs font-medium rounded-md ${
                row.status === 'Cancelled' ? 'bg-rose-100 text-rose-700' : 'bg-zinc-900 text-white'
              }`}
              title={row.cancel_reason || ''}
            >
              {row.status}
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
          {(row.status || 'Active') === 'Active' || row.status === 'Expired' ? (
            <button
              onClick={() => {
                setConvertGst('3');
                setConvertInterstate(false);
                setConvertTarget(row);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-900 hover:text-white transition-colors"
              title="Convert to sale invoice"
            >
              <FiRepeat size={13} /> Invoice
            </button>
          ) : row.status === 'Converted' && row.converted_sale_id ? (
            <button
              onClick={() => navigate(`/invoice/${row.converted_sale_id}`)}
              className="text-xs font-medium text-zinc-600 underline hover:text-zinc-900"
              title="Open the sale invoice"
            >
              View sale
            </button>
          ) : null}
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
        open={isDeleteModalOpen && !!selectedEstimate}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => handleDelete(selectedEstimate?.estimate_id)}
        title="Cancel Estimate"
        confirmText="Cancel Estimate"
        cancelText="Keep Estimate"
        tone="danger"
        loading={isCancelling}
        message={
          <>
            Cancel estimate <span className="font-semibold text-zinc-900">{selectedEstimate?.estimate_number || `#${selectedEstimate?.estimate_id}`}</span> for
            customer <span className="font-semibold text-zinc-900">{selectedEstimate?.Customer?.name || 'Unknown'}</span>?
            Its items are released back into stock. The estimate stays on record as cancelled.
          </>
        }
      >
        <label className="label" htmlFor="estCancelReason">Reason (optional)</label>
        <textarea
          id="estCancelReason"
          rows={3}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          className="input-field"
          placeholder="e.g. Customer did not proceed"
        />
      </ConfirmDrawer>
    );
  };

  // Convert drawer
  const ConvertDrawer = () => (
    <ConfirmDrawer
      open={!!convertTarget}
      onClose={() => setConvertTarget(null)}
      onConfirm={handleConvert}
      title="Convert to Sale Invoice"
      confirmText="Create Invoice"
      loading={isConverting}
      message={
        <>
          Create a GST sale invoice from estimate{' '}
          <span className="font-semibold text-zinc-900">{convertTarget?.estimate_number || `#${convertTarget?.estimate_id}`}</span>{' '}
          for <span className="font-semibold text-zinc-900">{convertTarget?.Customer?.name || 'Unknown'}</span>.
          The items are already reserved by the estimate, so stock does not change.
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="convertGst">GST %</label>
          <input
            id="convertGst"
            type="number"
            min="0"
            step="0.01"
            value={convertGst}
            onChange={(e) => setConvertGst(e.target.value)}
            className="input-field"
          />
        </div>
        <label className="mt-6 flex items-center gap-2 text-sm text-zinc-700">
          <input
            type="checkbox"
            checked={convertInterstate}
            onChange={(e) => setConvertInterstate(e.target.checked)}
            className="rounded border-zinc-300"
          />
          Inter-state (IGST)
        </label>
      </div>
    </ConfirmDrawer>
  );

  if (isError) {
    return (
      <div className="card">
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
      <div className="page-head">
        <h1 className="page-title">Estimates Management</h1>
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
              <option value="Active">Open estimates</option>
              <option value="Converted">Converted</option>
              <option value="Cancelled">Cancelled</option>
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

      {DeleteConfirmationModal()}
      {ConvertDrawer()}
    </motion.div>
  );
};

export default EstimatesListPage; 