import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTag, FiCalendar, FiUser, FiToggleRight, FiFilter, FiMapPin, FiPhone, FiMail, FiFileText } from 'react-icons/fi';
import { useGetStoresQuery, useAddStoreMutation, useUpdateStoreMutation, useDeleteStoreMutation } from '../../store/api/storeApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';
import { hasPermission } from '../../utils/permissions';

const Stores = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    store_name: '',
    store_code: '',
    address: '',
    phone: '',
    email: '',
    GSTIN: '',
    PAN: '',
    image: '',
    is_deleted: 0
  });
  const [selectedStore, setSelectedStore] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetStoresQuery();
  const [addStore, { isLoading: isAdding }] = useAddStoreMutation();
  const [updateStore, { isLoading: isUpdating }] = useUpdateStoreMutation();
  const [deleteStore, { isLoading: isDeleting }] = useDeleteStoreMutation();

  // Extract stores from the API response
  const stores = apiResponse?.results || [];

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching stores...');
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
      console.log('Stores from results:', apiResponse.results);
      
      if (apiResponse.count !== undefined) {
        console.log('Pagination data:', {
          count: apiResponse.count,
          totalPages: apiResponse.totalPages,
          currentPage: apiResponse.currentPage
        });
      }
      
      if (apiResponse.results && apiResponse.results.length > 0) {
        const deletedStores = apiResponse.results.filter(s => isDeleted(s.is_deleted));
        console.log('Stores with is_deleted parsed as true:', deletedStores);
        console.log('is_deleted values:', apiResponse.results.map(s => ({
          id: s.store_id,
          name: s.store_name,
          is_deleted: s.is_deleted,
          type: typeof s.is_deleted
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

  // Filter stores based on status filter
  const filteredStores = stores.filter(store => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(store.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(store.is_deleted);
    return true;
  });

  // Debug filtered stores
  useEffect(() => {
    console.log('Filtered stores:', filteredStores);
    console.log('Current filter:', statusFilter);
  }, [filteredStores, statusFilter]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: null });
    }
  };

  // Handle image file selection and convert to base64
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
        if (formErrors.image) {
          setFormErrors({ ...formErrors, image: null });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.store_name.trim()) {
      errors.store_name = 'Store name is required';
    }
    if (!formData.store_code.trim()) {
      errors.store_code = 'Store code is required';
    }
    if (!formData.address.trim()) {
      errors.address = 'Address is required';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\+?\d{10,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      errors.phone = 'Invalid phone number';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Invalid email address';
    }
    
    // GSTIN validation (optional field, but validate if provided)
    if (formData.GSTIN.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.GSTIN)) {
      errors.GSTIN = 'Invalid GSTIN format';
    }
    
    // PAN validation (optional field, but validate if provided)
    if (formData.PAN.trim() && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.PAN)) {
      errors.PAN = 'Invalid PAN format';
    }
    
    // Image is optional, so no validation required unless you want to enforce specific rules
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (store = null) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Write permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!store
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: create/edit stores');
      toast.error("You don't have permission to create or edit stores.");
      return;
    }
    
    if (store) {
      setSelectedStore(store);
      setFormData({
        store_name: store.store_name,
        store_code: store.store_code,
        address: store.address,
        phone: store.phone,
        email: store.email,
        GSTIN: store.GSTIN || '',
        PAN: store.PAN || '',
        image: store.image || '',
        is_deleted: isDeleted(store.is_deleted)
      });
    } else {
      setSelectedStore(null);
      setFormData({
        store_name: '',
        store_code: '',
        address: '',
        phone: '',
        email: '',
        GSTIN: '',
        PAN: '',
        image: '',
        is_deleted: 0
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (store) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete permissions check:', { 
      permissions, 
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission denied: delete stores');
      toast.error("You don't have permission to delete stores.");
      return;
    }
    
    console.log('Permission granted: delete stores');
    setSelectedStore(store);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (store) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
    
    console.log('Status toggle permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasWritePermission) {
      console.log('Permission denied: update store status');
      toast.error("You don't have permission to change store status.");
      return;
    }
    
    try {
      const currentIsDeleted = isDeleted(store.is_deleted);
      const newStatus = !currentIsDeleted;
      
      console.log('Toggling store status:', { 
        store_id: store.store_id, 
        store_name: store.store_name,
        current_is_deleted: store.is_deleted, 
        current_is_deleted_parsed: currentIsDeleted,
        new_is_deleted: newStatus 
      });
      
      await updateStore({
        id: store.store_id,
        is_deleted: newStatus
      }).unwrap();
      
      setStatusFilter('all');
      
      toast.success(`Store ${newStatus ? 'deactivated' : 'activated'} successfully`);
      
      console.log('Refetching stores after status change...');
      await refetch();
      console.log('Stores refetched');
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
    
    console.log('Write action permissions check:', { 
      permissions, 
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!selectedStore
    });
    
    if (!hasWritePermission) {
      console.log('Permission check failed: create/edit stores');
      toast.error("You don't have permission to create or edit stores.");
      setIsModalOpen(false);
      return;
    }
    
    if (!validateForm()) return;
    
    try {
      if (selectedStore) {
        await updateStore({
          id: selectedStore.store_id,
          ...formData,
        }).unwrap();
        toast.success('Store updated successfully');
      } else {
        const newStoreData = {
          ...formData,
          is_deleted: Boolean(formData.is_deleted)
        };
        await addStore(newStoreData).unwrap();
        toast.success('Store added successfully');
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle store deletion
  const handleDelete = async () => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');
    
    console.log('Delete action permissions check:', { 
      permissions, 
      hasDeletePermission,
      role: localStorage.getItem('role')
    });
    
    if (!hasDeletePermission) {
      console.log('Permission check failed: delete stores');
      toast.error("You don't have permission to delete stores.");
      setIsDeleteModalOpen(false);
      return;
    }
    
    console.log('Proceeding with store deletion');
    try {
      await deleteStore(selectedStore.store_id).unwrap();
      toast.success('Store deleted successfully');
      setIsDeleteModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Table columns
  const columns = [
    {
      key: 'store_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'store_name',
      header: 'Store Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiTag className="mr-2 text-primary-500" />
          <span>{row.store_name}</span>
        </div>
      ),
    },
    {
      key: 'store_code',
      header: 'Store Code',
      sortable: true,
    },
    {
      key: 'address',
      header: 'Address',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiMapPin className="mr-2 text-gray-400" />
          <span>{row.address}</span>
        </div>
      ),
    },
    {
      key: 'GSTIN',
      header: 'GSTIN',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiFileText className="mr-2 text-gray-400" />
          <span>{row.GSTIN || '-'}</span>
        </div>
      ),
    },
    {
      key: 'PAN',
      header: 'PAN',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiFileText className="mr-2 text-gray-400" />
          <span>{row.PAN || '-'}</span>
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
          <span>{row.email}</span>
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
        form="storeForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating 
          ? `${selectedStore ? 'Updating...' : 'Adding...'}`
          : `${selectedStore ? 'Update' : 'Add'} Store`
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
        {isDeleting ? 'Deleting...' : 'Delete Store'}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      <FormField
        label="Store Name"
        name="store_name"
        value={formData.store_name}
        onChange={handleChange}
        placeholder="Enter store name"
        error={formErrors.store_name}
        required
        icon={<FiTag className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="Store Code"
        name="store_code"
        value={formData.store_code}
        onChange={handleChange}
        placeholder="Enter store code"
        error={formErrors.store_code}
        required
        icon={<FiTag className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="Address"
        name="address"
        value={formData.address}
        onChange={handleChange}
        placeholder="Enter store address"
        error={formErrors.address}
        required
        icon={<FiMapPin className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="GSTIN"
        name="GSTIN"
        value={formData.GSTIN}
        onChange={handleChange}
        placeholder="Enter GSTIN (e.g. 27AAPFU0939F1ZV)"
        error={formErrors.GSTIN}
        icon={<FiFileText className="h-5 w-5 text-gray-400" />}
      />
      <FormField
        label="PAN"
        name="PAN" 
        value={formData.PAN}
        onChange={handleChange}
        placeholder="Enter PAN (e.g. ABCDE1234F)"
        error={formErrors.PAN}
        icon={<FiFileText className="h-5 w-5 text-gray-400" />}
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
        placeholder="Enter email address"
        error={formErrors.email}
        required
        icon={<FiMail className="h-5 w-5 text-gray-400" />}
      />
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Store Image
        </label>
        <input
          type="file"
          name="image"
          accept="image/*"
          onChange={handleImageChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-primary-50 file:text-primary-700
            hover:file:bg-primary-100"
        />
        {formData.image && (
          <div className="mt-2">
            <img
              src={formData.image}
              alt="Store preview"
              className="h-24 w-24 object-cover rounded-md"
            />
          </div>
        )}
        {formErrors.image && (
          <p className="mt-1 text-sm text-red-600">{formErrors.image}</p>
        )}
      </div>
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
          {formData.is_deleted ? "This store will be marked as inactive" : "This store will be active"}
        </div>
      </div>
    </>
  );

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading stores. Please try again later.</p>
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
        <h1 className="text-2xl font-semibold text-gray-800">Stores</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Stores</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
         
          {/* Show Add Store button only if filteredStores is empty and user has write/admin permissions */}
          {filteredStores.length === 0 && JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
            >
              <FiPlus className="mr-2" />
              Add Store
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredStores}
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
        title={selectedStore ? 'Edit Store' : 'Add New Store'}
        footer={modalFooter}
      >
        <form id="storeForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Store"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the store <span className="font-semibold">{selectedStore?.store_name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this store may affect related data.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Stores;