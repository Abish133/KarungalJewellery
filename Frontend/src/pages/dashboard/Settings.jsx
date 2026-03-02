// // import { useState, useEffect } from 'react';
// // import { motion } from 'framer-motion';
// // import {
// //   useGetInventoriessetQuery,
// //   useAddInventorysetMutation,
// //   useUpdateInventorysetMutation
// // } from '../../store/api/inventorySettingsApi';
// // import toast from 'react-hot-toast';
 
// // const Settings = () => {
// //   const [saveStatus, setSaveStatus] = useState(null);
// //   const [errorMessage, setErrorMessage] = useState('');
// //   const { data: inventorySettings, isLoading: isLoadingSettings, refetch } = useGetInventoriessetQuery();
// //   const [inventoryType, setInventoryType] = useState('null');
// //   const [isNotify, setIsNotify] = useState(false);
 
// //   const [addInventory, { isLoading: isAddingInventory }] = useAddInventorysetMutation();
// //   const [updateInventory, { isLoading: isUpdatingInventory }] = useUpdateInventorysetMutation();
 
// //   const isLoading = isLoadingSettings || isAddingInventory || isUpdatingInventory;
 
// //   useEffect(() => {
// //     if (inventorySettings && inventorySettings.inventory_setting_id) {
// //       setInventoryType(inventorySettings.inventory_stock_type === 0 ? 'old' : 'new');
// //       setIsNotify(inventorySettings.is_notify === true);
// //       console.log('Settings loaded:', inventorySettings); // Debug log
// //     }
// //   }, [inventorySettings]);
 
// //   const handleCheckboxChange = (type) => {
// //     setInventoryType(type);
// //     setErrorMessage('');
// //   };
 
// //   const handleNotifyToggle = () => {
// //     setIsNotify(!isNotify);
// //     setErrorMessage('');
// //     console.log('Notification toggle:', !isNotify); // Debug log
// //   };
 
// //   const validateForm = () => {
// //     if (inventoryType === 'null') {
// //       toast.error("Please select an inventory type");
// //       return false;
// //     }
// //     return true;
// //   };
 
// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setErrorMessage('');
// //     setSaveStatus('saving');
   
// //     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
// //     const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
// //     const userId = localStorage.getItem('userId');
// //     const storeId = localStorage.getItem('storeId');
   
// //     if (!hasWritePermission) {
// //       setSaveStatus(null);
// //       toast.error("You don't have permission to modify inventory settings.");
// //       return;
// //     }
   
// //     if (!validateForm()) {
// //       setSaveStatus(null);
// //       return;
// //     }
   
// //     const inventoryStockTypeValue = inventoryType === 'old' ? 0 : 1;
   
// //     try {
// //       if (inventorySettings && inventorySettings.inventory_setting_id) {
// //         const updateData = {
// //           id: inventorySettings.inventory_setting_id,
// //           inventory_stock_type: inventoryStockTypeValue,
// //           is_notify: isNotify,
// //           updated_by: userId,
// //           store_id: storeId
// //         };
// //         await updateInventory(updateData).unwrap();
// //         toast.success('Inventory settings updated successfully');
// //         console.log('Settings updated:', updateData); // Debug log
// //       } else {
// //         const newSettingsData = {
// //           inventory_stock_type: inventoryStockTypeValue,
// //           is_notify: isNotify,
// //           created_by: userId,
// //           updated_by: userId,
// //           store_id: storeId
// //         };
// //         await addInventory(newSettingsData).unwrap();
// //         toast.success('Inventory settings created successfully');
// //         refetch();
// //         console.log('Settings created:', newSettingsData); // Debug log
// //       }
     
// //       setSaveStatus('success');
// //     } catch (error) {
// //       console.error('Error saving inventory settings:', error);
// //       if (error.status === 409 ||
// //           (error.data && error.data.name === 'SequelizeUniqueConstraintError') ||
// //           (error.data && error.data.message && error.data.message.includes('unique'))) {
// //         setErrorMessage('Error: Inventory settings can only be configured once. Please contact an administrator.');
// //         toast.error('Inventory settings already exist for this store.');
// //         refetch();
// //       } else {
// //         toast.error(error?.data?.message || 'An error occurred while saving inventory settings');
// //       }
// //       setSaveStatus('error');
// //     }
// //   };
 
