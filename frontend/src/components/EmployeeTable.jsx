/**
 * Employee directory with department partitions, edit, and delete actions.
 */

import { groupByDepartment } from '../utils/groupEmployees';

function formatDate(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return value;
  }
}

function EmployeeRow({ emp, onEdit, onDelete, deletingId }) {
  const isDeleting = deletingId === emp.employee_id;

  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-500">
        {emp.employee_id}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-sm font-medium text-slate-900">
        {emp.employee_name}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-slate-700">
        <span className="inline-flex rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800">
          {emp.designation || '—'}
        </span>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-slate-600">
        <a href={`mailto:${emp.email}`} className="text-indigo-600 hover:underline">
          {emp.email}
        </a>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-slate-600">
        {formatDate(emp.joining_date)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-right">
        <div className="inline-flex gap-2">
          <button
            type="button"
            onClick={() => onEdit(emp)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(emp)}
            disabled={isDeleting}
            className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            {isDeleting ? 'Removing…' : 'Remove'}
          </button>
        </div>
      </td>
    </tr>
  );
}

function DepartmentTable({ members, onEdit, onDelete, deletingId }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Designation</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Joined</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {members.map((emp) => (
            <EmployeeRow
              key={emp.employee_id}
              emp={emp}
              onEdit={onEdit}
              onDelete={onDelete}
              deletingId={deletingId}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DepartmentSection({ department, members, onEdit, onDelete, deletingId }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
            Department
          </h3>
          <p className="text-lg font-semibold text-white">{department}</p>
        </div>
        <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white">
          {members.length} {members.length === 1 ? 'employee' : 'employees'}
        </span>
      </div>
      <DepartmentTable
        members={members}
        onEdit={onEdit}
        onDelete={onDelete}
        deletingId={deletingId}
      />
    </section>
  );
}

export default function EmployeeTable({
  employees,
  loading,
  viewMode,
  onEdit,
  onDelete,
  deletingId,
}) {
  if (loading) {
    return (
      <div className="card flex min-h-[280px] items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
          <p className="text-sm font-medium">Loading employee records…</p>
        </div>
      </div>
    );
  }

  if (!employees.length) {
    return (
      <div className="card p-12 text-center">
        <p className="text-lg font-semibold text-slate-800">No employees found</p>
        <p className="mt-2 text-sm text-slate-500">
          Adjust your filters or click &quot;Show all employees&quot; to view the full directory.
        </p>
      </div>
    );
  }

  const groups =
    viewMode === 'grouped'
      ? groupByDepartment(employees)
      : [{ department: 'All employees', members: employees }];

  return (
    <div className="space-y-6">
      {groups.map(({ department, members }) => (
        <DepartmentSection
          key={department}
          department={department}
          members={members}
          onEdit={onEdit}
          onDelete={onDelete}
          deletingId={deletingId}
        />
      ))}
    </div>
  );
}
