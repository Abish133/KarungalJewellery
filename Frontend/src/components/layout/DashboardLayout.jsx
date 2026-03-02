// // import { useState, useEffect } from 'react';
// // import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
// // import { useDispatch, useSelector } from 'react-redux';
// // import { AnimatePresence, motion as _motion } from 'framer-motion';
// // import { FiMenu, FiX, FiHome, FiShoppingBag, FiUsers, FiSettings, FiShoppingCart, FiUser, FiLogOut, FiChevronLeft, FiChevronRight, FiBell, FiSearch, FiTag } from 'react-icons/fi';
// // import { GiGoldBar, GiGoldNuggets, GiJewelCrown } from 'react-icons/gi';
// // import { selectCurrentUser, logOut, selectIsAdmin, selectUserScreenAccess } from '../../store/slices/authSlice';
// // import { toggleSidebar } from '../../store/slices/themeSlice';
// // import { useGetLatestRatesQuery } from '../../store/api/mockApi';
// // import { useGetStoresQuery } from '../../store/api/storeApi';
// // import { useGetEmployeeQuery } from '../../store/api/employeeApi';
// // import LogoSVG from '../../assets/images/logo.svg';
// // import { FaIndianRupeeSign } from 'react-icons/fa6';
// // import { FaStore, FaCashRegister } from "react-icons/fa";
// // import { useNotifications } from '../../pages/dashboard/NotificationContext.jsx';
// // // import { FaStore, FaCashRegister } from 'react-icons/fa6';
// // import { RiMoneyDollarCircleLine } from 'react-icons/ri';
// // import { MdOutlineRequestQuote } from 'react-icons/md';

// // // Navigation array defined at the top level
// // export const navigation = [
// //   { name: 'Dashboard', href: '/dashboard', icon: FiHome, screenId: 'dashboard' },
// //   { name: 'Categories', href: '/categories', icon: FiTag, screenId: 'categories' },
// //   { name: 'Subcategories', href: '/subcategories', icon: GiJewelCrown, screenId: 'subcategories' },
// //   { name: 'Metal Rates', href: '/rates', icon: GiGoldBar, screenId: 'rates' },
// //   { name: 'Employees', href: '/employees', icon: FiUsers, screenId: 'employees' },
// //   { name: 'Profile', href: '/profile', icon: FiUser, screenId: null },
// //   // { name: 'Invoice', href: '/invoice', icon: FiUser, screenId: null },
// //   { name: 'Store', href: '/store', icon: FaStore, screenId: 'store' },
// //   { name: 'Roles', href: '/roles', icon: FiShoppingBag, screenId: 'roles' },
// //   { name: 'Vendor', href: '/vendor', icon: FiUser, screenId: 'null' },
// //   { name: 'Customer', href: '/customer', icon: FiUser, screenId: 'null' },
// //   { name: 'Products', href: '/products', icon: FiShoppingBag, screenId: 'products' },
// //   { name: 'PurchaseList', href: '/purchaselist', icon: FiShoppingBag, screenId: 'purchaselist' },
// //   { name: 'Sales', href: '/saleslist', icon: FiTag, screenId: 'sales' },
// //   { name: 'Finance Transaction', href: '/financeTransaction', icon: FaCashRegister, screenId: 'financeTransaction' },
// //   { name: 'VendorCreditSettlement', href: '/vendorcreditsettlement', icon: RiMoneyDollarCircleLine, screenId: 'creditsettlement' },
// //   { name: 'CustomerSalesSettlement', href: '/customerSalesSettlement', icon: MdOutlineRequestQuote, screenId: 'customerSalesSettlement' },
// //   { name: 'CustomerEstimateSettlement', href: '/customerestimatesettlement', icon: MdOutlineRequestQuote, screenId: 'customerestimatesettlement' },
// //   { name: 'Estimate Sales', href: '/estimate', icon: FiTag, screenId: 'estimate' },
// //   { name: 'Settings', href: '/settings', icon: FiSettings, screenId: 'settings' },
// // ];

// // const DashboardLayout = () => {
// //   const [sidebarOpen, setSidebarOpen] = useState(false);
// //   const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
// //   const [selectedStore, setSelectedStore] = useState(null);
// //   const [storeId, setStoreId] = useState(localStorage.getItem('storeId') || null);
// //   const dispatch = useDispatch();
// //   const navigate = useNavigate();
// //   const location = useLocation();
// //   const user = useSelector(selectCurrentUser);
// //   const isAdmin = useSelector(selectIsAdmin);
// //   const screenAccess = useSelector(selectUserScreenAccess);
// //   const { sidebarCollapsed } = useSelector(state => state.theme);
// //   const { data: latestRates } = useGetLatestRatesQuery();
// //   const { data: storesData, isLoading: isStoresLoading, error: storesError } = useGetStoresQuery();

// //   const { lowStockProducts } = useNotifications();
// //   const [isNotificationOpen, setIsNotificationOpen] = useState(false);

// //   const toggleNotifications = () => {
// //     setIsNotificationOpen(!isNotificationOpen);
// //   };

// //   // Close notification dropdown when clicking outside
// //   useEffect(() => {
// //     const handleClickOutside = (event) => {
// //       if (isNotificationOpen && !event.target.closest('.notification-area')) {
// //         setIsNotificationOpen(false);
// //       }
// //     };

// //     document.addEventListener('mousedown', handleClickOutside);
// //     return () => {
// //       document.removeEventListener('mousedown', handleClickOutside);
// //     };
// //   }, [isNotificationOpen]);

// //   // Fetch employee data for the current user
// //   const userId = user?.employee_id || user?.id || localStorage.getItem('userId');
// //   const { data: employeeData, isLoading: isEmployeeLoading, isError: isEmployeeError } = useGetEmployeeQuery(
// //     userId,
// //     { skip: !userId }
// //   );

// //   // Handle window resize
// //   useEffect(() => {
// //     const handleResize = () => {
// //       setIsMobile(window.innerWidth < 1024);
// //     };

// //     window.addEventListener('resize', handleResize);
// //     return () => window.removeEventListener('resize', handleResize);
// //   }, []);

// //   // Set selected store when storesData is loaded
// //   useEffect(() => {
// //     if (storesData && storesData.length > 0) {
// //       // If storeId exists in localStorage, find that store
// //       if (storeId) {
// //         const foundStore = storesData.find(store => store.store_id.toString() === storeId);
// //         if (foundStore) {
// //           setSelectedStore(foundStore);
// //         } else {
// //           // If store not found, use the first one
// //           setSelectedStore(storesData[0]);
// //           setStoreId(storesData[0].store_id.toString());
// //           localStorage.setItem('storeId', storesData[0].store_id.toString());
// //         }
// //       } else {
// //         // If no storeId in localStorage, use the first one
// //         setSelectedStore(storesData[0]);
// //         setStoreId(storesData[0].store_id.toString());
// //         localStorage.setItem('storeId', storesData[0].store_id.toString());
// //       }
// //     }
// //   }, [storesData, storeId]);

// //   // Close sidebar on mobile when route changes
// //   useEffect(() => {
// //     setSidebarOpen(false);
// //   }, [location.pathname]);

// //   // Debug store data
// //   useEffect(() => {
// //     console.log('Stores data:', storesData);
// //     console.log('Selected store:', selectedStore);
// //     console.log('Store ID from localStorage:', storeId);
// //     if (storesError) {
// //       console.error('Stores fetch error:', storesError);
// //     }
// //   }, [storesData, selectedStore, storeId, storesError]);

// //   const handleLogout = () => {
// //     dispatch(logOut());
// //     navigate('/login');
// //   };

