// Private Client Inquiry — server-side handler (Netlify Function).
// Validates the submission, applies spam protection and rate limiting,
// computes the internal lead score, then stores the record in Netlify Forms
// ("private-inquiry"), which also sends the administrator email notification.
// Scores and classifications never leave the server.

// ---------------------------------------------------------------------------
// 1. Configuration — edit here to tune scoring (weights must total 100).
// ---------------------------------------------------------------------------
export const WEIGHTS = { budget: 40, timeline: 25, clarity: 20, fit: 15 };

export const THRESHOLDS = { priority: 70, qualified: 50 }; // score >= threshold
// Priority also needs a near-term timeline, and — for services where
// "priorityNeedsBudget" is true — a disclosed budget aligned at 60%+.

// Budget alignment per service (0–1). "Undisclosed" options score neutrally
// (0.5) so a client is never disqualified for not sharing a budget.
export const SERVICES = {
  management: {"label": "Management Consultancy", "fit": 1, "priorityNeedsBudget": false, "budget": {"startup": 0.5, "lt5m": 0.65, "5-20m": 0.85, "20-100m": 1, "100m+": 1, "undisclosed": 0.5, "": 0.5}, "budgetField": "size", "questions": {"need": {"health": "Business Health Check", "process": "Processes and team responsibilities", "cost": "Cost control and risk", "projects": "Project management and team coaching", "unsure": "Not sure yet"}, "size": {"startup": "Start-up", "lt5m": "Under AED 5M", "5-20m": "AED 5–20M", "20-100m": "AED 20–100M", "100m+": "Over AED 100M", "undisclosed": "Prefer not to say"}, "location": {"uae": "In the UAE (on-site visits)", "abroad": "Outside the UAE (Zoom meetings)"}}, "required": ["need", "location"], "optional": ["size"], "vague": {"need": ["unsure"]}},
  hospitality: {"label": "Hospitality Management", "fit": 1, "priorityNeedsBudget": false, "budget": {"1": 0.6, "2-5": 0.85, "6+": 1}, "budgetField": "branches", "questions": {"venue": {"restaurant": "Restaurant", "cafe": "Café or bakery", "cloud": "Cloud kitchen", "group": "Group with several brands"}, "branches": {"1": "One", "2-5": "2 to 5", "6+": "6 or more"}, "location": {"uae": "In the UAE (on-site visits)", "abroad": "Outside the UAE (Zoom meetings)"}}, "required": ["venue", "branches", "location"], "vague": {}},
  tax: {"label": "Tax Services", "fit": 1, "priorityNeedsBudget": false, "budget": {}, "questions": {"need": {"registration": "Tax registration", "returns": "Preparing and filing returns", "advisory": "Advice or a compliance review", "fta": "Representation before the FTA", "books": "Review of accounting records"}, "taxes": {"vat": "VAT", "excise": "Excise Tax", "ct": "Corporate Tax", "several": "More than one", "unsure": "Not sure"}, "location": {"uae": "In the UAE (on-site visits)", "abroad": "Outside the UAE (Zoom meetings)"}}, "required": ["need", "taxes", "location"], "vague": {"taxes": ["unsure"]}},
  deals: {"label": "Deal Gateway", "fit": 0.95, "priorityNeedsBudget": false, "budget": {"startup": 0.5, "lt5m": 0.65, "5-20m": 0.85, "20-100m": 1, "100m+": 1, "undisclosed": 0.5, "": 0.5}, "budgetField": "size", "questions": {"role": {"sell": "Sell my business", "buy": "Buy a business", "valuation": "Value my business"}, "size": {"startup": "Start-up", "lt5m": "Under AED 5M", "5-20m": "AED 5–20M", "20-100m": "AED 20–100M", "100m+": "Over AED 100M", "undisclosed": "Prefer not to say"}, "location": {"uae": "In the UAE (on-site visits)", "abroad": "Outside the UAE (Zoom meetings)"}}, "required": ["role", "location"], "optional": ["size"], "vague": {}},
  private: {"label": "Private Client Advisory", "fit": 0.8, "priorityNeedsBudget": false, "budget": {}, "questions": {"need": {"plan": "A plan for my move", "housing": "Help choosing a home and an area", "providers": "Introductions to licensed providers", "full": "Full coordination of my move"}, "household": {"single": "Just me", "couple": "A couple", "family": "A family with children"}}, "required": ["need", "household"], "vague": {}},
  other: {"label":"Other request","fit":0.55,"priorityNeedsBudget":false,"budget":{},"questions":{},"required":["requirements"],"text":{"requirements":600}},
};

