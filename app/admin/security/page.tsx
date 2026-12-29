import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTOTPSecret, generateTOTPURI } from "@/lib/totp";
import { Enable2FAForm } from "@/components/enable-2fa-form";
import { Disable2FAForm } from "@/components/disable-2fa-form";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  const session = await requireAdmin();
  const admin = await prisma.admin.findUnique({
    where: { id: session.id },
    select: { totpEnabled: true, totpSecret: true },
  });

  const totpEnabled = admin?.totpEnabled ?? false;
  const secret = totpEnabled ? null : generateTOTPSecret();
  const totpUri = secret ? generateTOTPURI(secret, session.email) : null;

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Security</p>
          <h1>Two-Factor Authentication</h1>
          <p className="muted">
            {totpEnabled
              ? "2FA is currently enabled on your account."
              : "Add an extra layer of security to your account."}
          </p>
        </div>
      </div>

      {totpEnabled ? (
        <div className="card form-card">
          <h2>2FA Enabled</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Your account is protected with two-factor authentication. To disable
            it, enter your current password and a valid TOTP code below.
          </p>
          <Disable2FAForm />
        </div>
      ) : (
        <div className="card form-card">
          <h2>Enable 2FA</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Scan the QR code below with your authenticator app (Google
            Authenticator, Authy, 1Password, etc.), then enter the 6-digit code
            to confirm.
          </p>
          <Enable2FAForm secret={secret!} totpUri={totpUri!} />
        </div>
      )}
    </div>
  );
}