// //   // Handle desktop sidebar toggle
// //   const handleDesktopSidebarToggle = () => {
// //     dispatch(toggleSidebar());
// //   };

// //   // Should show nav item text?
// //   const shouldShowText = isMobile ? sidebarOpen : !sidebarCollapsed;

// //   // Fallback SVG logo (diamond shape)
// //   const FallbackLogo = () => (
// //     <svg viewBox="0 0 300 200" className="h-10 w-10" xmlns="http://www.w3.org/2000/svg">
// //       <path d="M150 40 L190 100 L150 160 L110 100 Z" fill="#D4AF37" stroke="#FFF" strokeWidth="1" />
// //       <path d="M150 40 L190 100 L150 100 Z" fill="#F1E5AC" stroke="#FFF" strokeWidth="0.5" />
// //       <path d="M150 40 L110 100 L150 100 Z" fill="#E5D292" stroke="#FFF" strokeWidth="0.5" />
// //       <path d="M110 100 L150 160 L150 100 Z" fill="#BF9B30" stroke="#FFF" strokeWidth="0.5" />
// //       <path d="M190 100 L150 160 L150 100 Z" fill="#A88A29" stroke="#FFF" strokeWidth="0.5" />
// //       <circle cx="130" cy="60" r="2" fill="white" />
// //       <circle cx="170" cy="70" r="3" fill="white" />
// //       <circle cx="145" cy="130" r="2.5" fill="white" />
// //     </svg>
// //   );

// //   return (
// //     <div className="h-screen flex overflow-hidden bg-luxury-cream">
// //       {/* Mobile sidebar overlay */}
// //       <AnimatePresence>
// //         {sidebarOpen && (
// //           <_motion.div
// //             initial={{ opacity: 0 }}
// //             animate={{ opacity: 0.5 }}
// //             exit={{ opacity: 0 }}
// //             className="fixed inset-0 bg-gray-900 opacity-50 z-20 lg:hidden"
// //             onClick={() => setSidebarOpen(false)}
// //           />
// //         )}
// //       </AnimatePresence>

// //       {/* Sidebar */}
// //       <AnimatePresence>
// //         <_motion.aside
// //           initial={{ x: !isMobile ? 0 : -280 }}
// //           animate={{
// //             x: !isMobile ? 0 : (sidebarOpen ? 0 : -280),
// //             width: sidebarCollapsed && !isMobile ? '6rem' : '16rem'
// //           }}
// //           transition={{ type: 'spring', stiffness: 300, damping: 30 }}
// //           className={`fixed inset-y-0 left-0 z-30 flex-shrink-0 bg-gradient-dark overflow-y-auto lg:static shadow-luxury border-r border-gold/10 rounded-r-lg`}
// //         >
// //           <div className="flex items-center justify-between h-20 px-6 bg-luxury-midnight/90 lg:justify-center border-b border-gold/20">
// //             <div className="flex items-center">
// //               {shouldShowText ? (
// //                 <div className="flex items-center">
// //                   {isStoresLoading ? (
// //                     <div className="h-12 w-12 bg-gold-lightest/20 rounded animate-pulse" />
// //                   ) : selectedStore?.image ? (
// //                     <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-12 w-auto max-w-[120px] object-contain" />
// //                   ) : (
// //                     <FallbackLogo />
// //                   )}
// //                   <span className="ml-3 text-gold-light font-heading text-lg tracking-wide">
// //                     {isStoresLoading ? 'Loading...' : selectedStore?.store_name}
// //                   </span>
// //                 </div>
// //               ) : (
// //                 <div className="flex items-center justify-center">
// //                   {isStoresLoading ? (
// //                     <div className="h-10 w-10 bg-gold-lightest/20 rounded animate-pulse" />
// //                   ) : selectedStore?.image ? (
// //                     <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-10 w-10 object-contain" />
// //                   ) : (
// //                     <FallbackLogo />
// //                   )}
// //                   {/* {isStoresLoading ? (
// //                     <div className="h-10 w-10 bg-gold-lightest/20 rounded animate-pulse" />
// //                   ) : selectedStore?.image ? (
// //                     <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-10 w-10 object-contain" />
// //                   ) : (
// //                     <FallbackLogo />
// //                   )} */}
// //                 </div>
// //               )}
// //             </div>
// //             <button
// //               className="lg:hidden text-gold-lighter hover:text-white"
// //               onClick={() => setSidebarOpen(false)}
// //             >
// //               <FiX size={24} />
// //             </button>
// //           </div>

// //           {/* Gold rates display */}
// //           {latestRates && shouldShowText && (
// //             <div className="px-6 py-4 border-b border-gold/20 bg-gray-900/50">
// //               <h3 className="text-sm font-medium text-gold-lighter font-display">Today's Gold Rates</h3>
// //               <div className="mt-3 space-y-2">
// //                 {latestRates.data && latestRates.data.map((rate) => (
// //                   <div key={rate.rate_id} className="flex justify-between items-center p-2 rounded bg-black/20 border border-gold/10">
// //                     <span className="text-sm text-gold-lightest flex items-center">
// //                       <GiGoldNuggets className="mr-2 text-gold" />
// //                       {rate.Category?.category_name || 'Gold'}
// //                     </span>
// //                     <span className="text-sm font-semibold text-white bg-gold-dark/40 px-2 py-1 rounded">
// //                       ₹{rate.rate_per_gram}
// //                     </span>
// //                   </div>
// //                 ))}
// //               </div>
// //             </div>
// //           )}

// //           {/* Navigation */}
// //           <nav className="mt-6 px-3 space-y-1.5">
// //             {navigation
// //               .filter(item => {
// //                 if (!item.screenId) return true;
// //                 if (isAdmin) return true;
// //                 return screenAccess && screenAccess.includes(item.screenId);
// //               })
// //               .map((item) => (
// //                 <NavLink
// //                   key={item.name}
// //                   to={item.href}
// //                   className={({ isActive }) =>
// //                     `group flex items-center px-3 py-3 text-sm font-medium rounded-md ${isActive
// //                       ? 'bg-gold/20 text-gold-light'
// //                       : 'text-gray-300 hover:bg-gray-800/50 hover:text-gold-lighter'
// //                     } transition-all duration-200`
// //                   }
// //                   title={!shouldShowText ? item.name : ''}
// //                 >
// //                   <item.icon
// //                     className={`flex-shrink-0 h-5 w-5 ${!shouldShowText ? 'mx-auto' : 'mr-3'
// //                       } ${location.pathname === item.href ? 'text-gold' : 'text-gray-400 group-hover:text-gold-light'
// //                       }`}
// //                     aria-hidden="true"
// //                   />
// //                   {shouldShowText && (
// //                     <span className={location.pathname === item.href ? 'gold-highlight' : ''}>
// //                       {item.name}
// //                     </span>
// //                   )}
// //                 </NavLink>
// //               ))}
// //             <div className="pt-2 border-t border-gray-700/30 mt-4"></div>
// //             <button
// //               onClick={handleLogout}
// //               className="w-full group flex items-center px-3 py-3 text-sm font-medium rounded-md text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200"
// //               title={!shouldShowText ? "Logout" : ""}
// //             >
// //               <FiLogOut
// //                 className={`flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-red-400 ${!shouldShowText ? 'mx-auto' : 'mr-3'
// //                   }`}
// //                 aria-hidden="true"
// //               />
// //               {shouldShowText && "Logout"}
// //             </button>
// //           </nav>
// //         </_motion.aside>
// //       </AnimatePresence>

