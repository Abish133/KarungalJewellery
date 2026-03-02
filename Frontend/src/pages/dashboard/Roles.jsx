import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiUserCheck, FiCalendar, FiUser, FiLock, FiToggleRight, FiMonitor, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useGetRolesQuery, useAddRoleMutation, useUpdateRoleMutation, useDeleteRoleMutation } from '../../store/api/roleApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';
import usePermission from '../../hooks/usePermission';
import { navigation as dashboardNavigation } from '../../components/layout/DashboardLayout';

const Roles = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    role_name: '',
    permissions: ['read'],
    screen_access: [],
    is_deleted: false
  });
  const [selectedRole, setSelectedRole] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState('basic'); // 'basic' or 'screens'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'
  const { hasPermission, isAdmin } = usePermission();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetRolesQuery({ page: currentPage, limit: pageSize });
  const [addRole, { isLoading: isAdding }] = useAddRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();
  const [deleteRole, { isLoading: isDeleting }] = useDeleteRoleMutation();

  // Extract roles from the API response
  const roles = apiResponse?.results || [];
  const totalCount = apiResponse?.count || 0;
  const totalPages = apiResponse?.totalPages || 1;

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    refetch();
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

  // Filter roles based on status filter
  const filteredRoles = roles.filter(role => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(role.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(role.is_deleted);
    return true;
  });

  // Handler to reset page when changing page size
  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Available permissions
  const availablePermissions = [
    { value: 'read', label: 'Read (View Data)' },
    { value: 'write', label: 'Write (Create/Edit)' },
    { value: 'delete', label: 'Delete (Remove Data)' }
  ];

  // Use available screens from dashboard layout
  const availableScreens = dashboardNavigation
    .filter(item => item.screenId) // Only include items with screenId
    .map(item => ({ 
      value: item.screenId, 
      label: item.name, 
      icon: item.icon // Use the actual icon component instead of just the name
    }));

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: null });
    }
  };

  // Handle checkbox change for permissions
  const handlePermissionChange = (permission) => {
    const currentPermissions = [...formData.permissions];
    
    if (currentPermissions.includes(permission)) {
      // Remove the permission if it's already included
      setFormData({
        ...formData,
        permissions: currentPermissions.filter(p => p !== permission)
      });
    } else {
      // Add the permission if it's not already included
      setFormData({
        ...formData,
        permissions: [...currentPermissions, permission]
      });
    }
    
    // Clear error if any permissions selected
    if (formErrors.permissions) {
      setFormErrors({ ...formErrors, permissions: null });
    }
  };

  // Handle checkbox change for screen access
  const handleScreenAccessChange = (screen) => {
    const currentScreenAccess = [...formData.screen_access];
    
    if (currentScreenAccess.includes(screen)) {
      // Remove the screen if it's already included
      setFormData({
        ...formData,
        screen_access: currentScreenAccess.filter(s => s !== screen)
      });
    } else {
      // Add the screen if it's not already included
      setFormData({
        ...formData,
        screen_access: [...currentScreenAccess, screen]
      });
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (role) => {
    if (!hasPermission('update')) {
      toast.error("You don't have permission to update role status");
      return;
    }
    
    try {
      // Don't allow deactivating the Admin role
      if (role.role_name === 'Admin' && !isDeleted(role.is_deleted)) {
        toast.error('Cannot deactivate the Admin role');
        return;
      }

      const currentIsDeleted = isDeleted(role.is_deleted);
      const newStatus = !currentIsDeleted;
      
      await updateRole({
        id: role.role_id,
        is_deleted: newStatus
      }).unwrap();
      
      toast.success(`Role ${newStatus ? 'deactivated' : 'activated'} successfully`);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Select all screens
  const selectAllScreens = () => {
    setFormData({
      ...formData,
      screen_access: availableScreens.map(screen => screen.value)
    });
  };

  // Deselect all screens
  const deselectAllScreens = () => {
    setFormData({
      ...formData,
      screen_access: []
    });
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.role_name.trim()) {
      errors.role_name = 'Role name is required';
    }
    
    if (formData.permissions.length === 0) {
      errors.permissions = 'At least one permission must be selected';
    }

    if (formData.screen_access.length === 0) {
      errors.screen_access = 'At least one screen must be selected';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (role = null) => {
    if (role) {
      setSelectedRole(role);
      setFormData({
        role_name: role.role_name,
        permissions: role.permissions || ['read'],
        screen_access: role.screen_access || [],
        is_deleted: isDeleted(role.is_deleted)
      });
    } else {
      setSelectedRole(null);
      setFormData({
        role_name: '',
        permissions: ['read'],
        screen_access: ['profile'], // Default to at least profile access
        is_deleted: false
      });
    }
    setFormErrors({});
    setActiveTab('basic');
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (role) => {
    // Don't allow deleting the Admin role
    if (role.role_name === 'Admin') {
      toast.error('Cannot delete the Admin role');
      return;
    }
    
    setSelectedRole(role);
    setIsDeleteModalOpen(true);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      if (selectedRole) {
        // Update existing role
        await updateRole({
          id: selectedRole.role_id,
          ...formData,
        }).unwrap();
        toast.success('Role updated successfully');
      } else {
        // Add new role
        await addRole(formData).unwrap();
        toast.success('Role added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle role deletion
  const handleDelete = async () => {
    try {
      await deleteRole(selectedRole.role_id).unwrap();
      toast.success('Role deleted successfully');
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
      key: 'role_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'role_name',
      header: 'Role Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUserCheck className="mr-2 text-primary-500" />
          <span>{row.role_name}</span>
        </div>
      ),
    },
    {
      key: 'permissions',
      header: 'Permissions',
      sortable: false,
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.permissions.map(permission => (
            <span 
              key={permission}
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                permission === 'admin' 
                  ? 'bg-purple-100 text-purple-800' 
                  : permission === 'delete' 
                    ? 'bg-red-100 text-red-800' 
                    : permission === 'write' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
              }`}
            >
              {permission}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'screen_access',
      header: 'Screen Access',
      sortable: false,
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.screen_access && row.screen_access.length > 0 ? (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
              {row.screen_access.length} screens
            </span>
          ) : (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              No access
            </span>
          )}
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
              disabled={!hasPermission('update')}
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

  // Modal tabs
  const renderTabs = () => (
    <div className="flex mb-4 border-b">
      <button
        type="button"
        className={`px-4 py-2 font-medium ${
          activeTab === 'basic' 
            ? 'text-primary-600 border-b-2 border-primary-600' 
            : 'text-gray-500 hover:text-gray-700'
        }`}
        onClick={() => setActiveTab('basic')}
      >
        Basic Information
      </button>
      <button
        type="button"
        className={`px-4 py-2 font-medium ${
          activeTab === 'screens' 
            ? 'text-primary-600 border-b-2 border-primary-600' 
            : 'text-gray-500 hover:text-gray-700'
        }`}
        onClick={() => setActiveTab('screens')}
      >
        Screen Access
      </button>
    </div>
  );

  // Modal content
  const renderModalContent = () => {
    if (activeTab === 'basic') {
      return (
        <>
          <FormField
            label="Role Name"
            type="text"
            name="role_name"
            value={formData.role_name}
            onChange={handleChange}
            placeholder="Enter role name"
            error={formErrors.role_name}
            required
          />

          <div className="mb-4">
            <label className="form-label">
              Permissions <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2 mt-2">
              {availablePermissions.map(permission => (
                <div key={permission.value} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`permission-${permission.value}`}
                    className="form-checkbox h-5 w-5 text-primary-600 rounded"
                    checked={formData.permissions.includes(permission.value)}
                    onChange={() => handlePermissionChange(permission.value)}
                  />
                  <label htmlFor={`permission-${permission.value}`} className="ml-2 text-gray-700">
                    {permission.label}
                  </label>
                </div>
              ))}
            </div>
            {formErrors.permissions && (
              <div className="text-red-500 text-sm mt-1">{formErrors.permissions}</div>
            )}
          </div>

          {selectedRole && (
            <div className="flex items-center mt-4">
              <input
                id="is_deleted"
                name="is_deleted"
                type="checkbox"
                checked={formData.is_deleted}
                onChange={(e) => setFormData({
                  ...formData,
                  is_deleted: e.target.checked
                })}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                disabled={selectedRole?.role_name === 'Admin'}
              />
              <label htmlFor="is_deleted" className="ml-2 block text-sm text-gray-900">
                Mark as inactive
              </label>
              {selectedRole?.role_name === 'Admin' && (
                <span className="ml-2 text-xs text-yellow-600">
                  (Admin role cannot be deactivated)
                </span>
              )}
            </div>
          )}
        </>
      );
    } else {
      return (
        <>
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="form-label">
                Screen Access <span className="text-red-500">*</span>
              </label>
              <div className="flex space-x-2">
                <button
                  type="button"
                  className="text-xs px-2 py-1 rounded bg-gray-200 hover:bg-gray-300 text-gray-700"
                  onClick={selectAllScreens}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="text-xs px-2 py-1 rounded bg-gray-200 hover:bg-gray-300 text-gray-700"
                  onClick={deselectAllScreens}
                >
                  Deselect All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {availableScreens.map(screen => (
                <div key={screen.value} className="flex items-center bg-gray-50 p-3 rounded border">
                  <input
                    type="checkbox"
                    id={`screen-${screen.value}`}
                    className="form-checkbox h-5 w-5 text-primary-600 rounded"
                    checked={formData.screen_access.includes(screen.value)}
                    onChange={() => handleScreenAccessChange(screen.value)}
                  />
                  <div className="ml-2">
                    <label htmlFor={`screen-${screen.value}`} className="text-gray-700 font-medium">
                      {screen.label}
                    </label>
                    <p className="text-gray-500 text-xs">{screen.value}</p>
                  </div>
                </div>
              ))}
            </div>
            {formErrors.screen_access && (
              <div className="text-red-500 text-sm mt-1">{formErrors.screen_access}</div>
            )}
          </div>
        </>
      );
    }
  };

  // Handle edit action for DataTable
  const handleEditRole = (role) => {
    openModal(role);
  };

  // Handle delete action for DataTable
  const handleDeleteRole = (role) => {
    if (role.role_name === 'Admin') {
      toast.error('Cannot delete Admin role');
      return;
    }
    setSelectedRole(role);
    setIsDeleteModalOpen(true);
  };

  // Render the component
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">User Roles</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Roles</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-primary flex items-center"
            onClick={() => openModal()}
            disabled={!hasPermission('create')}
          >
            <FiPlus className="mr-2" />
            Add Role
          </button>
        </div>
      </div>

      <DataTable
        data={filteredRoles}
        columns={columns}
        isLoading={isLoading}
        searchable
        pagination
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        itemsPerPage={pageSize}
        onItemsPerPageChange={handlePageSizeChange}
        totalCount={totalCount}
        onEdit={handleEditRole}
        onDelete={handleDeleteRole}
      />

      {/* Add/Edit Role Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedRole ? 'Edit Role' : 'Add Role'}
        footer={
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
              form="roleForm"
              className="btn btn-primary"
              disabled={isAdding || isUpdating}
            >
              {isAdding || isUpdating
                ? selectedRole ? 'Updating...' : 'Adding...'
                : selectedRole ? 'Update' : 'Add'
              }
            </button>
          </>
        }
      >
        {renderTabs()}
        <form id="roleForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Role"
        footer={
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
              {isDeleting ? 'Deleting...' : 'Delete Role'}
            </button>
          </>
        }
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the role <span className="font-semibold">{selectedRole?.role_name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Any users assigned to this role will lose their permissions.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Roles; 