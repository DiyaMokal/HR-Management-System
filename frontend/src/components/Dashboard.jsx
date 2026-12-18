/**
 * Main HR dashboard layout.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createEmployee,
  deleteEmployee,
  fetchDepartments,
  fetchEmployees,
  updateEmployee,
  uploadEmployeeCsv,
} from '../api/client';
import { groupByDepartment } from '../utils/groupEmployees';
import AddEmployee from './AddEmployee';
import EmployeeModal from './EmployeeModal';
import EmployeeTable from './EmployeeTable';
import Header from './Header';
import SearchFilter from './SearchFilter';
import UploadCSV from './UploadCSV';

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [viewMode, setViewMode] = useState('grouped');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchEmployees({ search, department });
      setEmployees(result.data);
    } catch (err) {
      setError(err.message || 'Failed to load employees');
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [search, department]);

  const loadDepartments = useCallback(async () => {
    try {
      const depts = await fetchDepartments();
      setDepartments(depts);
    } catch {
      setDepartments([]);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  useEffect(() => {
    const timer = setTimeout(loadEmployees, 300);
    return () => clearTimeout(timer);
  }, [loadEmployees]);

  const departmentCount = useMemo(
    () => groupByDepartment(employees).length,
    [employees]
  );

  const handleShowAll = () => {
    setSearch('');
    setDepartment('');
    setViewMode('grouped');
  };

  const handleClear = () => {
    setSearch('');
    setDepartment('');
  };

  const refresh = async () => {
    await loadEmployees();
    await loadDepartments();
  };

  const handleAddEmployee = async (employee) => {
    setAdding(true);
    setError(null);
    try {
      const result = await createEmployee(employee);
      showToast(result.message, 'success');
      await refresh();
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to add employee';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateEmployee = async (employeeId, payload) => {
    setSaving(true);
    setError(null);
    try {
      const result = await updateEmployee(employeeId, payload);
      showToast(result.message, 'success');
      setEditingEmployee(null);
      await refresh();
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to update employee';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEmployee = async (emp) => {
    const confirmed = window.confirm(
      `Remove ${emp.employee_name} (${emp.employee_id}) from the database?`
    );
    if (!confirmed) return;

    setDeletingId(emp.employee_id);
    setError(null);
    try {
      const result = await deleteEmployee(emp.employee_id);
      showToast(result.message, 'success');
      if (editingEmployee?.employee_id === emp.employee_id) {
        setEditingEmployee(null);
      }
      await refresh();
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to remove employee';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setError(null);
    try {
      const result = await uploadEmployeeCsv(file);
      showToast(
        `${result.message} (${result.skipped_duplicates} duplicate(s) skipped)`,
        'success'
      );
      await refresh();
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Upload failed';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Header employeeCount={employees.length} departmentCount={departmentCount} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm font-medium shadow-sm ${
              toast.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {toast.message}
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <SearchFilter
              search={search}
              department={department}
              departments={departments}
              viewMode={viewMode}
              onSearchChange={setSearch}
              onDepartmentChange={setDepartment}
              onViewModeChange={setViewMode}
              onShowAll={handleShowAll}
              onClear={handleClear}
              loading={loading}
            />
            <EmployeeTable
              employees={employees}
              loading={loading}
              viewMode={viewMode}
              onEdit={setEditingEmployee}
              onDelete={handleDeleteEmployee}
              deletingId={deletingId}
            />
          </div>

          <aside className="space-y-6">
            <AddEmployee
              onSubmit={handleAddEmployee}
              loading={adding}
              departments={departments}
            />
            <UploadCSV onUpload={handleUpload} loading={uploading} />
          </aside>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-400">
        HR Management System · React · Flask · Google BigQuery
      </footer>

      <EmployeeModal
        employee={editingEmployee}
        departments={departments}
        onClose={() => setEditingEmployee(null)}
        onSave={handleUpdateEmployee}
        loading={saving}
      />
    </div>
  );
}