// //       {/* Main content */}
// //       <div className="flex flex-col flex-1 overflow-hidden">
// //         {/* Top navbar */}
// //         <header className="bg-white shadow-luxury border-b border-gold-lightest/50 z-10">
// //           <div className="px-4 sm:px-6 lg:px-8">
// //             <div className="flex items-center justify-between h-20">
// //               <div className="flex items-center space-x-4">
// //                 {/* Mobile sidebar toggle */}
// //                 <button
// //                   className="lg:hidden text-luxury-charcoal hover:text-gold focus:outline-none"
// //                   onClick={() => setSidebarOpen(true)}
// //                 >
// //                   <FiMenu size={24} />
// //                 </button>

// //                 {/* Desktop sidebar toggle */}
// //                 <button
// //                   className="hidden lg:block text-luxury-charcoal focus:outline-none p-2 rounded-md hover:bg-gold-lightest transition-colors"
// //                   onClick={handleDesktopSidebarToggle}
// //                   title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
// //                 >
// //                   {sidebarCollapsed ? <FiChevronRight size={20} /> : <FiChevronLeft size={20} />}
// //                 </button>

// //                 {/* Page title */}
// //                 <h1 className="text-xl font-heading font-medium text-luxury-charcoal hidden sm:block">
// //                   {navigation.find(nav => nav.href === location.pathname)?.name || 'Dashboard'}
// //                 </h1>
// //               </div>

// //               <div className="flex items-center space-x-4">
// //                 {/* Search */}
// //                 <div className="relative hidden md:block">
// //                   <input
// //                     type="text"
// //                     placeholder="Search..."
// //                     className="bg-gold-lightest/50 border-0 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-gold-light/30 focus:bg-white transition-all"
// //                   />
// //                   <FiSearch className="absolute left-3 top-2.5 text-gray-500" size={16} />
// //                 </div>

// //                 {/* Notifications */}
// //                 <div className="relative notification-area">
// //                   <button
// //                     className="p-2 rounded-full text-gray-600 hover:bg-gold-lightest transition-colors relative"
// //                     onClick={toggleNotifications}
// //                   >
// //                     <FiBell size={20} />
// //                     {lowStockProducts && lowStockProducts.length > 0 && (
// //                       <span className="absolute top-1 right-1 bg-red-500 rounded-full w-2 h-2"></span>
// //                     )}
// //                   </button>

// //                   {/* Notification Dropdown */}
// //                   {isNotificationOpen && (
// //                     <div className="absolute right-0 mt-2 w-80 bg-white border border-gold-lightest/50 rounded-lg shadow-lg z-50 notification-area">
// //                       <div className="p-4">
// //                         <h3 className="text-lg font-semibold mb-2 text-luxury-charcoal border-b pb-2">Notifications</h3>
// //                         {lowStockProducts && lowStockProducts.length > 0 ? (
// //                           <div>
// //                             <p className="text-sm text-gray-600 mb-2">Products with stock ≤ 3 units</p>
// //                             <ul className="max-h-80 overflow-y-auto space-y-2">
// //                               {lowStockProducts.map((product) => (
// //                                 <li
// //                                   key={product.product_id}
// //                                   className={`text-sm p-3 rounded border cursor-pointer hover:bg-red-100 transition-colors ${product.available_quantity === 0
// //                                       ? 'bg-red-100 border-red-200'
// //                                       : 'bg-red-50 border-red-100'
// //                                     }`}
// //                                   onClick={() => {
// //                                     navigate('/products');
// //                                     setIsNotificationOpen(false);
// //                                   }}
// //                                 >
// //                                   <div className="font-medium text-red-700 mb-1 flex items-start justify-between">
// //                                     <span>{product.name || 'Product'}</span>
// //                                     {product.code && (
// //                                       <span className="text-xs font-normal ml-1 text-red-500 bg-red-100 px-1.5 py-0.5 rounded">
// //                                         {product.code}
// //                                       </span>
// //                                     )}
// //                                   </div>
// //                                   <div className="text-red-600 flex items-center">
// //                                     <span className={`w-2 h-2 rounded-full mr-1.5 ${product.available_quantity === 0 ? 'bg-red-600' : 'bg-red-500'
// //                                       }`}></span>
// //                                     {product.available_quantity === 0 ? (
// //                                       <span className="font-bold">Out of stock!</span>
// //                                     ) : (
// //                                       <>
// //                                         Only <span className="font-bold mx-1">{product.available_quantity}</span>
// //                                         {parseInt(product.available_quantity) === 1 ? 'unit' : 'units'} left
// //                                       </>
// //                                     )}
// //                                   </div>
// //                                 </li>
// //                               ))}
// //                             </ul>
// //                             <div className="mt-3 pt-2 border-t border-gold-lightest">
// //                               <button
// //                                 className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium"
// //                                 onClick={() => {
// //                                   navigate('/products');
// //                                   setIsNotificationOpen(false);
// //                                 }}
// //                               >
// //                                 View all products
// //                               </button>
// //                             </div>
// //                           </div>
// //                         ) : (
// //                           <p className="text-sm text-gray-500 py-2">No new notifications</p>
// //                         )}
// //                       </div>
// //                     </div>
// //                   )}
// //                 </div>

// //                 {/* User profile */}
// //                 <div className="relative">
// //                   <div className="flex items-center space-x-3">
// //                     <div className="hidden md:block">
// //                       <p className="text-sm font-medium text-luxury-charcoal">{user?.full_name || user?.username || 'Admin User'}</p>
// //                       <p className="text-xs text-gray-500">{isAdmin ? 'Administrator' : user?.role?.role_name || ''}</p>
// //                     </div>
// //                     {isEmployeeLoading ? (
// //                       <div className="h-9 w-9 bg-gold-dark/20 rounded-full flex items-center justify-center text-gold border-2 border-gold/20 animate-pulse">
// //                         <FiUser size={20} />
// //                       </div>
// //                     ) : employeeData?.profile_image ? (
// //                       <img
// //                         src={employeeData.profile_image}
// //                         alt={user?.full_name || user?.username || 'User'}
// //                         className="h-9 w-9 rounded-full border-2 border-gold/20 object-cover"
// //                         onError={(e) => {
// //                           e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24"%3E%3Cpath fill="%23ccc" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E';
// //                           console.error('Failed to load profile image');
// //                         }}
// //                       />
// //                     ) : (
// //                       <div className="h-9 w-9 bg-gold-dark/20 rounded-full flex items-center justify-center text-gold border-2 border-gold/20">
// //                         {user?.full_name ? user.full_name.charAt(0).toUpperCase() : user?.username?.charAt(0).toUpperCase() || 'A'}
// //                       </div>
// //                     )}
// //                   </div>
// //                 </div>
// //               </div>
// //             </div>
// //           </div>
// //         </header>

// //         {/* Main content area */}
// //         <main className="flex-1 overflow-auto bg-luxury-cream relative">
// //           <div className="py-8">
// //             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //               <Outlet />
// //             </div>
// //           </div>
// //         </main>
// //       </div>
// //     </div>
// //   );
// // };

// // export default DashboardLayout;


