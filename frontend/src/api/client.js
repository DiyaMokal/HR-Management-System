/**
 * Axios API client for HR Management backend.
 * Uses VITE_API_URL when set; otherwise relative /api (Vite proxy in dev).
 */

import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
});

/**
 * Fetch employees with optional search and department filters.
 */
export async function fetchEmployees({ search = '', department = '' } = {}) {
  const params = {};
  if (search?.trim()) params.search = search.trim();
  if (department?.trim()) params.department = department.trim();

  const { data } = await api.get('/api/employees', { params });
  if (!data.success) throw new Error(data.error || 'Failed to load employees');
  return data;
}

/**
 * Fetch distinct department list for filter dropdown.
 */
export async function fetchDepartments() {
  const { data } = await api.get('/api/employees/departments');
  if (!data.success) throw new Error(data.error || 'Failed to load departments');
  return data.data;
}

/**
 * Create a single employee (rejects duplicate employee_id).
 */
export async function createEmployee(employee) {
  const { data } = await api.post('/api/employees', employee);
  if (!data.success) throw new Error(data.error || 'Failed to add employee');
  return data;
}

/**
 * Update an existing employee by ID.
 */
export async function updateEmployee(employeeId, employee) {
  const { data } = await api.put(`/api/employees/${encodeURIComponent(employeeId)}`, employee);
  if (!data.success) throw new Error(data.error || 'Failed to update employee');
  return data;
}

/**
 * Delete an employee by ID.
 */
export async function deleteEmployee(employeeId) {
  const { data } = await api.delete(`/api/employees/${encodeURIComponent(employeeId)}`);
  if (!data.success) throw new Error(data.error || 'Failed to delete employee');
  return data;
}

/**
 * Upload CSV file for incremental employee insert.
 */
export async function uploadEmployeeCsv(file) {
  const formData = new FormData();
  formData.append('file', file);

  // Do not set Content-Type manually — axios must add the multipart boundary.
  const { data } = await api.post('/api/employees/upload', formData, {
    headers: { 'Content-Type': undefined },
    transformRequest: [(body, headers) => {
      delete headers['Content-Type'];
      return body;
    }],
  });
  if (!data.success) throw new Error(data.error || 'Upload failed');
  return data;
}

/**
 * API health check.
 */
export async function checkHealth() {
  const { data } = await api.get('/api/health');
  return data;
}

export default api;
