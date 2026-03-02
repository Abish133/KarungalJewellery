// import { useState, useEffect, useMemo } from 'react';
// import { motion } from 'framer-motion';
// import { FiPlus, FiTag, FiCalendar, FiUser, FiToggleRight, FiFilter, FiImage, FiUpload, FiX } from 'react-icons/fi';
// import { useGetProductsQuery, useAddProductMutation, useUpdateProductMutation, useDeleteProductMutation } from '../../store/api/productApi';
// import { useGetCategoriesQuery, } from '../../store/api/categoryApi';
// import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
// import { useAddInventoryMutation, useGetInventoriesQuery } from '../../store/api/inventoryApi';
// import { useUpdateInventoryMutation, useGetInventoryByProductIdQuery } from '../../store/api/inventoryApi';
// import DataTable from '../../components/ui/DataTable';
// import Modal from '../../components/ui/Modal';
// import FormField from '../../components/ui/FormField';
// import toast from 'react-hot-toast';

// import { hasPermission } from '../../utils/permissions';
// import Barcode from 'react-barcode';
// import { FiEdit2 } from 'react-icons/fi';
// // import { FiX } from 'react-icons/fi';

// const Products = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [formData, setFormData] = useState({
//     produtc_code: '',
//     product_name: '',
//     hsn_code: '',
//     huid: '',
//     category_id: '',
//     subcategory_id: '',
//     weight: '',
//     purity_percentage: '',
//     fine_weight: '',
//     value_added: '',
//     stone_weight:'',
//     stone_charges: '',
//     quantity: '',
//     product_images: '',
//     is_deleted: false
//   });
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [selectedProductId, setSelectedProductId] = useState(null);
//   const [formErrors, setFormErrors] = useState({});
//   const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

//   // RTK Query hooks
//   const { data: apiResponse, isLoading, isError, refetch } = useGetProductsQuery();
//   const [addProduct, { isLoading: isAdding }] = useAddProductMutation();
//   const { data: inventoryData } = useGetInventoriesQuery();
//   const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
//   const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
//   const { data: categoryData } = useGetCategoriesQuery();
//   const { data: subcategoryData } = useGetSubcategoriesQuery();

//   const [isModalsOpen, setIsModalsOpen] = useState(false);
//   const [selectedRow, setSelectedRow] = useState(null);

//   const handleUpdateIconClick = (row) => {
//     console.log("Selected Product Row: ", row);
//     setSelectedProductId(row.product_id); // Save product_id
//     setSelectedRow(row); // Save full row if needed
//     setIsModalsOpen(true); // Open modal
//   };

//   // Extract categories from the API response
//   const products = apiResponse?.results || [];

//   // Calculate total available quantity for each product
//   const productInventory = useMemo(() => {
//     if (!inventoryData?.results) return {};

//     // Group inventory entries by product_id and sum available_quantity
//     const inventory = {};
//     inventoryData.results.forEach(item => {
//       const productId = item.product_id;
//       if (!inventory[productId]) {
//         inventory[productId] = 0;
//       }
//       inventory[productId] += Number(item.available_quantity || 0);
//     });

//     return inventory;
//   }, [inventoryData]);

//   // Force refetch on initial load to get the latest data
//   const categoryOptions = useMemo(() => {
//     if (!categoryData) return [{ label: "Select Category", value: "" }];

//     // If the response has a results array (paginated)
//     const categories = Array.isArray(categoryData?.results)
//       ? categoryData.results
//       : Array.isArray(categoryData)
//         ? categoryData
//         : [];

//     return [
//       { label: "Select Category", value: "" },
//       ...categories
//         .filter(category => !category.is_deleted)
//         .map(category => ({
//           label: category.category_name,
//           value: category.category_id.toString(),
//         }))
//     ];
//   }, [categoryData]);

//   const subcategoryOptions = useMemo(() => {
//     if (!subcategoryData) return [{ label: "Select Subcategory", value: "" }];

//     // If the response has a results array (paginated)
//     const subcategories = Array.isArray(subcategoryData?.results)
//       ? subcategoryData.results
//       : Array.isArray(subcategoryData)
//         ? subcategoryData
//         : [];

//     return [
//       { label: "Select Subcategory", value: "" },
//       ...subcategories
//         .filter(subcategory => !subcategory.is_deleted)
//         .map(subcategory => ({
//           label: subcategory.subcategory_name,
//           value: subcategory.subcategory_id.toString(),
//         }))
//     ];
//   }, [subcategoryData]);

//   useEffect(() => {
//     const loadData = async () => {
//       console.log('Force refetching products...');
//       try {
//         const result = await refetch();
//         console.log('Refetch result:', result);
//       } catch (error) {
//         console.error('Error refetching:', error);
//       }
//     };

//     loadData();
//   }, [refetch]);

//   // Debug what data we're receiving
//   useEffect(() => {
//     if (apiResponse) {
//       console.log('Raw API response:', apiResponse);
//       console.log('Products from results:', apiResponse.results);

//       // Check for pagination data
//       if (apiResponse.count !== undefined) {
//         console.log('Pagination data:', {
//           count: apiResponse.count,
//           totalPages: apiResponse.totalPages,
//           currentPage: apiResponse.currentPage
//         });
//       }

//       // Check various is_deleted representations
//       if (apiResponse.results && apiResponse.results.length > 0) {
//         const deletedCategories = apiResponse.results.filter(c => isDeleted(c.is_deleted));
//         console.log('Products with is_deleted parsed as true:', deletedCategories);
//         console.log('is_deleted values:', apiResponse.results.map(c => ({
//           id: c.product_id,
//           name: c.product_name,
//           is_deleted: c.is_deleted,
//           type: typeof c.is_deleted
//         })));
//       }
//     }
//   }, [apiResponse]);

//   // Helper function to safely convert is_deleted to boolean
//   const isDeleted = (value) => {
//     // Convert string '0'/'1', number 0/1, or boolean false/true to boolean
//     if (typeof value === 'string') {
//       return value === '1' || value === 'true';
//     }
//     if (typeof value === 'number') {
//       return value === 1;
//     }
//     return Boolean(value);
//   };

//   // Filter categories based on status filter
//   const filteredCategories = products.filter(product => {
//     if (statusFilter === 'all') return true;
//     if (statusFilter === 'active') return !isDeleted(product.is_deleted);
//     if (statusFilter === 'inactive') return isDeleted(product.is_deleted);
//     return true;
//   });

//   // Debug filtered categories
//   useEffect(() => {
//     console.log('Filtered products:', filteredCategories);
//     console.log('Current filter:', statusFilter);
//   }, [filteredCategories, statusFilter]);

//   // Handle input change
//   // const handleChange = (e) => {
//   //   const { name, value } = e.target;
//   //   setFormData({
//   //     ...formData,
//   //     [name]: value
//   //   });

//   //   // Clear error when user starts typing
//   //   if (formErrors[name]) {
//   //     setFormErrors({ ...formErrors, [name]: null });
//   //   }
//   // };


// // const handleChange = (e) => {
// //     const { name, value } = e.target;

// //     // Special handling for subcategory selection
// //     if (name === 'subcategory_id') {
// //       // Find the selected subcategory from the data
// //       const selectedSubcategory = subcategoryData?.results?.find(
// //         sub => sub.subcategory_id.toString() === value
// //       );

// //       // Update both subcategory_id and value_added
// //       setFormData(prev => ({
// //         ...prev,
// //         subcategory_id: value,
// //         // If subcategory has value_added, use it; otherwise keep existing value
// //         value_added: selectedSubcategory?.value_added || prev.value_added
// //       }));
// //     } else {
// //       // Normal handling for other fields
// //       setFormData(prev => ({
// //         ...prev,
// //         [name]: value
// //       }));
// //     }

// //     // Clear error when user starts typing
// //     if (formErrors[name]) {
// //       setFormErrors(prev => ({ ...prev, [name]: null }));
// //     }
// //   };

// const generateProductCode = async (subcategoryId) => {
//     // Find the selected subcategory
//     const selectedSubcategory = subcategoryData?.results?.find(
//       sub => sub.subcategory_id.toString() === subcategoryId
//     );

//     if (!selectedSubcategory) return '';

//     // Get all products with the same subcategory
//     const subcategoryProducts = products.filter(
//       product => product.subcategory_id.toString() === subcategoryId
//     );

//     // Get the prefix from subcategory name (e.g., "Ring" becomes "RING")
//     const prefix = selectedSubcategory.subcategory_name.toUpperCase();

//     // Find the highest number used for this subcategory
//     let highestNumber = 0;
//     subcategoryProducts.forEach(product => {
//       const match = product.product_code.match(new RegExp(`${prefix}(\\d+)`));
//       if (match) {
//         const number = parseInt(match[1]);
//         if (number > highestNumber) {
//           highestNumber = number;
//         }
//       }
//     });

//     // Generate the next number
//     const nextNumber = highestNumber + 1;

//     // Format the number with leading zeros (e.g., 001, 002, etc.)
//     const formattedNumber = String(nextNumber).padStart(3, '0');