// import { useState, useEffect } from 'react';
// import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { AnimatePresence, motion as _motion } from 'framer-motion';
// import { FiMenu, FiX, FiHome, FiShoppingBag, FiUsers, FiSettings,FiShoppingCart, FiUser, FiLogOut, FiChevronLeft, FiChevronRight, FiBell, FiSearch, FiTag, FiChevronDown, FiChevronUp } from 'react-icons/fi';
// import { GiGoldBar, GiGoldNuggets, GiJewelCrown } from 'react-icons/gi';
// import { selectCurrentUser, logOut, selectIsAdmin, selectUserScreenAccess } from '../../store/slices/authSlice';
// import { toggleSidebar } from '../../store/slices/themeSlice';
// import { useGetLatestRatesQuery } from '../../store/api/mockApi';
// import { useGetStoresQuery } from '../../store/api/storeApi';
// import { useGetEmployeeQuery } from '../../store/api/employeeApi';
// import LogoSVG from '../../assets/images/logo.svg';
// import { FaIndianRupeeSign } from 'react-icons/fa6';
// import { FaStore, FaCashRegister } from "react-icons/fa";
// import { useNotifications } from '../../pages/dashboard/NotificationContext.jsx';
// // import { FaStore, FaCashRegister } from 'react-icons/fa6';
// import { RiMoneyDollarCircleLine } from 'react-icons/ri';
// import { MdOutlineRequestQuote } from 'react-icons/md';

// // Navigation array defined at the top level
// export const navigation = [
//   { name: 'Dashboard', href: '/dashboard', icon: FiHome, screenId: 'dashboard' },
//   { name: 'Categories', href: '/categories', icon: FiTag, screenId: 'categories' },
//   { name: 'Subcategories', href: '/subcategories', icon: GiJewelCrown, screenId: 'subcategories' },
//   { name: 'Metal Rates', href: '/rates', icon: GiGoldBar, screenId: 'rates' },
//   { name: 'Employees', href: '/employees', icon: FiUsers, screenId: 'employees' },
//   { name: 'Profile', href: '/profile', icon: FiUser, screenId: null },
//   // { name: 'Invoice', href: '/invoice', icon: FiUser, screenId: null },
//   { name: 'Store', href: '/store', icon: FaStore, screenId: 'store' },
//   { name: 'Roles', href: '/roles', icon: FiShoppingBag, screenId: 'roles' },
//   { name: 'Vendor', href: '/vendor', icon: FiUser, screenId: 'vendor' },
//   { name: 'Customer', href: '/customer', icon: FiUser, screenId: 'customer' },
//   { name: 'Products', href: '/products', icon: FiShoppingBag, screenId: 'products' },
//   { name: 'PurchaseList', href: '/purchaselist', icon: FiShoppingBag, screenId: 'purchaselist' },
//   { name: 'Sales', href: '/saleslist', icon: FiTag, screenId: 'sales' },
//   { name: 'Finance Transaction', href: '/financeTransaction', icon: FaCashRegister, screenId: 'financeTransaction' },
//   { name: 'VendorCreditSettlement', href: '/vendorcreditsettlement', icon: RiMoneyDollarCircleLine, screenId: 'vendorcreditsettlement' },
//   { name: 'CustomerSalesSettlement', href: '/customerSalesSettlement', icon: MdOutlineRequestQuote, screenId: 'customerSalesSettlement' },
//   { name: 'CustomerEstimateSettlement', href: '/customerestimatesettlement', icon: MdOutlineRequestQuote, screenId: 'customerestimatesettlement' },
//   { name: 'EstimatesList', href: '/estimateslist', icon: FiTag, screenId: 'estimate' },
//   { name: 'Settings', href: '/settings', icon: FiSettings, screenId: 'settings' },
// ];

// const DashboardLayout = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
//   const [selectedStore, setSelectedStore] = useState(null);
//   const [storeId, setStoreId] = useState(localStorage.getItem('storeId') || null);
//   const [goldRatesOpen, setGoldRatesOpen] = useState(true);
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const user = useSelector(selectCurrentUser);
//   const isAdmin = useSelector(selectIsAdmin);
//   const screenAccess = useSelector(selectUserScreenAccess);
//   const { sidebarCollapsed } = useSelector(state => state.theme);
//   const { data: latestRates } = useGetLatestRatesQuery();
//   const { data: storesData, isLoading: isStoresLoading, error: storesError } = useGetStoresQuery();

//   const { lowStockProducts } = useNotifications();
//   const [isNotificationOpen, setIsNotificationOpen] = useState(false);

//   const toggleNotifications = () => {
//     setIsNotificationOpen(!isNotificationOpen);
//   };

//   // Close notification dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (isNotificationOpen && !event.target.closest('.notification-area')) {
//         setIsNotificationOpen(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, [isNotificationOpen]);

//   // Fetch employee data for the current user
//   const userId = user?.employee_id || user?.id || localStorage.getItem('userId');
//   const { data: employeeData, isLoading: isEmployeeLoading, isError: isEmployeeError } = useGetEmployeeQuery(
//     userId,
//     { skip: !userId }
//   );

//   // Handle window resize
//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 1024);
//     };

//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   // Set selected store when storesData is loaded
//   useEffect(() => {
//     if (storesData && storesData.length > 0) {
//       // If storeId exists in localStorage, find that store
//       if (storeId) {
//         const foundStore = storesData.find(store => store.store_id.toString() === storeId);
//         if (foundStore) {
//           setSelectedStore(foundStore);
//         } else {
//           // If store not found, use the first one
//           setSelectedStore(storesData[0]);
//           setStoreId(storesData[0].store_id.toString());
//           localStorage.setItem('storeId', storesData[0].store_id.toString());
//         }
//       } else {
//         // If no storeId in localStorage, use the first one
//         setSelectedStore(storesData[0]);
//         setStoreId(storesData[0].store_id.toString());
//         localStorage.setItem('storeId', storesData[0].store_id.toString());
//       }
//     }
//   }, [storesData, storeId]);

//   // Close sidebar on mobile when route changes
//   useEffect(() => {
//     setSidebarOpen(false);
//   }, [location.pathname]);

//   // Debug store data
//   useEffect(() => {
//     console.log('Stores data:', storesData);
//     console.log('Selected store:', selectedStore);
//     console.log('Store ID from localStorage:', storeId);
//     if (storesError) {
//       console.error('Stores fetch error:', storesError);
//     }
//   }, [storesData, selectedStore, storeId, storesError]);

//   const handleLogout = () => {
//     dispatch(logOut());
//     navigate('/login');
//   };

//   // Handle desktop sidebar toggle
//   const handleDesktopSidebarToggle = () => {
//     dispatch(toggleSidebar());
//   };

//   // Should show nav item text?
//   const shouldShowText = isMobile ? sidebarOpen : !sidebarCollapsed;

//   // Fallback SVG logo (diamond shape)
//   const FallbackLogo = () => (
//     <svg viewBox="0 0 300 200" className="h-10 w-10" xmlns="http://www.w3.org/2000/svg">
//       <path d="M150 40 L190 100 L150 160 L110 100 Z" fill="#D4AF37" stroke="#FFF" strokeWidth="1" />
//       <path d="M150 40 L190 100 L150 100 Z" fill="#F1E5AC" stroke="#FFF" strokeWidth="0.5" />
//       <path d="M150 40 L110 100 L150 100 Z" fill="#E5D292" stroke="#FFF" strokeWidth="0.5" />
//       <path d="M110 100 L150 160 L150 100 Z" fill="#BF9B30" stroke="#FFF" strokeWidth="0.5" />
//       <path d="M190 100 L150 160 L150 100 Z" fill="#A88A29" stroke="#FFF" strokeWidth="0.5" />
//       <circle cx="130" cy="60" r="2" fill="white" />
//       <circle cx="170" cy="70" r="3" fill="white" />
//       <circle cx="145" cy="130" r="2.5" fill="white" />
//     </svg>
//   );

