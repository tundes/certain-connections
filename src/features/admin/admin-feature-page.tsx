import type { AdminFeatureKind, AdminFeatureStatus } from "@/types";

type FieldOption = { value: string; label: string };
type FeatureField = {
  name: string;
  label: string;
  type?: "text" | "date" | "number" | "email" | "tel" | "textarea" | "select" | "checkbox";
  required?: boolean;
  options?: FieldOption[];
};
type FeatureRow = {
  id: string;
  title: string;
  date: string;
  location: string;
  detail: string;
  status?: string;
  statusKind?: Extract<AdminFeatureKind, "events" | "newcomers" | "follow-ups">;
  statusOptions?: AdminFeatureStatus[];
};

export function AdminFeaturePage({
  title,
  description,
  fields,
  rows,
  createAction,
  statusAction,
}: {
  title: string;
  description: string;
  fields: FeatureField[];
  rows: FeatureRow[];
  createAction: (formData: FormData) => void | Promise<void>;
  statusAction?: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <>
      <header className="page-header">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <section className="admin-feature-summary" aria-label={`${title} summary`}>
        <div><strong>{rows.length}</strong><span>Total records in your scope</span></div>
        <div><strong>{rows.filter((row) => !row.status || !["Completed", "Cancelled"].includes(row.status)).length}</strong><span>Open or active</span></div>
      </section>
      <section className="admin-feature-list">
        <article className="admin-feature-card">
          <h2>Add {title.toLowerCase().replace(/s$/, "")}</h2>
          <form action={createAction}>
            <div className="admin-feature-form-grid">
              {fields.map((field) => (
                <label className="field" key={field.name}>
                  <span>{field.label}{field.required && <b> *</b>}</span>
                  {field.type === "checkbox" ? (
                    <input name={field.name} type="checkbox" required={field.required} value="on" />
                  ) : field.type === "select" ? (
                    <select name={field.name} required={field.required}>
                      <option value="">Select {field.label.toLowerCase()}</option>
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea name={field.name} required={field.required} maxLength={500} rows={3} />
                  ) : (
                    <input
                      name={field.name}
                      type={field.type ?? "text"}
                      required={field.required}
                      min={field.type === "number" ? 0 : undefined}
                      max={field.type === "number" ? 10000 : undefined}
                    />
                  )}
                </label>
              ))}
            </div>
            <button className="button button-primary" type="submit">Save record</button>
          </form>
        </article>
        {!rows.length ? (
          <div className="empty-state">
            <h2>No {title.toLowerCase()} yet</h2>
            <p>Records added for your assigned churches will appear here.</p>
          </div>
        ) : rows.map((row) => (
          <article className="admin-feature-card" key={row.id}>
            <div className="admin-feature-record">
              <div>
                <strong>{row.title}</strong>
                <span>{row.date} · {row.location}</span>
              </div>
              {row.status && <span className="transfer-status">{row.status}</span>}
            </div>
            <p className="admin-feature-detail">{row.detail}</p>
            {statusAction && row.statusKind && row.statusOptions && (
              <form action={statusAction} className="admin-feature-status-form">
                <input type="hidden" name="kind" value={row.statusKind} />
                <input type="hidden" name="id" value={row.id} />
                <label className="field">
                  <span>Update status</span>
                  <select name="status" defaultValue={row.status}>
                    {row.statusOptions.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <button className="button button-secondary" type="submit">Update</button>
              </form>
            )}
          </article>
        ))}
      </section>
    </>
  );
}
