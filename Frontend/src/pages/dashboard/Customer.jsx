import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiUser, FiPhone, FiMail, FiMapPin, FiToggleRight, FiFilter } from 'react-icons/fi';
import { useGetCustomersQuery, useAddCustomerMutation, useUpdateCustomerMutation, useDeleteCustomerMutation } from '../../store/api/customerApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';
import { hasPermission } from '../../utils/permissions';
import LoyaltyDrawer from '../../components/LoyaltyDrawer';
import CustomerHistoryDrawer from '../../components/CustomerHistoryDrawer';

// Optional fields go to the API as null instead of '' (dates reject empty strings)
const OPTIONAL_FIELDS = ['email', 'address', 'pan_number', 'aadhaar_last4', 'gstin', 'state', 'date_of_birth', 'anniversary_date'];
const cleanCustomerForm = (form) => {
  const out = { ...form };
  OPTIONAL_FIELDS.forEach((k) => {
    if (out[k] === '' || out[k] === undefined) out[k] = null;
  });
  return out;
};

const Customers = () => {
  const [loyaltyFor, setLoyaltyFor] = useState(null);
  const [historyFor, setHistoryFor] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    pan_number: '',
    aadhaar_last4: '',
    gstin: '',
    state: '',
    date_of_birth: '',
    anniversary_date: '',
    is_deleted: false
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetCustomersQuery();
  const [addCustomer, { isLoading: isAdding }] = useAddCustomerMutation();
  const [updateCustomer, { isLoading: isUpdating }] = useUpdateCustomerMutation();
  const [deleteCustomer, { isLoading: isDeleting }] = useDeleteCustomerMutation();

  // Extract customers from the API response
  const customers = apiResponse?.results || [];

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching customers...');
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
      console.log('Customers from results:', apiResponse.results);
      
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
        const deletedCustomers = apiResponse.results.filter(c => isDeleted(c.is_deleted));
        console.log('Customers with is_deleted parsed as true:', deletedCustomers);
        console.log('is_deleted values:', apiResponse.results.map(c => ({
          id: c.customer_id,
          name: c.name,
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

  // Filter customers based on status filter
  const filteredCustomers = customers.filter(customer => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(customer.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(customer.is_deleted);
    return true;
  });

  // Debug filtered customers
  useEffect(() => {
    console.log('Filtered customers:', filteredCustomers);
    console.log('Current filter:', statusFilter);
  }, [filteredCustomers, statusFilter]);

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
    
    if (!formData.name.trim()) {
      errors.name = 'Customer name is required';
    }
    
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d{10,15}$/.test(formData.phone.replace(/[^\d]/g, ''))) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (formData.pan_number && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.pan_number)) {
      errors.pan_number = 'PAN looks like ABCDE1234F';
    }
    if (formData.aadhaar_last4 && !/^\d{4}$/.test(formData.aadhaar_last4)) {
      errors.aadhaar_last4 = 'Enter only the last 4 digits';
    }
    if (formData.gstin && !/^[0-9]{2}[A-Z0-9]{13}$/.test(formData.gstin)) {
      errors.gstin = 'GSTIN has 15 characters, starting with the 2-digit state code';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (customer = null) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Write permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!customer
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: create/edit customers');
      toast.error("You don't have permission to create or edit customers.");
      return;
    }
    
    if (customer) {
      setSelectedCustomer(customer);
      setFormData({
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        address: customer.address || '',
        pan_number: customer.pan_number || '',
        aadhaar_last4: customer.aadhaar_last4 || '',
        gstin: customer.gstin || '',
        state: customer.state || '',
        date_of_birth: customer.date_of_birth || '',
        anniversary_date: customer.anniversary_date || '',
        is_deleted: isDeleted(customer.is_deleted)
      });
    } else {
      setSelectedCustomer(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
        pan_number: '',
        aadhaar_last4: '',
        gstin: '',
        state: '',
        date_of_birth: '',
        anniversary_date: '',
        is_deleted: false
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (customer) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete permissions check:', { 
      permissions, 
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission denied: delete customers');
      toast.error("You don't have permission to delete customers.");
      return;
    }
    
    console.log('Permission granted: delete customers');
    setSelectedCustomer(customer);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (customer) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Status toggle permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: update customer status');
      toast.error("You don't have permission to change customer status.");
      return;
    }
    
    try {
      // Toggle based on is_deleted instead of status
      const currentIsDeleted = isDeleted(customer.is_deleted);
      const newStatus = !currentIsDeleted;
      
      console.log('Toggling customer status:', { 
        customer_id: customer.customer_id, 
        name: customer.name,
        current_is_deleted: customer.is_deleted, 
        current_is_deleted_parsed: currentIsDeleted,
        new_is_deleted: newStatus 
      });
      
      await updateCustomer({
        id: customer.customer_id,
        is_deleted: newStatus
      }).unwrap();
      
      // Set filter to show all customers
      setStatusFilter('all');
      
      toast.success(`Customer ${newStatus ? 'deactivated' : 'activated'} successfully`);
      
      // Force refetch after status change
      console.log('Refetching customers after status change...');
      await refetch();
      console.log('Customers refetched');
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
      isEdit: !!selectedCustomer
    });
    
    if (!hasWritePermission) {
      console.log('Permission check failed: create/edit customers');
      toast.error("You don't have permission to create or edit customers.");
      setIsModalOpen(false);
      return;
    }
    
    if (!validateForm()) return;
    
    try {
      // Get current user ID for created_by/updated_by
      const currentEmployeeId = parseInt(localStorage.getItem('employeeId'), 10) || null;
      
      if (selectedCustomer) {
        // Update existing customer
        await updateCustomer({
          id: selectedCustomer.customer_id,
          ...cleanCustomerForm(formData),
          updated_by: currentEmployeeId
        }).unwrap();
        toast.success('Customer updated successfully');
      } else {
        // Add new customer
        const newCustomerData = {
          ...cleanCustomerForm(formData),
          is_deleted: Boolean(formData.is_deleted),
          created_by: currentEmployeeId,
          updated_by: currentEmployeeId
        };
        await addCustomer(newCustomerData).unwrap();
        toast.success('Customer added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle customer deletion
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
      console.log('Permission check failed: delete customers');
      toast.error("You don't have permission to delete customers.");
      setIsDeleteModalOpen(false);
      return;
    }
    
    console.log('Proceeding with customer deletion');
    try {
      await deleteCustomer(selectedCustomer.customer_id).unwrap();
      toast.success('Customer deleted successfully');
      setIsDeleteModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Table columns
  const columns = [
    {
      key: 'customer_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'name',
      header: 'Customer Name',
      sortable: true,
      render: (row) => (
        <button type="button" className="flex items-center text-left hover:underline" title="Purchase history" onClick={(e) => { e.stopPropagation(); setHistoryFor(row); }}>
          <FiUser className="mr-2 text-primary-500" />
          <span>{row.name}</span>
        </button>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiPhone className="mr-2 text-blue-500" />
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
          <FiMail className="mr-2 text-gray-500" />
          <span>{row.email || '-'}</span>
        </div>
      ),
    },
    {
      key: 'pan_number',
      header: 'PAN',
      sortable: true,
      render: (row) => <span className="font-mono text-xs">{row.pan_number || '-'}</span>,
    },
    {
      key: 'loyalty_points',
      header: 'Points',
      sortable: true,
      render: (row) => (
        <button
          type="button"
          onClick={() => setLoyaltyFor(row)}
          className="rounded-md border border-zinc-200 px-2 py-0.5 text-xs font-semibold text-zinc-800 hover:border-zinc-900"
          title="Loyalty points"
        >
          <span className="num">{row.loyalty_points || 0}</span> pts
        </button>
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
      header: 'Registered',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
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
        form="customerForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedCustomer ? 'Updating...' : 'Adding...'}`
          : `${selectedCustomer ? 'Update' : 'Add'} Customer`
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
        className="btn btn-danger"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? 'Deleting...' : 'Delete Customer'}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      <FormField
        label="Customer Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="Enter customer name"
        error={formErrors.name}
        required
        icon={<FiUser className="h-5 w-5 text-gray-400" />}
      />
      
      <FormField
        label="Phone Number"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        placeholder="Enter phone number"
        error={formErrors.phone}
        required
        icon={<FiPhone className="h-5 w-5 text-gray-400" />}
      />
      
      <FormField
        label="Email Address"
        name="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="Enter email address (optional)"
        error={formErrors.email}
        icon={<FiMail className="h-5 w-5 text-gray-400" />}
      />
      
      <div className="mt-4">
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Address
        </label>
        <div className="relative mt-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiMapPin className="h-5 w-5 text-gray-400" />
          </div>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="3"
            className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
            placeholder="Enter customer address (optional)"
          />
        </div>
      </div>
      
      <div className="mt-5 rounded-xl border border-zinc-200 p-4">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">KYC & tax (needed for bills of ₹2 lakh+ and B2B)</div>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <FormField
            label="PAN"
            name="pan_number"
            value={formData.pan_number}
            onChange={(e) => setFormData({ ...formData, pan_number: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) })}
            placeholder="ABCDE1234F"
            error={formErrors.pan_number}
          />
          <FormField
            label="Aadhaar (last 4 digits)"
            name="aadhaar_last4"
            value={formData.aadhaar_last4}
            onChange={(e) => setFormData({ ...formData, aadhaar_last4: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            placeholder="1234"
            error={formErrors.aadhaar_last4}
          />
          <FormField
            label="GSTIN (business customers)"
            name="gstin"
            value={formData.gstin}
            onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15) })}
            placeholder="33ABCDE1234F1Z5"
            error={formErrors.gstin}
          />
          <FormField
            label="State"
            name="state"
            value={formData.state}
            onChange={handleChange}
            placeholder="Tamil Nadu"
          />
          <FormField
            label="Date of birth"
            name="date_of_birth"
            type="date"
            value={formData.date_of_birth}
            onChange={handleChange}
          />
          <FormField
            label="Anniversary"
            name="anniversary_date"
            type="date"
            value={formData.anniversary_date}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="label">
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
            className="input-field pr-10"
          >
            <option value="false">Active</option>
            <option value="true">Inactive</option>
          </select>
        </div>
        <div className="mt-1 text-sm text-gray-500">
          {formData.is_deleted ? "This customer will be marked as inactive" : "This customer will be active"}
        </div>
      </div>
    </>
  );

  if (isError) {
    return (
      <div className="card">
        <p className="text-red-500">Error loading customers. Please try again later.</p>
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
      <div className="page-head">
        <h1 className="page-title">Customer Management</h1>
        <div className="flex items-center gap-4">
          <div className="flex h-10 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 border-0 bg-transparent py-0 pl-1 pr-8 text-sm font-medium text-zinc-700 focus:ring-0"
            >
              <option value="all">All Customers</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button
            className="btn btn-secondary flex items-center"
            onClick={() => {
              refetch();
              toast.success("Customers refreshed");
            }}
            disabled={isLoading}
          >
            <svg className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          {/* Only show Add Customer button if user has write permission */}
          {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
            >
              <FiPlus className="mr-2" />
              Add Customer
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredCustomers}
        columns={columns}
        isLoading={isLoading}
        onEdit={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') ? openModal : null}
        onDelete={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'delete' || p === 'admin') ? openDeleteModal : null}
        searchable
        pagination
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCustomer ? 'Edit Customer' : 'Add New Customer'}
        footer={modalFooter}
      >
        <form id="customerForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      <LoyaltyDrawer customer={loyaltyFor} onClose={() => setLoyaltyFor(null)} />
      <CustomerHistoryDrawer customer={historyFor} onClose={() => setHistoryFor(null)} />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Customer"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the customer <span className="font-semibold">{selectedCustomer?.name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this customer may affect sales records, estimates, and other related data.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Customers;