//   return (
//     <div className="h-screen flex overflow-hidden bg-luxury-cream">
//       {/* Mobile sidebar overlay */}
//       <AnimatePresence>
//         {sidebarOpen && (
//           <_motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 0.5 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-gray-900 opacity-50 z-20 lg:hidden"
//             onClick={() => setSidebarOpen(false)}
//           />
//         )}
//       </AnimatePresence>

//       {/* Sidebar */}
//       <AnimatePresence>
//         <_motion.aside
//           initial={{ x: !isMobile ? 0 : -280 }}
//           animate={{
//             x: !isMobile ? 0 : (sidebarOpen ? 0 : -280),
//             width: sidebarCollapsed && !isMobile ? '6rem' : '16rem'
//           }}
//           transition={{ type: 'spring', stiffness: 300, damping: 30 }}
//           className={`fixed inset-y-0 left-0 z-30 flex-shrink-0 bg-gradient-dark overflow-y-auto lg:static shadow-luxury border-r border-gold/10 rounded-r-lg`}
//         >
//           <div className="flex items-center justify-between h-20 px-6 bg-luxury-midnight/90 lg:justify-center border-b border-gold/20">
//             <div className="flex items-center">
//               {shouldShowText ? (
//                 <div className="flex items-center">
//                   {isStoresLoading ? (
//                     <div className="h-12 w-12 bg-gold-lightest/20 rounded animate-pulse" />
//                   ) : selectedStore?.image ? (
//                     <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-12 w-auto max-w-[120px] object-contain" />
//                   ) : (
//                     <FallbackLogo />
//                   )}
//                   <span className="ml-3 text-gold-light font-heading text-lg tracking-wide">
//                     {isStoresLoading ? 'Loading...' : selectedStore?.store_name}
//                   </span>
//                 </div>
//               ) : (
//                 <div className="flex items-center justify-center">
//                   {isStoresLoading ? (
//                     <div className="h-10 w-10 bg-gold-lightest/20 rounded animate-pulse" />
//                   ) : selectedStore?.image ? (
//                     <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-10 w-10 object-contain" />
//                   ) : (
//                     <FallbackLogo />
//                   )}
//                   {/* {isStoresLoading ? (
//                     <div className="h-10 w-10 bg-gold-lightest/20 rounded animate-pulse" />
//                   ) : selectedStore?.image ? (
//                     <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-10 w-10 object-contain" />
//                   ) : (
//                     <FallbackLogo />
//                   )} */}
//                 </div>
//               )}
//             </div>
//             <button
//               className="lg:hidden text-gold-lighter hover:text-white"
//               onClick={() => setSidebarOpen(false)}
//             >
//               <FiX size={24} />
//             </button>
//           </div>
 
//           {/* Gold rates display - Modified for collapsible functionality */}
//           {shouldShowText && (
//             <div className="border-b border-gold/20 bg-gray-900/50">
//               <button
//                 onClick={() => setGoldRatesOpen(!goldRatesOpen)}
//                 className="w-full px-6 py-4 flex justify-between items-center hover:bg-black/10 transition-colors"
//               >
//                 <h3 className="text-sm font-medium text-gold-lighter font-display flex items-center">
//                   <GiGoldBar className="mr-2 text-gold" />
//                   Today's Gold Rates
//                 </h3>
//                 {goldRatesOpen ?
//                   <FiChevronUp className="text-gold-lighter" /> :
//                   <FiChevronDown className="text-gold-lighter" />
//                 }
//               </button>
             
//               <AnimatePresence>
//                 {goldRatesOpen && latestRates && (
//                   <_motion.div
//                     initial={{ height: 0, opacity: 0 }}
//                     animate={{ height: 'auto', opacity: 1 }}
//                     exit={{ height: 0, opacity: 0 }}
//                     transition={{ duration: 0.3 }}
//                     className="overflow-hidden"
//                   >
//                     <div className="px-6 pb-4 space-y-2">
//                       {latestRates.data && latestRates.data.map((rate) => (
//                         <div key={rate.rate_id} className="flex justify-between items-center p-2 rounded bg-black/20 border border-gold/10">
//                           <span className="text-sm text-gold-lightest flex items-center">
//                             <GiGoldNuggets className="mr-2 text-gold" />
//                             {rate.Category?.category_name || 'Gold'}
//                           </span>
//                           <span className="text-sm font-semibold text-white bg-gold-dark/40 px-2 py-1 rounded">
//                             ₹{rate.rate_per_gram}
//                           </span>
//                         </div>
//                       ))}
//                     </div>
//                   </_motion.div>
//                 )}
//               </AnimatePresence>
//            </div>
//           )}

//           {/* Navigation */}
//           <nav className="mt-6 px-3 space-y-1.5">
//             {navigation
//               .filter(item => {
//                 if (!item.screenId) return true;
//                 if (isAdmin) return true;
//                 return screenAccess && screenAccess.includes(item.screenId);
//               })
//               .map((item) => (
//                 <NavLink
//                   key={item.name}
//                   to={item.href}
//                   className={({ isActive }) =>
//                     `group flex items-center px-3 py-3 text-sm font-medium rounded-md ${isActive
//                       ? 'bg-gold/20 text-gold-light'
//                       : 'text-gray-300 hover:bg-gray-800/50 hover:text-gold-lighter'
//                     } transition-all duration-200`
//                   }
//                   title={!shouldShowText ? item.name : ''}
//                 >
//                   <item.icon
//                     className={`flex-shrink-0 h-5 w-5 ${!shouldShowText ? 'mx-auto' : 'mr-3'
//                       } ${location.pathname === item.href ? 'text-gold' : 'text-gray-400 group-hover:text-gold-light'
//                       }`}
//                     aria-hidden="true"
//                   />
//                   {shouldShowText && (
//                     <span className={location.pathname === item.href ? 'gold-highlight' : ''}>
//                       {item.name}
//                     </span>
//                   )}
//                 </NavLink>
//               ))}
//             <div className="pt-2 border-t border-gray-700/30 mt-4"></div>
//             <button
//               onClick={handleLogout}
//               className="w-full group flex items-center px-3 py-3 text-sm font-medium rounded-md text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200"
//               title={!shouldShowText ? "Logout" : ""}
//             >
//               <FiLogOut
//                 className={`flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-red-400 ${!shouldShowText ? 'mx-auto' : 'mr-3'
//                   }`}
//                 aria-hidden="true"
//               />
//               {shouldShowText && "Logout"}
//             </button>
//           </nav>
//         </_motion.aside>
//       </AnimatePresence>

//       {/* Main content */}
//       <div className="flex flex-col flex-1 overflow-hidden">
//         {/* Top navbar */}
//         <header className="bg-white shadow-luxury border-b border-gold-lightest/50 z-10">
//           <div className="px-4 sm:px-6 lg:px-8">
//             <div className="flex items-center justify-between h-20">
//               <div className="flex items-center space-x-4">
//                 {/* Mobile sidebar toggle */}
//                 <button
//                   className="lg:hidden text-luxury-charcoal hover:text-gold focus:outline-none"
//                   onClick={() => setSidebarOpen(true)}
//                 >
//                   <FiMenu size={24} />
//                 </button>

//                 {/* Desktop sidebar toggle */}
//                 <button
//                   className="hidden lg:block text-luxury-charcoal focus:outline-none p-2 rounded-md hover:bg-gold-lightest transition-colors"
//                   onClick={handleDesktopSidebarToggle}
//                   title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
//                 >
//                   {sidebarCollapsed ? <FiChevronRight size={20} /> : <FiChevronLeft size={20} />}
//                 </button>

//                 {/* Page title */}
//                 <h1 className="text-xl font-heading font-medium text-luxury-charcoal hidden sm:block">
//                   {navigation.find(nav => nav.href === location.pathname)?.name || 'Dashboard'}
//                 </h1>
//               </div>

