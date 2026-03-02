import { useState } from 'react';
import { FiEdit2, FiTrash2, FiSearch, FiChevronDown, FiChevronUp, FiChevronRight, FiChevronLeft } from 'react-icons/fi';
import { motion } from 'framer-motion';
import usePermission from '../../hooks/usePermission';
 
const DataTable = ({
  data,
  columns,
  onEdit,
  onDelete,
  isLoading,
  searchable = true,
  pagination = true,
  itemsPerPageOptions = [5, 10, 25, 50],
  initialItemsPerPage = 10,
  resourceType = null,
  renderActionButtons = null, // Custom render function for action buttons
  // Server-side pagination props
  currentPage: externalCurrentPage,
  onPageChange: externalOnPageChange,
  itemsPerPage: externalItemsPerPage,
  onItemsPerPageChange: externalOnItemsPerPageChange,
  totalCount: externalTotalCount,
}) => {
  const { isAdmin, hasPermission, hasResourcePermission } = usePermission();

  // Use external pagination if provided
  const isServerSide = typeof externalTotalCount === 'number';
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(initialItemsPerPage);

  // Handle sorting
  const handleSort = (columnKey) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };
 
  // Determine if user can edit based on permissions
  // Admin users should always have edit/delete access
  const canEdit = isAdmin || (resourceType
    ? hasResourcePermission(resourceType, 'update') || hasPermission('write')
    : hasPermission('update') || hasPermission('write'));
 
  // Determine if user can delete based on permissions
  // Admin users should always have edit/delete access
  const canDelete = isAdmin || (resourceType
    ? hasResourcePermission(resourceType, 'delete') || hasPermission('delete')
    : hasPermission('delete'));
 
  // Filter data based on search term
  const filteredData = Array.isArray(data)
    ? data.filter((item) => {
        if (!searchTerm) return true;
        return columns.some((column) => {
          const value = item[column.key];
          return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase());
        });
      })
    : [];
 
  // Sort data
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0;
   
    const aValue = a[sortColumn];
    const bValue = b[sortColumn];
   
    if (aValue === bValue) return 0;
   
    const comparison = aValue > bValue ? 1 : -1;
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Pagination logic
  const totalResults = isServerSide ? externalTotalCount : sortedData.length;
  const page = isServerSide ? externalCurrentPage : currentPage;
  const perPage = isServerSide ? externalItemsPerPage : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const paginatedData = pagination && !isServerSide
    ? sortedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : sortedData;
 
  // Handle page change
  const handlePageChange = (newPage) => {
    if (isServerSide && externalOnPageChange) {
      externalOnPageChange(newPage);
    } else {
      setCurrentPage(newPage);
    }
  };
 
  // Handle items per page change
  const handleItemsPerPageChange = (e) => {
    if (isServerSide && externalOnItemsPerPageChange) {
      externalOnItemsPerPageChange(Number(e.target.value));
    } else {
      setItemsPerPage(Number(e.target.value));
      setCurrentPage(1); // Reset to first page when changing items per page
    }
  };
 
  // Determine if we should show the actions column
  const showActions = (renderActionButtons || (onEdit && canEdit) || (onDelete && canDelete));
 
  return (
    <div className="card">
      {searchable && (
        <div className="mb-4 flex items-center">
          <div className="relative flex-grow max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page on search
              }}
            />
          </div>
        </div>
      )}
 
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`${column.sortable !== false ? 'cursor-pointer' : ''}`}
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                >
                  <div className="flex items-center">
                    <span>{column.header}</span>
                    {column.sortable !== false && sortColumn === column.key && (
                      <span className="ml-1">
                        {sortDirection === 'asc' ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {showActions && (
                <th className="text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columns.length + (showActions ? 1 : 0)} className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
                  </div>
                  <p className="mt-2 text-gray-500">Loading data...</p>
                </td>
              </tr>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((row, index) => (
                <motion.tr
                  key={row.id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  {columns.map((column) => (
                    <td key={`${row.id || index}-${column.key}`}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                  {showActions && (
                    <td className="flex items-center space-x-2">
                      {/* Use custom render function if provided */}
                      {renderActionButtons ? (
                        renderActionButtons(row)
                      ) : (
                        <>
                          {onEdit && canEdit && (
                            <button
                              onClick={() => onEdit(row)}
                              className="text-primary-600 hover:text-primary-800 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <FiEdit2 size={16} />
                            </button>
                          )}
                          {onDelete && canDelete && (
                            <button
                              onClick={() => onDelete(row)}
                              className="text-red-600 hover:text-red-800 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  )}
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + (showActions ? 1 : 0)} className="text-center py-8">
                  <p className="text-gray-500">No data found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
 
      {pagination && totalPages > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-4 space-y-2 sm:space-y-0">
          <div className="flex items-center text-sm text-gray-500">
            <span>
              Showing {((page - 1) * perPage) + 1} to{' '}
              {Math.min(page * perPage, totalResults)} of{' '}
              {totalResults} results
            </span>
            <div className="ml-4">
              <select
                value={perPage}
                onChange={handleItemsPerPageChange}
                className="input-field text-sm py-1 pl-2 pr-8"
              >
                {itemsPerPageOptions.map(option => (
                  <option key={option} value={option}>
                    {option} per page
                  </option>
                ))}
              </select>
            </div>
          </div>
         
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className={`p-1.5 rounded-md ${
                page === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiChevronLeft size={16} />
              <span className="sr-only">Previous Page</span>
            </button>
            <div className="flex items-center">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(pageNum => (
                  pageNum === 1 || 
                  pageNum === totalPages || 
                  (pageNum >= page - 1 && pageNum <= page + 1)
                ))
                .map((pageNum, i, array) => (
                  <div key={pageNum}>
                    {i > 0 && array[i - 1] !== pageNum - 1 && (
                      <span className="px-2 text-gray-400">...</span>
                    )}
                    <button
                      onClick={() => handlePageChange(pageNum)}
                      className={`min-w-[2rem] px-1.5 py-1 rounded-md ${
                        page === pageNum
                          ? 'bg-primary-50 text-primary-600 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  </div>
                ))}
            </div>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className={`p-1.5 rounded-md ${
                page === totalPages
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiChevronRight size={16} />
              <span className="sr-only">Next Page</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
 
export default DataTable;
 