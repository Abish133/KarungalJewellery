// import { useState, useEffect } from 'react';
// import { motion } from 'framer-motion';
// import { FiClock, FiCalendar, FiUser, FiSearch, FiFilter, FiRefreshCw } from 'react-icons/fi';
// import { useGetLoginStatusQuery } from '../../store/api/authApi';
// import DataTable from '../../components/ui/DataTable';
// import usePermission from '../../hooks/usePermission';
// import Modal from '../../components/ui/Modal';
// import FormField from '../../components/ui/FormField';
// import toast from 'react-hot-toast';

// const LoginStatus = () => {
//   // Pagination state
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [fromDate, setFromDate] = useState('');
//   const [toDate, setToDate] = useState('');
//   const [nameFilter, setNameFilter] = useState('');

//   // RTK Query hook - fetch all data for client-side filtering
//   const { data: apiResponse, isLoading, error, refetch } = useGetLoginStatusQuery({
//     page: 1,
//     limit: 1000, // Get all records for client-side filtering
//   });

//   const { hasPermission } = usePermission();

//   // Force refetch on initial load to get the latest data
//   useEffect(() => {
//     const loadData = async () => {
//       console.log('Force refetching login status...');
//       try {
//         const result = await refetch();
//         console.log('Refetch result:', result);
//       } catch (error) {
//         console.error('Error refetching:', error);
//       }
//     };
    
//     loadData();
//   }, [refetch]);

//   // Format time by correcting the offset
//   const formatTime = (time, date) => {
//     if (!time || !date) return '';

//     // Parse the login_time and login_date into a Date object
//     const [hours, minutes, seconds] = time.split(':').map(Number);
//     const dateParts = date.split('-').map(Number); // YYYY-MM-DD to [YYYY, MM, DD]
//     const dateObject = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes, seconds));

//     // Subtract the 5.5-hour offset (in milliseconds) to correct the time
//     const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
//     const correctedTime = new Date(dateObject.getTime() - istOffset);

//     // Format the corrected time in 12-hour format
//     const correctedHours = correctedTime.getUTCHours();
//     const correctedMinutes = correctedTime.getUTCMinutes();
//     const correctedSeconds = correctedTime.getUTCSeconds();
//     const period = correctedHours >= 12 ? 'PM' : 'AM';
//     const hours12 = correctedHours % 12 || 12;
//     return `${hours12}:${correctedMinutes.toString().padStart(2, '0')}:${correctedSeconds.toString().padStart(2, '0')} ${period}`;
//   };

//   // Format date from YYYY-MM-DD to a more readable format
//   const formatDate = (date) => {
//     if (!date) return '';
//     return new Date(date).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   // Filter login statuses based on date range and name filter
//   const filteredLoginStatuses = (apiResponse?.data || []).filter(loginStatus => {
//     // Date range filter
//     if (fromDate && loginStatus.login_date < fromDate) return false;
//     if (toDate && loginStatus.login_date > toDate) return false;
    
//     // Name filter
//     if (nameFilter) {
//       const fullName = loginStatus.employee?.full_name?.toLowerCase() || '';
//       const username = loginStatus.employee?.username?.toLowerCase() || '';
//       const filterTerm = nameFilter.toLowerCase();
      
//       if (!fullName.includes(filterTerm) && !username.includes(filterTerm)) {
//         return false;
//       }
//     }
    
//     return true;
//   });

//   // Reset filters
//   const resetFilters = () => {
//     setFromDate('');
//     setToDate('');
//     setNameFilter('');
//     setSearchTerm('');
//     setCurrentPage(1);
//   };

//   // Handle manual refresh
//   const handleRefresh = () => {
//     refetch();
//     toast.success("Login status refreshed");
//   };

//   // Extract data from API response
//   const totalCount = filteredLoginStatuses.length;

