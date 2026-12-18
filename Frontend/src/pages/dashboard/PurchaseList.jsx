import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiCalendar, FiCreditCard, FiFilter, FiPhone, FiEye, FiEdit, FiTrash2, FiCornerUpLeft } from 'react-icons/fi';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import { hasPermission } from '../../utils/permissions';
import {
  useGetPurchasesQuery,
  useDeletePurchaseMutation,
} from '../../store/api/purchaseApi';
import { useGetVendorsQuery } from '../../store/api/vendorApi';

const PurchaseListPage = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  // Fetch purchases using RTK Query
  const { data: purchaseData, isLoading: isPurchaseLoading, isError: isPurchaseError } = useGetPurchasesQuery();
  // Fetch vendors using RTK Query
  const { data: vendorData, isLoading: isVendorLoading, isError: isVendorError } = useGetVendorsQuery();

  // Extract purchases array from purchaseData.data.purchases, with fallback to empty array
  const purchases = Array.isArray(purchaseData?.data?.purchases) ? purchaseData.data.purchases : [];
  // Extract vendors array from vendorData.results, with fallback to empty array
  const vendors = Array.isArray(vendorData?.results) ? vendorData.results : [];

  // Map purchases with vendor details
  const purchasesWithVendors = purchases.map((purchase) => {
    const vendor = vendors.find((v) => v.vendor_id === purchase.vendor_id) || {};
    return {
      ...purchase,
      vendor: {
        name: vendor.name || 'Unknown',
        phone_number: vendor.phone || 'N/A',
      },
    };
  });

  console.log('Purchase API Response:', purchaseData);
  console.log('Purchases:', purchases);
  console.log('Vendor API Response:', vendorData);
  console.log('Vendors:', vendors);
  console.log('Purchases with Vendors:', purchasesWithVendors);

  // Filter purchases based on status, payment, and phone
  const filteredPurchases = purchasesWithVendors.filter((purchase) => {
    if (purchase.deleted_at) return false;
    if (statusFilter === 'credit' && !purchase.is_credit) return false;
    if (statusFilter === 'non-credit' && purchase.is_credit) return false;
    if (paymentFilter !== 'all' && purchase.payment_mode !== paymentFilter) return false;
    if (phoneSearch.trim() !== '') {
      const vendor = purchase.vendor;
      if (!vendor || !vendor.phone_number?.includes(phoneSearch.trim())) return false;
    }
    return true;
  });

  // Handle view purchase
 // In PurchaseListPage.js
const handleView = (purchase) => {
  navigate('/purchaseview', {
    state: { purchaseId: purchase.purchase_id },
  });
};

  // Handle edit purchase