//     return `${prefix}${formattedNumber}`;
//   };


//    const handleChange = async (e) => {
//     const { name, value } = e.target;

//     if (name === 'subcategory_id') {
//       // Find the selected subcategory
//       const selectedSubcategory = subcategoryData?.results?.find(
//         sub => sub.subcategory_id.toString() === value
//       );

//       // Generate the product code
//       const productCode = await generateProductCode(value);

//       // Update form data with subcategory_id, value_added, and product_code
//       setFormData(prev => ({
//         ...prev,
//         subcategory_id: value,
//         value_added: selectedSubcategory?.value_added || prev.value_added,
//         product_code: productCode
//       }));
//     } else {
//       setFormData(prev => ({
//         ...prev,
//         [name]: value
//       }));
//     }

//     // Clear error when user starts typing
//     if (formErrors[name]) {
//       setFormErrors(prev => ({ ...prev, [name]: null }));
//     }
//   };


//   // Validate form
//   const validateForm = () => {
//     const errors = {};

//     if (!formData.product_code.trim()) {
//       errors.product_code = 'Product code is required';
//     }

//     if (!formData.product_name.trim()) {
//       errors.product_name = 'Product name is required';
//     }
//     if (!formData.hsn_code.trim()) {
//       errors.hsn_code = 'HSN code is required';
//     }
//     if (!formData.huid.trim()) {
//       errors.huid = 'HUID is required';
//     }

//     if (!formData.category_id) {
//       errors.category_id = 'Category is required';
//     }

//     if (!formData.subcategory_id) {
//       errors.subcategory_id = 'Subcategory is required';
//     }

//     if (!formData.weight) {
//       errors.weight = 'Weight is required';
//     }

//     if (!formData.purity_percentage) {
//       errors.purity_percentage = 'purity percentage is required';
//     }
//     if (!formData.fine_weight) {
//       errors.fine_weight = 'fineweight is required';
//     }
//     if (!formData.value_added) {
//       errors.value_added = 'Value Added is required';
//     }
//     if (!formData.stone_weight) {
//       errors.stone_weight = 'stoneweight is required';
//     }
//     if (!formData.stone_charges) {
//       errors.stone_charges = 'stonecharges is required';
//     }
//     if (!formData.quantity) {
//       errors.quantity = 'quantity is required';
//     }
//     setFormErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   // Open modal for adding or editing
//   const openModal = (product = null) => {
//     // Check permissions directly from the stored permissions array
//     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//     const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

//     console.log('Write permissions check:', {
//       permissions,
//       hasWritePermission,
//       role: localStorage.getItem('role'),
//       isEdit: !!product
//     });

//     if (!hasWritePermission) {
//       console.log('Permission denied: create/edit products');
//       toast.error("You don't have permission to create or edit products.");
//       return;
//     }

//     if (product) {
//       setSelectedProduct(product);
//       setFormData({
//         product_code: product.product_code,
//         product_name: product.product_name,
//         hsn_code: product.hsn_code,
//         huid: product.huid,
//         category_id: product.category_id ? product.category_id.toString() : '',
//         subcategory_id: product.subcategory_id ? product.subcategory_id.toString() : '',
//         weight: product.weight,
//         purity_percentage: product.purity_percentage,
//         fine_weight: product.fine_weight,

//         value_added: product.value_added,
//         stone_weight: product.stone_weight,
//         stone_charges: product.stone_charges,
//         quantity: product.quantity,
//         product_images: product.product_images,

//         is_deleted: isDeleted(product.is_deleted)
//       });
//     } else {
//       setSelectedProduct(null);
//       setFormData({
//         produtc_code: '',
//         product_name: '',
//         hsn_code: '',
//         huid: '',
//         category_id: '',
//         subcategory_id: '',
//         weight: '',
//         purity_percentage: '',
//         fine_weight: '',
//         value_added: '',
//         stone_weight: '',
//         stone_charges: '',
//         quantity: '',
//         product_images: '',
//         is_deleted: false

//       });
//     }
//     setFormErrors({});
//     setIsModalOpen(true);
//   };

//   // Open delete confirmation modal
//   const openDeleteModal = (product) => {
//     // Check permissions directly from the stored permissions array
//     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//     const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');

//     console.log('Delete permissions check:', {
//       permissions,
//       hasDeletePermission,
//       role: localStorage.getItem('role')
//     });

//     if (!hasDeletePermission) {
//       console.log('Permission denied: delete products');
//       toast.error("You don't have permission to delete products.");
//       return;
//     }

//     console.log('Permission granted: delete products');
//     setSelectedProduct(product);
//     setIsDeleteModalOpen(true);
//   };

//   // Handle toggle status
//   const handleToggleStatus = async (product) => {
//     // Check permissions directly from the stored permissions array
//     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//     const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

//     console.log('Status toggle permissions check:', {
//       permissions,
//       hasWritePermission,
//       role: localStorage.getItem('role')
//     });

//     if (!hasWritePermission) {
//       console.log('Permission denied: update product status');
//       toast.error("You don't have permission to change product status.");
//       return;
//     }

//     try {
//       // Toggle based on is_deleted instead of status
//       const currentIsDeleted = isDeleted(product.is_deleted);
//       const newStatus = !currentIsDeleted;

//       console.log('Toggling product status:', {
//         category_id: product.category_id,
//         category_name: product.product_name,
//         current_is_deleted: product.is_deleted,
//         current_is_deleted_parsed: currentIsDeleted,
//         new_is_deleted: newStatus
//       });

//       await updateProduct({
//         id: product.product_id,
//         is_deleted: newStatus
//       }).unwrap();

//       // Set filter to show all categories
//       setStatusFilter('all');

//       toast.success(`Product ${newStatus ? 'deactivated' : 'activated'} successfully`);

//       // Force refetch after status change
//       console.log('Refetching products after status change...');
//       await refetch();
//       console.log('Products refetched');
//     } catch (error) {
//       console.error('Error toggling status:', error);
//       toast.error(error?.data?.message || 'An error occurred');
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // Check permissions directly from the stored permissions array
//     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//     const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

//     // Get the current user ID from localStorage
//     const userId = localStorage.getItem('userId');
//     const storeId = localStorage.getItem('store_id');

//     console.log('Write action permissions check:', {
//       permissions,
//       hasWritePermission,
//       role: localStorage.getItem('role'),
//       isEdit: !!selectedProduct
//     });

//     if (!hasWritePermission) {
//       console.log('Permission check failed: create/edit categories');
//       toast.error("You don't have permission to create or edit categories.");
//       setIsModalOpen(false);
//       return;
//     }

//     if (!validateForm()) return;

//     try {
//       if (selectedProduct) {
//         // Update existing category - add updatedBy field
//         await updateProduct({
//           id: selectedProduct.product_id,
//           ...formData,
//           updated_by: userId // Add the user ID as updatedBy
//         }).unwrap();
//         toast.success('Product updated successfully');
//       } else {
//         // Add new category - add both createdBy and updatedBy fields
//         const newProductData = {
//           ...formData,
//           is_deleted: Boolean(formData.is_deleted),
//           created_by: userId, // Add the user ID as createdBy
//           // updatedBy: userId  // Add the user ID as updatedBy too for new entries
//           store_id: storeId
//         };
//         await addProduct(newProductData).unwrap();
//         toast.success('Product added successfully');
//       }

//       setIsModalOpen(false);
//       refetch();
//     } catch (error) {
//       toast.error(error?.data?.message || 'An error occurred');
//     }
//   };

//   // Handle category deletion
//   const handleDelete = async () => {
//     // Check permissions directly from the stored permissions array
//     const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//     const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');

//     console.log('Delete action permissions check:', {
//       permissions,
//       hasDeletePermission,
//       role: localStorage.getItem('role')
//     });

//     if (!hasDeletePermission) {
//       console.log('Permission check failed: delete products');
//       toast.error("You don't have permission to delete products.");
//       setIsDeleteModalOpen(false);
//       return;
//     }

//     console.log('Proceeding with Product deletion');
//     try {
//       await deleteProduct(selectedProduct.product_id).unwrap();
//       toast.success('Product deleted successfully');
//       setIsDeleteModalOpen(false);
//       refetch();
//     } catch (error) {
//       toast.error(error?.data?.message || 'An error occurred');
//     }
//   };

//   useEffect(() => {
//     if (formData.weight && formData.purity_percentage) {
//       const weight = parseFloat(formData.weight);
//       const purity = parseFloat(formData.purity_percentage);

//       if (!isNaN(weight) && !isNaN(purity)) {
//         const fineWeight = (weight * purity / 100).toFixed(3);
//         setFormData(prev => ({
//           ...prev,
//           fine_weight: fineWeight
//         }));
//       }
//     }
//   }, [formData.weight, formData.purity_percentage]);