export const TIMELINE = {
  immediately: { label: "Immediately", score: 1 },
  "3m": { label: "Within 3 months", score: 0.85 },
  "6m": { label: "Within 6 months", score: 0.55 },
  exploring: { label: "Currently exploring options", score: 0.25 },
};

// ---------------------------------------------------------------------------
// 2. Scoring
// ---------------------------------------------------------------------------
export function scoreLead(d) {
  const svc = SERVICES[d.service];
  const answers = d.answers || {};

  // Budget alignment (40)
  let budget = 0.5;
  if (d.service === "other") {
    budget = (answers.budget_text || "").trim().length ? 0.65 : 0.5;
  } else {
    const field = svc.budgetField || "budget";
    const v = answers[field] ?? "";
    if (v in svc.budget) budget = svc.budget[v];
  }

  // Readiness (25)
  const timeline = TIMELINE[d.timeline]?.score ?? 0;

  // Clarity of requirements (20): specific answers + a short description
  let specific = 0, total = 0;
  for (const q of svc.required) {
    total++;
    const v = (answers[q] || "").trim();
    if (!v) continue;
    if (svc.text?.[q]) specific += Math.min(1, v.length / 80);
    else specific += svc.vague?.[q]?.includes(v) ? 0.4 : 1;
  }
  const notes = (d.notes || "").trim().length;
  let clarity = total ? specific / total : 0;
  clarity = Math.min(1, clarity * 0.75 + (notes >= 40 ? 0.25 : notes >= 10 ? 0.12 : 0));

  // Client & service fit (15): service centrality, adjusted for vague choices.
  // Profession is deliberately NOT used as a proxy for wealth.
  let fit = svc.fit;
  for (const [q, vals] of Object.entries(svc.vague || {})) if (vals.includes(answers[q])) fit -= 0.15;
  fit = Math.max(0, Math.min(1, fit));

  const parts = {
    budget: Math.round(budget * WEIGHTS.budget),
    timeline: Math.round(timeline * WEIGHTS.timeline),
    clarity: Math.round(clarity * WEIGHTS.clarity),
    fit: Math.round(fit * WEIGHTS.fit),
  };
  const score = parts.budget + parts.timeline + parts.clarity + parts.fit;

  let classification = "Exploratory Lead";
  const nearTerm = d.timeline === "immediately" || d.timeline === "3m";
  const budgetOk = !svc.priorityNeedsBudget || budget >= 0.6;
  if (score >= THRESHOLDS.priority && nearTerm && budgetOk) classification = "Priority Lead";
  else if (score >= THRESHOLDS.qualified) classification = "Qualified Lead";
  return { score, classification, parts };
}

// ---------------------------------------------------------------------------
// 3. Validation
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

