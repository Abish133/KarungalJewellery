import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLoginMutation } from '../../store/api/authApi';
import { useSelector } from 'react-redux';
import { selectAuthError, selectAuthLoading, selectUserRole, selectIsAdmin } from '../../store/slices/authSlice';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiLoader, FiEye, FiEyeOff } from 'react-icons/fi';
import { RiLockPasswordLine } from 'react-icons/ri';
import { GiDiamonds } from 'react-icons/gi';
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
      <div className="text-center mb-8">
        <div className="inline-flex items-center">
          <div className="h-px w-8 bg-gradient-luxury opacity-50"></div>
          <GiDiamonds className="text-gold mx-2" />
          <h2 className="text-2xl font-heading text-luxury-charcoal tracking-wide px-2">
            SIGN IN
          </h2>
          <GiDiamonds className="text-gold mx-2" />
          <div className="h-px w-8 bg-gradient-luxury opacity-50"></div>
        </div>
        {/* <p className="text-sm text-gold-dark mt-2 font-display">
          Access your premium jewelry management system
        </p> */}
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="group">
          <label htmlFor="email" className="block text-sm font-medium text-luxury-charcoal mb-1 ml-1 group-focus-within:text-gold-dark transition-colors">
            Email Address
          </label>
          <div className="relative rounded-md group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none group-focus-within:text-gold transition-colors">
              <FiMail className="h-5 w-5 text-gold" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="input-field pl-12 py-3 focus:ring-gold focus:border-gold group transition-all"
              placeholder="Enter your email"
            />
            {/* Animated bottom border */}
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-luxury group-focus-within:w-full transition-all duration-300"></div>
          </div>
        </div>

        <div className="group">
          <label htmlFor="password" className="block text-sm font-medium text-luxury-charcoal mb-1 ml-1 group-focus-within:text-gold-dark transition-colors">
            Password
          </label>
          <div className="relative rounded-md group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <FiLock className="h-5 w-5 text-gold" />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleChange}
              className="input-field pl-12 pr-12 py-3 focus:ring-gold focus:border-gold group transition-all"
              placeholder="Enter your password"
            />
            {/* Password visibility toggle button */}
            <div 
              className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-gold hover:text-gold-dark"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
            </div>
            {/* Animated bottom border */}
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-luxury group-focus-within:w-full transition-all duration-300"></div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center">
            <input
              id="remember_me"
              name="remember_me"
              type="checkbox"
              checked={rememberMe}
              onChange={handleRememberMeChange}
              className="h-4 w-4 text-gold-dark focus:ring-gold-dark border-gray-300 rounded"
            />
            <label htmlFor="remember_me" className="ml-2 block text-sm text-luxury-charcoal">
              Remember me
            </label>
          </div>
          <div>
            <Link to="/forgot-password" className="text-sm font-medium text-gold hover:text-gold-dark">
              Forgot your password?
            </Link>
          </div>
          <div>
            <Link to="/setup" className="text-sm font-medium text-gold hover:text-gold-dark">
              First time? Run setup
            </Link>
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={isLoading || loginLoading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-luxury hover:bg-gold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold disabled:opacity-50"
          >
            {(isLoading || loginLoading) ? (
              <FiLoader className="animate-spin h-5 w-5 mr-2" />
            ) : 'Sign in'}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default Login;