//   // Column definitions for the DataTable
//   const columns = [
//     {
//       key: 'employee.full_name',
//       header: 'Employee Name',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiUser className="mr-2 text-primary-500" />
//           <div>
//             <span className="font-medium">{row.employee?.full_name}</span>
//             <div className="text-xs text-gray-500">{row.employee?.username}</div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       key: 'login_date',
//       header: 'Login Date',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiCalendar className="mr-2 text-primary-500" />
//           <span>{formatDate(row.login_date)}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'login_time',
//       header: 'Login Time',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiClock className="mr-2 text-primary-500" />
//           <span>{formatTime(row.login_time, row.login_date)}</span>
//         </div>
//       ),
//     }
//   ];

//   if (error) {
//     return (
//       <div className="card">
//         <p className="text-red-500">Error loading login status. Please try again later.</p>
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
//       className="space-y-6"
//     >
//       <div className="flex flex-col space-y-4">
//         <div className="flex justify-between items-center">
//           <h1 className="text-2xl font-semibold text-gray-800">Login Status</h1>
//           <button
//             className="btn btn-secondary flex items-center"
//             onClick={handleRefresh}
//             disabled={isLoading}
//           >
//             <FiRefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>
//         </div>

//         <div className="flex flex-wrap gap-4 items-center">
//           <div className="flex h-10 min-w-[300px] items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
//             <FiCalendar className="text-gray-500 ml-2" />
//             <div className="flex items-center flex-1">
//               <input
//                 type="date"
//                 value={fromDate}
//                 onChange={(e) => {
//                   setFromDate(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2 w-[130px]"
//                 placeholder="From Date"
//               />
//               <span className="text-gray-500 mx-1">-</span>
//               <input
//                 type="date"
//                 value={toDate}
//                 onChange={(e) => {
//                   setToDate(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2 w-[130px]"
//                 placeholder="To Date"
//               />
//             </div>
//           </div>

//           <button
//             className="btn btn-secondary flex items-center whitespace-nowrap"
//             onClick={resetFilters}
//           >
//             Reset Filters
//           </button>
//         </div>
//       </div>

//       <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-soft">
//         <DataTable
//           data={filteredLoginStatuses}
//           columns={columns}
//           isLoading={isLoading}
//           searchable
//           pagination
//           searchFields={['employee.full_name', 'employee.username']}
//         />
//       </div>
//     </motion.div>
//   );
// };

// export default LoginStatus;

// import { useState, useEffect } from 'react';
// import { motion } from 'framer-motion';
// import { FiClock, FiCalendar, FiUser, FiSearch, FiFilter, FiRefreshCw } from 'react-icons/fi';
// import { useGetLoginStatusQuery } from '../../store/api/authApi';
// import DataTable from '../../components/ui/DataTable';
// import usePermission from '../../hooks/usePermission';
// import Modal from '../../components/ui/Modal';
// import FormField from '../../components/ui/FormField';
// import toast from 'react-hot-toast';

// const LoginStatus = () => {
//   // Pagination state
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [fromDate, setFromDate] = useState('');
//   const [toDate, setToDate] = useState('');
//   const [nameFilter, setNameFilter] = useState('');

//   // RTK Query hook - fetch all data for client-side filtering
//   const { data: apiResponse, isLoading, error, refetch } = useGetLoginStatusQuery({
//     page: 1,
//     limit: 1000, // Get all records for client-side filtering
//   });

//   const { hasPermission } = usePermission();

//   // Force refetch on initial load to get the latest data
//   useEffect(() => {
//     const loadData = async () => {
//       console.log('Force refetching login status...');
//       try {
//         const result = await refetch();
//         console.log('Refetch result:', result);
//       } catch (error) {
//         console.error('Error refetching:', error);
//       }
//     };
    
//     loadData();
//   }, [refetch]);

//   // Format time by correcting the offset
//   const formatTime = (time, date) => {
//     if (!time || !date) return '';

