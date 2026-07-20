import React from 'react';

import { useProjectTable } from '../providers/ProjectTableProvider';

export function ProjectTableView() {
  const {
    rows,
    totalCount,
    isLoading,
    filter,
    setFilter,
    paginationState,
    setPaginationState,
    archiveProject,
  } = useProjectTable();

  return (
    <div className="project-table">
      <div className="project-table__filters">
        <input
          placeholder="Search projects…"
          value={filter.search}
          onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
        />
        <select
          value={filter.status ?? ''}
          onChange={(e) =>
            setFilter((f) => ({
              ...f,
              status: e.target.value || null,
            }))
          }
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {isLoading ? (
        <p>Loading…</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.status}</td>
                <td>{row.ownerName}</td>
                <td>
                  <button onClick={() => archiveProject(row.id)}>Archive</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="project-table__pagination">
        <button
          disabled={paginationState.pageIndex === 0}
          onClick={() =>
            setPaginationState((prev: { pageIndex: number; pageSize: number }) => ({
              ...prev,
              pageIndex: prev.pageIndex - 1,
            }))
          }
        >
          Previous
        </button>
        <span>
          Page {paginationState.pageIndex + 1} · {totalCount} total
        </span>
        <button
          disabled={(paginationState.pageIndex + 1) * paginationState.pageSize >= totalCount}
          onClick={() =>
            setPaginationState((prev: { pageIndex: number; pageSize: number }) => ({
              ...prev,
              pageIndex: prev.pageIndex + 1,
            }))
          }
        >
          Next
        </button>
      </div>
    </div>
  );
}