//   const InventoryUpdateModal = ({ isOpen, onClose, product_id, ...props }) => {
//     const [formData, setFormData] = useState({
//       product_id: '',
//       available_quantity: '',
//       is_deleted: false
//     });
//     const [formErrors, setFormErrors] = useState({});
//     const [addInventory, { isLoading: isAdding }] = useAddInventoryMutation();
//     const [updateInventory, { isLoading: isUpdating }] = useUpdateInventoryMutation();
//     const { data: existingInventory } = useGetInventoryByProductIdQuery(product_id, {
//       skip: !product_id
//     });

//     // Set product_id and load existing inventory when modal opens or product_id changes
//     useEffect(() => {
//       if (product_id) {
//         setFormData(prevData => ({
//           ...prevData,
//           product_id: product_id
//         }));

//         // If there's existing inventory, load its data
//         if (existingInventory?.results?.[0]) {
//           const inventory = existingInventory.results[0];
//           setFormData(prevData => ({
//             ...prevData,
//             available_quantity: inventory.available_quantity,
//             inventory_id: inventory.inventory_id // Store the inventory_id for updates
//           }));
//         }
//       }
//     }, [product_id, existingInventory]);

//     const handleChange = (e) => {
//       const { name, value } = e.target;
//       setFormData({
//         ...formData,
//         [name]: value
//       });

//       // Clear error when user starts typing
//       if (formErrors[name]) {
//         setFormErrors({ ...formErrors, [name]: null });
//       }
//     };

//     const validateForm = () => {
//       const errors = {};

//       if (!formData.available_quantity) {
//         errors.available_quantity = 'quantity is required';
//       }
//       setFormErrors(errors);
//       return Object.keys(errors).length === 0;
//     };

//     const handleSubmit = async (e) => {
//       e.preventDefault();

//       // Check permissions directly from the stored permissions array
//       const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
//       const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

//       // Get the current user ID and store ID from localStorage
//       const userId = localStorage.getItem('userId');
//       const storeId = localStorage.getItem('storeId');

//       if (!hasWritePermission) {
//         toast.error("You don't have permission to add inventory.");
//         onClose();
//         return;
//       }

//       if (!validateForm()) return;

//       try {
//         // Prepare inventory data with necessary fields
//         const inventoryData = {
//           ...formData,
//           product_id: Number(formData.product_id),
//           available_quantity: Number(formData.available_quantity),
//           created_by: userId,
//           store_id: storeId,
//           is_deleted: false
//         };

//         // If we have an inventory_id, update existing inventory
//         if (formData.inventory_id) {
//           await updateInventory({
//             id: formData.inventory_id,
//             ...inventoryData
//           }).unwrap();
//           toast.success('Inventory updated successfully');
//         } else {
//           // Otherwise, create new inventory
//           await addInventory(inventoryData).unwrap();
//           toast.success('Inventory added successfully');
//         }

//         onClose();
//         refetch(); // Refresh the data
//       } catch (error) {
//         toast.error(error?.data?.message || 'An error occurred while updating inventory');
//       }
//     };

//     if (!isOpen) return null;

//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//         <div className="bg-white rounded-lg shadow-lg w-96 p-6 relative">
//           {/* Modal Header */}
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-lg font-medium">
//               {formData.inventory_id ? 'Update Inventory' : 'Add Inventory'}
//             </h3>
//             <button
//               onClick={onClose}
//               className="text-gray-500 hover:text-gray-700 transition-colors"
//             >
//               <FiX size={20} />
//             </button>
//           </div>

//           {/* Modal Content */}
//           <form onSubmit={handleSubmit}>
//             <FormField
//               label="Quantity"
//               name="available_quantity"
//               value={formData.available_quantity}
//               onChange={handleChange}
//               placeholder="Enter Quantity"
//               error={formErrors.available_quantity}
//               required
//             />

//             {/* Modal Footer */}
//             <div className="flex justify-end gap-2 mt-6">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="btn btn-primary flex items-center"
//                 disabled={isAdding || isUpdating}
//               >
//                 {isAdding || isUpdating ? 'Saving...' : (formData.inventory_id ? 'Update' : 'Add')}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     );
//   };

//   // Table columns
//   const columns = [
//     {
//       key: 'product_id',
//       header: 'ID',
//       sortable: true,
//     },
//     {
//       key: 'product_code',
//       header: 'Product Code',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           {/* <FiTag className="mr-2 text-primary-500" /> */}
//           <span>{row.product_code}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'product_name',
//       header: 'Product Name',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiTag className="mr-2 text-primary-500" />
//           <span>{row.product_name}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'category',
//       header: 'Category',
//       sortable: true,
//       render: (row) => {
//         // Find the matching category from categoryOptions using the ID from row data
//         const categoryId = row.category_id?.toString();
//         const matchingCategory = categoryOptions.find(
//           option => option.value === categoryId
//         );

//         return (
//           <div className="flex items-center">
//             <FiTag className="mr-2 text-primary-500" />
//             <span>{matchingCategory?.label || 'Unknown'}</span>
//           </div>
//         );
//       },
//     },
//     {
//       key: 'subcategory',
//       header: 'SubCategory',
//       sortable: true,
//       render: (row) => {
//         // Find the matching category from categoryOptions using the ID from row data
//         const subcategoryId = row.subcategory_id?.toString();
//         const matchingCategory = subcategoryOptions.find(
//           option => option.value === subcategoryId
//         );

//         return (
//           <div className="flex items-center">
//             <FiTag className="mr-2 text-primary-500" />
//             <span>{matchingCategory?.label || 'Unknown'}</span>
//           </div>
//         );
//       },
//     },
//     {
//       key: 'quantity',
//       header: 'Initial Quantity',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <span>{row.quantity}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'available_quantity',
//       header: 'Available Quantity',
//       sortable: true,
//       render: (row) => {
//         const availableQty = productInventory[row.product_id] || 0;
//         return (
//           <div className="flex items-center">
//             <span className={`font-medium ${availableQty > 0 ? 'text-green-600' : 'text-red-600'}`}>
//               {availableQty}
//             </span>
//           </div>
//         );
//       },
//     },
//     {
//       key: 'barcode',
//       header: 'Barcode',
//       sortable: false,
//       render: (row) => (
//         <div className="flex items-center justify-center">
//           {row.product_code && (
//             <Barcode
//               value={row.product_code}
//               height={40}
//               width={1}
//               fontSize={10}
//               margin={0}
//               displayValue={false}
//             />
//           )}
//         </div>
//       ),
//     },
//     {
//       key: 'status',
//       header: 'Status',
//       sortable: true,
//       render: (row) => {
//         // Use is_deleted to determine status
//         const isActive = !isDeleted(row.is_deleted);
//         return (
//           <div className="flex items-center">
//             <button
//               onClick={() => handleToggleStatus(row)}
//               className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${isActive
//                 ? 'bg-green-500 hover:bg-green-600 focus:ring-green-400'
//                 : 'bg-red-500 hover:bg-red-600 focus:ring-red-400'
//                 }`}
//               title={`Status: ${isActive ? 'Active' : 'Inactive'} (click to toggle)`}
//             >
//               <span
//                 className={`absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200 ease-in-out ${isActive ? 'translate-x-5' : 'translate-x-0'
//                   }`}
//               />
//             </button>
//             <span
//               className={`ml-2 px-2 py-1 text-xs font-medium rounded-md ${isActive
//                 ? 'bg-green-100 text-green-800'
//                 : 'bg-red-100 text-red-800'
//                 }`}
//             >
//               {isActive ? 'Active' : 'Inactive'}
//             </span>
//           </div>
//         );
//       },
//     },
//     {
//       key: 'created_at',
//       header: 'Created',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiCalendar className="mr-2 text-gray-400" />
//           <span>{new Date(row.created_at).toLocaleDateString()}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'update',
//       header: 'Update Inventory',
//       sortable: false,
//       render: (row) => {
//         // Only show if user has permission
//         const hasPermission = JSON.parse(localStorage.getItem('permissions') || '[]')
//           .some(p => p === 'write' || p === 'admin');

//         if (!hasPermission) return null;

//         return (
//           <div className="flex items-center justify-center">
//             <button
//               onClick={() => handleUpdateIconClick(row)}
//               className="p-1 text-blue-600 hover:text-blue-800 transition-colors rounded-full hover:bg-blue-100"
//               title="Update Inventory"
//             >
//               <FiEdit2 size={18} />
//             </button>
//           </div>
//         );
//       },
//     }
//   ];

//   // Modal footer buttons
//   const modalFooter = (
//     <>
//       <button
//         type="button"
//         className="btn btn-secondary"
//         onClick={() => setIsModalOpen(false)}
//         disabled={isAdding || isUpdating}
//       >
//         Cancel
//       </button>
//       <button
//         type="submit"
//         form="productForm"
//         className="btn btn-primary"
//         disabled={isAdding || isUpdating}
//       >
//         {isAdding || isUpdating
//           ? `${selectedProduct ? 'Updating...' : 'Adding...'}`
//           : `${selectedProduct ? 'Update' : 'Add'} Product`
//         }
//       </button>
//     </>
//   );

