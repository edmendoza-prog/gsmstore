import { router, useForm, usePage } from "@inertiajs/react";
import { FormEvent, useEffect } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type FloatingFormEditProps = {
  title: string;
  subtitle: string;
  activeModule: string;
  backLink?: string;
  formTitle: string;
  isEditing: boolean;
  formFields: {
    name: string;
    label: string;
    type?: "text" | "email" | "number" | "textarea" | "select" | "hidden";
    required?: boolean;
    placeholder?: string;
    rows?: number;
    options?: { id: string | number; name: string }[];
    value?: string | number;
  }[];
  submitUrl: string;
  submitText: string;
  onCancel?: () => void;
};

export default function FloatingFormEdit({
  title,
  subtitle,
  activeModule,
  formTitle,
  isEditing,
  formFields,
  submitUrl,
  submitText,
  onCancel,
}: FloatingFormEditProps) {
  const { errors: pageErrors } = usePage<{ errors: Record<string, string> }>().props;

  const initialFormData: Record<string, any> = {};
  formFields.forEach((field) => {
    initialFormData[field.name] = field.value ?? "";
  });

  const form = useForm(initialFormData);

  const submit = (event: FormEvent) => {
    event.preventDefault();

    const onSuccess = () => {
      router.visit(router.current(), { preserveState: false });
    };

    if (isEditing) {
      form.put(submitUrl, { onSuccess });
    } else {
      form.post(submitUrl, { onSuccess });
    }
  };

  const handleCancel = () => {
    form.reset();
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  return (
    <ModuleLayout
      title={title}
      subtitle={subtitle}
      activeModule={activeModule}
    >
      <div className="floating-form-overlay">
        <div className="floating-form-container">
          <div className="floating-form-header">
            <h2>{formTitle}</h2>
            <button
              type="button"
              className="floating-form-close"
              onClick={handleCancel}
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <form className="floating-form-content" onSubmit={submit}>
            <div className="floating-form-fields">
              {formFields.map((field) => {
                if (field.type === "hidden") {
                  return (
                    <input
                      key={field.name}
                      type="hidden"
                      name={field.name}
                      value={form.data[field.name]}
                    />
                  );
                }

                if (field.type === "select") {
                  return (
                    <label key={field.name}>
                      <span>{field.label}</span>
                      <select
                        name={field.name}
                        value={form.data[field.name]}
                        onChange={(e) =>
                          form.setData(field.name, e.target.value)
                        }
                        required={field.required}
                      >
                        <option value="">Select {field.label}</option>
                        {field.options?.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                      {form.errors[field.name] && (
                        <small className="form-error">
                          {form.errors[field.name]}
                        </small>
                      )}
                    </label>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <label key={field.name} className="floating-form-full">
                      <span>{field.label}</span>
                      <textarea
                        name={field.name}
                        value={form.data[field.name]}
                        onChange={(e) =>
                          form.setData(field.name, e.target.value)
                        }
                        placeholder={field.placeholder}
                        rows={field.rows || 3}
                        required={field.required}
                      />
                      {form.errors[field.name] && (
                        <small className="form-error">
                          {form.errors[field.name]}
                        </small>
                      )}
                    </label>
                  );
                }

                return (
                  <label key={field.name}>
                    <span>{field.label}</span>
                    <input
                      type={field.type || "text"}
                      name={field.name}
                      value={form.data[field.name]}
                      onChange={(e) =>
                        form.setData(field.name, e.target.value)
                      }
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                    {form.errors[field.name] && (
                      <small className="form-error">
                        {form.errors[field.name]}
                      </small>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="floating-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={form.processing}
              >
                {form.processing
                  ? isEditing
                    ? "Saving..."
                    : "Creating..."
                  : submitText}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCancel}
                disabled={form.processing}
              >
                Cancel
              </button>
            </div>

            {Object.keys(pageErrors).length > 0 && (
              <div className="floating-form-errors">
                {Object.entries(pageErrors).map(([key, message]) => (
                  <p key={key} className="form-error-message">
                    {message}
                  </p>
                ))}
              </div>
            )}
          </form>
        </div>
      </div>
    </ModuleLayout>
  );
}
