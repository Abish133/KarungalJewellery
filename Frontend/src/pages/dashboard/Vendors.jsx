import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiPhone, FiMail, FiMapPin, FiToggleRight, FiFilter, FiCalendar } from 'react-icons/fi';
import { useGetVendorsQuery, useAddVendorMutation, useUpdateVendorMutation, useDeleteVendorMutation } from '../../store/api/vendorApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';

const Vendors = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    purity_percentage: '',
    is_deleted: false
  });
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetVendorsQuery({ page: currentPage, limit: pageSize });
  const [addVendor, { isLoading: isAdding }] = useAddVendorMutation();
  const [updateVendor, { isLoading: isUpdating }] = useUpdateVendorMutation();
  const [deleteVendor, { isLoading: isDeleting }] = useDeleteVendorMutation();

  // Extract vendors and pagination data from the API response
  const vendors = apiResponse?.results || [];
  const totalCount = apiResponse?.count || 0;
  const totalPages = apiResponse?.totalPages || 1;

  // Force refetch on initial load
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching vendors...');
      try {
        const result = await refetch();
        console.log('Refetch result:', result);
      } catch (error) {
        console.error('Error refetching:', error);
      }
    };
    loadData();
  }, [refetch]);

  // Reset page to 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  // Debug data
  useEffect(() => {
    if (apiResponse) {
      console.log('Raw API response:', apiResponse);
      console.log('Vendors from results:', apiResponse.results);
      if (apiResponse.count !== undefined) {
        console.log('Pagination data:', {
          count: apiResponse.count,
          totalPages: apiResponse.totalPages,
          currentPage: apiResponse.currentPage
        });
      }
      if (apiResponse.results && apiResponse.results.length > 0) {
        const deletedVendors = apiResponse.results.filter(v => isDeleted(v.is_deleted));
        console.log('Vendors with is_deleted parsed as true:', deletedVendors);
        console.log('is_deleted values:', apiResponse.results.map(v => ({
          id: v.vendor_id,
          name: v.name,
          is_deleted: v.is_deleted,
          type: typeof v.is_deleted
        })));
      }
    }
  }, [apiResponse]);

  // Helper function to safely convert is_deleted to boolean
  const isDeleted = (value) => {
    if (typeof value === 'string') {
      return value === '1' || value === 'true';
    }
    if (typeof value === 'number') {
      return value === 1;
    }
    return Boolean(value);
  };

  // Filter vendors based on status
  const filteredVendors = vendors.filter(vendor => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(vendor.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(vendor.is_deleted);
    return true;
  });

  // Debug filtered vendors
  useEffect(() => {
    console.log('Filtered vendors:', filteredVendors);
    console.log('Current filter:', statusFilter);
  }, [filteredVendors, statusFilter]);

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
    if (!formData.name.trim()) {
      errors.name = 'Vendor name is required';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }
    if (formData.purity_percentage && (isNaN(formData.purity_percentage) || formData.purity_percentage < 0 || formData.purity_percentage > 100)) {
      errors.purity_percentage = 'Purity percentage must be between 0 and 100';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (vendor = null) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    if (!hasWritePermission) {
      toast.error("You don't have permission to create or edit vendors.");
      return;
    }
    if (vendor) {
      setSelectedVendor(vendor);
      setFormData({
        name: vendor.name,
        phone: vendor.phone,
        email: vendor.email || '',
        address: vendor.address || '',
        purity_percentage: vendor.purity_percentage || '',
        is_deleted: isDeleted(vendor.is_deleted)
      });
    } else {
      setSelectedVendor(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
        purity_percentage: '',
        is_deleted: false
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (vendor) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    if (!hasDeletePermission) {
      toast.error("You don't have permission to delete vendors.");
      return;
    }
    setSelectedVendor(vendor);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (vendor) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    if (!hasWritePermission) {
      toast.error("You don't have permission to change vendor status.");
      return;
    }
    try {
      const currentIsDeleted = isDeleted(vendor.is_deleted);
      const newStatus = !currentIsDeleted;
      await updateVendor({
        id: vendor.vendor_id,
        is_deleted: newStatus
      }).unwrap();
      setStatusFilter('all');
      toast.success(`Vendor ${newStatus ? 'deactivated' : 'activated'} successfully`);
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
      toast.error("You don't have permission to create or edit vendors.");
      setIsModalOpen(false);
      return;
    }
    if (!validateForm()) return;
    
    // Get the current user ID from localStorage
    const userId = localStorage.getItem('userId');
    
    try {
      if (selectedVendor) {
        await updateVendor({
          id: selectedVendor.vendor_id,
          ...formData,
          purity_percentage: formData.purity_percentage ? parseFloat(formData.purity_percentage) : null,
          updated_by: userId
        }).unwrap();
        toast.success('Vendor updated successfully');
      } else {
        await addVendor({
          ...formData,
          purity_percentage: formData.purity_percentage ? parseFloat(formData.purity_percentage) : null,
          is_deleted: Boolean(formData.is_deleted),
          created_by: userId,
          updated_by: userId
        }).unwrap();
        toast.success('Vendor added successfully');
      }
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle vendor deletion
  const handleDelete = async () => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    if (!hasDeletePermission) {
      toast.error("You don't have permission to delete vendors.");
      setIsDeleteModalOpen(false);
      return;
    }
    try {
      await deleteVendor(selectedVendor.vendor_id).unwrap();
      toast.success('Vendor deleted successfully');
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
      key: 'vendor_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'name',
      header: 'Vendor Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUser className="mr-2 text-primary-500" />
          <span>{row.name}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiPhone className="mr-2 text-gray-400" />
          <span>{row.phone}</span>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiMail className="mr-2 text-gray-400" />
          <span>{row.email || '-'}</span>
        </div>
      ),
    },
    {
      key: 'purity_percentage',
      header: 'Purity %',
      sortable: true,
      render: (row) => (
        <span>{row.purity_percentage ? `${row.purity_percentage}%` : '-'}</span>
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
    {
      key: 'created_at',
      header: 'Created',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-400" />
          <span>{new Date(row.created_at).toLocaleDateString()}</span>
        </div>
      ),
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
        form="vendorForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedVendor ? 'Updating...' : 'Adding...'}`
          : `${selectedVendor ? 'Update' : 'Add'} Vendor`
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
        {isDeleting ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Deleting...
          </>
        ) : (
          <>Delete Vendor</>
        )}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      <FormField
        label="Vendor Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="Enter vendor name"
        error={formErrors.name}
        required
        icon={<FiUser className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="Phone"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        placeholder="Enter phone number"
        error={formErrors.phone}
        required
        icon={<FiPhone className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="Email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="Enter email (optional)"
        error={formErrors.email}
        icon={<FiMail className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="Address"
        name="address"
        value={formData.address}
        onChange={handleChange}
        placeholder="Enter address (optional)"
        error={formErrors.address}
        icon={<FiMapPin className="h-5 w-5 text-gray-400" />}
        textarea
      />
      <FormField
        label="Purity Percentage"
        name="purity_percentage"
        value={formData.purity_percentage}
        onChange={handleChange}
        placeholder="Enter purity percentage (optional)"
        error={formErrors.purity_percentage}
        type="number"
        step="0.01"
        min="0"
        max="100"
      />
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <div className="mt-1">
          <select
            name="is_deleted"
            value={formData.is_deleted ? "true" : "false"}
            onChange={(e) => {
              const value = e.target.value === "true";
              setFormData({ ...formData, is_deleted: value });
            }}
            className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            <option value="false">Active</option>
            <option value="true">Inactive</option>
          </select>
        </div>
        <div className="mt-1 text-sm text-gray-500">
          {formData.is_deleted ? "This vendor will be marked as inactive" : "This vendor will be active"}
        </div>
      </div>
    </>
  );

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading vendors. Please try again later.</p>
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Vendors</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Vendors</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => {
              refetch();
              toast.success("Vendors refreshed");
            }}
            disabled={isLoading}
          >
            <svg className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
            >
              <FiPlus classNameज="mr-2" />
              Add Vendor
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredVendors}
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
        title={selectedVendor ? 'Edit Vendor' : 'Add New Vendor'}
        footer={modalFooter}
      >
        <form id="vendorForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Vendor"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the vendor <span className="font-semibold">{selectedVendor?.name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this vendor may affect purchases and related data.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Vendors;