//   // Delete modal footer
//   const deleteModalFooter = (
//     <>
//       <button
//         type="button"
//         className="btn btn-secondary"
//         onClick={() => setIsDeleteModalOpen(false)}
//         disabled={isDeleting}
//       >
//         Cancel
//       </button>
//       <button
//         type="button"
//         className="btn bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
//         onClick={handleDelete}
//         disabled={isDeleting}
//       >
//         {isDeleting ? 'Deleting...' : 'Delete Product'}
//       </button>
//     </>
//   );

//   // Modal content
//   const renderModalContent = () => (
//     <>
//       <div className="flex flex-col items-center mb-6">
//         <div className="relative w-32 h-32 mb-2">
//           {formData.product_images && formData.product_images.length > 0 ? (
//             <img
//               src={formData.product_images[0]}
//               alt="Product Main Image"
//               className="w-full h-full rounded-full object-cover border-2 border-gray-300"
//             />
//           ) : (
//             <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
//               <FiImage className="h-5 w-5 text-gray-400" />
//             </div>
//           )}
//           <label htmlFor="image-upload" className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full cursor-pointer hover:bg-blue-600 transition-colors">
//             <FiUpload className="h-5 w-5 text-white" />
//           </label>
//           <input
//             id="image-upload"
//             type="file"
//             accept="image/*"
//             multiple
//             className="hidden"
//             onChange={(e) => {
//               if (e.target.files && e.target.files.length > 0) {
//                 const filesArray = Array.from(e.target.files);
//                 const existingImages = formData.product_images || [];

//                 Promise.all(
//                   filesArray.map(file => {
//                     return new Promise((resolve) => {
//                       const reader = new FileReader();
//                       reader.onload = (e) => resolve(e.target.result);
//                       reader.readAsDataURL(file);
//                     });
//                   })
//                 ).then(newImages => {
//                   handleChange({
//                     target: {
//                       name: 'product_images',
//                       value: [...existingImages, ...newImages]
//                     }
//                   });
//                 });
//               }
//             }}
//           />
//         </div>
//         <span className="text-sm text-gray-600">Product Images</span>

//         {/* Image Gallery Preview */}
//         {formData.product_images && formData.product_images.length > 0 && (
//           <div className="grid grid-cols-4 gap-2 mt-2 w-full">
//             {formData.product_images.map((image, index) => (
//               <div key={index} className="relative h-16 w-16">
//                 <img
//                   src={image}
//                   alt={`Product ${index + 1}`}
//                   className="h-full w-full object-cover rounded-md border border-gray-300"
//                 />
//                 <button
//                   type="button"
//                   className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
//                   onClick={() => {
//                     const updatedImages = [...formData.product_images];
//                     updatedImages.splice(index, 1);
//                     handleChange({
//                       target: {
//                         name: 'product_images',
//                         value: updatedImages
//                       }
//                     });
//                   }}
//                 >
//                   <FiX className="h-3 w-3" />
//                 </button>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       <div className="w-full md:w-3/5 flex items-center mb-5">
//         {formData.product_code ? (
//           <div className="w-full">
//             <p className="text-sm font-medium text-gray-700 mb-2">Barcode:</p>
//             <div className="flex justify-start">
//               <Barcode
//                 value={formData.product_code}
//                 height={50}
//                 displayValue={true}
//                 fontSize={20}
//                 width={1.900}
//                 margin={0}
//                 marginLeft={100}
//               />
//             </div>
//           </div>
//         ) : (
//           <p className="text-gray-500 italic"></p>
//         )}
//       </div>

//       {/* <div className="grid grid-cols-2 gap-4">
//          Row 1 
//         <FormField
//           label="Product Code"
//           name="product_code"
//           value={formData.product_code}
//           onChange={handleChange}
//           placeholder="Enter product code"
//           error={formErrors.product_code}
//           required
//         />  */}
//         <div className="grid grid-cols-2 gap-4">
//         <FormField
//           label="Product Code"
//           name="product_code"
//           value={formData.product_code}
//           onChange={handleChange}
//           // placeholder="Auto-generated based on subcategory"
//           placeholder="Enter product code"
//           error={formErrors.product_code}
//           required
//           disabled={true}
//           className="bg-gray-100 cursor-not-allowed"
//         />
//         <FormField
//           label="HSN Code"
//           name="hsn_code"
//           value={formData.hsn_code}
//           onChange={handleChange}
//           placeholder="Enter HSN code"
//           error={formErrors.hsn_code}
//         // required
//         />
//         <FormField
//           label="Product Name"
//           name="product_name"
//           value={formData.product_name}
//           onChange={handleChange}
//           placeholder="Enter product name"
//           error={formErrors.product_name}
//           required
//           icon={<FiTag className="h-5 w-5 text-gray-400" />}
//         />
//         <FormField
//           label="HUID"
//           name="huid"
//           value={formData.huid}
//           onChange={handleChange}
//           placeholder="Enter HUID"
//           error={formErrors.huid}
//         // required
//         />
//         {/* Row 2 */}
//         <FormField
//           label="Category"
//           name="category_id"
//           type="select"
//           placeholder="select category"
//           value={formData.category_id}
//           onChange={handleChange}
//           error={formErrors.category_id}
//           required
//           options={categoryOptions}
//         />
//         <FormField
//           label="SubCategory"
//           name="subcategory_id"
//           type="select"
//           placeholder="select subcategory"
//           value={formData.subcategory_id}
//           onChange={handleChange}
//           error={formErrors.subcategory_id}
//           required
//           options={subcategoryOptions}
//         />

//         <FormField
//           label="Weight"
//           name="weight"
//           value={formData.weight}
//           onChange={handleChange}
//           placeholder="Enter weight in grams"
//           error={formErrors.weight}
//           required
//         />

//         <FormField
//           label="Purity Percentage"
//           name="purity_percentage"
//           value={formData.purity_percentage}
//           onChange={handleChange}
//           placeholder="Enter purity (e.g., 91.6)"
//           error={formErrors.purity_percentage}
//           required
//         />

//         <FormField
//           label="Fine Weight"
//           name="fine_weight"
//           value={formData.fine_weight}
//           onChange={handleChange}
//           placeholder="Weight × Purity"
//           error={formErrors.fine_weight}
//           required
//         />

//         <FormField
//           label="Value Added"
//           name="value_added"
//           value={formData.value_added}
//           onChange={handleChange}
//           placeholder="Enter value added"
//           error={formErrors.value_added}
//           required
//         />
//         <FormField
//           label="Stone weight"
//           name="stone_weight"
//           value={formData.stone_weight}
//           onChange={handleChange}
//           placeholder="Enter stone weight"
//           error={formErrors.stone_weight}
//           required
//         />
//         {/* Row 5 */}
//         <FormField
//           label="Stone Charges"
//           name="stone_charges"
//           value={formData.stone_charges}
//           onChange={handleChange}
//           placeholder="Enter stone charges"
//           error={formErrors.stone_charges}
//           required
//         />
//         <FormField
//           label="Quantity"
//           name="quantity"
//           value={formData.quantity}
//           onChange={handleChange}
//           placeholder="Enter quantity"
//           error={formErrors.quantity}
//           required
//           disabled={selectedProduct !== null}
//           className={selectedProduct !== null ? 'bg-gray-100 border-gray-300 text-gray-500 cursor-not-allowed opacity-70' : ''}
//           hintText={selectedProduct !== null ? 'Quantity cannot be modified after creation' : ''}
//         />

//       </div>

//       <div className="mt-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1">
//           Status
//         </label>
//         <div className="mt-1">
//           <select
//             name="is_deleted"
//             value={formData.is_deleted ? "true" : "false"}
//             onChange={(e) => {
//               const value = e.target.value === "true";
//               setFormData({ ...formData, is_deleted: value });
//             }}
//             className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
//           >
//             <option value="false">Active</option>
//             <option value="true">Inactive</option>
//           </select>
//         </div>
//         <div className="mt-1 text-sm text-gray-500">
//           {formData.is_deleted ? "This category will be marked as inactive" : "This category will be active"}
//         </div>
//       </div>
//     </>
//   );

//   if (isError) {
//     return (
//       <div className="card p-6">
//         <p className="text-red-500">Error loading products. Please try again later.</p>
//         <button onClick={refetch} className="btn btn-primary mt-2">
//           Retry
//         </button>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-semibold text-gray-800">Metal Products</h1>
//         <div className="flex items-center gap-4">
//           <div className="flex items-center bg-white rounded-md shadow-sm p-1">
//             <FiFilter className="text-gray-500 ml-2" />
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
//             >
//               <option value="all">All Products</option>
//               <option value="active">Active Only</option>
//               <option value="inactive">Inactive Only</option>
//             </select>
//           </div>

//           {/* Only show Add Category button if user has write permission */}
//           {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
//             <button
//               className="btn btn-primary flex items-center"
//               onClick={() => openModal()}
//             >
//               <FiPlus className="mr-2" />
//               Add Product
//             </button>
//           )}
//         </div>
//       </div>