// //   return (
// //     <motion.div
// //       initial={{ opacity: 0, y: 20 }}
// //       animate={{ opacity: 1, y: 0 }}
// //       transition={{ duration: 0.5 }}
// //     >
// //       <div className="flex justify-between items-center mb-6">
// //         <h1 className="text-2xl font-semibold text-gray-800">General Settings</h1>
// //       </div>
     
// //       <div className="col-span-1 md:col-span-4">
// //         <div className="bg-white rounded-lg shadow p-6">
// //           {errorMessage && (
// //             <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-md">
// //               <p className="text-red-700 font-medium">{errorMessage}</p>
// //               <button
// //                 className="mt-2 text-red-600 underline"
// //                 onClick={() => setErrorMessage('')}
// //               >
// //                 Dismiss
// //               </button>
// //             </div>
// //           )}
         
// //           {isLoadingSettings ? (
// //             <div className="flex justify-center items-center py-8">
// //               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
// //             </div>
// //           ) : (
// //             <>
// //               <div className="flex justify-between items-center mb-6">
// //                 <h1 className="text-2xl font-semibold text-gray-800">Inventory Settings</h1>
// //               </div>
// //               <div className="mb-4">
// //                 <h3 className="text-lg font-medium mb-2">Reduce Inventory Stock Based On:</h3>
// //                 <p className="text-gray-600 mb-4">
// //                   Select which inventory type should be used for stock reduction.
// //                 </p>
// //                 <div className="space-y-3 mt-4">
// //                   <div className="flex items-center space-x-2">
// //                     <input
// //                       type="radio"
// //                       id="old-inventory"
// //                       name="inventory-type"
// //                       className="w-4 h-4 text-blue-600 rounded"
// //                       checked={inventoryType === 'old'}
// //                       onChange={() => handleCheckboxChange('old')}
// //                     />
// //                     <label htmlFor="old-inventory" className="text-gray-700">
// //                       Old Inventory
// //                     </label>
// //                   </div>
// //                   <div className="flex items-center space-x-2">
// //                     <input
// //                       type="radio"
// //                       id="new-inventory"
// //                       name="inventory-type"
// //                       className="w-4 h-4 text-blue-600 rounded"
// //                       checked={inventoryType === 'new'}
// //                       onChange={() => handleCheckboxChange('new')}
// //                     />
// //                     <label htmlFor="new-inventory" className="text-gray-700">
// //                       New Inventory
// //                     </label>
// //                   </div>
// //                 </div>
// //               </div>
// //               <div className="mb-6 mt-8 border-t pt-6">
// //                 <div className="flex justify-between items-center mb-6">
// //                   <h1 className="text-2xl font-semibold text-gray-800">Notification Settings</h1>
// //                 </div>
// //                 <p className="text-gray-600 mb-4">
// //                   Enable notifications to notify when the available quantity is less than or equal to three
// //                 </p>
// //                 <div className="flex items-center mt-2">
// //                   <div className="relative inline-block w-10 mr-2 align-middle">
// //                     <input
// //                       type="checkbox"
// //                       id="notify-toggle"
// //                       checked={isNotify}
// //                       onChange={handleNotifyToggle}
// //                       className="hidden"
// //                     />
// //                     <label
// //                       htmlFor="notify-toggle"
// //                       className={`block overflow-hidden h-6 rounded-full cursor-pointer ${
// //                         isNotify ? 'bg-blue-600' : 'bg-gray-300'
// //                       }`}
// //                     >
// //                       <span
// //                         className={`block h-6 w-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in ${
// //                           isNotify ? 'translate-x-4' : 'translate-x-0'
// //                         }`}
// //                       ></span>
// //                     </label>
// //                   </div>
// //                   <span className="text-sm text-gray-700">
// //                     {isNotify ? 'Enabled' : 'Disabled'}
// //                   </span>
// //                 </div>
// //               </div>
// //               <div className="mt-6 border-t pt-4">
// //                 <div className="flex justify-end space-x-3">
// //                   <button
// //                     className="btn btn-primary flex items-center"
// //                     onClick={handleSubmit}
// //                     disabled={isLoading || inventoryType === 'null'}
// //                   >
// //                     {isLoading ?
// //                       (inventorySettings ? 'Updating...' : 'Saving...') :
// //                       (inventorySettings ? 'Update Settings' : 'Apply Changes')
// //                     }
// //                   </button>
// //                 </div>
// //               </div>
// //             </>
// //           )}
// //         </div>
// //       </div>
// //     </motion.div>
// //   );
// // };
 