export function validate(body) {
  const errors = [];
  const svc = SERVICES[body.service];
  if (!svc) return { errors: ["service"] };
  const answers = {};
  const src = body.answers && typeof body.answers === "object" ? body.answers : {};
  for (const [q, opts] of Object.entries(svc.questions)) {
    const v = clean(src[q], 40);
    if (v && !(v in opts)) errors.push(q);
    else answers[q] = v;
  }
  for (const [q, max] of Object.entries(svc.text || {})) answers[q] = clean(src[q], max);
  for (const q of svc.required) if (!answers[q]) errors.push(q);

  const d = {
    service: body.service,
    answers,
    timeline: clean(body.timeline, 20),
    notes: clean(body.notes, 800),
    name: clean(body.name, 120),
    profession: clean(body.profession, 120),
    country: clean(body.country, 80),
    email: clean(body.email, 200),
    phone: clean(body.phone, 40),
    contact_method: ["email", "phone", "whatsapp"].includes(body.contact_method) ? body.contact_method : "email",
    language: ["en", "ar", "fr", "nl", "sv"].includes(body.language) ? body.language : "en",
    consent: body.consent === true || body.consent === "yes",
  };
  if (!TIMELINE[d.timeline]) errors.push("timeline");
  if (d.name.length < 2) errors.push("name");
  if (!EMAIL_RE.test(d.email)) errors.push("email");
  if (d.phone.replace(/\D/g, "").length < 7) errors.push("phone");
  if (!d.country) errors.push("country");
  if (!d.consent) errors.push("consent");
  return { errors: [...new Set(errors)], data: d };
}

// ---------------------------------------------------------------------------
// 4. Spam protection & rate limiting
// ---------------------------------------------------------------------------
const RATE = { windowMs: 10 * 60 * 1000, max: 5 }; // per IP, per warm instance
const hits = new Map();
export function rateLimited(ip, now = Date.now()) {
  const list = (hits.get(ip) || []).filter(t => now - t < RATE.windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > RATE.max;
}
export function looksLikeSpam(body) {
  if (body.website) return true;                               // honeypot
  const elapsed = Number(body.elapsed_ms);
  if (!Number.isFinite(elapsed) || elapsed < 4000) return true; // filled too fast
  const text = `${body.notes || ""} ${body.answers?.requirements || ""}`;
  if ((text.match(/https?:\/\//gi) || []).length > 2) return true;
  return false;
}

// ---------------------------------------------------------------------------
// 5. Record for storage / email (English labels for the administrator)
// ---------------------------------------------------------------------------
export function buildRecord(d, s) {
  const svc = SERVICES[d.service];
  const lines = [];
  for (const [q, opts] of Object.entries(svc.questions)) if (d.answers[q]) lines.push(`${q}: ${opts[d.answers[q]]}`);
  if (d.answers.requirements) lines.push(`requirements: ${d.answers.requirements}`);
  if (d.answers.budget_text) lines.push(`budget: ${d.answers.budget_text}`);
  return {
    "form-name": "private-inquiry",
    lead_classification: s.classification,
    lead_score: `${s.score}/100 (budget ${s.parts.budget}/${WEIGHTS.budget}, timeline ${s.parts.timeline}/${WEIGHTS.timeline}, clarity ${s.parts.clarity}/${WEIGHTS.clarity}, fit ${s.parts.fit}/${WEIGHTS.fit})`,
    service: svc.label,
    service_details: lines.join("\n"),
    timeline: TIMELINE[d.timeline].label,
    notes: d.notes,
    name: d.name,
    profession: d.profession,
    country: d.country,
    email: d.email,
    phone: d.phone,
    contact_method: d.contact_method,
    language: d.language,
    consent: "yes",
    submitted_at: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// 6. Handler
// ---------------------------------------------------------------------------
const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
});

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { ok: false });
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return json(403, { ok: false });

  let body;
  try {
    const raw = await req.text();
    if (raw.length > 20000) return json(413, { ok: false });
    body = JSON.parse(raw);
  } catch { return json(400, { ok: false }); }

  // Silently accept spam so bots get no signal; nothing is stored.
  if (looksLikeSpam(body)) return json(200, { ok: true });

  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  if (rateLimited(ip)) return json(429, { ok: false, error: "rate" });

  const { errors, data } = validate(body);
  if (errors.length) return json(422, { ok: false, fields: errors });

  const s = scoreLead(data);
  const record = buildRecord(data, s);

  try {
    const r = await fetch(new URL("/private-consultation.html", req.url), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(record).toString(),
      redirect: "manual",
    });
    if (r.status >= 400) throw new Error(`forms ${r.status}`);
  } catch (e) {
    console.error("store failed", e);
    return json(502, { ok: false, error: "store" });
  }
  return json(200, { ok: true });
};
