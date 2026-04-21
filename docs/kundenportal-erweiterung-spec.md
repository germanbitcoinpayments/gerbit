# Technische Spezifikation: Erweiterung Kundenportal zu einem Website Operating System

## 1. Produktverständnis
Dein bestehendes Kundenportal wird nicht ersetzt, sondern um modulare Capabilities erweitert: **CMS + AI Builder + Analytics + SEO + Performance + Accessibility + Admin Ops**. Ziel ist ein integriertes, mehrmandantenfähiges Agenturprodukt, das sowohl Self-Service für Kunden als auch Governance für dich als Betreiber erlaubt.

**Leitprinzipien**
- Tenant-first Architektur (jede Abfrage tenant-sicher)
- Draft/Preview/Publish Workflow statt direkter Live-Manipulation
- Explainable AI (Vorschläge nachvollziehbar, versionierbar, reversibel)
- API-first + Event-driven Erweiterbarkeit
- DSGVO-by-design + Security-by-default

---

## 2. Zielbild der Plattform
Ein **Website Operating System** mit 4 Ebenen:
1. **Experience Layer**: Kunden-Dashboard, Seiteneditor, Berichte, Empfehlungen
2. **Platform Layer**: Auth, Rollen, Tenant-Isolation, Workflow-Engine, Audit Log
3. **Intelligence Layer**: KI-Briefing, Content-Generierung, Optimierungsempfehlungen
4. **Data Layer**: Projekte, Seitenversionen, Medien, Analytics-Metriken, SEO/A11y/Perf-Befunde

Betriebsziel: Ein Agentur-Portal, das pro Kunde/Projekt in Minuten onboarding-fähig ist und später white-label/multibrand skaliert.

---

## 3. Hauptfunktionen
- Sicheres Login, Einladungs-Onboarding, Passwort-Reset, optional 2FA
- Tenant-Dashboard mit Projektstatus (Live/Entwurf/SEO/Performance/Analytics)
- Visueller & formularbasierter Seiteneditor
- Medienverwaltung (S3), Versionierung, Preview, Publish
- Optionaler Freigabeprozess (4-Augen)
- AI-Website/Seiten-Generator aus Prompt + AI-Briefing-Assistent
- Analytics Cockpit (GA4, GSC, internes Event Tracking)
- SEO-Audits + Meta-Management + strukturierte Daten
- Core-Web-Vitals Monitoring + konkrete Maßnahmen
- Accessibility Checks (WCAG 2.2 AA)
- Betreiber-Admin (Kunden, Projekte, Templates, Pakete, Aktivitätslog)

---

## 4. Rollen- und Rechtekonzept

| Rolle | Scope | Kernrechte |
|---|---|---|
| Super Admin | Plattformweit | Tenant anlegen, Rollen vergeben, Billing/Feature Flags, globale Templates |
| Agentur Admin | Eigene Agentur/Tenants | Kunden+Projekte verwalten, Freigaben, Support-Notizen, Paketverwaltung |
| Mitarbeiter/Editor | Zugeordnete Projekte | Inhalte bearbeiten, Entwürfe erstellen, Vorschau, eingeschränkte Publikation |
| Kunde | Eigene Projekte | Inhalte bearbeiten (nach Policy), Analytics/SEO/Perf einsehen, KI nutzen |

**Policy-Modell (empfohlen):** RBAC + ABAC.
- RBAC für Grundrechte pro Rolle
- ABAC für Kontextregeln: `tenant_id`, `project_id`, `environment`, `feature_flag`

Beispielregel:
- `can_publish = role in [AgenturAdmin, SuperAdmin] || (role=Kunde && project.policy.customer_can_publish=true)`

---

## 5. Mandantenfähigkeit / Multi-Tenant-Konzept

**Empfehlung:** Shared Database, Shared Schema, harte logische Trennung über `tenant_id` + PostgreSQL Row Level Security (RLS).

**Warum?**
- Kosteneffizient, schnell startbar
- Gut skalierbar bis hoher Mid-Market Bereich
- Datenisolation per DB-Policy erzwingbar

**Technikdetails**
- Jede zentrale Tabelle enthält `tenant_id` (NOT NULL)
- Jede Anfrage setzt DB-Session Context: `SET app.tenant_id = '...'`
- RLS-Policies prüfen tenant match
- Objektstorage: Pfadpräfix `tenant/{tenantId}/project/{projectId}/...`
- Caching keys tenant-scoped

