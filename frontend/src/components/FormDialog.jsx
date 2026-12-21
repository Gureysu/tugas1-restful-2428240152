import { useEffect, useRef, useState } from 'react';
import ErrorBox from './ErrorBox.jsx';

function getValue(values, path) {
  return path.split('.').reduce((current, key) => current?.[key], values);
}

function setValue(values, path, value) {
  const keys = path.split('.');
  const next = { ...values };
  let nextParent = next;
  let currentParent = values;

  keys.slice(0, -1).forEach((key) => {
    const child = currentParent[key] || {};
    nextParent[key] = { ...child };
    nextParent = nextParent[key];
    currentParent = child;
  });

  nextParent[keys[keys.length - 1]] = value;
  return next;
}

export default function FormDialog({ title, fields, initial, onSubmit, onClose }) {
  const ref = useRef(null);
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  const updateField = (name, value) => {
    setValues((current) => setValue(current, name, value));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (submitError) {
      setError(submitError);
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="form-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <form onSubmit={submit}>
        <h2 id="form-dialog-title">{title}</h2>
        <ErrorBox error={error} />
        {fields.map((field) => {
          const value = getValue(values, field.name);
          if (field.type === 'checkbox') {
            return (
              <label key={field.name} className="field field-checkbox" htmlFor={field.name}>
                <span>{field.label}</span>
                <input
                  id={field.name}
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(event) => updateField(field.name, event.target.checked)}
                />
              </label>
            );
          }

          if (field.type === 'select') {
            return (
              <label key={field.name} htmlFor={field.name} className="field">
                <span>
                  {field.label}
                  {field.required && <i className="wajib"> *</i>}
                </span>
                <select
                  id={field.name}
                  value={value ?? ''}
                  required={field.required}
                  onChange={(event) => updateField(field.name, event.target.value)}
                >
                  <option value="">
                    {field.placeholder || `-- Pilih ${field.label.toLowerCase()} --`}
                  </option>
                  {(field.options ?? []).map((opt) => {
                    const option = typeof opt === 'string'
                      ? { value: opt, label: opt }
                      : opt;
                    return (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    );
                  })}
                </select>
              </label>
            );
          }

          return (
            <label key={field.name} htmlFor={field.name} className="field">
              <span>
                {field.label}
                {field.required && <i className="wajib"> *</i>}
              </span>
              <input
                id={field.name}
                type={field.type || 'text'}
                value={value ?? ''}
                placeholder={field.placeholder}
                required={field.required}
                min={field.min}
                step={field.step}
                onChange={(event) => updateField(field.name, event.target.value)}
              />
            </label>
          );
        })}
        <div className="aksi-dialog">
          <button
            type="button"
            className="btn tipis"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </button>
          <button type="submit" className="btn utama" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </dialog>
  );
}