//       <DataTable
//         data={filteredCategories}
//         columns={columns}
//         isLoading={isLoading}
//         onEdit={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') ? openModal : null}
//         onDelete={JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'delete' || p === 'admin') ? openDeleteModal : null}
//         searchable
//         pagination
//       />

//       {/* Add/Edit Modal */}
//       <Modal
//         isOpen={isModalOpen}
//         onClose={() => setIsModalOpen(false)}
//         title={selectedProduct ? 'Edit Product' : 'Add New Product'}
//         footer={modalFooter}
//       >
//         <form id="productForm" onSubmit={handleSubmit}>
//           {renderModalContent()}
//         </form>
//       </Modal>

//       {/* Delete Confirmation Modal */}
//       <Modal
//         isOpen={isDeleteModalOpen}
//         onClose={() => setIsDeleteModalOpen(false)}
//         title="Delete Product"
//         footer={deleteModalFooter}
//         size="sm"
//       >
//         <p className="text-gray-600">
//           Are you sure you want to delete the product <span className="font-semibold">{selectedProduct?.product_name}</span>?
//           This action cannot be undone.
//         </p>
//         <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
//           <p className="text-sm">
//             <strong>Warning:</strong> Deleting this product may affect rates and other related data.
//           </p>
//         </div>
//       </Modal>
//       <InventoryUpdateModal
//         isOpen={isModalsOpen}
//         onClose={() => setIsModalsOpen(false)}
//         product_id={selectedProductId}
//         rowData={selectedRow}
//       />
//     </motion.div>
//   );
// };

// export default Products;




import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTag, FiCalendar, FiUser, FiToggleRight, FiFilter, FiImage, FiUpload, FiX } from 'react-icons/fi';
import { useGetProductsQuery, useAddProductMutation, useUpdateProductMutation, useDeleteProductMutation } from '../../store/api/productApi';
import { useGetCategoriesQuery, } from '../../store/api/categoryApi';
import { useGetSubcategoriesQuery } from '../../store/api/subcategoryApi';
import { useAddInventoryMutation, useGetInventoriesQuery } from '../../store/api/inventoryApi';
import { useUpdateInventoryMutation, useGetInventoryByProductIdQuery } from '../../store/api/inventoryApi';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';

import { hasPermission } from '../../utils/permissions';
import Barcode from 'react-barcode';
import { FiEdit2 } from 'react-icons/fi';
// import { FiX } from 'react-icons/fi';