//               <div className="flex items-center space-x-4">
//                 {/* Search */}
//                 <div className="relative hidden md:block">
//                   <input
//                     type="text"
//                     placeholder="Search..."
//                     className="bg-gold-lightest/50 border-0 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-gold-light/30 focus:bg-white transition-all"
//                   />
//                   <FiSearch className="absolute left-3 top-2.5 text-gray-500" size={16} />
//                 </div>

//                 {/* Notifications */}
//                 <div className="relative notification-area">
//                   <button
//                     className="p-2 rounded-full text-gray-600 hover:bg-gold-lightest transition-colors relative"
//                     onClick={toggleNotifications}
//                   >
//                     <FiBell size={20} />
//                     {lowStockProducts && lowStockProducts.length > 0 && (
//                       <span className="absolute top-1 right-1 bg-red-500 rounded-full w-2 h-2"></span>
//                     )}
//                   </button>

//                   {/* Notification Dropdown */}
//                   {isNotificationOpen && (
//                     <div className="absolute right-0 mt-2 w-80 bg-white border border-gold-lightest/50 rounded-lg shadow-lg z-50 notification-area">
//                       <div className="p-4">
//                         <h3 className="text-lg font-semibold mb-2 text-luxury-charcoal border-b pb-2">Notifications</h3>
//                         {lowStockProducts && lowStockProducts.length > 0 ? (
//                           <div>
//                             <p className="text-sm text-gray-600 mb-2">Products with stock ≤ 3 units</p>
//                             <ul className="max-h-80 overflow-y-auto space-y-2">
//                               {lowStockProducts.map((product) => (
//                                 <li
//                                   key={product.product_id}
//                                   className={`text-sm p-3 rounded border cursor-pointer hover:bg-red-100 transition-colors ${product.available_quantity === 0
//                                       ? 'bg-red-100 border-red-200'
//                                       : 'bg-red-50 border-red-100'
//                                     }`}
//                                   onClick={() => {
//                                     navigate('/products');
//                                     setIsNotificationOpen(false);
//                                   }}
//                                 >
//                                   <div className="font-medium text-red-700 mb-1 flex items-start justify-between">
//                                     <span>{product.name || 'Product'}</span>
//                                     {product.code && (
//                                       <span className="text-xs font-normal ml-1 text-red-500 bg-red-100 px-1.5 py-0.5 rounded">
//                                         {product.code}
//                                       </span>
//                                     )}
//                                   </div>
//                                   <div className="text-red-600 flex items-center">
//                                     <span className={`w-2 h-2 rounded-full mr-1.5 ${product.available_quantity === 0 ? 'bg-red-600' : 'bg-red-500'
//                                       }`}></span>
//                                     {product.available_quantity === 0 ? (
//                                       <span className="font-bold">Out of stock!</span>
//                                     ) : (
//                                       <>
//                                         Only <span className="font-bold mx-1">{product.available_quantity}</span>
//                                         {parseInt(product.available_quantity) === 1 ? 'unit' : 'units'} left
//                                       </>
//                                     )}
//                                   </div>
//                                 </li>
//                               ))}
//                             </ul>
//                             <div className="mt-3 pt-2 border-t border-gold-lightest">
//                               <button
//                                 className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium"
//                                 onClick={() => {
//                                   navigate('/products');
//                                   setIsNotificationOpen(false);
//                                 }}
//                               >
//                                 View all products
//                               </button>
//                             </div>
//                           </div>
//                         ) : (
//                           <p className="text-sm text-gray-500 py-2">No new notifications</p>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* User profile */}
//                 <div className="relative">
//                   <div className="flex items-center space-x-3">
//                     <div className="hidden md:block">
//                       <p className="text-sm font-medium text-luxury-charcoal">{user?.full_name || user?.username || 'Admin User'}</p>
//                       <p className="text-xs text-gray-500">{isAdmin ? 'Administrator' : user?.role?.role_name || ''}</p>
//                     </div>
//                     {isEmployeeLoading ? (
//                       <div className="h-9 w-9 bg-gold-dark/20 rounded-full flex items-center justify-center text-gold border-2 border-gold/20 animate-pulse">
//                         <FiUser size={20} />
//                       </div>
//                     ) : employeeData?.profile_image ? (
//                       <img
//                         src={employeeData.profile_image}
//                         alt={user?.full_name || user?.username || 'User'}
//                         className="h-9 w-9 rounded-full border-2 border-gold/20 object-cover"
//                         onError={(e) => {
//                           e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24"%3E%3Cpath fill="%23ccc" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E';
//                           console.error('Failed to load profile image');
//                         }}
//                       />
//                     ) : (
//                       <div className="h-9 w-9 bg-gold-dark/20 rounded-full flex items-center justify-center text-gold border-2 border-gold/20">
//                         {user?.full_name ? user.full_name.charAt(0).toUpperCase() : user?.username?.charAt(0).toUpperCase() || 'A'}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </header>

//         {/* Main content area */}
//         <main className="flex-1 overflow-auto bg-luxury-cream relative">
//           <div className="py-8">
//             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//               <Outlet />
//             </div>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// };

// export default DashboardLayout;