// // export default Settings;
 



// import { useState, useEffect } from 'react';
// import { motion } from 'framer-motion';
// import {
//   useGetInventoriessetQuery,
//   useAddInventorysetMutation,
//   useUpdateInventorysetMutation
// } from '../../store/api/inventorySettingsApi';
// import toast from 'react-hot-toast';
 
// const Settings = () => {
//   const [saveStatus, setSaveStatus] = useState(null);
//   const [errorMessage, setErrorMessage] = useState('');
//   const { data: inventorySettings, isLoading: isLoadingSettings, refetch } = useGetInventoriessetQuery();
//   const [inventoryType, setInventoryType] = useState('null');
//   const [isNotify, setIsNotify] = useState(false);
//   const [isAdminFeatureEnabled, setIsAdminFeatureEnabled] = useState(false);
//   const [addInventory, { isLoading: isAddingInventory }] = useAddInventorysetMutation();
//   const [updateInventory, { isLoading: isUpdatingInventory }] = useUpdateInventorysetMutation();
 
//   const isLoading = isLoadingSettings || isAddingInventory || isUpdatingInventory;
 
//    // Check if user is admin
//   const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//   const isAdmin = permissions.includes('admin');

//   useEffect(() => {
//     if (inventorySettings && inventorySettings.inventory_setting_id) {
//       setInventoryType(inventorySettings.inventory_stock_type === 0 ? 'old' : 'new');
//       setIsNotify(inventorySettings.is_notify === true);
//      setIsAdminFeatureEnabled(inventorySettings.admin_feature_enabled === true);
//       console.log('Settings loaded:', inventorySettings); // Debug log
//     }
//   }, [inventorySettings]);
 
//   const handleCheckboxChange = (type) => {
//     setInventoryType(type);
//     setErrorMessage('');
//   };
 
//   const handleNotifyToggle = () => {
//     setIsNotify(!isNotify);
//     setErrorMessage('');
//     console.log('Notification toggle:', !isNotify); // Debug log
//   };
 
//   const handleAdminFeatureToggle = () => {
//     setIsAdminFeatureEnabled(!isAdminFeatureEnabled);
//     setErrorMessage('');
//     console.log('Admin feature toggle:', !isAdminFeatureEnabled); // Debug log
//   };

//   const validateForm = () => {
//     if (inventoryType === 'null') {
//       toast.error("Please select an inventory type");
//       return false;
//     }
//     return true;
//   };
 
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrorMessage('');
//     setSaveStatus('saving');
   
//     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//     const hasWritePermission = permissions.includes('write') || permissions.includes('admin');
//     const userId = localStorage.getItem('userId');
//     const storeId = localStorage.getItem('storeId');
   
//     if (!hasWritePermission) {
//       setSaveStatus(null);
//       toast.error("You don't have permission to modify inventory settings.");
//       return;
//     }
   
//     if (!validateForm()) {
//       setSaveStatus(null);
//       return;
//     }
   
//     const inventoryStockTypeValue = inventoryType === 'old' ? 0 : 1;
   