const Products = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    produtc_code: '',
    product_name: '',
    hsn_code: '',
    huid: '',
    category_id: '',
    subcategory_id: '',
    weight: '',
    overall_weight: '',
    purity_percentage: '',
    fine_weight: '',
    value_added: '',
    stone_weight: '',
    stone_charges: '',
    quantity: '',
    product_images: '',
    is_Seconds: false,
    is_deleted: false
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  // RTK Query hooks
  const { data: apiResponse, isLoading, isError, refetch } = useGetProductsQuery();
  const [addProduct, { isLoading: isAdding }] = useAddProductMutation();
  const { data: inventoryData } = useGetInventoriesQuery();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const { data: categoryData } = useGetCategoriesQuery();
  const { data: subcategoryData } = useGetSubcategoriesQuery();

  const [isModalsOpen, setIsModalsOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleUpdateIconClick = (row) => {
    console.log("Selected Product Row: ", row);
    setSelectedProductId(row.product_id); // Save product_id
    setSelectedRow(row); // Save full row if needed
    setIsModalsOpen(true); // Open modal
  };

  // Extract categories from the API response
  const products = apiResponse?.results || [];


  // const productInventory = useMemo(() => {
  //   if (!inventoryData?.results) return {};

  //   const inventory = {};
  //   inventoryData.results.forEach(item => {
  //     const productId = item.product_id;
  //     if (!inventory[productId]) {
  //       inventory[productId] = {
  //         quantity: 0,
  //         isSeconds: false
  //       };
  //     }
  //     inventory[productId].quantity += Number(item.available_quantity || 0);

  //     // Check if this product is marked as seconds
  //     const product = products.find(p => p.product_id === productId);
  //     if (product?.is_Seconds) {
  //       inventory[productId].isSeconds = true;
  //     }
  //   });

  //   return inventory;
  // }, [inventoryData, products]);

  // // Calculate total available quantity for each product
  const productInventory = useMemo(() => {
    if (!inventoryData?.results) return {};

    // Group inventory entries by product_id and sum available_quantity
    const inventory = {};
    inventoryData.results.forEach(item => {
      const productId = item.product_id;
      if (!inventory[productId]) {
        inventory[productId] = 0;
      }
      inventory[productId] += Number(item.available_quantity || 0);
    });

    return inventory;
  }, [inventoryData]);

  // Force refetch on initial load to get the latest data
  const categoryOptions = useMemo(() => {
    if (!categoryData) return [{ label: "Select Category", value: "" }];

    // If the response has a results array (paginated)
    const categories = Array.isArray(categoryData?.results)
      ? categoryData.results
      : Array.isArray(categoryData)
        ? categoryData
        : [];

    return [
      { label: "Select Category", value: "" },
      ...categories
        .filter(category => !category.is_deleted)
        .map(category => ({
          label: category.category_name,
          value: category.category_id.toString(),
        }))
    ];
  }, [categoryData]);

  const subcategoryOptions = useMemo(() => {
    if (!subcategoryData) return [{ label: "Select Subcategory", value: "" }];

    // If the response has a results array (paginated)
    const subcategories = Array.isArray(subcategoryData?.results)
      ? subcategoryData.results
      : Array.isArray(subcategoryData)
        ? subcategoryData
        : [];

    return [
      { label: "Select Subcategory", value: "" },
      ...subcategories
        .filter(subcategory => !subcategory.is_deleted)
        .map(subcategory => ({
          label: subcategory.subcategory_name,
          value: subcategory.subcategory_id.toString(),
        }))
    ];
  }, [subcategoryData]);

  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching products...');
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
      console.log('Products from results:', apiResponse.results);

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
        const deletedCategories = apiResponse.results.filter(c => isDeleted(c.is_deleted));
        console.log('Products with is_deleted parsed as true:', deletedCategories);
        console.log('is_deleted values:', apiResponse.results.map(c => ({
          id: c.product_id,
          name: c.product_name,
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

  // Filter categories based on status filter
  const filteredCategories = products.filter(product => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !isDeleted(product.is_deleted);
    if (statusFilter === 'inactive') return isDeleted(product.is_deleted);
    return true;
  });

  // Debug filtered categories
  useEffect(() => {
    console.log('Filtered products:', filteredCategories);
    console.log('Current filter:', statusFilter);
  }, [filteredCategories, statusFilter]);


  // Handle input change
  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData({
  //     ...formData,
  //     [name]: value
  //   });

  //   // Clear error when user starts typing
  //   if (formErrors[name]) {
  //     setFormErrors({ ...formErrors, [name]: null });
  //   }
  // };


  // const handleChange = (e) => {
  //     const { name, value } = e.target;

  //     // Special handling for subcategory selection
  //     if (name === 'subcategory_id') {
  //       // Find the selected subcategory from the data
  //       const selectedSubcategory = subcategoryData?.results?.find(
  //         sub => sub.subcategory_id.toString() === value
  //       );

  //       // Update both subcategory_id and value_added
  //       setFormData(prev => ({
  //         ...prev,
  //         subcategory_id: value,
  //         // If subcategory has value_added, use it; otherwise keep existing value
  //         value_added: selectedSubcategory?.value_added || prev.value_added
  //       }));
  //     } else {
  //       // Normal handling for other fields
  //       setFormData(prev => ({
  //         ...prev,
  //         [name]: value
  //       }));
  //     }

  //     // Clear error when user starts typing
  //     if (formErrors[name]) {
  //       setFormErrors(prev => ({ ...prev, [name]: null }));
  //     }
  //   };

  const generateProductCode = async (subcategoryId) => {
    // Find the selected subcategory
    const selectedSubcategory = subcategoryData?.results?.find(
      sub => sub.subcategory_id.toString() === subcategoryId
    );

    if (!selectedSubcategory) return '';

    // Get all products with the same subcategory
    const subcategoryProducts = products.filter(
      product => product.subcategory_id.toString() === subcategoryId
    );

    // Get the prefix from subcategory name (e.g., "Ring" becomes "RING")
    const prefix = selectedSubcategory.subcategory_name.toUpperCase();

    // Find the highest number used for this subcategory
    let highestNumber = 0;
    subcategoryProducts.forEach(product => {
      const match = product.product_code.match(new RegExp(`${prefix}(\\d+)`));
      if (match) {
        const number = parseInt(match[1]);
        if (number > highestNumber) {
          highestNumber = number;
        }
      }
    });

    // Generate the next number
    const nextNumber = highestNumber + 1;

    // Format the number with leading zeros (e.g., 001, 002, etc.)
    const formattedNumber = String(nextNumber).padStart(3, '0');

    return `${prefix}${formattedNumber}`;
  };


  const handleChange = async (e) => {
    const { name, value } = e.target;

    if (name === 'subcategory_id') {
      // Find the selected subcategory
      const selectedSubcategory = subcategoryData?.results?.find(
        sub => sub.subcategory_id.toString() === value
      );

      // Generate the product code
      const productCode = await generateProductCode(value);

      // Update form data with subcategory_id, value_added, and product_code
      setFormData(prev => ({
        ...prev,
        subcategory_id: value,
        value_added: selectedSubcategory?.value_added || prev.value_added,
        product_code: productCode
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };


  // Validate form
  const validateForm = () => {
    const errors = {};

    if (!formData.product_code.trim()) {
      errors.product_code = 'Product code is required';
    }

    if (!formData.product_name.trim()) {
      errors.product_name = 'Product name is required';
    }
    if (!formData.hsn_code.trim()) {
      errors.hsn_code = 'HSN code is required';
    }
    if (!formData.huid.trim()) {
      errors.huid = 'HUID is required';
    }

    if (!formData.category_id) {
      errors.category_id = 'Category is required';
    }

    if (!formData.subcategory_id) {
      errors.subcategory_id = 'Subcategory is required';
    }

    if (!formData.weight) {
      errors.weight = 'Weight is required';
    }

    if (!formData.purity_percentage) {
      errors.purity_percentage = 'purity percentage is required';
    }
    if (!formData.fine_weight) {
      errors.fine_weight = 'fineweight is required';
    }
    if (!formData.value_added) {
      errors.value_added = 'Value Added is required';
    }
    if (!formData.stone_weight) {
      errors.stone_weight = 'stoneweight is required';
    }
    if (!formData.stone_charges) {
      errors.stone_charges = 'stonecharges is required';
    }
    if (!formData.quantity) {
      errors.quantity = 'quantity is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open modal for adding or editing
  const openModal = (product = null) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

    console.log('Write permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!product
    });

    if (!hasWritePermission) {
      console.log('Permission denied: create/edit products');
      toast.error("You don't have permission to create or edit products.");
      return;
    }

    if (product) {
      setSelectedProduct(product);
      setFormData({
        product_code: product.product_code,
        product_name: product.product_name,
        hsn_code: product.hsn_code,
        huid: product.huid,
        category_id: product.category_id ? product.category_id.toString() : '',
        subcategory_id: product.subcategory_id ? product.subcategory_id.toString() : '',
        weight: product.weight,
        overall_weight: product.overall_weight,
        purity_percentage: product.purity_percentage,
        fine_weight: product.fine_weight,

        value_added: product.value_added,
        stone_weight: product.stone_weight,
        stone_charges: product.stone_charges,
        quantity: product.quantity,
        product_images: product.product_images,
        is_Seconds: product.is_Seconds || false,
        is_deleted: isDeleted(product.is_deleted)
      });
    } else {
      setSelectedProduct(null);
      setFormData({
        produtc_code: '',
        product_name: '',
        hsn_code: '',
        huid: '',
        category_id: '',
        subcategory_id: '',
        weight: '',
        overall_weight: '',
        purity_percentage: '',
        fine_weight: '',
        value_added: '',
        stone_weight: '',
        stone_charges: '',
        quantity: '',
        product_images: '',
        is_Seconds: false,
        is_deleted: false

      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (product) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasDeletePermission = permissions.includes('delete') || permissions.includes('admin');

    console.log('Delete permissions check:', {
      permissions,
      hasDeletePermission,
      role: localStorage.getItem('role')
    });

    if (!hasDeletePermission) {
      console.log('Permission denied: delete products');
      toast.error("You don't have permission to delete products.");
      return;
    }

    console.log('Permission granted: delete products');
    setSelectedProduct(product);
    setIsDeleteModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = async (product) => {
    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

    console.log('Status toggle permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role')
    });

    if (!hasWritePermission) {
      console.log('Permission denied: update product status');
      toast.error("You don't have permission to change product status.");
      return;
    }

    try {
      // Toggle based on is_deleted instead of status
      const currentIsDeleted = isDeleted(product.is_deleted);
      const newStatus = !currentIsDeleted;

      console.log('Toggling product status:', {
        category_id: product.category_id,
        category_name: product.product_name,
        current_is_deleted: product.is_deleted,
        current_is_deleted_parsed: currentIsDeleted,
        new_is_deleted: newStatus
      });

      await updateProduct({
        id: product.product_id,
        is_deleted: newStatus
      }).unwrap();

      // Set filter to show all categories
      setStatusFilter('all');

      toast.success(`Product ${newStatus ? 'deactivated' : 'activated'} successfully`);

      // Force refetch after status change
      console.log('Refetching products after status change...');
      await refetch();
      console.log('Products refetched');
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check permissions directly from the stored permissions array
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

    // Get the current user ID from localStorage
    const userId = localStorage.getItem('userId');
    const storeId = localStorage.getItem('store_id');

    console.log('Write action permissions check:', {
      permissions,
      hasWritePermission,
      role: localStorage.getItem('role'),
      isEdit: !!selectedProduct
    });

    if (!hasWritePermission) {
      console.log('Permission check failed: create/edit categories');
      toast.error("You don't have permission to create or edit categories.");
      setIsModalOpen(false);
      return;
    }

    if (!validateForm()) return;

    try {
      if (selectedProduct) {
        // Update existing category - add updatedBy field
        await updateProduct({
          id: selectedProduct.product_id,
          ...formData,
          updated_by: userId // Add the user ID as updatedBy
        }).unwrap();
        toast.success('Product updated successfully');
      } else {
        // Add new category - add both createdBy and updatedBy fields
        const newProductData = {
          ...formData,
          is_Seconds: Boolean(formData.is_Seconds),
          is_deleted: Boolean(formData.is_deleted),
          created_by: userId, // Add the user ID as createdBy
          // updatedBy: userId  // Add the user ID as updatedBy too for new entries
          store_id: storeId
        };
        await addProduct(newProductData).unwrap();
        toast.success('Product added successfully');
      }

      setIsModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  // Handle category deletion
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
      console.log('Permission check failed: delete products');
      toast.error("You don't have permission to delete products.");
      setIsDeleteModalOpen(false);
      return;
    }

    console.log('Proceeding with Product deletion');
    try {
      await deleteProduct(selectedProduct.product_id).unwrap();
      toast.success('Product deleted successfully');
      setIsDeleteModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred');
    }
  };

  useEffect(() => {
    if (formData.weight && formData.purity_percentage) {
      const weight = parseFloat(formData.weight);
      const purity = parseFloat(formData.purity_percentage);

      if (!isNaN(weight) && !isNaN(purity)) {
        const fineWeight = (weight * purity / 100).toFixed(3);
        setFormData(prev => ({
          ...prev,
          fine_weight: fineWeight
        }));
      }
    }
  }, [formData.weight, formData.purity_percentage]);


  // Add this useEffect after your existing useEffects to handle the seconds logic
  useEffect(() => {
    if (formData.is_Seconds && formData.quantity && formData.overall_weight) {
      const quantity = parseFloat(formData.quantity);
      const overallWeight = parseFloat(formData.overall_weight);

      if (!isNaN(quantity) && !isNaN(overallWeight) && quantity > 0) {
        const perProductWeight = (overallWeight / quantity).toFixed(3);
        setFormData(prev => ({
          ...prev,
          weight: perProductWeight
        }));
      }
    }
  }, [formData.is_Seconds, formData.quantity, formData.overall_weight]);

  const InventoryUpdateModal = ({ isOpen, onClose, product_id, rowData, ...props }) => {
    const [formData, setFormData] = useState({
      product_id: '',
      available_quantity: '',
      overall_weight: '',
      is_deleted: false
    });
    const [formErrors, setFormErrors] = useState({});
    const [addInventory, { isLoading: isAdding }] = useAddInventoryMutation();
    const [updateInventory, { isLoading: isUpdating }] = useUpdateInventoryMutation();
    const { data: existingInventory } = useGetInventoryByProductIdQuery(product_id, {
      skip: !product_id
    });

    const isSecondsProduct = rowData?.is_Seconds || false;

    // Set product_id and load existing inventory when modal opens or product_id changes
    useEffect(() => {
      if (product_id) {
        setFormData(prevData => ({
          ...prevData,
          product_id: product_id
        }));

        // If there's existing inventory, load its data
        if (existingInventory?.results?.[0]) {
          const inventory = existingInventory.results[0];
          setFormData(prevData => ({
            ...prevData,
            available_quantity: inventory.available_quantity,
            overall_weight: inventory.overall_weight || '',
            inventory_id: inventory.inventory_id // Store the inventory_id for updates
          }));
        }
      }
    }, [product_id, existingInventory]);

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData({
        ...formData,
        [name]: value
      });

      // Clear error when user starts typing
      if (formErrors[name]) {
        setFormErrors({ ...formErrors, [name]: null });
      }
    };

    const validateForm = () => {
      const errors = {};

      if (!formData.available_quantity) {
        errors.available_quantity = 'quantity is required';
      }
      // Only validate overall_weight if it's a seconds product
      if (isSecondsProduct && !formData.overall_weight) {
        errors.overall_weight = 'overall weight is required';
      }
      setFormErrors(errors);
      return Object.keys(errors).length === 0;
    };

    // const  handleSubmit = async (e) => {
    //   e.preventDefault();

    //   // Check permissions directly from the stored permissions array
    //   const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    //   const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

    //   // Get the current user ID and store ID from localStorage
    //   const userId = localStorage.getItem('userId');
    //   const storeId = localStorage.getItem('storeId');

    //   if (!hasWritePermission) {
    //     toast.error("You don't have permission to add inventory.");
    //     onClose();
    //     return;
    //   }

    //   if (!validateForm()) return;

    //   try {
    //     // Prepare inventory data with necessary fields
    //     const inventoryData = {
    //       ...formData,
    //       product_id: Number(formData.product_id),
    //       // overall_weight:Number(formData.overall_weight),
    //       available_quantity: Number(formData.available_quantity),
    //       created_by: userId,
    //       store_id: storeId,
    //       is_deleted: false
    //     };
    //       // Only include overall_weight if it's a seconds product
    //     if (isSecondsProduct) {
    //       inventoryData.overall_weight = Number(formData.overall_weight);
    //     }

    //     // If we have an inventory_id, update existing inventory
    //     if (formData.inventory_id) {
    //       await updateInventory({
    //         id: formData.inventory_id,
    //         ...inventoryData
    //       }).unwrap();
    //       toast.success('Inventory updated successfully');
    //     } else {
    //       // Otherwise, create new inventory
    //       await addInventory(inventoryData).unwrap();
    //       toast.success('Inventory added successfully');
    //     }

    //     onClose();
    //     refetch(); // Refresh the data
    //   } catch (error) {
    //     toast.error(error?.data?.message || 'An error occurred while updating inventory');
    //   }
    // };

    const handleSubmit = async (e) => {
      e.preventDefault();

      // Check permissions directly from the stored permissions array
      const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
      const hasWritePermission = permissions.includes('write') || permissions.includes('admin');

      // Get the current user ID and store ID from localStorage
      const userId = localStorage.getItem('userId');
      const storeId = localStorage.getItem('storeId');

      if (!hasWritePermission) {
        toast.error("You don't have permission to add inventory.");
        onClose();
        return;
      }

      if (!validateForm()) return;

      try {
        // Prepare inventory data with necessary fields
        const inventoryData = {
          ...formData,
          product_id: Number(formData.product_id),
          available_quantity: Number(formData.available_quantity),
          //   overall_weight: formData.overall_weight === '' || formData.overall_weight == null 
          // ? null 
          // : Number(formData.overall_weight),
          created_by: userId,
          store_id: storeId,
          is_deleted: false
        };

        if (isSecondsProduct) {
          // For seconds products, convert to number or 0 if empty
          inventoryData.overall_weight = formData.overall_weight === '' || formData.overall_weight == null
            ? 0
            : Number(formData.overall_weight);
        } else {
          // For non-seconds products, always set to 0
          inventoryData.overall_weight = 0;
        }

        // If we have an inventory_id, update existing inventory
        if (formData.inventory_id) {
          await updateInventory({
            id: formData.inventory_id,
            ...inventoryData
          }).unwrap();
          toast.success('Inventory updated successfully');
        } else {
          // Otherwise, create new inventory
          await addInventory(inventoryData).unwrap();
          toast.success('Inventory added successfully');
        }

        onClose();
        refetch(); // Refresh the data
      } catch (error) {
        toast.error(error?.data?.message || 'An error occurred while updating inventory');
      }
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg w-96 p-6 relative">
          {/* Modal Header */}
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">
              {formData.inventory_id ? 'Update Inventory' : 'Add Inventory'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Modal Content */}
          <form onSubmit={handleSubmit}>
            <FormField
              label="Quantity"
              name="available_quantity"
              value={formData.available_quantity}
              onChange={handleChange}
              placeholder="Enter Quantity"
              error={formErrors.available_quantity}
              required
            />
            {/* Conditionally render overall_weight field only for seconds products */}
            {isSecondsProduct && (
              <FormField
                label="Overall weight"
                name="overall_weight"
                value={formData.overall_weight}
                onChange={handleChange}
                placeholder="Enter overall weight"
                error={formErrors.overall_weight}
                required
              />
            )}


            {/* Modal Footer */}
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex items-center"
                disabled={isAdding || isUpdating}
              >
                {isAdding || isUpdating ? 'Saving...' : (formData.inventory_id ? 'Update' : 'Add')}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Table columns




  const columns = [
    {
      key: 'product_id',
      header: 'ID',
      sortable: true,
    },
    {
      key: 'product_code',
      header: 'Product Code',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          {/* <FiTag className="mr-2 text-primary-500" /> */}
          <span>{row.product_code}</span>
        </div>
      ),
    },
    {
      key: 'product_name',
      header: 'Product Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiTag className="mr-2 text-primary-500" />
          <span>{row.product_name}</span>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (row) => {
        // Find the matching category from categoryOptions using the ID from row data
        const categoryId = row.category_id?.toString();
        const matchingCategory = categoryOptions.find(
          option => option.value === categoryId
        );

        return (
          <div className="flex items-center">
            <FiTag className="mr-2 text-primary-500" />
            <span>{matchingCategory?.label || 'Unknown'}</span>
          </div>
        );
      },
    },
    {
      key: 'subcategory',
      header: 'SubCategory',
      sortable: true,
      render: (row) => {
        // Find the matching category from categoryOptions using the ID from row data
        const subcategoryId = row.subcategory_id?.toString();
        const matchingCategory = subcategoryOptions.find(
          option => option.value === subcategoryId
        );

        return (
          <div className="flex items-center">
            <FiTag className="mr-2 text-primary-500" />
            <span>{matchingCategory?.label || 'Unknown'}</span>
          </div>
        );
      },
    },
    {
      key: 'quantity',
      header: 'Initial Quantity',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <span>{row.quantity}</span>
        </div>
      ),
    },
    // {
    //   key: 'available_quantity',
    //   header: 'Available Quantity',
    //   sortable: true,
    //   render: (row) => {
    //     const availableQty = productInventory[row.product_id] || 0;
    //     return (
    //       <div className="flex items-center">
    //         <span className={`font-medium ${availableQty > 0 ? 'text-green-600' : 'text-red-600'}`}>
    //           {availableQty}
    //         </span>
    //       </div>
    //     );
    //   },
    // },
    // Updated column definition for available_quantity
    {
      key: 'available_quantity',
      header: 'Available Quantity',
      sortable: true,
      render: (row) => {
        const availableQty = productInventory[row.product_id] || 0;
        const isSecondsProduct = row.is_Seconds || false;

        return (
          <div className="flex items-center">
            <span className={`font-medium ${availableQty > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {availableQty}
              {isSecondsProduct && <span className="ml-1 text-sm text-gray-600">pcs</span>}
            </span>
          </div>
        );
      },
    },
    {
      key: 'barcode',
      header: 'Barcode',
      sortable: false,
      render: (row) => (
        <div className="flex items-center justify-center">
          {row.product_code && (
            <Barcode
              value={row.product_code}
              height={40}
              width={1}
              fontSize={10}
              margin={0}
              displayValue={false}
            />
          )}
        </div>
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
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${isActive
                ? 'bg-green-500 hover:bg-green-600 focus:ring-green-400'
                : 'bg-red-500 hover:bg-red-600 focus:ring-red-400'
                }`}
              title={`Status: ${isActive ? 'Active' : 'Inactive'} (click to toggle)`}
            >
              <span
                className={`absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200 ease-in-out ${isActive ? 'translate-x-5' : 'translate-x-0'
                  }`}
              />
            </button>
            <span
              className={`ml-2 px-2 py-1 text-xs font-medium rounded-md ${isActive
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
    {
      key: 'update',
      header: 'Update Inventory',
      sortable: false,
      render: (row) => {
        // Only show if user has permission
        const hasPermission = JSON.parse(localStorage.getItem('permissions') || '[]')
          .some(p => p === 'write' || p === 'admin');

        if (!hasPermission) return null;

        return (
          <div className="flex items-center justify-center">
            <button
              onClick={() => handleUpdateIconClick(row)}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors rounded-full hover:bg-blue-100"
              title="Update Inventory"
            >
              <FiEdit2 size={18} />
            </button>
          </div>
        );
      },
    }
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
        form="productForm"
        className="btn btn-primary"
        disabled={isAdding || isUpdating}
      >
        {isAdding || isUpdating
          ? `${selectedProduct ? 'Updating...' : 'Adding...'}`
          : `${selectedProduct ? 'Update' : 'Add'} Product`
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
        {isDeleting ? 'Deleting...' : 'Delete Product'}
      </button>
    </>
  );

  // Modal content
  const renderModalContent = () => (
    <>
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-32 h-32 mb-2">
          {formData.product_images && formData.product_images.length > 0 ? (
            <img
              src={formData.product_images[0]}
              alt="Product Main Image"
              className="w-full h-full rounded-full object-cover border-2 border-gray-300"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
              <FiImage className="h-5 w-5 text-gray-400" />
            </div>
          )}
          <label htmlFor="image-upload" className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full cursor-pointer hover:bg-blue-600 transition-colors">
            <FiUpload className="h-5 w-5 text-white" />
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                const filesArray = Array.from(e.target.files);
                const existingImages = formData.product_images || [];

                Promise.all(
                  filesArray.map(file => {
                    return new Promise((resolve) => {
                      const reader = new FileReader();
                      reader.onload = (e) => resolve(e.target.result);
                      reader.readAsDataURL(file);
                    });
                  })
                ).then(newImages => {
                  handleChange({
                    target: {
                      name: 'product_images',
                      value: [...existingImages, ...newImages]
                    }
                  });
                });
              }
            }}
          />
        </div>
        <span className="text-sm text-gray-600">Product Images</span>

        {/* Image Gallery Preview */}
        {formData.product_images && formData.product_images.length > 0 && (
          <div className="grid grid-cols-4 gap-2 mt-2 w-full">
            {formData.product_images.map((image, index) => (
              <div key={index} className="relative h-16 w-16">
                <img
                  src={image}
                  alt={`Product ${index + 1}`}
                  className="h-full w-full object-cover rounded-md border border-gray-300"
                />
                <button
                  type="button"
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  onClick={() => {
                    const updatedImages = [...formData.product_images];
                    updatedImages.splice(index, 1);
                    handleChange({
                      target: {
                        name: 'product_images',
                        value: updatedImages
                      }
                    });
                  }}
                >
                  <FiX className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="w-full md:w-3/5 flex items-center mb-5">
        {formData.product_code ? (
          <div className="w-full">
            <p className="text-sm font-medium text-gray-700 mb-2">Barcode:</p>
            <div className="flex justify-start">
              <Barcode
                value={formData.product_code}
                height={50}
                displayValue={true}
                fontSize={20}
                width={1.900}
                margin={0}
                marginLeft={100}
              />
            </div>
          </div>
        ) : (
          <p className="text-gray-500 italic"></p>
        )}
      </div>

      {/* <div className="grid grid-cols-2 gap-4">
         Row 1 
        <FormField
          label="Product Code"
          name="product_code"
          value={formData.product_code}
          onChange={handleChange}
          placeholder="Enter product code"
          error={formErrors.product_code}
          required
        />  */}
      <div className="grid grid-cols-2 gap-4">
        {/* Row 1 */}
        <FormField
          label="Product Code"
          name="product_code"
          value={formData.product_code}
          onChange={handleChange}
          placeholder="Enter product code"
          error={formErrors.product_code}
          required
          disabled={true}
          className="bg-gray-100 cursor-not-allowed"
        />
        <FormField
          label="HSN Code"
          name="hsn_code"
          value={formData.hsn_code}
          onChange={handleChange}
          placeholder="Enter HSN code"
          error={formErrors.hsn_code}
        />

        {/* Row 2 */}
        <FormField
          label="Product Name"
          name="product_name"
          value={formData.product_name}
          onChange={handleChange}
          placeholder="Enter product name"
          error={formErrors.product_name}
          required
          icon={<FiTag className="h-5 w-5 text-gray-400" />}
        />
        <FormField
          label="HUID"
          name="huid"
          value={formData.huid}
          onChange={handleChange}
          placeholder="Enter HUID"
          error={formErrors.huid}
        />

        {/* Row 3 */}
        <FormField
          label="Category"
          name="category_id"
          type="select"
          placeholder="select category"
          value={formData.category_id}
          onChange={handleChange}
          error={formErrors.category_id}
          required
          options={categoryOptions}
        />
        <FormField
          label="SubCategory"
          name="subcategory_id"
          type="select"
          placeholder="select subcategory"
          value={formData.subcategory_id}
          onChange={handleChange}
          error={formErrors.subcategory_id}
          required
          options={subcategoryOptions}
        />

        {/* Row 4 - Quantity first for seconds products */}
        <FormField
          label="Quantity"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="Enter quantity"
          error={formErrors.quantity}
          required
          disabled={selectedProduct !== null}
          className={selectedProduct !== null ? 'bg-gray-100 border-gray-300 text-gray-500 cursor-not-allowed opacity-70' : ''}
          hintText={selectedProduct !== null ? 'Quantity cannot be modified after creation' : ''}
        />

        {/* Overall Weight - only show for seconds products */}
        {formData.is_Seconds ? (
          <FormField
            label="Overall Weight (Total)"
            name="overall_weight"
            value={formData.overall_weight}
            onChange={handleChange}
            placeholder="Enter total weight of all pieces"
            error={formErrors.overall_weight}
            required
          />
        ) : (
          <div></div> // Empty div to maintain grid layout
        )}

        {/* Row 5 - Weight field */}
        <FormField
          label={formData.is_Seconds ? "Per Product Weight" : "Weight"}
          name="weight"
          value={formData.weight}
          onChange={handleChange}
          placeholder={formData.is_Seconds ? "Auto-calculated: Overall Weight ÷ Quantity" : "Enter weight in grams"}
          error={formErrors.weight}
          required
          disabled={formData.is_Seconds}
          className={formData.is_Seconds ? 'bg-gray-100 border-gray-300 text-gray-500 cursor-not-allowed opacity-70' : ''}
          hintText={formData.is_Seconds ? 'Weight is calculated as Overall Weight ÷ Quantity' : ''}
        />

        <FormField
          label="Purity Percentage"
          name="purity_percentage"
          value={formData.purity_percentage}
          onChange={handleChange}
          placeholder="Enter purity (e.g., 91.6)"
          error={formErrors.purity_percentage}
          required
        />

        {/* Row 6 */}
        <FormField
          label="Fine Weight"
          name="fine_weight"
          value={formData.fine_weight}
          onChange={handleChange}
          placeholder="Weight × Purity"
          error={formErrors.fine_weight}
          required
        />

        <FormField
          label="Value Added"
          name="value_added"
          value={formData.value_added}
          onChange={handleChange}
          placeholder="Enter value added"
          error={formErrors.value_added}
          required
        />

        {/* Row 7 */}
        <FormField
          label="Stone Weight"
          name="stone_weight"
          value={formData.stone_weight}
          onChange={handleChange}
          placeholder="Enter stone weight"
          error={formErrors.stone_weight}
          required
        />

        <FormField
          label="Stone Charges"
          name="stone_charges"
          value={formData.stone_charges}
          onChange={handleChange}
          placeholder="Enter stone charges"
          error={formErrors.stone_charges}
          required
        />

        {/* Is Seconds Checkbox - Full width */}
        <div className="col-span-2">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              name="is_seconds"
              checked={formData.is_Seconds}
              onChange={(e) => {
                setFormData(prev => ({
                  ...prev,
                  is_Seconds: e.target.checked,
                  // Clear overall_weight and reset weight when unchecking is_Seconds
                  overall_weight: e.target.checked ? prev.overall_weight : '',
                  weight: e.target.checked ? prev.weight : ''
                }));
              }}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              Is Seconds
            </span>
            <span className="text-xs text-gray-500">
              (Check if selling by pieces with total weight)
            </span>
          </label>
        </div>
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
          {formData.is_deleted ? "This category will be marked as inactive" : "This category will be active"}
        </div>
      </div>
    </>
  );

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-red-500">Error loading products. Please try again later.</p>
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
        <h1 className="text-2xl font-semibold text-gray-800">Metal Products</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-md shadow-sm p-1">
            <FiFilter className="text-gray-500 ml-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-8"
            >
              <option value="all">All Products</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          {/* Only show Add Category button if user has write permission */}
          {JSON.parse(localStorage.getItem('permissions') || '[]').some(p => p === 'write' || p === 'admin') && (
            <button
              className="btn btn-primary flex items-center"
              onClick={() => openModal()}
            >
              <FiPlus className="mr-2" />
              Add Product
            </button>
          )}
        </div>
      </div>

      <DataTable
        data={filteredCategories}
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
        title={selectedProduct ? 'Edit Product' : 'Add New Product'}
        footer={modalFooter}
      >
        <form id="productForm" onSubmit={handleSubmit}>
          {renderModalContent()}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Product"
        footer={deleteModalFooter}
        size="sm"
      >
        <p className="text-gray-600">
          Are you sure you want to delete the product <span className="font-semibold">{selectedProduct?.product_name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
          <p className="text-sm">
            <strong>Warning:</strong> Deleting this product may affect rates and other related data.
          </p>
        </div>
      </Modal>
      <InventoryUpdateModal
        isOpen={isModalsOpen}
        onClose={() => setIsModalsOpen(false)}
        product_id={selectedProductId}
        rowData={selectedRow}
      />
    </motion.div>
  );
};

export default Products;




