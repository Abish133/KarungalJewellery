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
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
        {icon}
      </div>
    );
  };

  const renderField = () => {
    const baseClasses = `input-field ${icon ? 'pl-10' : ''} ${error ? 'border-red-400 bg-red-50/40 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500' : ''}`;
    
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
        <label htmlFor={fieldId} className="label">
          {label}
          {required && <span aria-hidden className="ml-1 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-rose-500 align-middle" title="Required" />}
        </label>
      )}
      
      {renderField()}
      
      {helpText && !error && (
        <p className="mt-1 text-xs text-zinc-400">{helpText}</p>
      )}
      
      {error && (
        <p role="alert" className="mt-1 flex items-center gap-1 text-xs font-semibold text-rose-600">
          <span aria-hidden className="grid h-3 w-3 shrink-0 place-items-center rounded-full bg-rose-600 text-[8px] font-bold text-white">!</span>
          {error}
        </p>
      )}
    </div>
  );
});

FormField.displayName = 'FormField';

export default FormField; 