---

## 6. Empfohlene Systemarchitektur

**Modularer Monolith (Start) mit klaren Bounded Contexts**, später selektive Auskopplung in Services.

Module:
- `identity` (Auth, Session, MFA)
- `tenancy` (Tenant, Membership, Policy)
- `projects` (Website-Projekte, Domains, Status)
- `cms` (Seiten, Komponenten, Draft/Publish, Versionen)
- `media` (Upload, Transform, Asset-Metadaten)
- `ai` (Briefing, Generierung, Optimierung)
- `analytics` (Ingestion, Aggregation, Connectors)
- `seo` (Checks, Empfehlungen, Meta)
- `performance` (CWV, Lighthouse snapshots)
- `a11y` (Audit-Ergebnisse)
- `admin` (Templates, Flags, Pläne, Support)
- `audit` (immutable activity trails)

**Runtime**
- Next.js App (BFF + UI) + Worker (Jobs/Audits/AI Tasks)
- Redis für Queue/Caching/Rate limiting
- Postgres als Source of Truth
- S3-kompatibler Storage + CDN

---

## 7. Empfohlener Tech-Stack mit Begründung

- **Frontend + BFF:** Next.js 15 (App Router, Server Actions, RSC) + TypeScript  
  -> Schnelle UX, SEO-freundlich, SSR/ISR, guter DX.
- **UI:** Tailwind + shadcn/ui + Radix primitives  
  -> Schnelle, barrierearme SaaS UI.
- **Backend:** Node.js (NestJS oder Next API + modulare Services)  
  -> Einheitlicher TS-Stack, hohe Produktivität.
- **DB:** PostgreSQL 16  
  -> RLS, JSONB, starke Konsistenz, Reporting-fähig.
- **ORM:** Prisma + Zod  
  -> Typensicherheit, Migrationen, schnelle Iteration.
- **Auth:** Auth.js (oder Better Auth) + optional OIDC/SAML später  
  -> Sicheres Session Handling, MFA erweiterbar.
- **Storage:** S3/R2 + Image Transform (imgproxy/Cloudflare Images)
- **Queue/Jobs:** BullMQ + Redis
- **Charts:** Apache ECharts/Recharts
- **Observability:** OpenTelemetry + Sentry + structured logs
- **Deploy:**
  - Web: Vercel oder Cloud Run
  - Worker: Cloud Run/Render/Fly
  - DB: Managed Postgres (Neon/Supabase/RDS)

---

## 8. Datenbankmodell / Tabellen / Relationen

### Kernentitäten (vereinfacht)
- `tenants(id, name, slug, plan, locale_default, created_at)`
- `users(id, email, password_hash, is_active, mfa_enabled, created_at)`
- `memberships(id, tenant_id, user_id, role, status)`
- `projects(id, tenant_id, name, domain, status, template_id, created_by)`
- `project_users(project_id, user_id, role_override)`
- `pages(id, tenant_id, project_id, parent_id, slug, page_type, is_home, status)`
- `page_versions(id, tenant_id, page_id, version_no, schema_json, seo_json, created_by, created_at)`
- `publishes(id, tenant_id, project_id, from_version, to_version, approved_by, published_at)`
- `media_assets(id, tenant_id, project_id, storage_key, mime, width, height, alt_text, uploaded_by)`
- `analytics_events(id, tenant_id, project_id, session_id, event_name, event_ts, payload_json)`
- `analytics_daily(id, tenant_id, project_id, date, visitors, pageviews, conversions, leads)`
- `seo_audits(id, tenant_id, project_id, page_id, score, issues_json, created_at)`
- `perf_audits(id, tenant_id, project_id, page_id, lcp_ms, cls, inp_ms, score, suggestions_json)`
- `a11y_audits(id, tenant_id, project_id, page_id, score, violations_json)`
- `ai_generations(id, tenant_id, project_id, type, input_json, output_json, model, status, created_by)`
- `approval_requests(id, tenant_id, project_id, entity_type, entity_id, status, requested_by, reviewed_by)`
- `audit_logs(id, tenant_id, user_id, action, entity_type, entity_id, metadata_json, ip, user_agent, created_at)`
- `feature_flags(id, tenant_id, key, enabled, config_json)`

