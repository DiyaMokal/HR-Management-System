/**
 * Group employees by department for partitioned display.
 */
export function groupByDepartment(employees) {
  const groups = {};

  for (const emp of employees) {
    const dept = emp.department?.trim() || 'Unassigned';
    if (!groups[dept]) groups[dept] = [];
    groups[dept].push(emp);
  }

  return Object.entries(groups)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([department, members]) => ({
      department,
      members: members.sort((x, y) =>
        x.employee_name.localeCompare(y.employee_name)
      ),
    }));
}
