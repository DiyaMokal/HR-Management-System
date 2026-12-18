/**
 * Form to add a single new employee.
 */

import { useState } from 'react';

const INITIAL = {
  employee_id: '',
  employee_name: '',
  department: '',
  designation: '',
  email: '',
  joining_date: '',
};

export default function AddEmployee({ onSubmit, loading, departments = [] }) {
  const [form, setForm] = useState(INITIAL);
  const [fieldError, setFieldError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldError(null);
  };

  const validate = () => {
    if (!form.employee_id.trim()) return 'Employee ID is required.';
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
    await onSubmit({
      employee_id: form.employee_id.trim(),
      employee_name: form.employee_name.trim(),
      department: form.department.trim(),
      designation: form.designation.trim(),
      email: form.email.trim(),
      joining_date: form.joining_date,
    });
    setForm(INITIAL);
    setFieldError(null);
  };

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">Add employee</h2>
      <p className="mt-1 text-sm text-slate-500">
        Saved to BigQuery. Duplicate IDs are rejected automatically.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        {[
          ['employee_id', 'Employee ID', 'text', 'E111'],
          ['employee_name', 'Full name', 'text', 'Jane Doe'],
          ['department', 'Department', 'text', 'Finance'],
          ['designation', 'Designation', 'text', 'Software Engineer'],
          ['email', 'Email', 'email', 'name@company.com'],
        ].map(([name, label, type, placeholder]) => (
          <div key={name}>
            <label htmlFor={name} className="label">{label}</label>
            <input
              id={name}
              name={name}
              type={type}
              placeholder={placeholder}
              value={form[name]}
              onChange={handleChange}
              disabled={loading}
              list={name === 'department' ? 'add-dept-list' : undefined}
              className="input"
            />
          </div>
        ))}
        <datalist id="add-dept-list">
          {departments.map((dept) => (
            <option key={dept} value={dept} />
          ))}
        </datalist>

        <div>
          <label htmlFor="joining_date" className="label">Joining date</label>
          <input
            id="joining_date"
            name="joining_date"
            type="date"
            value={form.joining_date}
            onChange={handleChange}
            disabled={loading}
            className="input"
          />
        </div>

        {fieldError && <p className="text-sm text-red-600" role="alert">{fieldError}</p>}

        <button type="submit" disabled={loading} className="btn-accent w-full">
          {loading ? 'Saving…' : 'Add employee'}
        </button>
      </form>
    </section>
  );
}