//     try {
//       if (inventorySettings && inventorySettings.inventory_setting_id) {
//         const updateData = {
//           id: inventorySettings.inventory_setting_id,
//           inventory_stock_type: inventoryStockTypeValue,
//           is_notify: isNotify,
//           admin_feature_enabled: isAdminFeatureEnabled,
//           updated_by: userId,
//           store_id: storeId
//         };
//         await updateInventory(updateData).unwrap();
//         toast.success('Inventory settings updated successfully');
//         console.log('Settings updated:', updateData); // Debug log
//       } else {
//         const newSettingsData = {
//           inventory_stock_type: inventoryStockTypeValue,
//           is_notify: isNotify,
//              admin_feature_enabled: isAdminFeatureEnabled,
//           created_by: userId,
//           updated_by: userId,
//           store_id: storeId
//         };
//         await addInventory(newSettingsData).unwrap();
//         toast.success('Inventory settings created successfully');
//         refetch();
//         console.log('Settings created:', newSettingsData); // Debug log
//       }
     
//       setSaveStatus('success');
//     } catch (error) {
//       console.error('Error saving inventory settings:', error);
//       if (error.status === 409 ||
//           (error.data && error.data.name === 'SequelizeUniqueConstraintError') ||
//           (error.data && error.data.message && error.data.message.includes('unique'))) {
//         setErrorMessage('Error: Inventory settings can only be configured once. Please contact an administrator.');
//         toast.error('Inventory settings already exist for this store.');
//         refetch();
//       } else {
//         toast.error(error?.data?.message || 'An error occurred while saving inventory settings');
//       }
//       setSaveStatus('error');
//     }
//   };
 
//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-semibold text-gray-800">General Settings</h1>
//       </div>
     
//       <div className="col-span-1 md:col-span-4">
//         <div className="bg-white rounded-lg shadow p-6">
//           {errorMessage && (
//             <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-md">
//               <p className="text-red-700 font-medium">{errorMessage}</p>
//               <button
//                 className="mt-2 text-red-600 underline"
//                 onClick={() => setErrorMessage('')}
//               >
//                 Dismiss
//               </button>
//             </div>
//           )}
         
//           {isLoadingSettings ? (
//             <div className="flex justify-center items-center py-8">
//               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//             </div>
//           ) : (
//             <>
//               <div className="flex justify-between items-center mb-6">
//                 <h1 className="text-2xl font-semibold text-gray-800">Inventory Settings</h1>
//               </div>
//               <div className="mb-4">
//                 <h3 className="text-lg font-medium mb-2">Reduce Inventory Stock Based On:</h3>
//                 <p className="text-gray-600 mb-4">
//                   Select which inventory type should be used for stock reduction.
//                 </p>
//                 <div className="space-y-3 mt-4">
//                   <div className="flex items-center space-x-2">
//                     <input
//                       type="radio"
//                       id="old-inventory"
//                       name="inventory-type"
//                       className="w-4 h-4 text-blue-600 rounded"
//                       checked={inventoryType === 'old'}
//                       onChange={() => handleCheckboxChange('old')}
//                     />
//                     <label htmlFor="old-inventory" className="text-gray-700">
//                       Old Inventory
//                     </label>
//                   </div>
//                   <div className="flex items-center space-x-2">
//                     <input
//                       type="radio"
//                       id="new-inventory"
//                       name="inventory-type"
//                       className="w-4 h-4 text-blue-600 rounded"
//                       checked={inventoryType === 'new'}
//                       onChange={() => handleCheckboxChange('new')}
//                     />
//                     <label htmlFor="new-inventory" className="text-gray-700">
//                       New Inventory
//                     </label>
//                   </div>
//                 </div>
//               </div>
//               <div className="mb-6 mt-8 border-t pt-6">
//                 <div className="flex justify-between items-center mb-6">
//                   <h1 className="text-2xl font-semibold text-gray-800">Notification Settings</h1>
//                 </div>
//                 <p className="text-gray-600 mb-4">
//                   Enable notifications to notify when the available quantity is less than or equal to three
//                 </p>
//                 <div className="flex items-center mt-2">
//                   <div className="relative inline-block w-10 mr-2 align-middle">
//                     <input
//                       type="checkbox"
//                       id="notify-toggle"
//                       checked={isNotify}
//                       onChange={handleNotifyToggle}
//                       className="hidden"
//                     />
//                     <label
//                       htmlFor="notify-toggle"
//                       className={`block overflow-hidden h-6 rounded-full cursor-pointer ${
//                         isNotify ? 'bg-blue-600' : 'bg-gray-300'
//                       }`}
//                     >
//                       <span
//                         className={`block h-6 w-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in ${
//                           isNotify ? 'translate-x-4' : 'translate-x-0'
//                         }`}
//                       ></span>
//                     </label>
//                   </div>
//                   <span className="text-sm text-gray-700">
//                     {isNotify ? 'Enabled' : 'Disabled'}
//                   </span>
//                 </div>
//               </div>

