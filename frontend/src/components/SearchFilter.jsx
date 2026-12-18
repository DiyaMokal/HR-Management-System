/**
 * Search, department filter, view mode, and show-all controls.
 */

export default function SearchFilter({
  search,
  department,
  departments,
  viewMode,
  onSearchChange,
  onDepartmentChange,
  onViewModeChange,
  onShowAll,
  onClear,
  loading,
}) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Employee directory</h2>
          <p className="text-sm text-slate-500">Search, filter, or browse the full workforce</p>
        </div>
        <button
          type="button"
          onClick={onShowAll}
          disabled={loading}
          className="btn-primary shrink-0"
        >
          Show all employees
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="search" className="label">
            Search by name
          </label>
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              id="search"
              type="text"
              placeholder="Type employee name…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={loading}
              className="input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="department" className="label">
            Department
          </label>
          <select
            id="department"
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
            disabled={loading}
            className="input"
          >
            <option value="">All departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="label">View layout</span>
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => onViewModeChange('grouped')}
              className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition ${
                viewMode === 'grouped'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              By department
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Single list
            </button>
          </div>
        </div>
      </div>

      {(search || department) && (
        <div className="mt-4 flex justify-end">
          <button type="button" onClick={onClear} disabled={loading} className="btn-secondary">
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
