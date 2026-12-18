import { useState } from 'react';
import { FiEdit2, FiTrash2, FiSearch, FiChevronDown, FiChevronUp, FiChevronRight, FiChevronLeft, FiInbox } from 'react-icons/fi';
import { motion as _motion } from 'framer-motion';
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
 
  const colSpan = columns.length + (showActions ? 1 : 0);
  const from = totalResults === 0 ? 0 : ((page - 1) * perPage) + 1;
  const to = Math.min(page * perPage, totalResults);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-soft">
      {searchable && (
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              className="h-9 w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 text-sm"
              placeholder="Search…"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page on search
              }}
            />
          </div>
          {!isLoading && (
            <span className="ml-auto text-xs font-medium text-zinc-500">
              {totalResults} {totalResults === 1 ? 'record' : 'records'}
            </span>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/80">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`whitespace-nowrap px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500 ${column.sortable !== false ? 'cursor-pointer select-none hover:text-zinc-900' : ''}`}
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                >
                  <div className="flex items-center gap-1">
                    <span>{column.header}</span>
                    {column.sortable !== false && sortColumn === column.key && (
                      <span className="text-zinc-900">
                        {sortDirection === 'asc' ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {showActions && (
                <th className="whitespace-nowrap px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, r) => (
                <tr key={`sk-${r}`}>
                  {Array.from({ length: colSpan }).map((__, c) => (
                    <td key={c} className="px-4 py-3.5">
                      <span className="block h-2.5 animate-pulse rounded bg-zinc-100" style={{ width: `${55 + ((r * 7 + c * 13) % 40)}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedData.length > 0 ? (
              paginatedData.map((row, index) => (
                <_motion.tr
                  key={row.id || index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15, delay: Math.min(index, 10) * 0.02 }}
                  className="bg-white transition-colors hover:bg-zinc-50"
                >
                  {columns.map((column) => (
                    <td key={`${row.id || index}-${column.key}`} className="whitespace-nowrap px-4 py-3 text-zinc-700">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                  {showActions && (
                    <td className="whitespace-nowrap px-4 py-2">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Use custom render function if provided */}
                        {renderActionButtons ? (
                          renderActionButtons(row)
                        ) : (
                          <>
                            {onEdit && canEdit && (
                              <button
                                type="button"
                                onClick={() => onEdit(row)}
                                title="Edit"
                                className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
                              >
                                <FiEdit2 size={14} />
                              </button>
                            )}
                            {onDelete && canDelete && (
                              <button
                                type="button"
                                onClick={() => onDelete(row)}
                                title="Delete"
                                className="grid h-8 w-8 place-items-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:border-rose-300 hover:bg-rose-100"
                              >
                                <FiTrash2 size={14} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </_motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={colSpan} className="px-6 py-14 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-zinc-100 text-zinc-400">
                    <FiInbox size={22} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-zinc-800">No data found</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{searchTerm ? 'Try a different search.' : 'Records will show up here.'}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && totalPages > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/60 px-4 py-2.5 sm:flex-row">
          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span className="num">
              Showing <b className="font-semibold text-zinc-800">{from}–{to}</b> of <b className="font-semibold text-zinc-800">{totalResults}</b>
            </span>
            <select
              value={perPage}
              onChange={handleItemsPerPageChange}
              className="h-8 rounded-lg border-zinc-300 py-0 pl-2 pr-8 text-xs"
            >
              {itemsPerPageOptions.map(option => (
                <option key={option} value={option}>
                  {option} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiChevronLeft size={15} />
              <span className="sr-only">Previous Page</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(pageNum => (
                pageNum === 1 ||
                pageNum === totalPages ||
                (pageNum >= page - 1 && pageNum <= page + 1)
              ))
              .map((pageNum, i, array) => (
                <div key={pageNum} className="flex items-center gap-1">
                  {i > 0 && array[i - 1] !== pageNum - 1 && (
                    <span className="px-1 text-xs text-zinc-400">…</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    className={`num h-8 min-w-[2rem] rounded-lg px-2 text-xs font-semibold transition ${
                      page === pageNum
                        ? 'bg-zinc-900 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                </div>
              ))}
            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiChevronRight size={15} />
              <span className="sr-only">Next Page</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
 