import { useSelector } from 'react-redux';
import { selectRoleIsDeleted, selectUserRole } from '../store/slices/authSlice';

/**
 * Custom hook to check if the user's role is active
 * @returns {Object} Object containing role information and helper functions
 */
const useRole = () => {
  const roleIsDeleted = useSelector(selectRoleIsDeleted);
  const roleName = useSelector(selectUserRole);
  
  return {
    roleName,
    isActive: !roleIsDeleted,
    isInactive: roleIsDeleted
  };
};

export default useRole; 