import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion as _motion } from 'framer-motion';
import { FiMenu, FiX, FiHome, FiShoppingBag, FiUsers,FiClock, FiSettings,FiShoppingCart, FiUser, FiLogOut, FiChevronLeft, FiChevronRight, FiBell, FiSearch, FiTag, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { GiGoldBar, GiGoldNuggets, GiJewelCrown } from 'react-icons/gi';
import { selectCurrentUser, logOut, selectIsAdmin, selectUserScreenAccess } from '../../store/slices/authSlice';
import { toggleSidebar } from '../../store/slices/themeSlice';
import { useGetLatestRatesQuery } from '../../store/api/mockApi';
import { useGetStoresQuery } from '../../store/api/storeApi';
import { useGetEmployeeQuery } from '../../store/api/employeeApi';
import LogoSVG from '../../assets/images/logo.svg';
import { FaIndianRupeeSign } from 'react-icons/fa6';
import { FaStore, FaCashRegister } from "react-icons/fa";
import { useNotifications } from '../../pages/dashboard/NotificationContext.jsx';
// import { FaStore, FaCashRegister } from 'react-icons/fa6';
import { RiMoneyDollarCircleLine } from 'react-icons/ri';
import { MdOutlineRequestQuote } from 'react-icons/md';

// Navigation array defined at the top level
export const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: FiHome, screenId: 'dashboard' },
  { name: 'Categories', href: '/categories', icon: FiTag, screenId: 'categories' },
  { name: 'Subcategories', href: '/subcategories', icon: GiJewelCrown, screenId: 'subcategories' },
  { name: 'Metal Rates', href: '/rates', icon: GiGoldBar, screenId: 'rates' },
  { name: 'Employees', href: '/employees', icon: FiUsers, screenId: 'employees' },
  { name: 'Profile', href: '/profile', icon: FiUser, screenId: null },
  // { name: 'Invoice', href: '/invoice', icon: FiUser, screenId: null },
  { name: 'Store', href: '/store', icon: FaStore, screenId: 'store' },
  { name: 'Roles', href: '/roles', icon: FiShoppingBag, screenId: 'roles' },
  { name: 'Vendor', href: '/vendor', icon: FiUser, screenId: 'null' },
  { name: 'Customer', href: '/customer', icon: FiUser, screenId: 'null' },
  { name: 'Products', href: '/products', icon: FiShoppingBag, screenId: 'products' },
  { name: 'PurchaseList', href: '/purchaselist', icon: FiShoppingBag, screenId: 'purchaselist' },
  { name: 'Sales', href: '/saleslist', icon: FiTag, screenId: 'sales' },
  { name: 'Finance Transaction', href: '/financeTransaction', icon: FaCashRegister, screenId: 'financeTransaction' },
  { name: 'VendorCreditSettlement', href: '/vendorcreditsettlement', icon: RiMoneyDollarCircleLine, screenId: 'creditsettlement' },
  { name: 'CustomerSalesSettlement', href: '/customerSalesSettlement', icon: MdOutlineRequestQuote, screenId: 'customerSalesSettlement' },
  { name: 'CustomerEstimateSettlement', href: '/customerestimatesettlement', icon: MdOutlineRequestQuote, screenId: 'customerestimatesettlement' },
  { name: 'EstimatesList', href: '/estimateslist', icon: FiTag, screenId: 'estimate' },
  { name: 'Settings', href: '/settings', icon: FiSettings, screenId: 'settings' },
  { name: 'Login Status', href: '/login-status', icon: FiClock, screenId: 'loginstatus' },
];

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [selectedStore, setSelectedStore] = useState(null);
  const [storeId, setStoreId] = useState(localStorage.getItem('storeId') || null);
  const [goldRatesOpen, setGoldRatesOpen] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectCurrentUser);
  const isAdmin = useSelector(selectIsAdmin);
  const screenAccess = useSelector(selectUserScreenAccess);
  const { sidebarCollapsed } = useSelector(state => state.theme);
  const { data: latestRates } = useGetLatestRatesQuery();
  const { data: storesData, isLoading: isStoresLoading, error: storesError } = useGetStoresQuery();

  const { lowStockProducts } = useNotifications();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const toggleNotifications = () => {
    setIsNotificationOpen(!isNotificationOpen);
  };

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isNotificationOpen && !event.target.closest('.notification-area')) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationOpen]);

  // Fetch employee data for the current user
  const userId = user?.employee_id || user?.id || localStorage.getItem('userId');
  const { data: employeeData, isLoading: isEmployeeLoading, isError: isEmployeeError } = useGetEmployeeQuery(
    userId,
    { skip: !userId }
  );

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Set selected store when storesData is loaded
  useEffect(() => {
    if (storesData && storesData.length > 0) {
      // If storeId exists in localStorage, find that store
      if (storeId) {
        const foundStore = storesData.find(store => store.store_id.toString() === storeId);
        if (foundStore) {
          setSelectedStore(foundStore);
        } else {
          // If store not found, use the first one
          setSelectedStore(storesData[0]);
          setStoreId(storesData[0].store_id.toString());
          localStorage.setItem('storeId', storesData[0].store_id.toString());
        }
      } else {
        // If no storeId in localStorage, use the first one
        setSelectedStore(storesData[0]);
        setStoreId(storesData[0].store_id.toString());
        localStorage.setItem('storeId', storesData[0].store_id.toString());
      }
    }
  }, [storesData, storeId]);

  // Close sidebar on mobile when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Debug store data
  useEffect(() => {
    console.log('Stores data:', storesData);
    console.log('Selected store:', selectedStore);
    console.log('Store ID from localStorage:', storeId);
    if (storesError) {
      console.error('Stores fetch error:', storesError);
    }
  }, [storesData, selectedStore, storeId, storesError]);

  const handleLogout = () => {
    dispatch(logOut());
    navigate('/login');
  };

  // Handle desktop sidebar toggle
  const handleDesktopSidebarToggle = () => {
    dispatch(toggleSidebar());
  };

  // Should show nav item text?
  const shouldShowText = isMobile ? sidebarOpen : !sidebarCollapsed;

  // Fallback SVG logo (diamond shape)
  const FallbackLogo = () => (
    <svg viewBox="0 0 300 200" className="h-10 w-10" xmlns="http://www.w3.org/2000/svg">
      <path d="M150 40 L190 100 L150 160 L110 100 Z" fill="#D4AF37" stroke="#FFF" strokeWidth="1" />
      <path d="M150 40 L190 100 L150 100 Z" fill="#F1E5AC" stroke="#FFF" strokeWidth="0.5" />
      <path d="M150 40 L110 100 L150 100 Z" fill="#E5D292" stroke="#FFF" strokeWidth="0.5" />
      <path d="M110 100 L150 160 L150 100 Z" fill="#BF9B30" stroke="#FFF" strokeWidth="0.5" />
      <path d="M190 100 L150 160 L150 100 Z" fill="#A88A29" stroke="#FFF" strokeWidth="0.5" />
      <circle cx="130" cy="60" r="2" fill="white" />
      <circle cx="170" cy="70" r="3" fill="white" />
      <circle cx="145" cy="130" r="2.5" fill="white" />
    </svg>
  );

  return (
    <div className="h-screen flex overflow-hidden bg-luxury-cream">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <_motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gray-900 opacity-50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        <_motion.aside
          initial={{ x: !isMobile ? 0 : -280 }}
          animate={{
            x: !isMobile ? 0 : (sidebarOpen ? 0 : -280),
            width: sidebarCollapsed && !isMobile ? '6rem' : '16rem'
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`fixed inset-y-0 left-0 z-30 flex-shrink-0 bg-gradient-dark overflow-y-auto lg:static shadow-luxury border-r border-gold/10 rounded-r-lg print:hidden`}
        >
          <div className="flex items-center justify-between h-20 px-6 bg-luxury-midnight/90 lg:justify-center border-b border-gold/20">
            <div className="flex items-center">
              {shouldShowText ? (
                <div className="flex items-center">
                  {isStoresLoading ? (
                    <div className="h-12 w-12 bg-gold-lightest/20 rounded animate-pulse" />
                  ) : selectedStore?.image ? (
                    <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-12 w-auto max-w-[120px] object-contain" />
                  ) : (
                    <FallbackLogo />
                  )}
                  <span className="ml-3 text-gold-light font-heading text-lg tracking-wide">
                    {isStoresLoading ? 'Loading...' : selectedStore?.store_name}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  {isStoresLoading ? (
                    <div className="h-10 w-10 bg-gold-lightest/20 rounded animate-pulse" />
                  ) : selectedStore?.image ? (
                    <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-10 w-10 object-contain" />
                  ) : (
                    <FallbackLogo />
                  )}
                  {/* {isStoresLoading ? (
                    <div className="h-10 w-10 bg-gold-lightest/20 rounded animate-pulse" />
                  ) : selectedStore?.image ? (
                    <img src={selectedStore.image} alt={selectedStore.store_name || 'Store Logo'} className="h-10 w-10 object-contain" />
                  ) : (
                    <FallbackLogo />
                  )} */}
                </div>
              )}
            </div>
            <button
              className="lg:hidden text-gold-lighter hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <FiX size={24} />
            </button>
          </div>
 
          {/* Gold rates display - Modified for collapsible functionality */}
          {shouldShowText && (
            <div className="border-b border-gold/20 bg-gray-900/50">
              <button
                onClick={() => setGoldRatesOpen(!goldRatesOpen)}
                className="w-full px-6 py-4 flex justify-between items-center hover:bg-black/10 transition-colors"
              >
                <h3 className="text-sm font-medium text-gold-lighter font-display flex items-center">
                  <GiGoldBar className="mr-2 text-gold" />
                  Today's Gold Rates
                </h3>
                {goldRatesOpen ?
                  <FiChevronUp className="text-gold-lighter" /> :
                  <FiChevronDown className="text-gold-lighter" />
                }
              </button>
             
              <AnimatePresence>
                {goldRatesOpen && latestRates && (
                  <_motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-4 space-y-2">
                      {latestRates.data && latestRates.data.map((rate) => (
                        <div key={rate.rate_id} className="flex justify-between items-center p-2 rounded bg-black/20 border border-gold/10">
                          <span className="text-sm text-gold-lightest flex items-center">
                            <GiGoldNuggets className="mr-2 text-gold" />
                            {rate.Category?.category_name || 'Gold'}
                          </span>
                          <span className="text-sm font-semibold text-white bg-gold-dark/40 px-2 py-1 rounded">
                            ₹{rate.rate_per_gram}
                          </span>
                        </div>
                      ))}
                    </div>
                  </_motion.div>
                )}
              </AnimatePresence>
           </div>
          )}

          {/* Navigation */}
          <nav className="mt-6 px-3 space-y-1.5">
            {navigation
              .filter(item => {
                if (!item.screenId) return true;
                if (isAdmin) return true;
                return screenAccess && screenAccess.includes(item.screenId);
              })
              .map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-3 py-3 text-sm font-medium rounded-md ${isActive
                      ? 'bg-gold/20 text-gold-light'
                      : 'text-gray-300 hover:bg-gray-800/50 hover:text-gold-lighter'
                    } transition-all duration-200`
                  }
                  title={!shouldShowText ? item.name : ''}
                >
                  <item.icon
                    className={`flex-shrink-0 h-5 w-5 ${!shouldShowText ? 'mx-auto' : 'mr-3'
                      } ${location.pathname === item.href ? 'text-gold' : 'text-gray-400 group-hover:text-gold-light'
                      }`}
                    aria-hidden="true"
                  />
                  {shouldShowText && (
                    <span className={location.pathname === item.href ? 'gold-highlight' : ''}>
                      {item.name}
                    </span>
                  )}
                </NavLink>
              ))}
            <div className="pt-2 border-t border-gray-700/30 mt-4"></div>
            <button
              onClick={handleLogout}
              className="w-full group flex items-center px-3 py-3 text-sm font-medium rounded-md text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200"
              title={!shouldShowText ? "Logout" : ""}
            >
              <FiLogOut
                className={`flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-red-400 ${!shouldShowText ? 'mx-auto' : 'mr-3'
                  }`}
                aria-hidden="true"
              />
              {shouldShowText && "Logout"}
            </button>
          </nav>
        </_motion.aside>
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top navbar */}
        <header className="bg-white shadow-luxury border-b border-gold-lightest/50 z-10 print:hidden">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <div className="flex items-center space-x-4">
                {/* Mobile sidebar toggle */}
                <button
                  className="lg:hidden text-luxury-charcoal hover:text-gold focus:outline-none"
                  onClick={() => setSidebarOpen(true)}
                >
                  <FiMenu size={24} />
                </button>

                {/* Desktop sidebar toggle */}
                <button
                  className="hidden lg:block text-luxury-charcoal focus:outline-none p-2 rounded-md hover:bg-gold-lightest transition-colors"
                  onClick={handleDesktopSidebarToggle}
                  title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                  {sidebarCollapsed ? <FiChevronRight size={20} /> : <FiChevronLeft size={20} />}
                </button>

                {/* Page title */}
                <h1 className="text-xl font-heading font-medium text-luxury-charcoal hidden sm:block">
                  {navigation.find(nav => nav.href === location.pathname)?.name || 'Dashboard'}
                </h1>
              </div>

              <div className="flex items-center space-x-4">
                {/* Search */}
                <div className="relative hidden md:block">
                  <input
                    type="text"
                    placeholder="Search..."
                    className="bg-gold-lightest/50 border-0 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-gold-light/30 focus:bg-white transition-all"
                  />
                  <FiSearch className="absolute left-3 top-2.5 text-gray-500" size={16} />
                </div>

                {/* Notifications */}
                <div className="relative notification-area">
                  <button
                    className="p-2 rounded-full text-gray-600 hover:bg-gold-lightest transition-colors relative"
                    onClick={toggleNotifications}
                  >
                    <FiBell size={20} />
                    {lowStockProducts && lowStockProducts.length > 0 && (
                      <span className="absolute top-1 right-1 bg-red-500 rounded-full w-2 h-2"></span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {isNotificationOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white border border-gold-lightest/50 rounded-lg shadow-lg z-50 notification-area">
                      <div className="p-4">
                        <h3 className="text-lg font-semibold mb-2 text-luxury-charcoal border-b pb-2">Notifications</h3>
                        {lowStockProducts && lowStockProducts.length > 0 ? (
                          <div>
                            <p className="text-sm text-gray-600 mb-2">Products with stock ≤ 3 units</p>
                            <ul className="max-h-80 overflow-y-auto space-y-2">
                              {lowStockProducts.map((product) => (
                                <li
                                  key={product.product_id}
                                  className={`text-sm p-3 rounded border cursor-pointer hover:bg-red-100 transition-colors ${product.available_quantity === 0
                                      ? 'bg-red-100 border-red-200'
                                      : 'bg-red-50 border-red-100'
                                    }`}
                                  onClick={() => {
                                    navigate('/products');
                                    setIsNotificationOpen(false);
                                  }}
                                >
                                  <div className="font-medium text-red-700 mb-1 flex items-start justify-between">
                                    <span>{product.name || 'Product'}</span>
                                    {product.code && (
                                      <span className="text-xs font-normal ml-1 text-red-500 bg-red-100 px-1.5 py-0.5 rounded">
                                        {product.code}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-red-600 flex items-center">
                                    <span className={`w-2 h-2 rounded-full mr-1.5 ${product.available_quantity === 0 ? 'bg-red-600' : 'bg-red-500'
                                      }`}></span>
                                    {product.available_quantity === 0 ? (
                                      <span className="font-bold">Out of stock!</span>
                                    ) : (
                                      <>
                                        Only <span className="font-bold mx-1">{product.available_quantity}</span>
                                        {parseInt(product.available_quantity) === 1 ? 'unit' : 'units'} left
                                      </>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                            <div className="mt-3 pt-2 border-t border-gold-lightest">
                              <button
                                className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium"
                                onClick={() => {
                                  navigate('/products');
                                  setIsNotificationOpen(false);
                                }}
                              >
                                View all products
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 py-2">No new notifications</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User profile */}
                <div className="relative">
                  <div className="flex items-center space-x-3">
                    <div className="hidden md:block">
                      <p className="text-sm font-medium text-luxury-charcoal">{user?.full_name || user?.username || 'Admin User'}</p>
                      <p className="text-xs text-gray-500">{isAdmin ? 'Administrator' : user?.role?.role_name || ''}</p>
                    </div>
                    {isEmployeeLoading ? (
                      <div className="h-9 w-9 bg-gold-dark/20 rounded-full flex items-center justify-center text-gold border-2 border-gold/20 animate-pulse">
                        <FiUser size={20} />
                      </div>
                    ) : employeeData?.profile_image ? (
                      <img
                        src={employeeData.profile_image}
                        alt={user?.full_name || user?.username || 'User'}
                        className="h-9 w-9 rounded-full border-2 border-gold/20 object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24"%3E%3Cpath fill="%23ccc" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E';
                          console.error('Failed to load profile image');
                        }}
                      />
                    ) : (
                      <div className="h-9 w-9 bg-gold-dark/20 rounded-full flex items-center justify-center text-gold border-2 border-gold/20">
                        {user?.full_name ? user.full_name.charAt(0).toUpperCase() : user?.username?.charAt(0).toUpperCase() || 'A'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-auto bg-luxury-cream relative">
          <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
