import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const welcomePost = {
  slug: "welcome-to-hasib.live",
  title: "Welcome to hasib.live",
  excerpt:
    "The inaugural post on my personal website, outlining research, findings, and insights in cybersecurity.",
  content: `# Welcome to hasib.live

This is the inaugural post on my personal website. Here I'll be sharing my research, findings, and insights in the field of cybersecurity.

## About This Site

hasib.live is dedicated to exploring web application security, network penetration testing, and custom security tool development. I'll be posting regularly about:

- Vulnerability discoveries
- Security tool reviews
- Penetration testing techniques
- Industry trends and analysis

Stay tuned for more content!`,
  tags: ["welcome", "introduction"],
};

const projects = [
  {
    slug: "web-application-pentesting",
    title: "Web Application Penetration Testing",
    summary:
      "End-to-end assessment of web applications, from reconnaissance and mapping to exploitation and reporting.",
    description:
      "I test authenticated and unauthenticated surfaces, identify injection and authorization flaws, and document reproducible evidence with remediation guidance. The work covers manual testing plus targeted automation, with a focus on actionable findings for engineering teams.",
    tags: ["web security", "pentesting", "authentication"],
    link: "https://hasib.live",
    featured: true,
  },
  {
    slug: "network-security-assessment",
    title: "Network Security Assessment",
    summary:
      "Internal and external network scans, attack-path analysis, and hardening recommendations.",
    description:
      "Assessments combine service discovery, configuration review, and controlled exploitation to validate segmentation and exposure. Deliverables prioritize risk by business impact and include defensive guidance for infrastructure and identity teams.",
    tags: ["network", "assessment", "segmentation"],
    link: "",
    featured: true,
  },
  {
    slug: "custom-security-tooling",
    title: "Custom Security Tooling",
    summary:
      "Scripted helpers and utilities that automate repetitive security workflows.",
    description:
      "I build small, maintainable tools for parsing findings, validating inputs, and streamlining repetitive testing tasks. The emphasis is on clear input/output, safe defaults, and tooling that fits into existing pipelines.",
    tags: ["tools", "automation", "python"],
    link: "",
    featured: false,
  },
  {
    slug: "vulnerability-management",
    title: "Vulnerability Management",
    summary:
      "Triage, verification, and tracking of vulnerabilities from discovery to remediation.",
    description:
      "A practical workflow for deduplicating findings, validating exploitability, and coordinating remediation. Reports emphasize evidence, severity reasoning, and measurable progress over time.",
    tags: ["vulnerability", "triage", "reporting"],
    link: "",
    featured: false,
  },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@hasib.live").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "change-me-now";
  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  // Ensure default roles exist
  const defaultRoles = [
    { name: "super_admin", permissions: ["*"] },
    { name: "editor", permissions: ["posts:read", "posts:write", "posts:delete", "projects:read", "projects:write", "projects:delete", "messages:read"] },
    { name: "author", permissions: ["posts:read", "posts:write"] },
    { name: "viewer", permissions: ["posts:read", "projects:read", "analytics:read"] },
  ];

  for (const r of defaultRoles) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: { permissions: r.permissions },
      create: { name: r.name, permissions: r.permissions },
    });
  }

  // Assign admin to super_admin role
  const superAdminRole = await prisma.role.findUnique({ where: { name: "super_admin" } });
  if (superAdminRole) {
    await prisma.admin.update({
      where: { id: admin.id },
      data: { roleId: superAdminRole.id, isActive: true },
    });
  }

  await prisma.post.upsert({
    where: { slug: welcomePost.slug },
    update: welcomePost,
    create: { ...welcomePost, authorId: admin.id },
  });

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: { ...project, ownerId: admin.id },
    });
  }

  await prisma.notification.createMany({
    data: [
      {
        title: "Welcome to hasib.live",
        body: "Your admin account is ready. Start by creating your first post or project.",
        userId: admin.id,
        read: false,
      },
      {
        title: "New contact message",
        body: "A visitor has submitted a message through the contact form. Check your inbox.",
        userId: admin.id,
        read: false,
      },
      {
        title: "Scheduled maintenance",
        body: "The database will be undergoing maintenance on Sunday at 02:00 UTC.",
        userId: admin.id,
        read: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log(`Seeded admin ${email}, ${projects.length} projects, and notifications.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });