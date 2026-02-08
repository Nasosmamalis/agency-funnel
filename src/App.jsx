import React, { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
  Navigate,
  useSearchParams,
} from "react-router-dom";

/** -------------------------
 * CONFIG
 * ------------------------- */
const PRODUCT = {
  id: "gads-agency-kit",
  name: "Agency Google Ads Operating System",
  tagline: "SOPs + templates για να τρέχεις Google Ads για clients με σταθερή διαδικασία.",
  price: 200,
  currency: "€",
  guaranteeDays: 14,
  bullets: [
    "Client onboarding checklist + intake form",
    "Account audit SOP (find wasted spend fast)",
    "Build & launch SOP (structure, naming, tracking, QA)",
    "Weekly optimization routine (τι κάνεις κάθε εβδομάδα)",
    "Reporting template + client update script (μείωση churn)",
    "Troubleshooting playbook (spikes, drops, disapprovals)",
  ],
  bonuses: [
    "Bonus: KPI dashboard template (client-friendly)",
    "Bonus: Client communication scripts (scope, updates, expectations)",
  ],
  outcomes: [
    "Σταθερή παράδοση χωρίς chaos",
    "Λιγότερα λάθη / λιγότερο wasted spend",
    "Πιο προβλέψιμο performance management",
    "Εξοικονόμηση ωρών ανά client κάθε εβδομάδα",
    "Πιο pro εικόνα → καλύτερο retention",
  ],
  faqs: [
    { q: "Είναι course;", a: "Όχι. Είναι operating system: SOPs, templates, checklists, workflows. Χωρίς φλυαρία." },
    { q: "Για ποιους είναι;", a: "Για agency owners/teams που τρέχουν Google Ads για clients και θέλουν standard διαδικασία." },
    { q: "Πώς το παίρνω;", a: "Instant access μετά την πληρωμή (email + link)." },
    { q: "Refunds;", a: "Ναι, 14 ημέρες guarantee." },
  ],
  testimonials: [
    { name: "Nikos (Agency Owner)", text: "Βάλαμε standard διαδικασία. Πιο γρήγορο onboarding, λιγότερα mistakes." },
    { name: "Maria (Performance)", text: "Η weekly routine μας έκοψε ώρες και σταμάτησαν οι ‘τυχαίες αλλαγές’." },
    { name: "Alex (Founder)", text: "Reporting έγινε παιχνιδάκι και οι clients σταμάτησαν να κυνηγάνε updates." },
  ],
};

const BRAND = { name: "OpsKit", supportEmail: "support@example.com" };
const API_BASE = "http://localhost:4242";

/** -------------------------
 * HELPERS
 * ------------------------- */
function formatMoney(amount) {
  return `${PRODUCT.currency}${Number(amount).toFixed(2)}`;
}

function track(eventName, payload = {}) {
  console.log(`[track] ${eventName}`, payload);
}

function usePageTracking() {
  const location = useLocation();
  useEffect(() => {
    track("page_view", { path: location.pathname });
  }, [location.pathname]);
}