//   {/* Admin Only Settings */}
//               {isAdmin && (
//                 <div className="mb-6 mt-8 border-t pt-6">
//                   <div className="flex justify-between items-center mb-6">
//                     <h1 className="text-2xl font-semibold text-gray-800">Admin Settings</h1>
//                     <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
//                       Admin Only
//                     </span>
//                   </div>
//                   <p className="text-gray-600 mb-4">
//                     Enable advanced features and administrative controls for the system
//                   </p>
//                   <div className="flex items-center mt-2">
//                     <div className="relative inline-block w-10 mr-2 align-middle">
//                       <input
//                         type="checkbox"
//                         id="admin-feature-toggle"
//                         checked={isAdminFeatureEnabled}
//                         onChange={handleAdminFeatureToggle}
//                         className="hidden"
//                       />
//                       <label
//                         htmlFor="admin-feature-toggle"
//                         className={`block overflow-hidden h-6 rounded-full cursor-pointer ${
//                           isAdminFeatureEnabled ? 'bg-blue-600' : 'bg-gray-300'
//                         }`}
//                       >
//                         <span
//                           className={`block h-6 w-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in ${
//                             isAdminFeatureEnabled ? 'translate-x-4' : 'translate-x-0'
//                           }`}
//                         ></span>
//                       </label>
//                     </div>
//                     <span className="text-sm text-gray-700">
//                       {isAdminFeatureEnabled ? 'Enabled' : 'Disabled'}
//                     </span>
//                   </div>
//                 </div>
//               )}

//               <div className="mt-6 border-t pt-4">
//                 <div className="flex justify-end space-x-3">
//                   <button
//                     className="btn btn-primary flex items-center"
//                     onClick={handleSubmit}
//                     disabled={isLoading || inventoryType === 'null'}
//                   >
//                     {isLoading ?
//                       (inventorySettings ? 'Updating...' : 'Saving...') :
//                       (inventorySettings ? 'Update Settings' : 'Apply Changes')
//                     }
//                   </button>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>
//       </div>
//     </motion.div>
//   );
// };
 
// export default Settings;
 



import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  useGetInventoriessetQuery,
  useAddInventorysetMutation,
  useUpdateInventorysetMutation
} from '../../store/api/inventorySettingsApi';
import toast from 'react-hot-toast';
 
