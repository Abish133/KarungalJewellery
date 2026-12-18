import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLoginMutation } from '../../store/api/authApi';
import { useSelector } from 'react-redux';
import { selectAuthError, selectAuthLoading, selectUserRole, selectIsAdmin } from '../../store/slices/authSlice';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiLoader, FiEye, FiEyeOff } from 'react-icons/fi';
import { RiLockPasswordLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [login, { isLoading: loginLoading }] = useLoginMutation();
  const error = useSelector(selectAuthError);
  const isLoading = useSelector(selectAuthLoading);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get the intended redirect path from location state or default to dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  // Check for stored credentials on component mount
  useEffect(() => {
    const storedEmail = localStorage.getItem('rememberedEmail');
    const storedRememberMe = localStorage.getItem('rememberMe') === 'true';
    
    if (storedEmail && storedRememberMe) {
      setFormData(prev => ({ ...prev, email: storedEmail }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleRememberMeChange = (e) => {
    setRememberMe(e.target.checked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const result = await login(formData).unwrap();
      
      // Extract the user role and permissions from the response
      const userRole = result.roleData?.role_name || 'User';
      const isAdmin = result.userData?.type === 'Admin';
      
      // Check employee account status
      if (result.userData?.deleted_at || result.userData?.is_deleted) {
        toast.error('Your account has been deactivated. Please contact an administrator.');
        return;
      }
      
      // Check role status
      if (result.roleData?.is_deleted || result.roleData?.deleted_at) {
        toast.error('Your role is inactive. Please contact an administrator for assistance.');
        return;
      }
      
      // Display role-specific welcome message
      if (isAdmin) {
        toast.success(`Welcome, Admin! You have full access to the system.`);
      } else {
        toast.success(`Login successful! You are logged in as ${userRole}.`);
      }
      
      // Redirect to the intended page or dashboard
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      
      // Handle specific error cases based on backend response
      if (err?.data?.message) {
        // Display the exact backend message in toast
        toast.error(err?.data?.message);
      } else if (err?.error?.data?.message) {
        // Display the exact backend message in toast
        toast.error(err?.error?.data?.message);
      } else if (err?.error?.status === 403) {
        if (err?.error?.data?.error === 'Role inactive') {
          toast.error('Your role is inactive. Please contact an administrator for assistance.');
        } else if (err?.error?.data?.error === 'Account inactive') {
          toast.error('Your account has been deactivated. Please contact an administrator.');
        } else {
          toast.error(err?.error?.data?.message || 'Your account is inactive or has insufficient permissions.');
        }
      } else if (err?.error?.status === 401) {
        toast.error('Invalid email or password. Please try again.');
      } else {
        toast.error(err?.error?.data?.message || 'Failed to login. Please try again.');
      }
    }
  };

  // Display error message from redux state
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-7">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">Welcome back</h2>
        <p className="mt-1 text-sm text-zinc-500">Sign in to continue to your shop.</p>
        {/* <p className="text-sm text-gold-dark mt-2 font-display">
          Access your premium jewelry management system
        </p> */}
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="group">
          <label htmlFor="email" className="label">
            Email Address
          </label>
          <div className="relative rounded-md group">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
              <FiMail className="h-4 w-4" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="input-field h-11 pl-10"
              placeholder="Enter your email"
            />
          </div>
        </div>

        <div className="group">
          <label htmlFor="password" className="label">
            Password
          </label>
          <div className="relative rounded-md group">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
              <FiLock className="h-4 w-4" />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleChange}
              className="input-field h-11 pl-10 pr-11"
              placeholder="Enter your password"
            />
            {/* Password visibility toggle button */}
            <div 
              className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-zinc-400 hover:text-zinc-800"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center">
            <input
              id="remember_me"
              name="remember_me"
              type="checkbox"
              checked={rememberMe}
              onChange={handleRememberMeChange}
              className="h-4 w-4 rounded"
            />
            <label htmlFor="remember_me" className="ml-2 block text-sm text-zinc-600">
              Remember me
            </label>
          </div>
          <div>
            <Link to="/forgot-password" className="text-sm font-semibold text-gold-dark hover:text-gold-darker">
              Forgot your password?
            </Link>
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={isLoading || loginLoading}
            className="btn btn-primary h-11 w-full"
          >
            {(isLoading || loginLoading) ? (
              <FiLoader className="animate-spin h-5 w-5 mr-2" />
            ) : 'Sign in'}
          </button>
        </div>

        <p className="border-t border-zinc-100 pt-5 text-center text-sm text-zinc-500">
          First time here?{' '}
          <Link to="/setup" className="font-semibold text-zinc-900 hover:underline">Run setup</Link>
        </p>
      </form>
    </motion.div>
  );
};

export default Login;