// src/pages/PurchaseListPage.js
const handleEdit = (purchase) => {
  if (!hasPermission('write')) {
    toast.error("You don't have permission to edit purchases.");
    return;
  }
  navigate('/purchasemaster', {
    state: { purchaseId: purchase.purchase_id, isEdit: true },
  });
};

  // Open delete confirmation modal
  const openDeleteModal = (purchase) => {
    if (!hasPermission('delete')) {
      toast.error("You don't have permission to delete purchases.");
      return;
    }
    setSelectedPurchase(purchase);
    setIsDeleteModalOpen(true);
  };

  // Handle purchase deletion
  const [deletePurchase] = useDeletePurchaseMutation();
  const handleDelete = async () => {
    if (!hasPermission('delete')) {
      toast.error("You don't have permission to delete purchases.");
      setIsDeleteModalOpen(false);
      return;
    }
    try {
      await deletePurchase(selectedPurchase.purchase_id).unwrap();
      toast.success('Purchase deleted successfully');
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Error deleting purchase:', error);
      toast.error('Failed to delete purchase');
    }
  };

  // Table columns
  const columns = [
    {
      key: 'purchase_id',
      header: 'Purchase ID',
      sortable: true,
    },
    {
      key: 'vendor_name',
      header: 'Vendor',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUser className="mr-2 text-primary-500" />
          <span>{row.vendor?.name || 'Unknown'}</span>
        </div>
      ),
    },
    {
      key: 'phone_number',
      header: 'Phone',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiPhone className="mr-2 text-gray-400" />
          <span>{row.vendor?.phone_number || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'purchase_date',
      header: 'Purchase Date',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-400" />
          <span>{format(new Date(row.purchase_date), 'PP')}</span>
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Total Amount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <span className="mr-2 text-green-500">₹</span>
          <span>{parseFloat(row.total_amount).toFixed(2)}</span>
        </div>
      ),
    },
    {
      key: 'discount_amount',
      header: 'Discount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <span className="mr-2 text-amber-500">₹</span>
          <span>{parseFloat(row.discount_amount).toFixed(2)}</span>
        </div>
      ),
    },
    {
      key: 'final_amount',
      header: 'Final Amount',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <span className="mr-2 text-green-500">₹</span>
          <span>{parseFloat(row.final_amount).toFixed(2)}</span>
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
      key: 'is_credit',
      header: 'Credit Status',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-md ${
              row.is_credit
                ? 'bg-amber-100 text-amber-800'
                : 'bg-green-100 text-green-800'
            }`}
          >
            {row.is_credit ? 'Credit' : 'Paid'}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleView(row)} title="View">
            <FiEye className="text-blue-500 hover:text-blue-700" />
          </button>
          {hasPermission('write') && (
            <button onClick={() => handleEdit(row)} title="Edit">
              <FiEdit className="text-yellow-500 hover:text-yellow-700" />
            </button>
          )}
          {hasPermission('write') && (
            <button onClick={() => navigate(`/purchase-returns?purchase=${row.purchase_id}`)} title="Return goods to vendor (debit note)">
              <FiCornerUpLeft className="text-zinc-600 hover:text-zinc-900" />
            </button>
          )}
          {hasPermission('delete') && (
            <button onClick={() => openDeleteModal(row)} title="Delete">
              <FiTrash2 className="text-red-500 hover:text-red-700" />
            </button>
          )}
        </div>
      ),
    },
  ];

  // Predefined payment mode options
  const paymentModes = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'];

  // Delete modal footer
  const deleteModalFooter = (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setIsDeleteModalOpen(false)}
      >
        Cancel
      </button>
      <button
        type="button"
        className="btn btn-danger"
        onClick={handleDelete}
      >
        Delete Purchase
      </button>
    </>
  );

  // Combine loading and error states
  if (isPurchaseError || isVendorError) {
    return (
      <div className="card">
        <p className="text-red-500">
          Error loading {isPurchaseError ? 'purchases' : 'vendors'}. Please try again later.
        </p>
      </div>
    );
  }

  if (isPurchaseLoading || isVendorLoading) {
    return (
      <div className="card">
        <p>Loading purchases and vendors...</p>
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
        <h1 className="page-title">Purchase Management</h1>
        <div className="flex items-center gap-4">
          <div className="flex h-10 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 border-0 bg-transparent py-0 pl-1 pr-8 text-sm font-medium text-zinc-700 focus:ring-0"
            >
              <option value="all">All Credit Status</option>
              <option value="credit">Credit Only</option>
              <option value="non-credit">Non-Credit Only</option>
            </select>
          </div>
          <div className="flex h-10 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
            <FiCreditCard className="text-gray-500 ml-2" />
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="h-8 border-0 bg-transparent py-0 pl-1 pr-8 text-sm font-medium text-zinc-700 focus:ring-0"
            >
              <option value="all">All Payment Methods</option>
              {paymentModes.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>
          <div className="flex h-10 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
            <FiPhone className="text-gray-500 ml-2" />
            <input
              type="text"
              placeholder="Search by phone number"
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
              className="h-8 border-0 bg-transparent py-0 pl-1 pr-8 text-sm font-medium text-zinc-700 focus:ring-0"
            />
          </div>
          {hasPermission('write') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => navigate('/purchasemaster')}
            >
              <FiPlus className="mr-2" />
              Add Purchase
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredPurchases}
        columns={columns}
        isLoading={isPurchaseLoading || isVendorLoading}
        searchable
        pagination
      />

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Purchase"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete purchase{' '}
          <span className="font-semibold">#{selectedPurchase?.purchase_id}</span> for vendor{' '}
          <span className="font-semibold">{selectedPurchase?.vendor?.name || 'Unknown'}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this purchase may affect reports and financial records.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default PurchaseListPage;