// ✅ ONE AND ONLY ONE Stripe redirect helper
async function startStripeCheckout(email) {
  const res = await fetch(`${API_BASE}/create-checkout-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customerEmail: email }),
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error || "Stripe error");
    return;
  }

  window.location.href = data.url;
}

/** -------------------------
 * UI COMPONENTS
 * ------------------------- */
function Layout({ children }) {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <Link to="/" style={styles.brand}>
            {BRAND.name}
          </Link>
          <nav style={styles.nav}>
            <Link to="/about" style={styles.navLink}>
              About
            </Link>
            <Link to="/contact" style={styles.navLink}>
              Contact & Policies
            </Link>
            <Link to="/checkout" style={{ ...styles.navLink, ...styles.primaryLink }}>
              Checkout
            </Link>
          </nav>
        </div>
      </header>

      <main style={styles.main}>{children}</main>

      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div style={{ fontWeight: 800 }}>{BRAND.name}</div>
          <div style={styles.muted}>
            © {new Date().getFullYear()} • <Link to="/contact">Policies</Link> •{" "}
            <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Card({ children }) {
  return <div style={styles.card}>{children}</div>;
}

function Button({ children, onClick, variant = "primary", type = "button", disabled }) {
  const base = variant === "primary" ? styles.btnPrimary : styles.btnSecondary;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...styles.btn, ...base, opacity: disabled ? 0.6 : 1 }}
    >
      {children}
    </button>
  );
}

/** -------------------------
 * PAGES
 * ------------------------- */
function SalesPage() {
  useEffect(() => track("view_sales", { productId: PRODUCT.id }), []);
  const navigate = useNavigate();

  const goCheckout = (source) => {
    track("cta_click", { source, productId: PRODUCT.id });
    navigate("/checkout");
  };

  return (
    <Layout>
      <section style={styles.hero}>
        <div>
          <div style={styles.pill}>
            Digital • {PRODUCT.guaranteeDays}-day guarantee • For agency owners
          </div>

          <h1 style={styles.h1}>
            Τρέξε Google Ads σαν <span style={styles.highlight}>operation</span>, όχι σαν “chaos”.
          </h1>

          <p style={styles.lead}>
            SOPs + templates για να έχεις σταθερή παράδοση, λιγότερα λάθη, και να κερδίζεις ώρες ανά client.
          </p>

          <div style={styles.ctaRow}>
            <Button type="button" onClick={() => goCheckout("hero")}>
              Get access • {formatMoney(PRODUCT.price)}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => document.getElementById("inside")?.scrollIntoView({ behavior: "smooth" })}
            >
              See what’s inside
            </Button>
          </div>

          <div style={styles.trustRow}>
            <span style={styles.muted}>✅ Instant access</span>
            <span style={styles.muted}>✅ Agency-ready</span>
            <span style={styles.muted}>✅ Refund guarantee</span>
          </div>
        </div>

        <Card>
          <div style={styles.boxTitle}>Τι θα κερδίσεις</div>
          <ul style={styles.ul}>
            {PRODUCT.outcomes.map((x) => (
              <li key={x} style={styles.li}>
                {x}
              </li>
            ))}
          </ul>
          <div style={styles.divider} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontWeight: 900, fontSize: 20 }}>{formatMoney(PRODUCT.price)}</div>
            <div style={styles.muted}>One-time payment</div>
          </div>
          <div style={{ marginTop: 12 }}>
            <Button type="button" onClick={() => goCheckout("sidebar")}>
              Go to Checkout
            </Button>
          </div>
        </Card>
      </section>

      <section id="inside" style={styles.section}>
        <h2 style={styles.h2}>What’s inside</h2>
        <div style={styles.grid2}>
          <Card>
            <div style={styles.cardH}>Core system</div>
            <ul style={styles.ul}>
              {PRODUCT.bullets.map((b) => (
                <li key={b} style={styles.li}>
                  {b}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <div style={styles.cardH}>Bonuses + Guarantee</div>
            <ul style={styles.ul}>
              {PRODUCT.bonuses.map((b) => (
                <li key={b} style={styles.li}>
                  {b}
                </li>
              ))}
            </ul>
            <div style={styles.divider} />
            <div style={styles.muted}>
              Try it for {PRODUCT.guaranteeDays} days. If it’s not useful, full refund.
            </div>
            <div style={{ marginTop: 12 }}>
              <Button type="button" onClick={() => goCheckout("inside")}>
                Buy now • {formatMoney(PRODUCT.price)}
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Testimonials</h2>
        <div style={styles.grid3}>
          {PRODUCT.testimonials.map((t) => (
            <Card key={t.name}>
              <div style={styles.quote}>"{t.text}"</div>
              <div style={styles.muted}>&mdash; {t.name}</div>
            </Card>
          ))}
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>FAQ</h2>
        <div style={styles.grid2}>
          {PRODUCT.faqs.map((f) => (
            <Card key={f.q}>
              <div style={styles.cardH}>{f.q}</div>
              <p style={styles.p}>{f.a}</p>
            </Card>
          ))}
        </div>
        <div style={{ marginTop: 18, textAlign: "center" }}>
          <Button type="button" onClick={() => goCheckout("final")}>
            Checkout • {formatMoney(PRODUCT.price)}
          </Button>
        </div>
      </section>
    </Layout>
  );
}

function CheckoutPage() {
  const navigate = useNavigate();
  useEffect(() => track("view_checkout", { productId: PRODUCT.id }), []);

  const [form, setForm] = useState({ name: "", email: "", company: "", agree: false });

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.agree) return;

    track("start_stripe_checkout", { email: form.email, productId: PRODUCT.id, amount: PRODUCT.price });

    await startStripeCheckout(form.email);
  };

  return (
    <Layout>
      <section style={styles.section}>
        <h1 style={styles.h1}>Checkout</h1>
        <p style={styles.lead}>Θα σε μεταφέρουμε στο Stripe για ασφαλή πληρωμή και μετά θα επιστρέψεις εδώ.</p>

        <div style={styles.grid2}>
          <Card>
            <form onSubmit={submit}>
              <div style={styles.boxTitle}>Your details</div>

              <label style={styles.label}>
                Full name
                <input
                  style={styles.input}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  required
                />
              </label>

              <label style={styles.label}>
                Email
                <input
                  style={styles.input}
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  type="email"
                  required
                />
              </label>

              <label style={styles.label}>
                Agency (optional)
                <input style={styles.input} value={form.company} onChange={(e) => update("company", e.target.value)} />
              </label>

              <label style={{ ...styles.label, marginTop: 10 }}>
                <span style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <input
                    type="checkbox"
                    checked={form.agree}
                    onChange={(e) => update("agree", e.target.checked)}
                    required
                    style={{ marginTop: 4 }}
                  />
                  <span>
                    I agree to the policies on the <Link to="/contact">Contact & Policies</Link> page.
                  </span>
                </span>
              </label>

              <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button type="submit" disabled={!form.agree}>
                  Pay {formatMoney(PRODUCT.price)}
                </Button>
                <Button type="button" variant="secondary" onClick={() => navigate("/")}>
                  Back
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <div style={styles.boxTitle}>Order summary</div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ fontWeight: 900 }}>{PRODUCT.name}</div>
                <div style={styles.muted}>{PRODUCT.tagline}</div>
              </div>
              <div style={{ fontWeight: 900 }}>{formatMoney(PRODUCT.price)}</div>
            </div>

            <div style={styles.divider} />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontWeight: 900 }}>Total</div>
              <div style={{ fontWeight: 900, fontSize: 18 }}>{formatMoney(PRODUCT.price)}</div>
            </div>

            <div style={{ marginTop: 12, ...styles.muted }}>
              Guarantee: {PRODUCT.guaranteeDays} days refund.
            </div>
          </Card>
        </div>
      </section>
    </Layout>
  );
}

function ThankYouPage() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [state, setState] = useState({ loading: true, paid: false, error: "" });

  useEffect(() => {
    track("view_thank_you", { productId: PRODUCT.id });

    if (!sessionId) {
      setState({ loading: false, paid: false, error: "Missing session_id" });
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/checkout-session/${sessionId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Server error");

        setState({ loading: false, paid: !!data.paid, error: "" });
      } catch (e) {
        setState({ loading: false, paid: false, error: e.message });
      }
    })();
  }, [sessionId]);

  return (
    <Layout>
      <section style={styles.section}>
        <h1 style={styles.h1}>Thank you</h1>

        {state.loading && <p style={styles.lead}>Checking payment…</p>}

        {!state.loading && state.paid && (
          <>
            <p style={styles.lead}>✅ Payment confirmed. Access will be delivered to your email.</p>
            <div style={styles.muted}>Session: {sessionId}</div>
          </>
        )}

        {!state.loading && !state.paid && (
          <>
            <p style={styles.lead}>❌ Payment not confirmed yet.</p>
            {state.error && <p style={styles.muted}>Error: {state.error}</p>}
            <div style={{ marginTop: 12 }}>
              <Link to="/checkout">Go back to checkout</Link>
            </div>
          </>
        )}
      </section>
    </Layout>
  );
}

function AboutPage() {
  return (
    <Layout>
      <section style={styles.section}>
        <h1 style={styles.h1}>About</h1>
        <p style={styles.lead}>
          Φτιάχνουμε “operating systems” για agency owners ώστε η εκτέλεση να είναι σταθερή, scalable και client-friendly.
        </p>
      </section>
    </Layout>
  );
}

function ContactPoliciesPage() {
  return (
    <Layout>
      <section style={styles.section}>
        <h1 style={styles.h1}>Contact & Policies</h1>

        <div style={styles.grid2}>
          <Card>
            <div style={styles.cardH}>Contact</div>
            <p style={styles.p}>
              Email: <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>
            </p>
          </Card>

          <Card>
            <div style={styles.cardH}>Refund policy</div>
            <p style={styles.p}>
              {PRODUCT.guaranteeDays}-day money-back guarantee. Στείλε email με το order email σου.
            </p>
          </Card>

          <Card>
            <div style={styles.cardH}>Delivery</div>
            <p style={styles.p}>Digital product. Instant access μετά την αγορά.</p>
          </Card>

          <Card>
            <div style={styles.cardH}>Privacy & terms</div>
            <p style={styles.p}>
              Χρησιμοποιούμε το email μόνο για παράδοση/υποστήριξη. Απαγορεύεται η αναδιανομή του υλικού.
            </p>
          </Card>
        </div>
      </section>
    </Layout>
  );
}

/** -------------------------
 * ROUTER
 * ------------------------- */
function AppRoutes() {
  usePageTracking();
  return (
    <Routes>
      <Route path="/" element={<SalesPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/thank-you" element={<ThankYouPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPoliciesPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

/** -------------------------
 * STYLES
 * ------------------------- */
const styles = {
  page: {
    minHeight: "100vh",
    background: "#0b0c10",
    color: "#f5f5f5",
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial",
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    background: "rgba(11,12,16,0.85)",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(10px)",
  },
  headerInner: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "14px 18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { color: "#fff", textDecoration: "none", fontWeight: 900, letterSpacing: 0.4 },
  nav: { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" },
  navLink: { color: "rgba(255,255,255,0.85)", textDecoration: "none", fontWeight: 700, padding: "8px 10px", borderRadius: 10 },
  primaryLink: { background: "rgba(255,255,255,0.12)" },

  main: { maxWidth: 1100, margin: "0 auto", padding: "22px 18px 60px" },
  footer: { borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 18px", marginTop: 24 },
  footerInner: { maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },

  hero: { display: "grid", gridTemplateColumns: "1.25fr 0.9fr", gap: 18, alignItems: "start", paddingTop: 14 },

  h1: { fontSize: 44, lineHeight: 1.05, margin: "14px 0 10px", letterSpacing: -0.5 },
  h2: { fontSize: 28, margin: "0 0 12px" },
  lead: { fontSize: 18, lineHeight: 1.5, color: "rgba(255,255,255,0.82)", margin: "0 0 14px" },
  highlight: { background: "rgba(255,255,255,0.14)", padding: "2px 10px", borderRadius: 14 },
  section: { marginTop: 28 },

  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 },

  card: { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: 18, padding: 16, boxShadow: "0 8px 30px rgba(0,0,0,0.25)" },
  cardH: { fontSize: 16, fontWeight: 900, marginBottom: 6 },
  p: { margin: 0, color: "rgba(255,255,255,0.82)", lineHeight: 1.55 },

  pill: { display: "inline-block", padding: "7px 10px", borderRadius: 999, background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.9)", fontWeight: 800, fontSize: 12 },

  ctaRow: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 10 },
  trustRow: { display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10 },

  btn: { border: "none", borderRadius: 14, padding: "12px 14px", fontWeight: 900, cursor: "pointer" },
  btnPrimary: { background: "white", color: "#0b0c10" },
  btnSecondary: { background: "rgba(255,255,255,0.10)", color: "white", border: "1px solid rgba(255,255,255,0.18)" },

  ul: { margin: "10px 0 0", paddingLeft: 18 },
  li: { margin: "8px 0", color: "rgba(255,255,255,0.85)", lineHeight: 1.45 },

  divider: { height: 1, background: "rgba(255,255,255,0.10)", margin: "14px 0" },
  boxTitle: { fontWeight: 900, fontSize: 18, marginBottom: 6 },

  label: { display: "grid", gap: 6, marginTop: 10, fontWeight: 800, color: "rgba(255,255,255,0.9)" },
  input: {
    width: "100%",
    padding: "12px 12px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(0,0,0,0.25)",
    color: "white",
    outline: "none",
  },

  quote: { fontSize: 15, lineHeight: 1.55, color: "rgba(255,255,255,0.88)", marginBottom: 10 },
  muted: { color: "rgba(255,255,255,0.70)" },
};