//     // Parse the login_time and login_date into a Date object
//     const [hours, minutes, seconds] = time.split(':').map(Number);
//     const dateParts = date.split('-').map(Number); // YYYY-MM-DD to [YYYY, MM, DD]
//     const dateObject = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes, seconds));

//     // Subtract the 5.5-hour offset (in milliseconds) to correct the time
//     const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
//     const correctedTime = new Date(dateObject.getTime() - istOffset);

//     // Format the corrected time in 12-hour format
//     const correctedHours = correctedTime.getUTCHours();
//     const correctedMinutes = correctedTime.getUTCMinutes();
//     const correctedSeconds = correctedTime.getUTCSeconds();
//     const period = correctedHours >= 12 ? 'PM' : 'AM';
//     const hours12 = correctedHours % 12 || 12;
//     return `${hours12}:${correctedMinutes.toString().padStart(2, '0')}:${correctedSeconds.toString().padStart(2, '0')} ${period}`;
//   };

//   // Format date from YYYY-MM-DD to a more readable format
//   const formatDate = (date) => {
//     if (!date) return '';
//     return new Date(date).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   // Filter login statuses based on date range and name filter (external filters)
//   const filteredLoginStatuses = (apiResponse?.data || []).filter(loginStatus => {
//     // Date range filter
//     if (fromDate && loginStatus.login_date < fromDate) return false;
//     if (toDate && loginStatus.login_date > toDate) return false;
    
//     // Name filter
//     if (nameFilter) {
//       const fullName = loginStatus.employee?.full_name?.toLowerCase() || '';
//       const username = loginStatus.employee?.username?.toLowerCase() || '';
//       const filterTerm = nameFilter.toLowerCase();
      
//       if (!fullName.includes(filterTerm) && !username.includes(filterTerm)) {
//         return false;
//       }
//     }
    
//     return true;
//   });

//   // Prepare filtered data with searchable text fields for DataTable's internal search
//   const processedData = filteredLoginStatuses.map(loginStatus => ({
//     ...loginStatus,
//     // Add searchable formatted fields for DataTable's internal search
//     formattedDate: formatDate(loginStatus.login_date),
//     formattedTime: formatTime(loginStatus.login_time, loginStatus.login_date),
//     employeeName: loginStatus.employee?.full_name || '',
//     employeeUsername: loginStatus.employee?.username || '',
//     // Add searchable combined field for comprehensive internal search
//     searchableText: [
//       loginStatus.employee?.full_name || '',
//       loginStatus.employee?.username || '',
//       formatDate(loginStatus.login_date),
//       formatTime(loginStatus.login_time, loginStatus.login_date),
//       loginStatus.login_date,
//       loginStatus.login_time
//     ].join(' ').toLowerCase()
//   }));

//   // Reset filters
//   const resetFilters = () => {
//     setFromDate('');
//     setToDate('');
//     setNameFilter('');
//     setSearchTerm('');
//     setCurrentPage(1);
//   };

//   // Handle manual refresh
//   const handleRefresh = () => {
//     refetch();
//     toast.success("Login status refreshed");
//   };

//   // Extract data from API response
//   const totalCount = filteredLoginStatuses.length;

//   // Column definitions for the DataTable
//   const columns = [
//     {
//       key: 'employeeName',
//       header: 'Employee Name',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiUser className="mr-2 text-primary-500" />
//           <div>
//             <span className="font-medium">{row.employee?.full_name}</span>
//             <div className="text-xs text-gray-500">{row.employee?.username}</div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       key: 'formattedDate',
//       header: 'Login Date',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiCalendar className="mr-2 text-primary-500" />
//           <span>{formatDate(row.login_date)}</span>
//         </div>
//       ),
//     },
//     {
//       key: 'formattedTime',
//       header: 'Login Time',
//       sortable: true,
//       render: (row) => (
//         <div className="flex items-center">
//           <FiClock className="mr-2 text-primary-500" />
//           <span>{formatTime(row.login_time, row.login_date)}</span>
//         </div>
//       ),
//     }
//   ];

