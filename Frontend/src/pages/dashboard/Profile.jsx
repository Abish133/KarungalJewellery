import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice';
import {
  FiUser, FiMail, FiPhone, FiCalendar, FiMapPin,
  FiEdit3, FiX, FiClock, FiHome, FiBriefcase, FiActivity, FiTag
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useGetEmployeeQuery, useUpdateEmployeeMutation } from '../../store/api/employeeApi';
import { useGetStoresQuery } from '../../store/api/storeApi';

const Profile = () => {
  const authUser = useSelector(selectCurrentUser);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const localId = localStorage.getItem('userId');
    const employeeId = authUser?.employee_id;
    const authId = authUser?.id;
    const id = localId || employeeId || authId;
    if (!id || id === 'undefined') {
      console.error('No valid user ID found', {
        localId,
        employeeId,
        authId,
      });
      toast.error('User ID not found. Please log in again.');
      return;
    }
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) {
      console.error('Invalid user ID format', { id });
      toast.error('Invalid User ID format. Please log in again.');
      return;
    }
    setUserId(parsedId);
    console.log('User ID sources:', {
      fromLocalStorage: localId,
      fromEmployeeId: employeeId,
      fromAuthId: authId,
      selectedId: parsedId,
    });
  }, [authUser]);

  const { data: profileData, isLoading, isError, refetch } = useGetEmployeeQuery(
    userId,
    { skip: !userId }
  );

  const { data: stores, isLoading: isStoresLoading, isError: isStoresError } = useGetStoresQuery();

  const [updateEmployee] = useUpdateEmployeeMutation();
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    date_of_birth: '',
    address: '',
    profile_image: null,
    profile_image_preview: null,
  });

  useEffect(() => {
    if (profileData) {
      setFormData({
        full_name: profileData.full_name || '',
        phone: profileData.phone || '',
        date_of_birth: profileData.date_of_birth ? profileData.date_of_birth.split('T')[0] : '',
        address: profileData.address || '',
        profile_image: null,
        profile_image_preview: profileData.profile_image || null,
      });
    }
  }, [profileData]);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onload = () => {
        resolve(fileReader.result);
      };
      fileReader.onerror = (error) => {
        reject(error);
      };
    });
  };

  const optimizeImage = async (base64) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = base64;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDimension = 500;
        if (width > height && width > maxDimension) {
          height = (height * maxDimension) / width;
          width = maxDimension;
        } else if (height > maxDimension) {
          width = (width * maxDimension) / height;
          height = maxDimension;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.8);
        resolve(optimizedBase64);
      };
      img.onerror = (error) => reject(error);
    });
  };

  const handleEditChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === 'profile_image' && files.length > 0) {
      try {
        const file = files[0];
        if (file.size > 5 * 1024 * 1024) {
          toast.error('Image file is too large. Please select an image under 5MB.');
          return;
        }
        const base64 = await convertToBase64(file);
        const optimizedBase64 = await optimizeImage(base64);
        setFormData({ 
          ...formData, 
          profile_image: optimizedBase64,
          profile_image_preview: optimizedBase64 
        });
      } catch (error) {
        console.error('Error processing image:', error);
        toast.error('Failed to process image. Please try again.');
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!userId || isNaN(userId)) {
      console.error('Invalid userId for profile update:', userId);
      toast.error('User ID not found or invalid. Please log in again.');
      setShowEditModal(false);
      return;
    }
    try {
      const updatePayload = {
        id: profileData.employee_id,
        full_name: formData.full_name.trim(),
        phone: formData.phone || null,
        date_of_birth: formData.date_of_birth || null,
        address: formData.address || null,
        updated_by: userId,
        profile_image: formData.profile_image || profileData.profile_image || null,
      };
      console.log('Updating profile with payload:', {
        ...updatePayload,
        profile_image: updatePayload.profile_image ? '[Base64 Image]' : null,
      });
      await updateEmployee(updatePayload).unwrap();
      setShowEditModal(false);
      refetch();
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error?.data?.message || 'Failed to update profile. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not provided';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-amber-100 text-amber-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      case 'Suspended': return 'bg-amber-200 text-amber-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const getStoreName = () => {
    if (isStoresLoading) return 'Loading store...';
    if (isStoresError || !stores || !Array.isArray(stores.results)) {
      return 'Not assigned';
    }
    const store = stores.results.find((s) => s.store_id === profileData?.store_id);
    if (store && store.store_name) return store.store_name;
    if (profileData?.store_name) return profileData.store_name;
    return 'Not assigned';
  };

  const getRoleName = () => {
    const storedRoleName = localStorage.getItem('role');
    if (storedRoleName && storedRoleName !== 'User') {
      return storedRoleName;
    }
    const roleName = profileData?.role?.role_name || profileData?.role_name;
    if (roleName) {
      return roleName;
    }
    if (profileData?.role_id === 2) {
      return 'Manager';
    }
    if (profileData?.role_id) {
      return `Role ID: ${profileData.role_id}`;
    }
    return 'Not assigned';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error loading profile data. Please try again later.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="container mx-auto px-4 py-8 bg-amber-50"
    >
      <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-amber-400 to-amber-600"></div>
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row">
            <div className="flex justify-center md:justify-start -mt-16">
              {profileData?.profile_image ? (
                <img
                  src={profileData.profile_image}
                  alt={profileData?.full_name || 'Profile Image'}
                  className="h-32 w-32 rounded-full border-4 border-white shadow-md object-cover"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24"%3E%3Cpath fill="%23ccc" d="M12 12c2.21 0 4-1.79 4-4s-1 Historic-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E';
                    console.error('Failed to load profile image');
                  }}
                />
              ) : (
                <div className="h-32 w-32 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-md">
                  {profileData?.full_name ? profileData.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
            </div>
            <div className="md:ml-6 mt-4 md:mt-0 flex-grow text-center md:text-left">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">{profileData?.full_name || 'User Name'}</h1>
                  <p className="text-gray-600 mt-1">{profileData?.email || 'email@example.com'}</p>
                  <div className="flex items-center justify-center md:justify-start mt-2 space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(profileData?.account_status)}`}>
                      {profileData?.account_status || 'Active'}
                    </span>
                  </div>
                </div>
                <div className="flex mt-4 md:mt-0 space-x-3">
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="flex items-center bg-amber-100 text-amber-700 px-4 py-2 rounded-lg font-medium hover:bg-amber-200 transition duration-150"
                  >
                    <FiEdit3 className="mr-2" /> Edit Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiUser className="mr-2 text-amber-600" /> Personal Information
              </h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <FiUser className="text-amber-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Username</p>
                  <p className="font-medium text-gray-800">{profileData?.username || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <FiMail className="text-amber-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Email Address</p>
                  <p className="font-medium text-gray-800">{profileData?.email || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <FiPhone className="text-amber-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Phone Number</p>
                  <p className="font-medium text-gray-800">{profileData?.phone || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <FiCalendar className="text-amber-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Date of Birth</p>
                  <p className="font-medium text-gray-800">{formatDate(profileData?.date_of_birth)}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiMapPin className="mr-2 text-amber-600" /> Address Information
              </h2>
            </div>
            <div className="p-6">
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <FiMapPin className="text-amber-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Current Address</p>
                  {profileData?.address ? (
                    <p className="font-medium text-gray-800">{profileData.address}</p>
                  ) : (
                    <p className="text-gray-500 italic">No address information provided</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiBriefcase className="mr-2 text-amber-600" /> Work Information
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <FiHome className="text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Store</p>
                    <p className="font-medium text-gray-800">{getStoreName()}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <FiActivity className="text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Employee ID</p>
                    <p className="font-medium text-gray-800">{profileData?.employee_id || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <FiBriefcase className="text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium text-gray-800">{getRoleName()}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <FiCalendar className="text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Joining Date</p>
                    <p className="font-medium text-gray-800">{formatDate(profileData?.joining_date)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiClock className="mr-2 text-amber-600" /> Activity Information
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <FiClock className="text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Last Login</p>
                    <p className="font-medium text-gray-800">
                      {profileData?.last_login ? formatDate(profileData.last_login) : 'Not available'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Edit Profile</h3>
              <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-gray-700">
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="full_name">
                  Full Name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={handleEditChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring focus:ring-amber-200"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="text"
                  value={formData.phone}
                  onChange={handleEditChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring focus:ring-amber-200"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="date_of_birth">
                  Date of Birth
                </label>
                <input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={handleEditChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring focus:ring-amber-200"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="address">
                  Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleEditChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring focus:ring-amber-200"
                  rows="4"
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="profile_image">
                  Profile Photo
                </label>
                <input
                  id="profile_image"
                  name="profile_image"
                  type="file"
                  accept="image/*"
                  onChange={handleEditChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring focus:ring-amber-200"
                />
                {formData.profile_image_preview && (
                  <div className="mt-3 flex justify-center">
                    <img 
                      src={formData.profile_image_preview} 
                      alt="Profile Preview" 
                      className="h-32 w-32 rounded-full object-cover border-2 border-amber-400" 
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24"%3E%3Cpath fill="%23ccc" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E';
                        console.error('Failed to load profile preview image');
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-amber-600 transition duration-150"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Profile;