const Settings = () => {
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const { data: inventorySettings, isLoading: isLoadingSettings, refetch } = useGetInventoriessetQuery();
  const [inventoryType, setInventoryType] = useState('null');
  const [isNotify, setIsNotify] = useState(false);
  const [isAdminFeatureEnabled, setIsAdminFeatureEnabled] = useState(false);
 
  const [addInventory, { isLoading: isAddingInventory }] = useAddInventorysetMutation();
  const [updateInventory, { isLoading: isUpdatingInventory }] = useUpdateInventorysetMutation();
 
  const isLoading = isLoadingSettings || isAddingInventory || isUpdatingInventory;
  
  // // Check if user is admin - ONLY show admin settings when role is exactly "admin"
  // const userRole = localStorage.getItem('role');
  // const isAdmin = userRole === 'admin'||'Admin';
  
  // // Debug logging to verify role check
  // console.log('User Role:', userRole);
  // console.log('Is Admin:', isAdmin);
  const userRole = localStorage.getItem('role');
const isAdmin = userRole?.toLowerCase() === 'admin';

// Debug logging to verify role check
console.log('User Role:', userRole);
console.log('Is Admin:', isAdmin);
 
  useEffect(() => {
    if (inventorySettings && inventorySettings.inventory_setting_id) {
      setInventoryType(inventorySettings.inventory_stock_type === 0 ? 'old' : 'new');
      setIsNotify(inventorySettings.is_notify === true);
      setIsAdminFeatureEnabled(inventorySettings.is_login === true);
      console.log('Settings loaded:', inventorySettings); // Debug log
    }
  }, [inventorySettings]);
 
  const handleCheckboxChange = (type) => {
    setInventoryType(type);
    setErrorMessage('');
  };
 
  const handleNotifyToggle = () => {
    setIsNotify(!isNotify);
    setErrorMessage('');
    console.log('Notification toggle:', !isNotify); // Debug log
  };

  const handleAdminFeatureToggle = () => {
    setIsAdminFeatureEnabled(!isAdminFeatureEnabled);
    setErrorMessage('');
    console.log('Admin feature toggle:', !isAdminFeatureEnabled); // Debug log
  };
 
  const validateForm = () => {
    if (inventoryType === 'null') {
      toast.error("Please select an inventory type");
      return false;
    }
    return true;
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSaveStatus('saving');
   
     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin') || userRole === 'admin';
    const userId = localStorage.getItem('userId');
    const storeId = localStorage.getItem('storeId');
   
    if (!hasWritePermission) {
      setSaveStatus(null);
      toast.error("You don't have permission to modify inventory settings.");
      return;
    }
   
    if (!validateForm()) {
      setSaveStatus(null);
      return;
    }
   
    const inventoryStockTypeValue = inventoryType === 'old' ? 0 : 1;
   
    try {
      if (inventorySettings && inventorySettings.inventory_setting_id) {
        const updateData = {
          id: inventorySettings.inventory_setting_id,
          inventory_stock_type: inventoryStockTypeValue,
          is_notify: isNotify,
          is_login: isAdminFeatureEnabled,
          updated_by: userId,
          store_id: storeId
        };
        await updateInventory(updateData).unwrap();
        toast.success('Inventory settings updated successfully');
        console.log('Settings updated:', updateData); // Debug log
      } else {
        const newSettingsData = {
          inventory_stock_type: inventoryStockTypeValue,
          is_notify: isNotify,
          is_login: isAdminFeatureEnabled,
          created_by: userId,
          updated_by: userId,
          store_id: storeId
        };
        await addInventory(newSettingsData).unwrap();
        toast.success('Inventory settings created successfully');
        refetch();
        console.log('Settings created:', newSettingsData); // Debug log
      }
     
      setSaveStatus('success');
    } catch (error) {
      console.error('Error saving inventory settings:', error);
      if (error.status === 409 ||
          (error.data && error.data.name === 'SequelizeUniqueConstraintError') ||
          (error.data && error.data.message && error.data.message.includes('unique'))) {
        setErrorMessage('Error: Inventory settings can only be configured once. Please contact an administrator.');
        toast.error('Inventory settings already exist for this store.');
        refetch();
      } else {
        toast.error(error?.data?.message || 'An error occurred while saving inventory settings');
      }
      setSaveStatus('error');
    }
  };
 
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">General Settings</h1>
      </div>
     
      <div className="col-span-1 md:col-span-4">
        <div className="bg-white rounded-lg shadow p-6">
          {errorMessage && (
            <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-md">
              <p className="text-red-700 font-medium">{errorMessage}</p>
              <button
                className="mt-2 text-red-600 underline"
                onClick={() => setErrorMessage('')}
              >
                Dismiss
              </button>
            </div>
          )}
         
          {isLoadingSettings ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-800">Inventory Settings</h1>
              </div>
              <div className="mb-4">
                <h3 className="text-lg font-medium mb-2">Reduce Inventory Stock Based On:</h3>
                <p className="text-gray-600 mb-4">
                  Select which inventory type should be used for stock reduction.
                </p>
                <div className="space-y-3 mt-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="old-inventory"
                      name="inventory-type"
                      className="w-4 h-4 text-blue-600 rounded"
                      checked={inventoryType === 'old'}
                      onChange={() => handleCheckboxChange('old')}
                    />
                    <label htmlFor="old-inventory" className="text-gray-700">
                      Old Inventory
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="new-inventory"
                      name="inventory-type"
                      className="w-4 h-4 text-blue-600 rounded"
                      checked={inventoryType === 'new'}
                      onChange={() => handleCheckboxChange('new')}
                    />
                    <label htmlFor="new-inventory" className="text-gray-700">
                      New Inventory
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="mb-6 mt-8 border-t pt-6">
                <div className="flex justify-between items-center mb-6">
                  <h1 className="text-2xl font-semibold text-gray-800">Notification Settings</h1>
                </div>
                <p className="text-gray-600 mb-4">
                  Enable notifications to notify when the available quantity is less than or equal to three
                </p>
                <div className="flex items-center mt-2">
                  <div className="relative inline-block w-10 mr-2 align-middle">
                    <input
                      type="checkbox"
                      id="notify-toggle"
                      checked={isNotify}
                      onChange={handleNotifyToggle}
                      className="hidden"
                    />
                    <label
                      htmlFor="notify-toggle"
                      className={`block overflow-hidden h-6 rounded-full cursor-pointer ${
                        isNotify ? 'bg-blue-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`block h-6 w-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in ${
                          isNotify ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      ></span>
                    </label>
                  </div>
                  <span className="text-sm text-gray-700">
                    {isNotify ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>

              {/* Admin Only Settings */}
              {/* {isAdmin && (
                <div className="mb-6 mt-8 border-t pt-6">
                  <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-semibold text-gray-800">Admin Settings</h1>
                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                      Admin Only
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4">
                    Enable advanced features and administrative controls for the system
                  </p>
                  <div className="flex items-center mt-2">
                    <div className="relative inline-block w-10 mr-2 align-middle">
                      <input
                        type="checkbox"
                        id="admin-feature-toggle"
                        checked={isAdminFeatureEnabled}
                        onChange={handleAdminFeatureToggle}
                        className="hidden"
                      />
                      <label
                        htmlFor="admin-feature-toggle"
                        className={`block overflow-hidden h-6 rounded-full cursor-pointer ${
                          isAdminFeatureEnabled ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block h-6 w-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in ${
                            isAdminFeatureEnabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        ></span>
                      </label>
                    </div>
                    <span className="text-sm text-gray-700">
                      {isAdminFeatureEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              )}
               */}

               {isAdmin && (
  <div className="mb-6 mt-8 border-t pt-6">
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl font-semibold text-gray-800">Admin Settings</h1>
      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
        Admin Only
      </span>
    </div>
    <p className="text-gray-600 mb-4">
     Notify login
    </p>
    <div className="flex items-center mt-2">
      <div className="relative inline-block w-10 mr-2 align-middle">
        <input
          type="checkbox"
          id="admin-feature-toggle"
          checked={isAdminFeatureEnabled}
          onChange={handleAdminFeatureToggle}
          className="hidden"
        />
        <label
          htmlFor="admin-feature-toggle"
          className={`block overflow-hidden h-6 rounded-full cursor-pointer ${
            isAdminFeatureEnabled ? 'bg-blue-600' : 'bg-gray-300'
          }`}
        >
          <span
            className={`block h-6 w-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in ${
              isAdminFeatureEnabled ? 'translate-x-4' : 'translate-x-0'
            }`}
          ></span>
        </label>
      </div>
      <span className="text-sm text-gray-700">
        {isAdminFeatureEnabled ? 'Enabled' : 'Disabled'}
      </span>
    </div>
  </div>
)}
              <div className="mt-6 border-t pt-4">
                <div className="flex justify-end space-x-3">
                  <button
                    className="btn btn-primary flex items-center"
                    onClick={handleSubmit}
                    disabled={isLoading || inventoryType === 'null'}
                  >
                    {isLoading ?
                      (inventorySettings ? 'Updating...' : 'Saving...') :
                      (inventorySettings ? 'Update Settings' : 'Apply Changes')
                    }
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};
 
export default Settings;