//   if (error) {
//     return (
//       <div className="card">
//         <p className="text-red-500">Error loading login status. Please try again later.</p>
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
//       className="space-y-6"
//     >
//       <div className="flex flex-col space-y-4">
//         <div className="flex justify-between items-center">
//           <h1 className="text-2xl font-semibold text-gray-800">Login Status</h1>
//           <button
//             className="btn btn-secondary flex items-center"
//             onClick={handleRefresh}
//             disabled={isLoading}
//           >
//             <FiRefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>
//         </div>

//         <div className="flex flex-wrap gap-4 items-center">
//           <div className="flex h-10 min-w-[300px] items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
//             <FiCalendar className="text-gray-500 ml-2" />
//             <div className="flex items-center flex-1">
//               <input
//                 type="date"
//                 value={fromDate}
//                 onChange={(e) => {
//                   setFromDate(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2 w-[130px]"
//                 placeholder="From Date"
//               />
//               <span className="text-gray-500 mx-1">-</span>
//               <input
//                 type="date"
//                 value={toDate}
//                 onChange={(e) => {
//                   setToDate(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2 w-[130px]"
//                 placeholder="To Date"
//               />
//             </div>
//           </div>

//           <button
//             className="btn btn-secondary flex items-center whitespace-nowrap"
//             onClick={resetFilters}
//           >
//             Reset Filters
//           </button>
//         </div>
//       </div>

//       <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-soft">
//         <DataTable
//           data={processedData}
//           columns={columns}
//           isLoading={isLoading}
//           searchable={true}
//           pagination={true}
//           searchFields={[
//             'employeeName',
//             'employeeUsername', 
//             'formattedDate',
//             'formattedTime',
//             'login_date',
//             'login_time',
//             'searchableText'
//           ]}
//           initialItemsPerPage={10}
//           itemsPerPageOptions={[5, 10, 25, 50, 100]}
//         />
//       </div>
//     </motion.div>
//   );
// };

// export default LoginStatus;

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiCalendar, FiUser, FiSearch, FiFilter, FiRefreshCw } from 'react-icons/fi';
import { useGetLoginStatusQuery } from '../../store/api/authApi';
import DataTable from '../../components/ui/DataTable';
import usePermission from '../../hooks/usePermission';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';

