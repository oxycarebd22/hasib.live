import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Contact messages</h1>
          <p className="muted">
            {messages.length} message{messages.length === 1 ? "" : "s"} stored from the public form.
          </p>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="card empty">
          <p>No contact messages yet.</p>
        </div>
      ) : (
        <div className="stack">
          {messages.map((message) => (
            <article key={message.id} className="card message-card">
              <div className="meta-row">
                <strong>{message.name}</strong>
                <span>{message.email}</span>
                <span>{message.createdAt.toLocaleString()}</span>
              </div>
              <div className="post-content content">{message.message}</div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}