**Wichtige Indizes**
- `(tenant_id, project_id)` auf fast allen Fachtabellen
- `pages(tenant_id, project_id, slug)` unique
- `analytics_events(tenant_id, project_id, event_ts desc)`

---

## 9. API-Design / Endpunkte

**Versionierung:** `/api/v1`  
**Auth:** Cookie session + CSRF token (Browser), PAT/JWT (Service).

### Identity
- `POST /auth/invite`
- `POST /auth/accept-invite`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/mfa/setup` (Phase 2)

### Projects & Dashboard
- `GET /projects`
- `POST /projects`
- `GET /projects/:id/dashboard-summary`

### CMS
- `GET /projects/:id/pages`
- `POST /projects/:id/pages`
- `GET /pages/:id`
- `PATCH /pages/:id`
- `POST /pages/:id/versions` (Draft Save)
- `POST /pages/:id/preview-token`
- `POST /projects/:id/publish`
- `POST /projects/:id/approval-requests`

### AI
- `POST /ai/briefings/generate`
- `POST /ai/sites/generate`
- `POST /ai/pages/generate`
- `POST /ai/optimize`
- `POST /ai/suggestions/:id/apply`

### Analytics/SEO/Perf/A11y
- `GET /projects/:id/analytics?range=30d`
- `GET /projects/:id/seo/audits`
- `POST /projects/:id/seo/run-audit`
- `GET /projects/:id/performance`
- `POST /projects/:id/performance/run-audit`
- `GET /projects/:id/accessibility`

### Admin
- `GET /admin/tenants`
- `POST /admin/tenants/:id/users`
- `PATCH /admin/feature-flags`
- `GET /admin/audit-logs`

---

## 10. Frontend-Seiten / Views / Komponenten

### Routenstruktur (Next.js)
- `/portal` (Kunden-Home)
- `/portal/projekte`
- `/portal/projekte/[projectId]` (Übersicht)
- `/portal/projekte/[projectId]/seiten`
- `/portal/projekte/[projectId]/editor/[pageId]`
- `/portal/projekte/[projectId]/analytics`
- `/portal/projekte/[projectId]/seo`
- `/portal/projekte/[projectId]/performance`
- `/portal/projekte/[projectId]/accessibility`
- `/portal/projekte/[projectId]/medien`
- `/portal/projekte/[projectId]/ai-builder`
- `/admin/*`

### Kernkomponenten
- `ProjectStatusCard`
- `KpiTiles`
- `VersionTimeline`
- `SeoIssueTable`
- `PerfVitalsPanel`
- `A11yViolationsList`
- `AiBriefingWizard`
- `AiSuggestionDrawer`
- `ApprovalQueue`

---

## 11. CMS- und Editor-Konzept

**Hybrid-Editor**
- Block-basiert (Sections) + Form-basierter Properties-Panel
- Content als versioniertes JSON-Schema
- Live-Preview via server-rendered preview URL mit Token

**Content-Model**
- `PageSchema = { sections: Section[], themeOverrides, seo }`
- Sektionen: Hero, Features, CTA, Pricing, Team, FAQ, Contact, Gallery

**Workflow**
1. Bearbeitung erzeugt Draft-Version
2. Draft wird validiert (Schema, Links, SEO Minimum)
3. Optional Approval
4. Publish erstellt immutable Release-Eintrag
5. Rollback auf frühere Version möglich

---

## 12. KI-Website-Builder-Konzept

### Pipeline
1. **Briefing Wizard** sammelt strukturierte Inputs (Branche, Zielgruppe, Region, Tonalität)
2. **Prompt Orchestrator** erzeugt systematische Subprompts
3. **Generator** erzeugt:
   - Sitemap
   - Seitenblöcke
   - SEO-Metadaten
   - FAQ + CTA Vorschläge
4. **Validator** prüft Länge, Duplikate, Claims, PII
5. **Draft Writer** speichert als editierbare Entwurfsversion

### Branchen-Templates (Startpaket)
- Handwerker, Ärzte/Praxen, Friseur/Kosmetik, Restaurants, Coaches/Berater, Immobilien, E-Commerce LP

### Guardrails
- Keine direkte Autopublish-Freigabe
- Quellen-/Claim-Hinweise bei sensiblen Branchen
- Token-/Kostenlimits pro Plan

---

## 13. Analytics-Konzept

**Datenquellen**
- GA4 Data API (aggregierte KPIs)
- Google Search Console API
- Eigenes Event Tracking (z. B. Formularsubmit, CTA click)

**Modell**
- Rohdaten in `analytics_events`
- Tagesaggregation in `analytics_daily`
- Empfehlungsschicht: Regeln + KI-Erklärungen (z. B. „Traffic steigt, Conversion sinkt“)

**Consent**
- Tracking nur bei Consent
- Consent-State je Session im Eventpayload

---

## 14. SEO-Konzept

Funktionen je Seite:
- Meta Title/Description, Slug, Canonical, OG, Schema JSON-LD
- Sitemap/robots Verwaltung je Projekt

Automatisierte Checks:
- fehlende/mehrfache H1
- Title/Description-Länge + Duplikate
- Alt-Text-Lücken
- interne Linktiefe
- Keyword-Abdeckung (n-gram/semantic)

Technische SEO:
- SSR/SSG priorisieren
- strukturierte Daten serverseitig
- saubere hreflang-Strategie (Phase 2)

---

## 15. Performance-Konzept

**Messung**
- CrUX/Lighthouse + RUM Events
- Fokusmetriken: LCP, CLS, INP

**Scoremodell (0-100)**
- 40% CWV
- 25% JS/CSS Budget
- 20% Image/Font Optimierung
- 15% Caching/CDN

**Automatische Empfehlungen**
- Image resizing + next-gen format
- Lazy loading below fold
- critical CSS + script deferral
- self-hosted fonts + preload

---

## 16. Accessibility-Konzept

WCAG 2.2 AA Prüfung in CI + Laufzeit-Audits:
- Kontrastprüfung
- Fokusreihenfolge + sichtbare Fokuszustände
- Formularlabels / ARIA
- Heading-Hierarchie
- Alt-Texte
- Keyboard only Navigation

Darstellung im Portal:
- Schweregrad (kritisch/hoch/mittel)
- Betroffene URL + DOM-Hinweis
- Fix-Vorschlag in Klartext

---

## 17. Datenschutz- und Sicherheitskonzept

**Security Controls**
- Argon2id Passwort-Hashes
- HttpOnly+Secure+SameSite Cookies
- CSRF Token bei state-changing requests
- Input Validation (Zod) + Output Encoding
- CSP, X-Frame-Options, Referrer-Policy
- Upload Scanning, MIME Validation, Signed URLs
- Rate Limits pro IP + User + Tenant
- Audit Logs unveränderbar (WORM-ähnlich)

**DSGVO**
- AVV-fähige Subprozessorliste
- Datenminimierung, Löschkonzept, Exportrechte
- Consent Mode kompatible Trackingsteuerung
- EU-Hosting Option für sensible Kunden

**Backup/Restore**
- tägliche PITR-fähige DB Backups
- Objektstorage Versioning
- Restore-Runbook + quartalsweise Restore-Test

---

## 18. Adminbereich-Konzept

Module:
- Kunden-/Tenantverwaltung
- Projekt-/Domainmanagement
- Nutzer & Rollen
- Template-Katalog
- Feature Flags / Pakete (Basic/Pro/Premium)
- Aktivitätsfeed + Support-Notizen
- Freigabe-Queue
- White-Label Settings (Logo, Farben, Mail-Absender, eigene Domain)

Monetarisierungsvorbereitung:
- Metering: Anzahl Seiten, AI Tokens, Audits/Monat, Nutzerplätze
- Entitlement Service pro Plan

---

## 19. MVP-Umfang (empfohlen)

**MVP Pflicht (Phase 1, 8-12 Wochen)**
1. Auth + Rollen + Tenant-Isolation
2. Projektliste + Dashboard-Summary
3. CMS mit Draft/Preview/Publish + Medienupload
4. Basis-SEO Felder + grundlegende Checks
5. Analytics Basis (GA4 + eigene Conversion Events)
6. Audit Log + Security Baseline
7. Adminbereich (Kunden/Projekte/Nutzer)

---

## 20. Erweiterungen für Version 2

- Freigabeworkflow granular
- AI Briefing + Seiten-Generator
- Performance-/A11y-Audits mit Handlungsempfehlungen
- Template Marketplace
- White-Label Self-Service
- Billing Integration (Stripe)

**Version 3**
- Mehrsprachigkeit mit Übersetzungsworkflow
- AB-Testing + Conversion Experimente
- SAML/SSO, SCIM
- Agentic Optimierungsautomationen

---

## 21. Schritt-für-Schritt-Umsetzungsplan

1. **Foundations (W1-2)**: Tenant-Modell, Auth, RBAC/ABAC, RLS
2. **CMS Core (W3-5)**: Seitenmodell, Editor, Versionen, Preview, Publish
3. **Admin Core (W6)**: Kunden/Projekte/Nutzerverwaltung
4. **Analytics/SEO Basis (W7-8)**: KPI Views, SEO Felder, Checks
5. **Security Hardening (W9)**: Rate limit, CSP, upload security, audits
6. **AI Beta (W10-12)**: Briefing wizard + Seitenentwurf (opt-in)
7. **Pilot & Feedback (W13-14)**: 3-5 Bestandskunden

---

## 22. Beispielcode für zentrale Kernmodule

### a) Prisma (Ausschnitt)
```prisma
model Project {
  id         String   @id @default(cuid())
  tenantId   String
  name       String
  status     ProjectStatus @default(DRAFT)
  createdAt  DateTime @default(now())
  tenant     Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  pages      Page[]

  @@index([tenantId])
}

model Page {
  id         String   @id @default(cuid())
  tenantId   String
  projectId  String
  slug       String
  status     PageStatus @default(DRAFT)
  project    Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  versions   PageVersion[]

  @@unique([tenantId, projectId, slug])
  @@index([tenantId, projectId])
}
```

### b) Tenant Guard (Next.js Route Handler)
```ts
import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth';

export async function withTenant(req: NextRequest, fn: (ctx: {tenantId: string; userId: string}) => Promise<Response>) {
  const session = await getSession(req);
  if (!session?.user) return new Response('Unauthorized', { status: 401 });

  const tenantId = req.headers.get('x-tenant-id');
  if (!tenantId || !session.memberships.includes(tenantId)) {
    return new Response('Forbidden', { status: 403 });
  }

  return fn({ tenantId, userId: session.user.id });
}
```

### c) Draft speichern + Versionierung
```ts
export async function saveDraft(pageId: string, tenantId: string, schema: unknown, userId: string) {
  // 1) schema validate
  // 2) optimistic lock check
  // 3) nächste Version berechnen (Prisma kann in create kein atomic increment auf Fremdzeile)
  const latest = await prisma.pageVersion.findFirst({
    where: { pageId, tenantId },
    orderBy: { versionNo: 'desc' },
    select: { versionNo: true },
  });

  const nextVersion = (latest?.versionNo ?? 0) + 1;

  return prisma.pageVersion.create({
    data: {
      pageId,
      tenantId,
      schemaJson: schema as object,
      createdBy: userId,
      versionNo: nextVersion,
    },
  });
}
```

### d) AI-Briefing DTO (Zod)
```ts
import { z } from 'zod';

export const AiBriefingSchema = z.object({
  industry: z.string().min(2),
  targetAudience: z.string().min(5),
  region: z.string().min(2),
  services: z.array(z.string()).min(1),
  tone: z.enum(['sachlich', 'premium', 'modern', 'vertrauensvoll']),
  pageGoals: z.array(z.string()).min(1),
  desiredPages: z.array(z.string()).min(1),
});
```

---

## 23. Risiken / technische Herausforderungen / Empfehlungen

### Risiken
- Tenant-Leaks durch fehlerhafte Abfragen
- AI-Halluzinationen/inhaltliche Falschbehauptungen
- Komplexität im Editor bei zu viel Freiheit
- API-Quotas (GA4/GSC) und inkonsistente Datenschemata
- Performance-Audits kostenintensiv bei hoher Mandantenzahl

### Gegenmaßnahmen
- RLS + zentrale Data Access Layer + Security Tests
- Human-in-the-loop: AI nur als Draft
- Striktes Blockschema statt freies HTML
- Caching/Aggregationen/Job Scheduling
- Feature Flags + stufenweise Rollouts

### Klare Prioritätsempfehlung
1. **Pflicht sofort:** Auth/Tenant-Sicherheit, CMS-Drafts, Publishing, Dashboard, Basis-Analytics, Admin
2. **Phase 2:** AI Builder, SEO/Performance/A11y Audits, Freigabe-Workflows
3. **Phase 3:** White-Label Self-Service, Billing/Metering, AB-Testing, Enterprise SSO

### Größter Kundennutzen zuerst
- **#1 Selbständiges Content Editing mit sicherem Publish-Workflow**
- **#2 Verständliches Dashboard mit Empfehlungen statt Rohzahlen**
- **#3 AI-gestützte Seitenerstellung als Zeitersparnis für neue Inhalte**

---

## 24. Konkrete Verbesserungen gegenüber v1 (Review-Umsetzung)

### A) Integrationsstrategie für dein bestehendes Portal (kein Greenfield-Zwang)
Statt Big-Bang-Rewrite wird eine **Strangler-Fig Migration** empfohlen:
1. Bestehendes Login/Portal bleibt zunächst aktiv.
2. Neue Module werden unter `/portal/v2/*` eingeführt.
3. Gemeinsame Session/Identity-Schicht (SSO-intern) herstellen.
4. Altes CMS stufenweise auf neues Versioning-Modell migrieren.
5. Projektweise Umschaltung mit Feature Flag `new_editor_enabled`.

**Migration Contracts**
- `legacy_project_id` Feld in `projects`
- Mapping-Tabelle `legacy_slug_mappings`
- Redirect-Management für bestehende URLs

### B) Plan-/Paketlogik als klare Entitlements
Entitlements statt „nur Rollen“:
- `max_projects`
- `max_pages_per_project`
- `ai_tokens_per_month`
- `audit_runs_per_month`
- `team_members_included`
- `approval_workflow_enabled`

Durchsetzung in einer zentralen Policy-Funktion (Server-side), nicht im Frontend.

### C) Akzeptanzkriterien pro Modul (DoD)
Beispiel CMS Publish:
- Publish ohne Freigabe muss `403` liefern, wenn Policy es erfordert.
- Jede Veröffentlichung erzeugt `publishes` + `audit_logs` Eintrag.
- Rollback auf eine alte Version < 2 Minuten durchführbar.

Beispiel Tenant-Sicherheit:
- Jeder API-Request ohne tenant membership => `403`.
- Cross-tenant Abfragen liefern auch bei manipulierten IDs nie Daten.
- Automatisierte Security-Tests im CI für 10 kritische Endpunkte.

### D) SLO/SLI für produktionsreifen Betrieb
- **API Availability:** 99.9%/Monat
- **P95 API Latency:** < 350ms (read), < 700ms (write)
- **Editor Save Draft:** P95 < 1.2s
- **Preview Generation:** P95 < 2.5s
- **Audit-Job Durchlaufzeit:** < 15 min je Projekt

### E) Eventing & Auditing konkretisieren
Domain Events (Outbox Pattern):
- `page.draft_saved`
- `page.published`
- `seo.audit_completed`
- `perf.audit_completed`
- `ai.suggestion_applied`

Nutzen:
- saubere Entkopplung für Analytics, Notifications, Billing, Automationen.

### F) KI-Qualitätssicherung für Agentur-Realität
- Prompt-Template-Versionierung (`prompt_version`)
- Branchen-Guardrails (z. B. Heilversprechen bei Medizin strikt blocken)
- Pflicht-Review bei „High-Risk Content“
- Red-Flag Klassifikation: rechtlich, regulatorisch, reputationskritisch

### G) Analytics für Nicht-Techniker verbessern
Zusätzlich zu KPIs:
- „Was hat sich verändert?“ Karte (WoW/MoM Delta)
- „Nächste beste Aktion“ pro Projekt
- Confidence-Level pro Empfehlung (hoch/mittel/niedrig)
- Data Freshness Anzeige (Zeitstempel der letzten Synchronisierung)

### H) Operative Empfehlungen für Phase 1
1. **Sofort**: Tenant Security + Audit Log + CMS Versioning.
2. **Direkt danach**: Analytics Basis + SEO Mindestchecks.
3. **Dann**: AI als optionales Beta-Modul (mit klaren Limits).
4. **Später**: Advanced A11y/Perf Audits, White-Label Self-Service.
