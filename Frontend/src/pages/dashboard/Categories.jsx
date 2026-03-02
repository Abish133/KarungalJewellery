import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTag, FiCalendar, FiUser, FiToggleRight, FiFilter } from 'react-icons/fi';
import { useGetCategoriesQuery, useAddCategoryMutation, useUpdateCategoryMutation, useDeleteCategoryMutation } from '../../store/api/categoryApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';
import { hasPermission } from '../../utils/permissions';

const Categories = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    category_name: '',
    is_deleted: false
  });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetCategoriesQuery({ page: currentPage, limit: pageSize });
  const [addCategory, { isLoading: isAdding }] = useAddCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();

  // Extract categories from the API response
  const categories = apiResponse?.results || [];
  const totalCount = apiResponse?.count || 0;
  const totalPages = apiResponse?.totalPages || 1;

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching categories...');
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

  // Debug what data we're receiving
  useEffect(() => {
    if (apiResponse) {
      console.log('Raw API response:', apiResponse);
      console.log('Categories from results:', apiResponse.results);
      
      // Check for pagination data
      if (apiResponse.count !== undefined) {
        console.log('Pagination data:', {
          count: apiResponse.count,
          totalPages: apiResponse.totalPages,
          currentPage: apiResponse.currentPage
        });
      }
      
      // Check various is_deleted representations
      if (apiResponse.results && apiResponse.results.length > 0) {
        const deletedCategories = apiResponse.results.filter(c => isDeleted(c.is_deleted));
        console.log('Categories with is_deleted parsed as true:', deletedCategories);
        console.log('is_deleted values:', apiResponse.results.map(c => ({
          id: c.category_id,
          name: c.category_name,
          is_deleted: c.is_deleted,
          type: typeof c.is_deleted
        })));
      }
    }
  }, [apiResponse]);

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

  // Filter categories based on status filter
  const filteredCategories = categories.filter(category => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(category.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(category.is_deleted);
    return true;
  });

  // Handler to reset page when changing page size
  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Debug filtered categories
  useEffect(() => {
    console.log('Filtered categories:', filteredCategories);
    console.log('Current filter:', statusFilter);
  }, [filteredCategories, statusFilter]);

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
    
    if (!formData.category_name.trim()) {
      errors.category_name = 'Category name is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (category = null) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Write permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!category
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: create/edit categories');
      toast.error("You don't have permission to create or edit categories.");
      return;
    }
    
    if (category) {
      setSelectedCategory(category);
      setFormData({
        category_name: category.category_name,
        is_deleted: isDeleted(category.is_deleted)
      });
    } else {
      setSelectedCategory(null);
      setFormData({
        category_name: '',
        is_deleted: false
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (category) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete permissions check:', { 
      permissions, 
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission denied: delete categories');
      toast.error("You don't have permission to delete categories.");
      return;
    }
    
    console.log('Permission granted: delete categories');
    setSelectedCategory(category);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (category) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Status toggle permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: update category status');
      toast.error("You don't have permission to change category status.");
      return;
    }
    
    try {
      // Toggle based on is_deleted instead of status
      const currentIsDeleted = isDeleted(category.is_deleted);
      const newStatus = !currentIsDeleted;
      
      console.log('Toggling category status:', { 
        category_id: category.category_id, 
        category_name: category.category_name,
        current_is_deleted: category.is_deleted, 
        current_is_deleted_parsed: currentIsDeleted,
        new_is_deleted: newStatus 
      });
      
      await updateCategory({
        id: category.category_id,
        is_deleted: newStatus
      }).unwrap();
      
      // Set filter to show all categories
      setStatusFilter('all');
      
      toast.success(`Category ${newStatus ? 'deactivated' : 'activated'} successfully`);
      
      // Force refetch after status change
      console.log('Refetching categories after status change...');
      await refetch();
      console.log('Categories refetched');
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
      isEdit: !!selectedCategory
    });
    
    if (!hasWritePermission) {
      console.log('Permission check failed: create/edit categories');
      toast.error("You don't have permission to create or edit categories.");
      setIsModalOpen(false);
      return;
    }
    
    if (!validateForm()) return;
    
    // Get the current user ID from localStorage
    const userId = localStorage.getItem('userId');
    
    try {
      if (selectedCategory) {
        // Update existing category - add updated_by field
        await updateCategory({
          id: selectedCategory.category_id,
          ...formData,
          updated_by: userId // Add the user ID as updated_by
        }).unwrap();
        toast.success('Category updated successfully');
      } else {
        // Add new category - add both created_by and updated_by fields
        const newCategoryData = {
          ...formData,
          is_deleted: Boolean(formData.is_deleted),
          created_by: userId, // Add the user ID as created_by
          updated_by: userId  // Add the user ID as updated_by too for new entries
        };
        await addCategory(newCategoryData).unwrap();
        toast.success('Category added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle category deletion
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
      console.log('Permission check failed: delete categories');
      toast.error("You don't have permission to delete categories.");
      setIsDeleteModalOpen(false);
      return;
    }
    
    console.log('Proceeding with category deletion');
    try {
      await deleteCategory(selectedCategory.category_id).unwrap();
      toast.success('Category deleted successfully');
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

  // Table columns
  const columns = [
    {
      key: 'category_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'category_name',
      header: 'Category Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiTag className="mr-2 text-primary-500" />
          <span>{row.category_name}</span>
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
        form="categoryForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedCategory ? 'Updating...' : 'Adding...'}`
          : `${selectedCategory ? 'Update' : 'Add'} Category`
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
        {isDeleting ? 'Deleting...' : 'Delete Category'}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      <FormField
        label="Category Name"
        name="category_name"
        value={formData.category_name}
        onChange={handleChange}
        placeholder="Enter category name (e.g., Gold, Silver)"
        error={formErrors.category_name}
        required
        icon={<FiTag className="h-5 w-5 text-gray-400" />}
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
          {formData.is_deleted ? "This category will be marked as inactive" : "This category will be active"}
        </div>
      </div>
    </>
  );

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading categories. Please try again later.</p>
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
        <h1 className="text-2xl font-semibold text-gray-800">Metal Categories</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Categories</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => {
              refetch();
              toast.success("Categories refreshed");
            }}
            disabled={isLoading}
          >
            <svg className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          {/* Only show Add Category button if user has write permission */}
          {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
            >
              <FiPlus className="mr-2" />
              Add Category
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredCategories}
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
        title={selectedCategory ? 'Edit Category' : 'Add New Category'}
        footer={modalFooter}
      >
        <form id="categoryForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Category"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the category <span className="font-semibold">{selectedCategory?.category_name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this category may affect rates and other related data.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Categories;