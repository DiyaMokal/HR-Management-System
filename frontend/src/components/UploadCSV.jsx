/**
 * CSV upload for bulk employee import.
 */

import { useRef, useState } from 'react';

export default function UploadCSV({ onUpload, loading }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please select a CSV file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    await onUpload(selectedFile);
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">Bulk import</h2>
      <p className="mt-1 text-sm text-slate-500">
        CSV columns: employee_id, employee_name, department, designation, email, joining_date
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files[0]);
          }}
          className={`rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm transition ${
            dragOver ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            id="csv-upload"
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <label htmlFor="csv-upload" className="cursor-pointer text-slate-600">
            <span className="font-medium text-indigo-600 hover:text-indigo-700">
              Choose file
            </span>{' '}
            or drag here
          </label>
          {selectedFile && (
            <p className="mt-2 font-medium text-slate-800">{selectedFile.name}</p>
          )}
        </div>

        <button type="submit" disabled={!selectedFile || loading} className="btn-secondary w-full">
          {loading ? 'Uploading…' : 'Upload CSV'}
        </button>
      </form>
    </section>
  );
}
