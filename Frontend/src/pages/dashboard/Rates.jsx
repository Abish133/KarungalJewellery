import DataTable from "../../components/ui/DataTable";
import FormField from "../../components/ui/FormField";
import Modal from "../../components/ui/Modal";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { BiRupee } from "react-icons/bi";
import { FiCalendar, FiFilter, FiPlus } from "react-icons/fi";
import { useGetCategoriesQuery } from "../../store/api/categoryApi";
import { useAddRateMutation, useDeleteRateMutation, useGetRatesQuery, useUpdateRateMutation } from "../../store/api/rateApi";
import { hasPermission } from "../../utils/permissions";

const Rates = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    category_id: '',
    rate_per_gram: '',
    rate_date: new Date().toISOString().split('T')[0],
    is_deleted: false
  });
  const [selectedRate, setSelectedRate] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetRatesQuery({ page: currentPage, limit: pageSize });
  const { data: categoriesData } = useGetCategoriesQuery();
  const [addRate, { isLoading: isAdding }] = useAddRateMutation();
  const [updateRate, { isLoading: isUpdating }] = useUpdateRateMutation();
  const [deleteRate, { isLoading: isDeleting }] = useDeleteRateMutation();

  // Extract rates from the API response
  const rates = apiResponse?.results || [];
  const totalCount = apiResponse?.count || 0;
  const totalPages = apiResponse?.totalPages || 1;

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching rates...');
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

  // Helper function to safely convert is_deleted to boolean
  const isDeleted = (value) => {
    // Convert string '0'/'1', number 0/1, or boolean false/true to boolean
    if (typeof value === 'string') {
      return value === '1' || value === 'true';
    }
    if (typeof value === 'number') {
      return value === 1;
    }
    return Boolean(value);
  };

  // Filter rates based on status filter
  const filteredRates = rates.filter(rate => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(rate.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(rate.is_deleted);
    return true;
  });

  // Prepare category options for dropdown
  const categoryOptions = (categoriesData?.results || [])
    .filter(category => !isDeleted(category.is_deleted))
    .map(category => ({
      value: category.category_id,
      label: category.category_name
    }));

  // Add category names to rates for display
  const ratesWithCategoryNames = filteredRates.map(rate => {
    const category = (categoriesData?.results || []).find(
      c => c.category_id === rate.category_id
    );
    return {
      ...rate,
      category_name: category ? category.category_name : 'Unknown Category'
    };
  });

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: null });
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.category_id) {
      errors.category_id = 'Category is required';
    }
    
    if (!formData.rate_per_gram) {
      errors.rate_per_gram = 'Rate per gram is required';
    } else if (isNaN(formData.rate_per_gram) || parseFloat(formData.rate_per_gram) <= 0) {
      errors.rate_per_gram = 'Rate must be a positive number';
    }
    
    if (!formData.rate_date) {
      errors.rate_date = 'Date is required';
    }
    
    // Check if we're creating a new rate and a rate already exists for this category and date
    if (!selectedRate) {
      const existingRate = rates.find(
        rate => rate.category_id == formData.category_id && 
                new Date(rate.rate_date).toISOString().split('T')[0] === formData.rate_date
      );
      
      if (existingRate) {
        errors.duplicate = `A rate already exists for this category on ${formData.rate_date}`;
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (rate = null) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Write permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!rate
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: create/edit rates');
      toast.error("You don't have permission to create or edit rates.");
      return;
    }
    
    if (rate) {
      setSelectedRate(rate);
      setFormData({
        category_id: rate.category_id,
        rate_per_gram: rate.rate_per_gram,
        rate_date: new Date(rate.rate_date).toISOString().split('T')[0],
        is_deleted: isDeleted(rate.is_deleted)
      });
    } else {
      setSelectedRate(null);
      setFormData({
        category_id: '',
        rate_per_gram: '',
        rate_date: new Date().toISOString().split('T')[0],
        is_deleted: false
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (rate) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete permissions check:', {
      permissions,
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission denied: delete rates');
      toast.error("You don't have permission to delete rates.");
      return;
    }
    
    console.log('Permission granted: delete rates');
    setSelectedRate(rate);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (rate) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Status toggle permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: update rate status');
      toast.error("You don't have permission to change rate status.");
      return;
    }
    
    try {
      // Toggle based on is_deleted instead of status
      const currentIsDeleted = isDeleted(rate.is_deleted);
      const newStatus = !currentIsDeleted;
      
      console.log('Toggling rate status:', {
        rate_id: rate.rate_id,
        category_name: rate.category_name,
        current_is_deleted: rate.is_deleted,
        current_is_deleted_parsed: currentIsDeleted,
        new_is_deleted: newStatus
      });
      
      await updateRate({
        id: rate.rate_id,
        is_deleted: newStatus
      }).unwrap();
      
      // Set filter to show all rates
      setStatusFilter('all');
      
      toast.success(`Rate ${newStatus ? 'deactivated' : 'activated'} successfully`);
      
      // Force refetch after status change
      console.log('Refetching rates after status change...');
      await refetch();
      console.log('Rates refetched');
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Write action permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!selectedRate
    });
    
    if (!hasWritePermission) {
      console.log('Permission check failed: create/edit rates');
      toast.error("You don't have permission to create or edit rates.");
      setIsModalOpen(false);
      return;
    }
    
    if (!validateForm()) return;
    
    try {
      // Check if we're creating a new rate but a rate already exists for this category and date
      if (!selectedRate) {
        const existingRate = rates.find(
          rate => rate.category_id == formData.category_id && 
                  new Date(rate.rate_date).toISOString().split('T')[0] === formData.rate_date
        );
        
        if (existingRate) {
          // Switch to update mode instead of create
          const shouldUpdate = window.confirm(
            `A rate already exists for this category on ${formData.rate_date}. Do you want to update the existing rate instead?`
          );
          
          if (shouldUpdate) {
            await updateRate({
              id: existingRate.rate_id,
              ...formData,
            }).unwrap();
            toast.success('Rate updated successfully');
            setIsModalOpen(false);
            refetch();
            return;
          } else {
            return; // User chose not to update, so exit without doing anything
          }
        }
      }

      if (selectedRate) {
        // Update existing rate
        await updateRate({
          id: selectedRate.rate_id,
          ...formData,
        }).unwrap();
        toast.success('Rate updated successfully');
      } else {
        // Add new rate - ensure is_deleted is set properly
        const newRateData = {
          ...formData,
          is_deleted: Boolean(formData.is_deleted)
        };
        await addRate(newRateData).unwrap();
        toast.success('Rate added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle rate deletion
  const handleDelete = async () => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete action permissions check:', {
      permissions,
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission check failed: delete rates');
      toast.error("You don't have permission to delete rates.");
      setIsDeleteModalOpen(false);
      return;
    }
    
    console.log('Proceeding with rate deletion');
    try {
      await deleteRate(selectedRate.rate_id).unwrap();
      toast.success('Rate deleted successfully');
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
      key: 'rate_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'category_name',
      header: 'Category',
      sortable: true,
    },
    {
      key: 'rate_per_gram',
      header: 'Rate (₹/g)',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <BiRupee className="text-yellow-500" />
          <span>{parseFloat(row.rate_per_gram).toFixed(2)}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => {
        // Use is_deleted to determine status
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
      key: 'rate_date',
      header: 'Date',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-400" />
          <span>{new Date(row.rate_date).toLocaleDateString()}</span>
        </div>
      ),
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
        form="rateForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedRate ? 'Updating...' : 'Adding...'}`
          : `${selectedRate ? 'Update' : 'Add'} Rate`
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
          <>Delete Rate</>
        )}
      </button>
    </>
  );

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading rates. Please try again later.</p>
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
        <h1 className="text-2xl font-semibold text-gray-800">Metal Rates</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Rates</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => {
              refetch();
              toast.success("Rates refreshed");
            }}
            disabled={isLoading}
          >
            <svg className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          {/* Only show Add Rate button if user has write permission */}
          {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
              disabled={categoryOptions.length === 0}
            >
              <FiPlus className="mr-2" />
              Add Rate
            </button>
          )}
        </div>
      </div>

      {categoryOptions.length === 0 && (
        <div className="card bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Please add metal categories before adding rates.
              </p>
            </div>
          </div>
        </div>
      )}

      <DataTable
        data={ratesWithCategoryNames}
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

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedRate ? 'Edit Rate' : 'Add New Rate'}
        footer={modalFooter}
      >
        <form id="rateForm" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {formErrors.duplicate && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-red-700">
                      {formErrors.duplicate}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="form-group">
              <label className="form-label">Metal Category</label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="" disabled>Select a category</option>
                {categoryOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {formErrors.category_id && (
                <div className="text-red-500 text-sm mt-1">{formErrors.category_id}</div>
              )}
            </div>

            <FormField
              label="Rate per gram (₹/g)"
              name="rate_per_gram"
              type="number"
              value={formData.rate_per_gram}
              onChange={handleChange}
              placeholder="Enter rate per gram"
              error={formErrors.rate_per_gram}
              required
              icon={<BiRupee className="h-5 w-5 text-yellow-500" />}
            />

            <FormField
              label="Date"
              name="rate_date"
              type="date"
              value={formData.rate_date}
              onChange={handleChange}
              error={formErrors.rate_date}
              required
              icon={<FiCalendar className="h-5 w-5 text-gray-400" />}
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
                {formData.is_deleted ? "This rate will be marked as inactive" : "This rate will be active"}
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Rate"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete this rate record for <span className="font-semibold">{selectedRate?.category_name}</span> on <span className="font-semibold">{selectedRate && new Date(selectedRate?.rate_date || selectedRate?.created_at).toLocaleDateString()}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this rate may affect calculations and other related data.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Rates;