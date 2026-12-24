import { ContactForm } from "@/components/contact-form";

export default function ContactPage() {
  return (
    <section className="section">
      <div className="container contact-grid">
        <div>
          <p className="eyebrow">Contact</p>
          <h1>Let&apos;s talk about your security needs</h1>
          <p className="lead">
            Share the context, scope, and timeline. I use these details to determine whether and
            how I can help.
          </p>

          <div className="info-list">
            <div>
              <strong>Email</strong>
              <p>
                <a href="mailto:hasib@example.com">hasib@example.com</a>
              </p>
            </div>
            <div>
              <strong>Response time</strong>
              <p>Usually within two business days.</p>
            </div>
            <div>
              <strong>Privacy</strong>
              <p>
                Messages are stored privately and reviewed only by the site administrator.
              </p>
            </div>
          </div>
        </div>

        <div className="card form-card">
          <h2>Send a message</h2>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}