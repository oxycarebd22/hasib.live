import Link from "next/link";
import Image from "next/image";

const certificates = [
  { src: "/resources/certificates/advanced-cyber-security.jpg", title: "Advanced Cyber Security" },
  { src: "/resources/certificates/cissp.png", title: "CISSP" },
  { src: "/resources/certificates/cyber-security.png", title: "Cyber Security" },
  { src: "/resources/certificates/ethical-hacking.jpg", title: "Ethical Hacking" },
  { src: "/resources/certificates/kali-linux.png", title: "Kali Linux" },
  { src: "/resources/certificates/mobile-platform.png", title: "Mobile Platform" },
  { src: "/resources/certificates/network-security.jpg", title: "Network Security" },
];

const specialties = [
  "Web application penetration testing",
  "Network security assessment",
  "Vulnerability analysis",
  "Custom security tool development",
];

export default function AboutPage() {
  return (
    <>
      <section className="section">
        <div className="container about-grid">
          <div className="about-profile">
            <Image
              className="profile-photo"
              src="/resources/profile.jpeg"
              alt="Hasib Islam"
              width={280}
              height={280}
              priority
            />
            <h2>Hasib Islam</h2>
            <p className="muted">Cybersecurity researcher</p>
            <div className="hero-actions">
              <Link href="/contact" className="btn btn-primary">
                Contact
              </Link>
              <a
                href="/resources/hasib-islam-profile.pdf"
                className="btn btn-ghost"
                download
              >
                Download profile
              </a>
            </div>
          </div>

          <div>
            <p className="eyebrow">About</p>
            <h1>Security is a discipline, not a checkbox.</h1>
            <p className="lead">
              I explore attack vectors, discover vulnerabilities, and build tools that improve
              security posture. My work combines manual research with repeatable automation and
              clear communication with the people who have to fix what I find.
            </p>

            <h2>Specialties</h2>
            <ul className="specialty-list">
              {specialties.map((specialty) => (
                <li key={specialty}>{specialty}</li>
              ))}
            </ul>

            <h2>How I work</h2>
            <ol className="numbered-list">
              <li>
                <strong>Understand the context:</strong> scope, constraints, data, and business
                impact.
              </li>
              <li>
                <strong>Test and verify:</strong> reproduce findings, minimize noise, and document
                evidence.
              </li>
              <li>
                <strong>Communicate:</strong> explain risk and remediation in terms decision makers
                can act on.
              </li>
              <li>
                <strong>Improve:</strong> turn findings into durable process and tooling changes.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Credentials</p>
              <h2>Certificates and training</h2>
            </div>
          </div>
          <div className="grid four">
            {certificates.map((certificate) => (
              <figure key={certificate.src} className="card certificate-card">
                <Image
                  src={certificate.src}
                  alt={`${certificate.title} certificate`}
                  width={480}
                  height={320}
                  loading="lazy"
                />
                <figcaption>{certificate.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
