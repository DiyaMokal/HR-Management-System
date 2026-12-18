/**
 * Modal form to update an existing employee.
 */

import { useEffect, useState } from 'react';

export default function EmployeeModal({ employee, departments, onClose, onSave, loading }) {
  const [form, setForm] = useState({
    employee_name: '',
    department: '',
    designation: '',
    email: '',
    joining_date: '',
  });
  const [fieldError, setFieldError] = useState(null);

  useEffect(() => {
    if (employee) {
      setForm({
        employee_name: employee.employee_name || '',
        department: employee.department || '',
        designation: employee.designation || '',
        email: employee.email || '',
        joining_date: employee.joining_date?.slice(0, 10) || '',
      });
      setFieldError(null);
    }
  }, [employee]);

  if (!employee) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldError(null);
  };

  const validate = () => {
    if (!form.employee_name.trim()) return 'Employee name is required.';
    if (!form.department.trim()) return 'Department is required.';
    if (!form.designation.trim()) return 'Designation is required.';
    if (!form.email.trim()) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Enter a valid email address.';
    }
    if (!form.joining_date) return 'Joining date is required.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setFieldError(err);
      return;
    }
    await onSave(employee.employee_id, {
      employee_name: form.employee_name.trim(),
      department: form.department.trim(),
      designation: form.designation.trim(),
      email: form.email.trim(),
      joining_date: form.joining_date,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close dialog"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-employee-title"
        className="card relative z-10 w-full max-w-lg p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="edit-employee-title" className="text-lg font-semibold text-slate-900">
              Update employee
            </h2>
            <p className="mt-1 font-mono text-sm text-slate-500">{employee.employee_id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="edit_name" className="label">Full name</label>
            <input
              id="edit_name"
              name="employee_name"
              type="text"
              value={form.employee_name}
              onChange={handleChange}
              disabled={loading}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="edit_department" className="label">Department</label>
            <input
              id="edit_department"
              name="department"
              type="text"
              list="edit-dept-list"
              value={form.department}
              onChange={handleChange}
              disabled={loading}
              className="input"
            />
            <datalist id="edit-dept-list">
              {departments.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="edit_designation" className="label">Designation</label>
            <input
              id="edit_designation"
              name="designation"
              type="text"
              placeholder="e.g. Senior Analyst"
              value={form.designation}
              onChange={handleChange}
              disabled={loading}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="edit_email" className="label">Email</label>
            <input
              id="edit_email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              disabled={loading}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="edit_date" className="label">Joining date</label>
            <input
              id="edit_date"
              name="joining_date"
              type="date"
              value={form.joining_date}
              onChange={handleChange}
              disabled={loading}
              className="input"
            />
          </div>

          {fieldError && (
            <p className="text-sm text-red-600" role="alert">{fieldError}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={loading} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
