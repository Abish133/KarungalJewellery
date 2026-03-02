import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiLayers, FiCalendar, FiUser, FiToggleRight, FiFilter } from 'react-icons/fi';
import { useGetSubcategoriesQuery, useAddSubcategoryMutation, useUpdateSubcategoryMutation, useDeleteSubcategoryMutation } from '../../store/api/subcategoryApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';
import { hasPermission } from '../../utils/permissions';

const Subcategories = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    subcategory_name: '',
    value_added:'',
    is_deleted: false,
  });
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetSubcategoriesQuery();
  const [addSubcategory, { isLoading: isAdding }] = useAddSubcategoryMutation();
  const [updateSubcategory, { isLoading: isUpdating }] = useUpdateSubcategoryMutation();
  const [deleteSubcategory, { isLoading: isDeleting }] = useDeleteSubcategoryMutation();

  const subcategories = apiResponse?.results || [];

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching subcategories...');
      try {
        const result = await refetch();
        console.log('Refetch result:', result);
      } catch (error) {
        console.error('Error refetching:', error);
      }
    };
    
    loadData();
  }, [refetch]);

  // Debug what data we're receiving
  useEffect(() => {
    if (apiResponse) {
      console.log('Raw API response:', apiResponse);
      console.log('Subcategories from results:', apiResponse.results);
      
      if (apiResponse.count !== undefined) {
        console.log('Pagination data:', {
          count: apiResponse.count,
          totalPages: apiResponse.totalPages,
          currentPage: apiResponse.currentPage
        });
      }
      
      if (apiResponse.results && apiResponse.results.length > 0) {
        const deletedSubcategories = apiResponse.results.filter(c => isDeleted(c.is_deleted));
        console.log('Subcategories with is_deleted parsed as true:', deletedSubcategories);
        console.log('is_deleted values:', apiResponse.results.map(c => ({
          id: c.subcategory_id,
          name: c.subcategory_name,
          value_added:c.value_added,
          is_deleted: c.is_deleted,
          type: typeof c.is_deleted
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

  // Filter subcategories based on status filter
  const filteredSubcategories = subcategories.filter(subcategory => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(subcategory.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(subcategory.is_deleted);
    return true;
  });

  // Debug filtered subcategories
  useEffect(() => {
    console.log('Filtered subcategories:', filteredSubcategories);
    console.log('Current filter:', statusFilter);
  }, [filteredSubcategories, statusFilter]);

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
    
    if (!formData.subcategory_name.trim()) {
      errors.subcategory_name = 'Subcategory name is required';
    }
    if (!formData.value_added.trim()) {
      errors.value_added = 'value_added is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (subcategory = null) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Write permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!subcategory
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: create/edit subcategories');
      toast.error("You don't have permission to create or edit subcategories.");
      return;
    }
    
    if (subcategory) {
      setSelectedSubcategory(subcategory);
      setFormData({
        subcategory_name: subcategory.subcategory_name,
        value_added:subcategory.value_added,
        is_deleted: isDeleted(subcategory.is_deleted)
      });
    } else {
      setSelectedSubcategory(null);
      setFormData({
        subcategory_name: '',
        value_added:'',
        is_deleted: false
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (subcategory) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete permissions check:', { 
      permissions, 
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission denied: delete subcategories');
      toast.error("You don't have permission to delete subcategories.");
      return;
    }
    
    console.log('Permission granted: delete subcategories');
    setSelectedSubcategory(subcategory);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (subcategory) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Status toggle permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: update subcategory status');
      toast.error("You don't have permission to change subcategory status.");
      return;
    }
    
    try {
      const currentIsDeleted = isDeleted(subcategory.is_deleted);
      const newStatus = !currentIsDeleted;
      
      console.log('Toggling subcategory status:', { 
        subcategory_id: subcategory.subcategory_id, 
        subcategory_name: subcategory.subcategory_name,
        value_added:subcategory.value_added,
        current_is_deleted: subcategory.is_deleted, 
        current_is_deleted_parsed: currentIsDeleted,
        new_is_deleted: newStatus 
      });
      
      await updateSubcategory({
        id: subcategory.subcategory_id,
        is_deleted: newStatus
      }).unwrap();
      
      setStatusFilter('all');
      
      toast.success(`Subcategory ${newStatus ? 'deactivated' : 'activated'} successfully`);
      
      console.log('Refetching subcategories after status change...');
      await refetch();
      console.log('Subcategories refetched');
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    // Get userId from localStorage for tracking who creates/updates records
    const userId = localStorage.getItem('userId');
    
    console.log('Write action permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!selectedSubcategory
    });
    
    if (!hasWritePermission) {
      console.log('Permission check failed: create/edit subcategories');
      toast.error("You don't have permission to create or edit subcategories.");
      setIsModalOpen(false);
      return;
    }
    
    if (!validateForm()) return;
    
    // Get the current user ID from localStorage
    // const userId = localStorage.getItem('userId');
    
    try {
      if (selectedSubcategory) {
        // For updates, only set the updated_by field
        await updateSubcategory({
          id: selectedSubcategory.subcategory_id,
          ...formData,
          updated_by: userId // Add the user ID as updated_by
        }).unwrap();
        toast.success('Subcategory updated successfully');
      } else {
        // For new records, set both created_by and updated_by fields
        const newSubcategoryData = {
          ...formData,
          is_deleted: Boolean(formData.is_deleted),
          created_by: userId, // Add the user ID as created_by
          updated_by: userId  // Add the user ID as updated_by too for new entries
        };
        await addSubcategory(newSubcategoryData).unwrap();
        toast.success('Subcategory added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle subcategory deletion
  const handleDelete = async () => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete action permissions check:', { 
      permissions, 
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission check failed: delete subcategories');
      toast.error("You don't have permission to delete subcategories.");
      setIsDeleteModalOpen(false);
      return;
    }
    
    console.log('Proceeding with subcategory deletion');
    try {
      await deleteSubcategory(selectedSubcategory.subcategory_id).unwrap();
      toast.success('Subcategory deleted successfully');
      setIsDeleteModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Table columns
  const columns = [
    {
      key: 'subcategory_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'subcategory_name',
      header: 'Subcategory Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiLayers className="mr-2 text-primary-500" />
          <span>{row.subcategory_name}</span>
        </div>
      ),
    },
    {
      key: 'value_added',
      header: 'Value Added',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiLayers className="mr-2 text-primary-500" />
          <span>{row.value_added}</span>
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
        form="subcategoryForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedSubcategory ? 'Updating...' : 'Adding...'}`
          : `${selectedSubcategory ? 'Update' : 'Add'} Subcategory`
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
        {isDeleting ? 'Deleting...' : 'Delete Subcategory'}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      <FormField
        label="Subcategory Name"
        name="subcategory_name"
        value={formData.subcategory_name}
        onChange={handleChange}
        placeholder="Enter subcategory name (e.g., Ring, Necklace)"
        error={formErrors.subcategory_name}
        required
        icon={<FiLayers className="h-5 w-5 text-gray-400" />}
      />
       <FormField
        label="Value Added"
        name="value_added"
        value={formData.value_added}
        onChange={handleChange}
        placeholder="Enter value added in percentage(%)"
        error={formErrors.value_added}
        required
        icon={<FiLayers className="h-5 w-5 text-gray-400" />}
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
          {formData.is_deleted ? "This subcategory will be marked as inactive" : "This subcategory will be active"}
        </div>
      </div>
    </>
  );

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading subcategories. Please try again later.</p>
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
        <h1 className="text-2xl font-semibold text-gray-800">Jewelry Subcategories</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Subcategories</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => {
              refetch();
              toast.success("Subcategories refreshed");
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
              <FiPlus className="mr-2" />
              Add Subcategory
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredSubcategories}
        columns={columns}
        isLoading={isLoading}
        onEdit={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') ? openModal : null}
        onDelete={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'delete' || p === 'admin') ? openDeleteModal : null}
        searchable
        pagination
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedSubcategory ? 'Edit Subcategory' : 'Add New Subcategory'}
        footer={modalFooter}
      >
        <form id="subcategoryForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Subcategory"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the subcategory <span className="font-semibold">{selectedSubcategory?.subcategory_name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this subcategory may affect related data.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Subcategories;