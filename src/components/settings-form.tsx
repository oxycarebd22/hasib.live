"use client"

import { useActionState } from "react";
import { updateSettingsAction } from "@/app/admin/(dashboard)/settings/actions";
import { ServerToast } from "@/components/server-toast";
import type { FormState } from "@/lib/form-state";

const initialState: FormState = {};

export function SettingsForm({ settings }: { settings: Record<string, string> }) {
  const [state, formAction, pending] = useActionState(updateSettingsAction, initialState);

  return (
    <form action={formAction} className="form">
      <ServerToast state={state} />
      {state.error ? <div className="alert alert-error">{state.error}</div> : null}

      <div className="grid two">
        <div className="field">
          <label htmlFor="siteTitle">Site title</label>
          <input
            id="siteTitle"
            name="siteTitle"
            required
            defaultValue={settings.siteTitle ?? "hasib.live"}
            maxLength={120}
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="siteTagline">Tagline</label>
          <input
            id="siteTagline"
            name="siteTagline"
            defaultValue={settings.siteTagline ?? ""}
            maxLength={160}
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="siteDescription">Description</label>
          <textarea
            id="siteDescription"
            name="siteDescription"
            defaultValue={settings.siteDescription ?? ""}
            maxLength={500}
            rows={3}
            className="input textarea"
          />
        </div>

        <div className="field">
          <label htmlFor="contactEmail">Contact email</label>
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            defaultValue={settings.contactEmail ?? ""}
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="logoUrl">Logo image URL</label>
          <input
            id="logoUrl"
            name="logoUrl"
            type="url"
            defaultValue={settings.logoUrl ?? ""}
            placeholder="/uploads/logo.png"
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="faviconUrl">Favicon image URL</label>
          <input
            id="faviconUrl"
            name="faviconUrl"
            type="url"
            defaultValue={settings.faviconUrl ?? "/favicon.svg"}
            placeholder="/favicon.svg"
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="ogImage">OG image URL</label>
          <input
            id="ogImage"
            name="ogImage"
            type="url"
            defaultValue={settings.ogImage ?? ""}
            placeholder="/uploads/og-image.jpg"
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="twitterCard">Twitter card type</label>
          <select
            id="twitterCard"
            name="twitterCard"
            defaultValue={settings.twitterCard === "summary" ? "summary" : "summary_large_image"}
            className="input"
          >
            <option value="summary">Summary</option>
            <option value="summary_large_image">Summary with large image</option>
          </select>
        </div>
      </div>

      <div className="field check">
        <input
          id="maintenanceMode"
          name="maintenanceMode"
          type="checkbox"
          defaultChecked={settings.maintenanceMode === "true"}
        />
        <label htmlFor="maintenanceMode">Maintenance mode</label>
        <span className="hint">When enabled, public routes return a maintenance notice.</span>
      </div>

      <div className="field check">
        <input
          id="rssFeed"
          name="rssFeed"
          type="checkbox"
          defaultChecked={settings.rssFeed === "true"}
        />
        <label htmlFor="rssFeed">RSS feed enabled</label>
        <span className="hint">When enabled, the /rss.xml feed is active.</span>
      </div>

      <div className="field">
        <label htmlFor="adminAllowedIPs">Admin IP allowlist</label>
        <textarea
          id="adminAllowedIPs"
          name="adminAllowedIPs"
          defaultValue={settings.adminAllowedIPs ?? ""}
          maxLength={500}
          rows={3}
          className="input textarea"
          placeholder="192.168.1.1, 10.0.0.5"
        />
        <span className="hint">
          Comma-separated list of IP addresses allowed to access the admin panel.
          Leave empty to allow all IPs. Your current IP will be shown in the
          settings page.
        </span>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
