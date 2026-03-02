import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCreateSetupMutation, useCheckSetupStatusQuery } from '../../store/api/setupApi';
import { motion } from 'framer-motion';
import { FiShoppingBag, FiShield, FiUser, FiLoader, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { GiDiamonds } from 'react-icons/gi';
import toast from 'react-hot-toast';

const DEFAULT_DATA = {
  store: {
    store_name: 'Abi Jewels Main Store',
    store_code: 'AJ001',
    address: 'No. 123, Main Road, Karungal, Tamil Nadu - 629157',
    phone: '9876543210',
    email: 'jewels@gmail.com',
    GSTIN: '33AABCU9603R1ZM',
    PAN: 'AABCU9603R',
  },
  role: {
    role_name: 'Admin',
    description: 'Full system access with all permissions',
  },
  admin: {
    username: 'admin',
    password: 'admin123',
    full_name: 'Admin User',
    email: 'admin@gmail.com',
    phone: '9876543210',
    address: 'No. 10, Admin Street, Karungal',
  },
};

const InputField = ({ label, icon: Icon, error, required = false, spanFull, className, ...props }) => (
  <div className={`group ${spanFull ? 'md:col-span-2' : ''}`}>
    <label className="block text-sm font-medium text-luxury-charcoal mb-1 ml-1 group-focus-within:text-gold-dark transition-colors">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative rounded-md group">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none group-focus-within:text-gold transition-colors">
          <Icon className="h-5 w-5 text-gold" />
        </div>
      )}
      <input
        {...props}
        className={`input-field ${Icon ? 'pl-12' : ''} py-3 focus:ring-gold focus:border-gold group transition-all ${className || ''} ${
          error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
        }`}
      />
      {error && (
        <p className="mt-0.5 text-xs text-red-600 ml-1">{error}</p>
      )}
    </div>
  </div>
);

