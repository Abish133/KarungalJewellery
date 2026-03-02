import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiCalendar, FiMail, FiPhone, FiTag, FiToggleRight, FiMapPin, FiLock, FiHome, FiFilter } from 'react-icons/fi';
import { useGetEmployeesQuery, useAddEmployeeMutation, useUpdateEmployeeMutation, useDeleteEmployeeMutation } from '../../store/api/employeeApi';
import { useGetRolesQuery } from '../../store/api/roleApi';
import { useGetStoresQuery } from '../../store/api/storeApi'; // Import storeApi
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';

const Employees = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    email: '',
    phone: '',
    role_id: '',
    store_id: '1', // Default store ID
    address: '',
    date_of_birth: '',
    joining_date: new Date().toISOString().split('T')[0],
    password: '',
    profile_image: '',
    account_status: 'Active',
    is_deleted: false,
  });
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState('personal');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetEmployeesQuery({ 
    page: currentPage, 
    limit: pageSize 
  });
  const { data: roles = [], isLoading: isRolesLoading, isError: isRolesError } = useGetRolesQuery();
  const { data: stores, isLoading: isStoresLoading, isError: isStoresError } = useGetStoresQuery(); // Fetch stores
  const [addEmployee, { isLoading: isAdding }] = useAddEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee, { isLoading: isDeleting }] = useDeleteEmployeeMutation();

  // Extract employees from the API response
  const employees = apiResponse?.results || [];
  const totalCount = apiResponse?.count || 0;
  const totalPages = apiResponse?.totalPages || 1;

  // Get current user ID from localStorage (assuming it's stored after login)
  const currentUserId = localStorage.getItem('userId') || null;
  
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
    
  // Force refetch on initial load
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching employees...');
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

  // Filter employees based on status - bring back client-side filtering
  const filteredEmployees = employees.filter((employee) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(employee.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(employee.is_deleted);
    return true;
  });

  // Handler to reset page when changing page size
  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Function to get the store display name
  const getStoreName = (storeId) => {
    if (isStoresLoading) return 'Loading store...';
    if (isStoresError || !stores || !stores.results || !Array.isArray(stores.results)) {
      return 'Not assigned';
    }
    const store = stores.results.find((s) => s.store_id === storeId);
    if (store && store.store_name) return store.store_name;
    return 'Not assigned';
  };

  // Function to get the role display name
  const getRoleName = (roleId) => {
    if (isRolesLoading) return 'Loading role...';
    if (isRolesError || !roles || !roles.results || !Array.isArray(roles.results)) {
      // Fallback to hardcoded mapping
      if (roleId === 2) return 'Manager';
      return roleId ? `Role ID: ${roleId}` : 'Not assigned';
    }
    const role = roles.results.find((r) => r.role_id === roleId);
    if (role && role.role_name) return role.role_name;
    // Fallback to hardcoded mapping
    if (roleId === 2) return 'Manager';
    return roleId ? `Role ID: ${roleId}` : 'Not assigned';
  };

  // Format roles for dropdown
  const roleOptions = roles.results?.map((role) => ({
    value: role.role_id.toString(),
    label: role.role_name,
  })) || [];

  // Format stores for dropdown
  const storeOptions = stores?.results?.map((store) => ({
    value: store.store_id.toString(),
    label: store.store_name,
  })) || [{ value: '1', label: 'Main Store' }];

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: null });
    }
  };

  // Validate form based on active tab
  const validateForm = () => {
    const errors = {};
    if (activeTab === 'personal') {
      if (!formData.full_name.trim()) errors.full_name = 'Full name is required';
      if (!formData.username.trim()) {
        errors.username = 'Username is required';
      } else if (formData.username.length < 4) {
        errors.username = 'Username must be at least 4 characters';
      }
      if (!formData.email.trim()) {
        errors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errors.email = 'Invalid email address';
      }
      if (!formData.role_id) errors.role_id = 'Role is required';
      if (!formData.store_id) errors.store_id = 'Store is required';
      if (!selectedEmployee && !formData.password) {
        errors.password = 'Password is required for new employees';
      } else if (!selectedEmployee && formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      } else if (selectedEmployee && formData.password && formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
      if (!formData.account_status) errors.account_status = 'Account status is required';
    } else if (activeTab === 'employment') {
      if (!formData.joining_date) errors.joining_date = 'Joining date is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (employee = null) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    if (!hasWritePermission) {
      toast.error("You don't have permission to create or edit employees.");
      return;
    }

    setActiveTab('personal');
    if (employee) {
      setSelectedEmployee(employee);
      setFormData({
        full_name: employee.full_name || '',
        username: employee.username || '',
        email: employee.email || '',
        phone: employee.phone || '',
        role_id: employee.role_id ? employee.role_id.toString() : '',
        store_id: employee.store_id ? employee.store_id.toString() : '1',
        address: employee.address || '',
        date_of_birth: employee.date_of_birth ? new Date(employee.date_of_birth).toISOString().split('T')[0] : '',
        joining_date: employee.joining_date ? new Date(employee.joining_date).toISOString().split('T')[0] : '',
        password: '',
        profile_image: employee.profile_image || '',
        account_status: employee.account_status || 'Active',
        is_deleted: isDeleted(employee.is_deleted),
      });
    } else {
      setSelectedEmployee(null);
      setFormData({
        full_name: '',
        username: '',
        email: '',
        phone: '',
        role_id: roleOptions[0]?.value || '',
        store_id: storeOptions[0]?.value || '1',
        address: '',
        date_of_birth: '',
        joining_date: new Date().toISOString().split('T')[0],
        password: '',
        profile_image: '',
        account_status: 'Active',
        is_deleted: false,
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (employee) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    if (!hasDeletePermission) {
      toast.error("You don't have permission to delete employees.");
      return;
    }
    if (employee.role_id === 1 && employees.filter((e) => e.role_id === 1 && !isDeleted(e.is_deleted)).length <= 1) {
      toast.error('Cannot delete the last administrator.');
      return;
    }
    setSelectedEmployee(employee);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (employee) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    if (!hasWritePermission) {
      toast.error("You don't have permission to change employee status.");
      return;
    }
    try {
      if (
        employee.role_id === 1 &&
        !isDeleted(employee.is_deleted) &&
        employees.filter((e) => e.role_id === 1 && !isDeleted(e.is_deleted)).length <= 1
      ) {
        toast.error('Cannot deactivate the last active administrator.');
        return;
      }
      const currentIsDeleted = isDeleted(employee.is_deleted);
      const newStatus = !currentIsDeleted;
      await updateEmployee({
        id: employee.employee_id,
        is_deleted: newStatus,
        updated_by: currentUserId,
      }).unwrap();
      setStatusFilter('all');
      toast.success(`Employee ${newStatus ? 'deactivated' : 'activated'} successfully`);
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
      toast.error("You don't have permission to create or edit employees.");
      setIsModalOpen(false);
      return;
    }
    if (!validateForm()) return;
    if (activeTab === 'personal') {
      setActiveTab('employment');
      return;
    }
    if (!currentUserId) {
      toast.error('User ID not found. Please log in again.');
      setIsModalOpen(false);
      return;
    }
    try {
      const employeeData = {
        ...formData,
        date_of_birth: formData.date_of_birth || null,
        joining_date: formData.joining_date || null,
        account_status: formData.account_status,
        is_deleted: Boolean(formData.is_deleted),
        profile_image: formData.profile_image || null,
      };
      if (selectedEmployee) {
        if (formData.password && formData.password.trim() !== '') {
          employeeData.password = formData.password.trim();
        }
        employeeData.updated_by = parseInt(currentUserId);
        console.log('Updating employee data:', {
          id: selectedEmployee.employee_id,
          ...employeeData,
          password: employeeData.password ? '***' : undefined,
        });
        await updateEmployee({
          id: selectedEmployee.employee_id,
          ...employeeData,
        }).unwrap();
        toast.success('Employee updated successfully');
      } else {
        if (!formData.password || formData.password.trim() === '') {
          setFormErrors({ ...formErrors, password: 'Password is required for new employees' });
          setActiveTab('personal');
          return;
        }
        if (formData.password.length < 6) {
          setFormErrors({ ...formErrors, password: 'Password must be at least 6 characters' });
          setActiveTab('personal');
          return;
        }
        employeeData.password = formData.password.trim();
        employeeData.created_by = parseInt(currentUserId);
        console.log('Creating employee data:', { ...employeeData, password: '***' });
        await addEmployee(employeeData).unwrap();
        toast.success('Employee added successfully');
        setIsModalOpen(false);
        refetch();
      }
    } catch (error) {
      console.error('API Error:', error);
      if (error?.data?.message) {
        if (error.data.message.includes('Email already exists')) {
          setFormErrors({ ...formErrors, email: 'This email is already in use' });
          setActiveTab('personal');
        } else if (error.data.message.includes('Username already exists')) {
          setFormErrors({ ...formErrors, username: 'This username is already in use' });
          setActiveTab('personal');
        } else if (error.data.message.includes('Password')) {
          setFormErrors({ ...formErrors, password: error.data.message });
          setActiveTab('personal');
        } else {
          toast.error(error.data.message);
        }
      } else {
        toast.error('An error occurred');
      }
    }
  };
  // Handle employee deletion
  const handleDelete = async () => {
    try {
      await deleteEmployee(selectedEmployee.employee_id).unwrap();
      toast.success('Employee deleted successfully');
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
    { key: 'employee_id', header: 'ID', sortable: true },
    {
      key: 'full_name',
      header: 'Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUser className="mr-2 text-primary-500" />
          <div>
            <span>{row.full_name}</span>
            <div className="text-xs text-gray-500">{row.username}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Contact',
      sortable: true,
      render: (row) => (
        <div>
          <div className="flex items-center">
            <FiMail className="mr-1 text-gray-400 h-4 w-4" />
            <span>{row.email}</span>
          </div>
          {row.phone && (
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <FiPhone className="mr-1 text-gray-400 h-3 w-3" />
              <span>{row.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'role_name',
      header: 'Role',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiTag className="mr-2 text-primary-500" />
          <span>{getRoleName(row.role_id)}</span>
        </div>
      ),
    },
    {
      key: 'store_name',
      header: 'Store',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiHome className="mr-2 text-primary-500" />
          <span>{getStoreName(row.store_id)}</span>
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
                isActive ? 'bg-green-500 hover:bg-green-600 focus:ring-green-400' : 'bg-red-500 hover:bg-red-600 focus:ring-red-400'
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
                isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        );
      },
    },
    {
      key: 'joining_date',
      header: 'Joined',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-gray-400" />
          <span>{row.joining_date ? new Date(row.joining_date).toLocaleDateString() : 'N/A'}</span>
        </div>
      ),
    },
  ];

  // Modal footer buttons
  const modalFooter = (
    <>
      <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)} disabled={isAdding || isUpdating}>
        Cancel
      </button>
      <button type="submit" form="employeeForm" className="btn btn-primary" disabled={isAdding || isUpdating}>
        {isAdding || isUpdating
          ? selectedEmployee
            ? 'Updating...'
            : 'Adding...'
          : activeTab === 'personal'
          ? 'Next'
          : selectedEmployee
          ? 'Update'
          : 'Add'}
      </button>
    </>
  );

  // Delete modal footer
  const deleteModalFooter = (
    <>
      <button type="button" className="btn btn-secondary" onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting}>
        Cancel
      </button>
      <button
        type="button"
        className="btn bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? 'Deleting...' : 'Delete Employee'}
      </button>
    </>
  );

  // Render modal content
  const renderModalContent = () => (
    <form id="employeeForm" onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-6 border-b border-gray-200">
        <div className="flex space-x-4">
          <button
            type="button"
            className={`pb-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'personal' ? 'border-primary-500 text-primary-500' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('personal')}
          >
            Personal Information
          </button>
          <button
            type="button"
            className={`pb-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'employment' ? 'border-primary-500 text-primary-500' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('employment')}
          >
            Employment Details
          </button>
        </div>
      </div>
      {activeTab === 'personal' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Full Name"
              name="full_name"
              type="text"
              value={formData.full_name}
              onChange={handleChange}
              error={formErrors.full_name}
              required
              icon={<FiUser className="h-5 w-5 text-gray-400" />}
              placeholder="Enter full name"
            />
            <FormField
              label="Username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              error={formErrors.username}
              required
              icon={<FiUser className="h-5 w-5 text-gray-400" />}
              placeholder="Enter username"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={formErrors.email}
              required
              icon={<FiMail className="h-5 w-5 text-gray-400" />}
              placeholder="Enter email address"
            />
            <FormField
              label="Phone"
              name="phone"
              type="text"
              value={formData.phone}
              onChange={handleChange}
              error={formErrors.phone}
              icon={<FiPhone className="h-5 w-5 text-gray-400" />}
              placeholder="Enter phone number"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Role"
              name="role_id"
              type="select"
              value={formData.role_id}
              onChange={handleChange}
              error={formErrors.role_id}
              required
              icon={<FiTag className="h-5 w-5 text-gray-400" />}
              options={roleOptions}
            />
            <FormField
              label="Store"
              name="store_id"
              type="select"
              value={formData.store_id}
              onChange={handleChange}
              error={formErrors.store_id}
              required
              icon={<FiHome className="h-5 w-5 text-gray-400" />}
              options={storeOptions}
            />
          </div>
          {!selectedEmployee && (
            <FormField
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={formErrors.password}
              required
              icon={<FiLock className="h-5 w-5 text-gray-400" />}
              placeholder="Enter password"
            />
          )}
          {selectedEmployee && (
            <FormField
              label="Password (leave blank to keep current)"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={formErrors.password}
              icon={<FiLock className="h-5 w-5 text-gray-400" />}
              placeholder="Enter new password"
            />
          )}
        </div>
      )}
      {activeTab === 'employment' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Joining Date"
              name="joining_date"
              type="date"
              value={formData.joining_date}
              onChange={handleChange}
              error={formErrors.joining_date}
              required
              icon={<FiCalendar className="h-5 w-5 text-gray-400" />}
            />
            <FormField
              label="Date of Birth"
              name="date_of_birth"
              type="date"
              value={formData.date_of_birth}
              onChange={handleChange}
              error={formErrors.date_of_birth}
              icon={<FiCalendar className="h-5 w-5 text-gray-400" />}
            />
          </div>
          <FormField
            label="Address"
            name="address"
            type="textarea"
            value={formData.address}
            onChange={handleChange}
            error={formErrors.address}
            icon={<FiMapPin className="h-5 w-5 text-gray-400" />}
            placeholder="Enter address"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Account Status"
              name="account_status"
              type="select"
              value={formData.account_status}
              onChange={handleChange}
              error={formErrors.account_status}
              required
              icon={<FiToggleRight className="h-5 w-5 text-gray-400" />}
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
                { value: 'Suspended', label: 'Suspended' },
                { value: 'Terminated', label: 'Terminated' },
              ]}
            />
            <div className="flex items-center mt-4">
              <input
                id="is_deleted"
                name="is_deleted"
                type="checkbox"
                checked={formData.is_deleted}
                onChange={(e) => setFormData({ ...formData, is_deleted: e.target.checked })}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="is_deleted" className="ml-2 block text-sm text-gray-900">
                Mark as deleted
              </label>
            </div>
          </div>
        </div>
      )}
    </form>
  );

  // Determine total count for client-side filtering with server-side pagination
  const filteredCount = statusFilter === 'all' ? totalCount : filteredEmployees.length;

  // Data being rendered should be from the server-side paginated data, but filtered client-side
  const dataToRender = filteredEmployees;
  
  // For filtered data, we might need to adjust some pagination items, but still use server pagination
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (isError || isStoresError || isRolesError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading data. Please try again later.</p>
        <button onClick={refetch} className="btn btn-primary mt-2">
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Employee Management</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Employees</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => {
              refetch();
              toast.success('Employees refreshed');
            }}
            disabled={isLoading}
          >
            <svg
              className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
          {JSON.parse(localStorage.getItem('permissions') || '[]').some((p) => p === 'write' || p === 'admin') && (
            <button className="btn btn-primary flex items-center" onClick={() => openModal()}>
              <FiPlus className="mr-2" />
              Add Employee
            </button>
          )}
        </div>
      </div>
      <DataTable
        data={dataToRender}
        columns={columns}
        isLoading={isLoading}
        onEdit={openModal}
        onDelete={openDeleteModal}
        searchable
        pagination
        currentPage={currentPage}
        onPageChange={handlePageChange}
        itemsPerPage={pageSize}
        onItemsPerPageChange={handlePageSizeChange}
        totalCount={filteredCount}
      />
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
        footer={modalFooter}
        size="lg"
      >
        {renderModalContent()}
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Employee"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the employee <span className="font-semibold">{selectedEmployee?.full_name}</span>? This will deactivate their
          account and revoke all access.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Note:</strong> This is a soft delete. The employee record will be marked as deleted but remains in the database.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Employees;