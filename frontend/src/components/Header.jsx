/**
 * Top navigation bar with branding and workforce summary.
 */

export default function Header({ employeeCount, departmentCount }) {
  return (
    <header className="border-b border-slate-800/10 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold tracking-wide text-white shadow-lg">
            HR
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Workforce Portal
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Employee Management
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total employees
            </p>
            <p className="text-xl font-semibold text-slate-900">{employeeCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Departments
            </p>
            <p className="text-xl font-semibold text-slate-900">{departmentCount}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
