"""BigQuery data access layer for employee records."""

from datetime import date, datetime
from io import BytesIO
from typing import Any

import pandas as pd
from google.cloud import bigquery
from google.cloud.exceptions import GoogleCloudError

from config import BQ_DATASET, BQ_TABLE, get_table_id

EMPLOYEE_COLUMNS = (
    "employee_id",
    "employee_name",
    "department",
    "designation",
    "email",
    "joining_date",
)


class BigQueryService:
    """Encapsulates all BigQuery operations for the HR employee table."""

    def __init__(self) -> None:
        self.client = bigquery.Client()
        configured = get_table_id()
        if configured.count(".") >= 2:
            self.table_id = configured
        else:
            project = self.client.project
            self.table_id = f"{project}.{BQ_DATASET}.{BQ_TABLE}"

    def _run_query(self, query: str, params: list | None = None) -> list[dict[str, Any]]:
        """Execute a parameterized query and return rows as dicts."""
        job_config = bigquery.QueryJobConfig()
        if params:
            job_config.query_parameters = params

        try:
            result = self.client.query(query, job_config=job_config).result()
            rows = []
            for row in result:
                record = dict(row.items())
                for key, value in record.items():
                    if isinstance(value, (date, datetime)):
                        record[key] = value.isoformat()
                rows.append(record)
            return rows
        except GoogleCloudError as exc:
            raise RuntimeError(f"BigQuery query failed: {exc}") from exc

    def _run_dml(self, query: str, params: list | None = None) -> None:
        """Execute a BigQuery DML statement (UPDATE/DELETE)."""
        job_config = bigquery.QueryJobConfig()
        if params:
            job_config.query_parameters = params

        try:
            job = self.client.query(query, job_config=job_config)
            job.result()
            if job.errors:
                raise RuntimeError(f"BigQuery DML failed: {job.errors}")
        except GoogleCloudError as exc:
            raise RuntimeError(f"BigQuery DML failed: {exc}") from exc

    def _is_streaming_buffer_error(self, exc: Exception) -> bool:
        msg = str(exc).lower()
        return "streaming buffer" in msg or "would affect rows in the streaming" in msg

    def get_employees(
        self,
        search: str | None = None,
        department: str | None = None,
    ) -> list[dict[str, Any]]:
        """Fetch employees with optional name search and department filter."""
        query = f"""
            SELECT
                employee_id,
                employee_name,
                department,
                designation,
                email,
                joining_date
            FROM `{self.table_id}`
            WHERE 1=1
        """
        params: list[bigquery.ScalarQueryParameter] = []

        if search and search.strip():
            query += " AND LOWER(employee_name) LIKE LOWER(@search)"
            params.append(
                bigquery.ScalarQueryParameter(
                    "search", "STRING", f"%{search.strip()}%"
                )
            )

        if department and department.strip():
            query += " AND department = @department"
            params.append(
                bigquery.ScalarQueryParameter(
                    "department", "STRING", department.strip()
                )
            )

        query += " ORDER BY department ASC, employee_name ASC"
        return self._run_query(query, params)

    def get_departments(self) -> list[str]:
        """Return distinct department names sorted alphabetically."""
        query = f"""
            SELECT DISTINCT department
            FROM `{self.table_id}`
            WHERE department IS NOT NULL
            ORDER BY department ASC
        """
        rows = self._run_query(query)
        return [row["department"] for row in rows]

    def get_existing_employee_ids(self) -> set[str]:
        """Load all employee_id values currently in the table."""
        query = f"SELECT employee_id FROM `{self.table_id}`"
        rows = self._run_query(query)
        return {str(row["employee_id"]) for row in rows}

    def employee_exists(self, employee_id: str) -> bool:
        """Return True if employee_id already exists in BigQuery."""
        query = f"""
            SELECT employee_id
            FROM `{self.table_id}`
            WHERE employee_id = @employee_id
            LIMIT 1
        """
        params = [
            bigquery.ScalarQueryParameter(
                "employee_id", "STRING", employee_id.strip()
            )
        ]
        rows = self._run_query(query, params)
        return len(rows) > 0

    def _normalize_employee_record(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Validate and normalize a single employee record."""
        required = (
            "employee_id",
            "employee_name",
            "department",
            "designation",
            "email",
            "joining_date",
        )
        missing = [
            field for field in required if not str(payload.get(field, "")).strip()
        ]
        if missing:
            raise ValueError(f"Missing required field(s): {', '.join(missing)}")

        employee_id = str(payload["employee_id"]).strip()
        employee_name = str(payload["employee_name"]).strip()
        department = str(payload["department"]).strip()
        designation = str(payload["designation"]).strip()
        email = str(payload["email"]).strip()
        joining_date = str(payload["joining_date"]).strip()

        if "@" not in email or "." not in email.split("@")[-1]:
            raise ValueError("Invalid email address.")

        try:
            joining_date = pd.Timestamp(joining_date).strftime("%Y-%m-%d")
        except Exception as exc:
            raise ValueError("joining_date must be a valid date (YYYY-MM-DD).") from exc

        return {
            "employee_id": employee_id,
            "employee_name": employee_name,
            "department": department,
            "designation": designation,
            "email": email,
            "joining_date": joining_date,
        }

    def insert_employees(self, records: list[dict[str, Any]]) -> int:
        """
        Insert rows using a load job (avoids streaming buffer blocking delete/update).
        """
        if not records:
            return 0

        job_config = bigquery.LoadJobConfig(
            write_disposition=bigquery.WriteDisposition.WRITE_APPEND,
            source_format=bigquery.SourceFormat.NEWLINE_DELIMITED_JSON,
        )

        try:
            job = self.client.load_table_from_json(
                records, self.table_id, job_config=job_config
            )
            job.result()
            if job.errors:
                raise RuntimeError(f"BigQuery load errors: {job.errors}")
            return len(records)
        except GoogleCloudError as exc:
            raise RuntimeError(f"BigQuery insert failed: {exc}") from exc

    def create_employee(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Insert one employee if employee_id is not already present."""
        record = self._normalize_employee_record(payload)

        if self.employee_exists(record["employee_id"]):
            raise ValueError(
                f"Employee ID '{record['employee_id']}' already exists in the database."
            )

        self.insert_employees([record])
        return {
            "message": f"Employee '{record['employee_name']}' added successfully.",
            "data": record,
        }

    def update_employee(
        self, employee_id: str, payload: dict[str, Any]
    ) -> dict[str, Any]:
        """Update an existing employee by employee_id."""
        employee_id = str(employee_id).strip()
        if not employee_id:
            raise ValueError("employee_id is required.")

        if not self.employee_exists(employee_id):
            raise ValueError(f"Employee ID '{employee_id}' not found.")

        record = self._normalize_employee_record(
            {**payload, "employee_id": employee_id}
        )

        dml = f"""
            UPDATE `{self.table_id}`
            SET
                employee_name = @employee_name,
                department = @department,
                designation = @designation,
                email = @email,
                joining_date = @joining_date
            WHERE employee_id = @employee_id
        """
        params = [
            bigquery.ScalarQueryParameter(
                "employee_name", "STRING", record["employee_name"]
            ),
            bigquery.ScalarQueryParameter(
                "department", "STRING", record["department"]
            ),
            bigquery.ScalarQueryParameter(
                "designation", "STRING", record["designation"]
            ),
            bigquery.ScalarQueryParameter("email", "STRING", record["email"]),
            bigquery.ScalarQueryParameter(
                "joining_date", "DATE", record["joining_date"]
            ),
            bigquery.ScalarQueryParameter(
                "employee_id", "STRING", record["employee_id"]
            ),
        ]

        try:
            self._run_dml(dml, params)
        except RuntimeError as exc:
            if not self._is_streaming_buffer_error(exc):
                raise
            self._update_via_table_rewrite(record)

        return {
            "message": f"Employee '{record['employee_name']}' updated successfully.",
            "data": record,
        }

    def _update_via_table_rewrite(self, record: dict[str, Any]) -> None:
        """Fallback update when rows are still in the streaming buffer."""
        query = f"""
            CREATE OR REPLACE TABLE `{self.table_id}` AS
            SELECT
                employee_id,
                CASE
                    WHEN employee_id = @employee_id THEN @employee_name
                    ELSE employee_name
                END AS employee_name,
                CASE
                    WHEN employee_id = @employee_id THEN @department
                    ELSE department
                END AS department,
                CASE
                    WHEN employee_id = @employee_id THEN @designation
                    ELSE designation
                END AS designation,
                CASE
                    WHEN employee_id = @employee_id THEN @email
                    ELSE email
                END AS email,
                CASE
                    WHEN employee_id = @employee_id THEN @joining_date
                    ELSE joining_date
                END AS joining_date
            FROM `{self.table_id}`
        """
        params = [
            bigquery.ScalarQueryParameter(
                "employee_name", "STRING", record["employee_name"]
            ),
            bigquery.ScalarQueryParameter(
                "department", "STRING", record["department"]
            ),
            bigquery.ScalarQueryParameter(
                "designation", "STRING", record["designation"]
            ),
            bigquery.ScalarQueryParameter("email", "STRING", record["email"]),
            bigquery.ScalarQueryParameter(
                "joining_date", "DATE", record["joining_date"]
            ),
            bigquery.ScalarQueryParameter(
                "employee_id", "STRING", record["employee_id"]
            ),
        ]
        self._run_dml(query, params)

    def delete_employee(self, employee_id: str) -> dict[str, Any]:
        """Delete an employee by employee_id."""
        employee_id = str(employee_id).strip()
        if not employee_id:
            raise ValueError("employee_id is required.")

        if not self.employee_exists(employee_id):
            raise ValueError(f"Employee ID '{employee_id}' not found.")

        dml = f"""
            DELETE FROM `{self.table_id}`
            WHERE employee_id = @employee_id
        """
        params = [
            bigquery.ScalarQueryParameter("employee_id", "STRING", employee_id)
        ]

        try:
            self._run_dml(dml, params)
        except RuntimeError as exc:
            if not self._is_streaming_buffer_error(exc):
                raise
            self._delete_via_table_rewrite(employee_id)

        return {"message": f"Employee '{employee_id}' removed successfully."}

    def _delete_via_table_rewrite(self, employee_id: str) -> None:
        """Fallback delete when rows are still in the streaming buffer."""
        query = f"""
            CREATE OR REPLACE TABLE `{self.table_id}` AS
            SELECT
                employee_id,
                employee_name,
                department,
                designation,
                email,
                joining_date
            FROM `{self.table_id}`
            WHERE employee_id != @employee_id
        """
        params = [
            bigquery.ScalarQueryParameter("employee_id", "STRING", employee_id)
        ]
        self._run_dml(query, params)

    def process_csv_upload(self, file_content: bytes) -> dict[str, Any]:
        """Parse CSV and insert only new employee_id values."""
        required_columns = set(EMPLOYEE_COLUMNS)

        try:
            df = pd.read_csv(BytesIO(file_content))
        except Exception as exc:
            raise ValueError(f"Invalid CSV file: {exc}") from exc

        df.columns = df.columns.str.strip().str.lower()

        missing = required_columns - set(df.columns)
        if missing:
            raise ValueError(
                f"CSV missing required columns: {', '.join(sorted(missing))}"
            )

        df = df.dropna(subset=["employee_id"])
        df["employee_id"] = df["employee_id"].astype(str).str.strip()

        if df.empty:
            return {
                "inserted": 0,
                "skipped_duplicates": 0,
                "total_in_file": 0,
                "message": "No valid rows in CSV.",
            }

        existing_ids = self.get_existing_employee_ids()
        new_df = df[~df["employee_id"].isin(existing_ids)].copy()
        skipped = len(df) - len(new_df)

        if new_df.empty:
            return {
                "inserted": 0,
                "skipped_duplicates": skipped,
                "total_in_file": len(df),
                "message": "All rows already exist; no new employees inserted.",
            }

        records = []
        for _, row in new_df.iterrows():
            records.append(
                self._normalize_employee_record(
                    {
                        "employee_id": row["employee_id"],
                        "employee_name": row["employee_name"],
                        "department": row["department"],
                        "designation": row["designation"],
                        "email": row["email"],
                        "joining_date": row["joining_date"],
                    }
                )
            )

        inserted = self.insert_employees(records)
        return {
            "inserted": inserted,
            "skipped_duplicates": skipped,
            "total_in_file": len(df),
            "message": f"Successfully inserted {inserted} new employee(s).",
        }
