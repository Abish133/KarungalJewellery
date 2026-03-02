// src/components/ui/FormField.js
import React from 'react';

const FormField = ({ label, type = 'text', value, onChange, placeholder, disabled, readOnly }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      className="input-field w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary-600"
    />
  </div>
);

export default FormField;