const SectionCard = ({ title, icon: Icon, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="mb-6 p-4 rounded-lg border border-gold/20 bg-gold/5"
  >
    <div className="flex items-center mb-4 pb-2 border-b border-gold/20">
      <Icon className="h-5 w-5 text-gold mr-2" />
      <h3 className="text-base font-semibold text-luxury-charcoal">{title}</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
  </motion.div>
);

const Setup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(DEFAULT_DATA);
  const [errors, setErrors] = useState({});

  const { data: setupStatus, isLoading: isStatusLoading, error: statusError } = useCheckSetupStatusQuery();
  const [createSetup, { isLoading: isCreating }] = useCreateSetupMutation();

  const canSetup = setupStatus?.canSetup === true;

  useEffect(() => {
    if (!isStatusLoading && statusError) {
      toast.error('Failed to check setup status');
    }
  }, [isStatusLoading, statusError]);

  useEffect(() => {
    if (!isStatusLoading && canSetup === false && setupStatus !== undefined) {
      toast.error('Setup already completed. Please login.');
      navigate('/login', { replace: true });
    }
  }, [canSetup, isStatusLoading, navigate, setupStatus]);

  const validate = () => {
    const newErrors = {};

    if (!formData.store.store_name?.trim()) {
      newErrors.store_store_name = 'Store name is required';
    }
    if (!formData.store.store_code?.trim()) {
      newErrors.store_store_code = 'Store code is required';
    }
    if (!formData.role.role_name?.trim()) {
      newErrors.role_role_name = 'Role name is required';
    }
    if (!formData.admin.username?.trim()) {
      newErrors.admin_username = 'Username is required';
    } else if (formData.admin.username.length < 2) {
      newErrors.admin_username = 'Username must be at least 2 characters';
    }
    if (!formData.admin.password?.trim()) {
      newErrors.admin_password = 'Password is required';
    } else if (formData.admin.password.length < 6) {
      newErrors.admin_password = 'Password must be at least 6 characters';
    }
    if (!formData.admin.full_name?.trim()) {
      newErrors.admin_full_name = 'Full name is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.admin.email?.trim()) {
      newErrors.admin_email = 'Email is required';
    } else if (!emailRegex.test(formData.admin.email)) {
      newErrors.admin_email = 'Please enter a valid email address';
    }
    if (formData.store.email && !emailRegex.test(formData.store.email)) {
      newErrors.store_email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
    if (errors[`${section}_${field}`]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`${section}_${field}`];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the errors before submitting');
      return;
    }
    if (!canSetup) {
      toast.error('Setup already completed');
      return;
    }

    try {
      const result = await createSetup(formData).unwrap();
      if (result?.status === 'success') {
        toast.success('Setup completed successfully! You can now login.');
        navigate('/login', { replace: true });
      } else {
        toast.error(result?.message || 'Setup failed');
      }
    } catch (err) {
      const msg = err?.data?.message || err?.error?.data?.message || 'Setup failed. Please try again.';
      toast.error(msg);
    }
  };

  if (isStatusLoading || (canSetup === false && !statusError)) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <FiLoader className="h-8 w-8 animate-spin text-gold mb-4" />
        <p className="text-luxury-charcoal">Checking setup status...</p>
      </div>
    );
  }

  if (canSetup === false && setupStatus !== undefined) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="text-center mb-6">
        <div className="inline-flex items-center">
          <div className="h-px w-8 bg-gradient-luxury opacity-50"></div>
          <GiDiamonds className="text-gold mx-2" />
          <h2 className="text-xl font-heading text-luxury-charcoal tracking-wide px-2">
            INITIAL SETUP
          </h2>
          <GiDiamonds className="text-gold mx-2" />
          <div className="h-px w-8 bg-gradient-luxury opacity-50"></div>
        </div>
        <p className="text-sm text-gold-dark mt-2 font-display">
          Create your first store, role, and admin account
        </p>
      </div>

      <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2">
        <FiAlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800">
          This setup can only be performed once. All fields with sample data can be edited. If any step fails, no changes will be saved.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <SectionCard title="Store Details" icon={FiShoppingBag}>
          <InputField
            label="Store Name"
            icon={FiShoppingBag}
            required
            value={formData.store.store_name}
            onChange={(e) => handleChange('store', 'store_name', e.target.value)}
            error={errors.store_store_name}
          />
          <InputField
            label="Store Code"
            value={formData.store.store_code}
            onChange={(e) => handleChange('store', 'store_code', e.target.value)}
            error={errors.store_store_code}
          />
          <InputField
            label="Address"
            spanFull
            value={formData.store.address}
            onChange={(e) => handleChange('store', 'address', e.target.value)}
          />
          <InputField
            label="Phone"
            value={formData.store.phone}
            onChange={(e) => handleChange('store', 'phone', e.target.value)}
          />
          <InputField
            label="Email"
            type="email"
            value={formData.store.email}
            onChange={(e) => handleChange('store', 'email', e.target.value)}
            error={errors.store_email}
          />
          <InputField
            label="GSTIN"
            value={formData.store.GSTIN}
            onChange={(e) => handleChange('store', 'GSTIN', e.target.value)}
          />
          <InputField
            label="PAN"
            value={formData.store.PAN}
            onChange={(e) => handleChange('store', 'PAN', e.target.value)}
          />
        </SectionCard>

        <SectionCard title="Admin Role" icon={FiShield}>
          <InputField
            label="Role Name"
            icon={FiShield}
            required
            value={formData.role.role_name}
            onChange={(e) => handleChange('role', 'role_name', e.target.value)}
            error={errors.role_role_name}
          />
          <InputField
            label="Description"
            spanFull
            value={formData.role.description}
            onChange={(e) => handleChange('role', 'description', e.target.value)}
          />
        </SectionCard>

        <SectionCard title="Admin Account" icon={FiUser}>
          <InputField
            label="Username"
            icon={FiUser}
            required
            value={formData.admin.username}
            onChange={(e) => handleChange('admin', 'username', e.target.value)}
            error={errors.admin_username}
          />
          <InputField
            label="Password"
            type="password"
            required
            value={formData.admin.password}
            onChange={(e) => handleChange('admin', 'password', e.target.value)}
            error={errors.admin_password}
          />
          <InputField
            label="Full Name"
            required
            value={formData.admin.full_name}
            onChange={(e) => handleChange('admin', 'full_name', e.target.value)}
            error={errors.admin_full_name}
          />
          <InputField
            label="Email"
            type="email"
            required
            value={formData.admin.email}
            onChange={(e) => handleChange('admin', 'email', e.target.value)}
            error={errors.admin_email}
          />
          <InputField
            label="Phone"
            value={formData.admin.phone}
            onChange={(e) => handleChange('admin', 'phone', e.target.value)}
          />
          <InputField
            label="Address"
            spanFull
            value={formData.admin.address}
            onChange={(e) => handleChange('admin', 'address', e.target.value)}
          />
        </SectionCard>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            type="submit"
            disabled={isCreating}
            className="flex-1 flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-gold to-gold-dark hover:from-gold-dark hover:to-gold-darker focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold disabled:opacity-50 transition-all"
          >
            {isCreating ? (
              <>
                <FiLoader className="animate-spin h-5 w-5 mr-2" />
                Creating...
              </>
            ) : (
              <>
                <FiCheck className="h-5 w-5 mr-2" />
                Complete Setup
              </>
            )}
          </button>
          <Link
            to="/login"
            className="flex justify-center py-3 px-4 border border-gold/30 rounded-md text-sm font-medium text-gold-dark hover:bg-gold/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold transition-all"
          >
            Back to Login
          </Link>
        </div>
      </form>
    </motion.div>
  );
};

export default Setup;