const LoginStatus = () => {
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [nameFilter, setNameFilter] = useState('');

  // RTK Query hook - fetch all data for client-side filtering
  const { data: apiResponse, isLoading, error, refetch } = useGetLoginStatusQuery({
    page: 1,
    limit: 1000, // Get all records for client-side filtering
  });

  const { hasPermission } = usePermission();

  // Force refetch on initial load to get the latest data
  useEffect(() => {
    const loadData = async () => {
      console.log('Force refetching login status...');
      try {
        const result = await refetch();
        console.log('Refetch result:', result);
      } catch (error) {
        console.error('Error refetching:', error);
      }
    };
    
    loadData();
  }, [refetch]);

  // Format time by correcting the offset
  const formatTime = (time, date) => {
    if (!time || !date) return '';

    // Parse the login_time and login_date into a Date object
    const [hours, minutes, seconds] = time.split(':').map(Number);
    const dateParts = date.split('-').map(Number); // YYYY-MM-DD to [YYYY, MM, DD]
    const dateObject = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes, seconds));

    // Subtract the 5.5-hour offset (in milliseconds) to correct the time
    const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
    const correctedTime = new Date(dateObject.getTime() - istOffset);

    // Format the corrected time in 12-hour format
    const correctedHours = correctedTime.getUTCHours();
    const correctedMinutes = correctedTime.getUTCMinutes();
    const correctedSeconds = correctedTime.getUTCSeconds();
    const period = correctedHours >= 12 ? 'PM' : 'AM';
    const hours12 = correctedHours % 12 || 12;
    return `${hours12}:${correctedMinutes.toString().padStart(2, '0')}:${correctedSeconds.toString().padStart(2, '0')} ${period}`;
  };

  // Format date from YYYY-MM-DD to a more readable format
  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter login statuses based on date range and name filter (external filters)
  const filteredLoginStatuses = (apiResponse?.data || []).filter(loginStatus => {
    // Date range filter
    if (fromDate && loginStatus.login_date < fromDate) return false;
    if (toDate && loginStatus.login_date > toDate) return false;
    
    // Name filter
    if (nameFilter) {
      const fullName = loginStatus.employee?.full_name?.toLowerCase() || '';
      const username = loginStatus.employee?.username?.toLowerCase() || '';
      const filterTerm = nameFilter.toLowerCase();
      
      if (!fullName.includes(filterTerm) && !username.includes(filterTerm)) {
        return false;
      }
    }
    
    return true;
  });

  // Prepare filtered data with searchable text fields for DataTable's internal search
  const processedData = filteredLoginStatuses.map(loginStatus => ({
    ...loginStatus,
    // Add searchable formatted fields for DataTable's internal search
    formattedDate: formatDate(loginStatus.login_date),
    formattedTime: formatTime(loginStatus.login_time, loginStatus.login_date),
    employeeName: loginStatus.employee?.full_name || '',
    employeeUsername: loginStatus.employee?.username || '',
    // Add searchable combined field for comprehensive internal search
    searchableText: [
      loginStatus.employee?.full_name || '',
      loginStatus.employee?.username || '',
      formatDate(loginStatus.login_date),
      formatTime(loginStatus.login_time, loginStatus.login_date),
      loginStatus.login_date,
      loginStatus.login_time
    ].join(' ').toLowerCase()
  }));

  // Reset filters
  const resetFilters = () => {
    setFromDate('');
    setToDate('');
    setNameFilter('');
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Handle manual refresh
  const handleRefresh = () => {
    refetch();
    toast.success("Login status refreshed");
  };

  // Extract data from API response
  const totalCount = filteredLoginStatuses.length;

  // Column definitions for the DataTable
  const columns = [
    {
      key: 'employeeName',
      header: 'Employee Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiUser className="mr-2 text-primary-500" />
          <div>
            <span className="font-medium">{row.employee?.full_name}</span>
            <div className="text-xs text-gray-500">{row.employee?.username}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'formattedDate',
      header: 'Login Date',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiCalendar className="mr-2 text-primary-500" />
          <span>{formatDate(row.login_date)}</span>
        </div>
      ),
    },
    {
      key: 'formattedTime',
      header: 'Login Time',
      sortable: true,
      render: (row) => (
        <div className="flex items-center">
          <FiClock className="mr-2 text-primary-500" />
          <span>{formatTime(row.login_time, row.login_date)}</span>
        </div>
      ),
    }
  ];

  if (error) {
    return (
      <div className="card">
        <p className="text-red-500">Error loading login status. Please try again later.</p>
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
      className="space-y-6"
    >
      <div className="flex flex-col space-y-4">
        <div className="page-head">
          <h1 className="page-title">Login Status</h1>
          <button
            className="btn btn-secondary flex items-center"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <FiRefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex h-10 min-w-[300px] items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 shadow-soft">
            <FiCalendar className="text-gray-500 ml-2" />
            <div className="flex items-center flex-1">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2 w-[130px]"
                placeholder="From Date"
              />
              <span className="text-gray-500 mx-1">-</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="text-sm border-0 focus:ring-0 py-1 pl-2 pr-2 w-[130px]"
                placeholder="To Date"
              />
            </div>
          </div>

          <button
            className="btn btn-secondary flex items-center whitespace-nowrap"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-soft">
        <DataTable
          data={processedData}
          columns={columns}
          isLoading={isLoading}
          searchable
        pagination
        />
      </div>
    </motion.div>
  );
};

export default LoginStatus;