import bcrypt from 'bcryptjs';

const now = new Date().toISOString();

export const db = {
  users: [
    {
      id: 'u_super_1',
      email: 'admin@agentur.local',
      passwordHash: bcrypt.hashSync('Admin123!', 10),
      role: 'SUPER_ADMIN',
      tenantId: 't_agency_1',
      createdAt: now,
    },
    {
      id: 'u_customer_1',
      email: 'kunde@beispiel.de',
      passwordHash: bcrypt.hashSync('Kunde123!', 10),
      role: 'KUNDE',
      tenantId: 't_customer_1',
      createdAt: now,
    },
  ],
  tenants: [
    { id: 't_agency_1', name: 'Meine Agentur', plan: 'PREMIUM' },
    { id: 't_customer_1', name: 'Kunde Beispiel GmbH', plan: 'PRO' },
  ],
  projects: [
    {
      id: 'p_1',
      tenantId: 't_customer_1',
      name: 'Firmenwebsite',
      status: 'LIVE',
      updatedAt: now,
      seoScore: 78,
      perfScore: 74,
    },
  ],
  pages: [
    {
      id: 'pg_1',
      projectId: 'p_1',
      tenantId: 't_customer_1',
      slug: '/',
      title: 'Startseite',
      publishedContent: {
        heroTitle: 'Willkommen bei der Beispiel GmbH',
        heroText: 'Wir bieten hochwertige Dienstleistungen in Berlin.',
        ctaText: 'Jetzt Kontakt aufnehmen'
      },
      draftContent: null,
      version: 1,
      lastEditedAt: now,
    },
  ],
  auditLogs: [],
};

export function appendAuditLog(entry) {
  db.auditLogs.push({
    id: `log_${db.auditLogs.length + 1}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
}
