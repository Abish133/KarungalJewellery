import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft, FiLoader } from 'react-icons/fi';
import { RiLockPasswordLine } from 'react-icons/ri';
import { useForgotPasswordMutation } from '../../store/api/authApi';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      await forgotPassword({ email }).unwrap();
      setIsSuccess(true);
      toast.success('Reset instructions sent to your email');
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to send reset link');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-7">
        <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-zinc-100 text-zinc-700">
          <RiLockPasswordLine className="text-xl" />
        </span>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">Reset password</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Enter your email to receive reset instructions
        </p>
      </div>

      {isSuccess ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-16 h-16 bg-gradient-luxury rounded-full flex items-center justify-center mx-auto">
            <FiMail className="text-white text-2xl" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-medium text-luxury-charcoal">Check your email</h3>
            <p className="text-sm text-gray-600">
              We've sent password reset instructions to <span className="font-medium text-gold-dark">{email}</span>
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center text-sm font-medium text-gold hover:text-gold-dark mt-6"
          >
            <FiArrowLeft className="mr-2" />
            Back to login
          </Link>
        </motion.div>
      ) : (
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="group">
            <label htmlFor="email" className="block text-sm font-medium text-luxury-charcoal mb-1 ml-1 group-focus-within:text-gold-dark transition-colors">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field h-11 pl-10"
                placeholder="Enter your email"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary h-11 w-full"
            >
              {isLoading ? (
                <>
                  <FiLoader className="animate-spin h-5 w-5 mr-2" />
                  Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>

            <Link
              to="/login"
              className="flex items-center justify-center text-sm font-medium text-gold hover:text-gold-dark transition-colors"
            >
              <FiArrowLeft className="mr-2" />
              Back to login
            </Link>
          </div>
        </form>
      )}
    </motion.div>
  );
};

export default ForgotPassword; 