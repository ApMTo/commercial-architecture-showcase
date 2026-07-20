import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  OnChangeFn,
  PaginationState,
  Row,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import React, { useMemo } from 'react';

import { useStableTableData } from '../hooks/useStableTableData';

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  isLoading?: boolean;
  filterRow?: React.ReactNode;
  noDataText?: string;
  skeletonRows?: number;
  pagination?: {
    paginationState: PaginationState;
    setPaginationState: OnChangeFn<PaginationState>;
    totalCount: number;
  };
  sorting?: {
    sorting: SortingState;
    setSorting: OnChangeFn<SortingState>;
  };
  onRowClick?: (row: Row<T>) => void;
  getRowClassName?: (row: Row<T>) => string;
}

export function DataTable<T>(props: DataTableProps<T>) {
  const {
    data: incoming,
    columns,
    isLoading,
    filterRow,
    noDataText = 'No records found',
    skeletonRows = 5,
    pagination,
    sorting,
    onRowClick,
    getRowClassName,
  } = props;

  const data = useStableTableData(incoming, isLoading);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: !!pagination,
    state: {
      pagination: pagination?.paginationState,
      sorting: sorting?.sorting,
    },
    onPaginationChange: pagination?.setPaginationState,
    onSortingChange: sorting?.setSorting,
    pageCount: pagination
      ? Math.ceil(pagination.totalCount / pagination.paginationState.pageSize)
      : undefined,
  });

  const hasNoData = table.getRowModel().rows.length === 0;
  const showSkeleton = isLoading && hasNoData && skeletonRows > 0;

  const skeletonKeys = useMemo(
    () => Array.from({ length: skeletonRows }, (_, i) => `sk-${i}`),
    [skeletonRows],
  );

  return (
    <div className="data-table">
      {filterRow && <div className="data-table__filters">{filterRow}</div>}

      <div className="data-table__wrapper">
        <table>
          <thead>
            {!showSkeleton &&
              table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className={header.column.getCanSort() ? 'sortable' : ''}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{ asc: ' ↑', desc: ' ↓' }[header.column.getIsSorted() as string] ?? ''}
                    </th>
                  ))}
                </tr>
              ))}
            {showSkeleton && (
              <tr>
                {columns.map((col, i) => (
                  <th key={`sk-h-${i}`}>
                    <div className="skeleton skeleton--header" />
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {showSkeleton &&
              skeletonKeys.map((key) => (
                <tr key={key}>
                  {columns.map((_, i) => (
                    <td key={`${key}-${i}`}>
                      <div className={`skeleton ${i === 0 ? 'skeleton--tall' : ''}`} />
                    </td>
                  ))}
                </tr>
              ))}

            {hasNoData && !isLoading && (
              <tr>
                <td colSpan={columns.length} className="data-table__empty">
                  {noDataText}
                </td>
              </tr>
            )}

            {!isLoading &&
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={getRowClassName?.(row) ?? (onRowClick ? 'clickable' : '')}
                  onClick={() => onRowClick?.(row)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}

            {isLoading && !hasNoData && (
              <tr>
                <td colSpan={columns.length} className="data-table__loading">
                  Loading…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="data-table__pagination">
          <button
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </button>
          <span>
            Page {table.getState().pagination.pageIndex + 1} of{' '}
            {table.getPageCount() || 1}
          </span>
          <button
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
