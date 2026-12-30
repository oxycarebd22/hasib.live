import { requirePermission } from "@/lib/auth";
import { getAllSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requirePermission("settings:read");
  const settings = await getAllSettings();

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Settings</p>
          <h1>Site Configuration</h1>
          <p className="muted">
            Configure site metadata, contact details, and feature flags.
          </p>
        </div>
      </div>

      <div className="grid two">
        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Site Settings</h2>
            </div>
          </div>
          <SettingsForm settings={settings} />
        </section>

        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Current Values</h2>
            </div>
          </div>
          <ul className="plain-list">
            {Object.entries(settings).map(([key, value]) => (
          <li key={key}>
            <span className="muted">{key}</span>
            <span className="muted">{value}</span>
          </li>
            ))}
            {Object.keys(settings).length === 0 && (
              <p className="muted">No settings configured yet.</p>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
