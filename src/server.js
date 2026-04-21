import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { appendAuditLog, db } from './data.js';
import { login, logout, requireAuth, requireRole, requireTenantAccess } from './auth.js';

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 60 * 1000, limit: 100 }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'E-Mail und Passwort sind erforderlich.' });
  }

  const result = login(email, password);
  if (!result) {
    return res.status(401).json({ error: 'Ungültige Login-Daten.' });
  }

  res.cookie('portal_session', result.token, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 8,
  });

  appendAuditLog({ userId: result.user.id, tenantId: result.user.tenantId, action: 'LOGIN' });

  return res.json({
    id: result.user.id,
    email: result.user.email,
    role: result.user.role,
    tenantId: result.user.tenantId,
  });
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  const token = req.cookies.portal_session;
  logout(token);
  res.clearCookie('portal_session');
  appendAuditLog({ userId: req.session.userId, tenantId: req.session.tenantId, action: 'LOGOUT' });
  return res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => {
  const user = db.users.find((u) => u.id === req.session.userId);
  return res.json({ id: user.id, email: user.email, role: user.role, tenantId: user.tenantId });
});

app.get('/api/projects', requireAuth, (req, res) => {
  const projects = db.projects.filter((p) => requireTenantAccess(p.tenantId, req.session));
  return res.json(projects);
});

app.get('/api/projects/:projectId/pages', requireAuth, (req, res) => {
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Projekt nicht gefunden.' });
  if (!requireTenantAccess(project.tenantId, req.session)) return res.status(403).json({ error: 'Forbidden' });

  const pages = db.pages.filter((p) => p.projectId === project.id);
  return res.json(pages);
});

app.post('/api/pages/:pageId/draft', requireAuth, (req, res) => {
  const page = db.pages.find((p) => p.id === req.params.pageId);
  if (!page) return res.status(404).json({ error: 'Seite nicht gefunden.' });
  if (!requireTenantAccess(page.tenantId, req.session)) return res.status(403).json({ error: 'Forbidden' });

  page.draftContent = req.body;
  page.lastEditedAt = new Date().toISOString();

  appendAuditLog({
    userId: req.session.userId,
    tenantId: req.session.tenantId,
    action: 'SAVE_DRAFT',
    entityId: page.id,
  });

  return res.json({ ok: true, page });
});

app.post('/api/pages/:pageId/publish', requireAuth, (req, res) => {
  const page = db.pages.find((p) => p.id === req.params.pageId);
  if (!page) return res.status(404).json({ error: 'Seite nicht gefunden.' });
  if (!requireTenantAccess(page.tenantId, req.session)) return res.status(403).json({ error: 'Forbidden' });

  if (!page.draftContent) {
    return res.status(400).json({ error: 'Kein Entwurf vorhanden.' });
  }

  page.publishedContent = page.draftContent;
  page.draftContent = null;
  page.version += 1;
  page.lastEditedAt = new Date().toISOString();

  appendAuditLog({
    userId: req.session.userId,
    tenantId: req.session.tenantId,
    action: 'PUBLISH_PAGE',
    entityId: page.id,
  });

  return res.json({ ok: true, page });
});

app.post('/api/ai/generate-page', requireAuth, (req, res) => {
  const { prompt } = req.body;
  if (!prompt || prompt.length < 10) {
    return res.status(400).json({ error: 'Bitte ein aussagekräftiges Briefing eingeben.' });
  }

  const generated = {
    heroTitle: 'KI-Entwurf: Moderne Unternehmensseite',
    heroText: `Auf Basis deines Briefings: "${prompt.slice(0, 140)}..."`,
    ctaText: 'Unverbindliches Erstgespräch buchen',
    seoTitle: 'Professionelle Website für lokale Sichtbarkeit',
    metaDescription: 'Schneller KI-Entwurf mit Fokus auf Conversion und SEO.',
  };

  appendAuditLog({
    userId: req.session.userId,
    tenantId: req.session.tenantId,
    action: 'AI_GENERATE_PAGE',
  });

  return res.json(generated);
});

app.get('/api/analytics/summary/:projectId', requireAuth, (req, res) => {
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Projekt nicht gefunden.' });
  if (!requireTenantAccess(project.tenantId, req.session)) return res.status(403).json({ error: 'Forbidden' });

  return res.json({
    visitors30d: 3120,
    pageViews30d: 8940,
    leads30d: 47,
    conversionRate: 1.5,
    topPages: [
      { slug: '/', views: 5020 },
      { slug: '/leistungen', views: 2010 },
      { slug: '/kontakt', views: 1210 },
    ],
  });
});

app.get('/api/admin/audit-logs', requireAuth, requireRole('SUPER_ADMIN'), (req, res) => {
  return res.json(db.auditLogs.slice(-100).reverse());
});

app.get('*', (req, res) => {
  return res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Kundenportal MVP läuft auf http://localhost:${PORT}`);
});
