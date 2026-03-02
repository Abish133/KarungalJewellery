import { forwardRef } from 'react';

const FormField = forwardRef(({
  type = 'text',
  label,
  name,
  id,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  disabled = false,
  required = false,
  className = '',
  icon,
  helpText,
  options,
  rows = 3,
  ...rest
}, ref) => {
  const fieldId = id || name;
  
  const renderIcon = () => {
    if (!icon) return null;
    
    return (
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        {icon}
      </div>
    );
  };

  const renderField = () => {
    const baseClasses = `input-field ${icon ? 'pl-10' : ''} ${error ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500' : ''}`;
    
    switch (type) {
      case 'textarea':
        return (
          <textarea
            id={fieldId}
            name={name}
            ref={ref}
            rows={rows}
            value={value || ''}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            placeholder={placeholder}
            className={`${baseClasses} ${className}`}
            required={required}
            {...rest}
          />
        );
      
      case 'select':
        return (
          <select
            id={fieldId}
            name={name}
            ref={ref}
            value={value || ''}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            className={`${baseClasses} ${className}`}
            required={required}
            {...rest}
          >
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      case 'checkbox':
        return (
          <div className="flex items-center">
            <input
              id={fieldId}
              name={name}
              ref={ref}
              type="checkbox"
              checked={Boolean(value)}
              onChange={onChange}
              onBlur={onBlur}
              disabled={disabled}
              className={`h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded ${className}`}
              required={required}
              {...rest}
            />
            <label htmlFor={fieldId} className="ml-2 block text-sm text-gray-900">
              {label}
            </label>
          </div>
        );
      
      case 'radio':
        return options?.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              id={`${fieldId}-${option.value}`}
              name={name}
              ref={ref}
              type="radio"
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              onBlur={onBlur}
              disabled={disabled}
              className={`h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 ${className}`}
              required={required}
              {...rest}
            />
            <label htmlFor={`${fieldId}-${option.value}`} className="ml-2 block text-sm text-gray-900">
              {option.label}
            </label>
          </div>
        ));
      
      default:
        return (
          <div className="relative">
            {renderIcon()}
            <input
              id={fieldId}
              name={name}
              ref={ref}
              type={type}
              value={value || ''}
              onChange={onChange}
              onBlur={onBlur}
              disabled={disabled}
              placeholder={placeholder}
              className={`${baseClasses} ${className}`}
              required={required}
              {...rest}
            />
          </div>
        );
    }
  };

  return (
    <div className={`${type === 'checkbox' || type === 'radio' ? '' : 'mb-4'}`}>
      {label && type !== 'checkbox' && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      {renderField()}
      
      {helpText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helpText}</p>
      )}
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
});

FormField.displayName = 'FormField';

export default FormField; 