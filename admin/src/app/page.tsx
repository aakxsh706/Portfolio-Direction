import { redirect } from "next/navigation";
import { connection } from "next/server";
import { BarList } from "@/components/BarList";
import { DailyChart } from "@/components/DailyChart";
import { readConfig } from "@/lib/config";
import { GoatCounterError, loadDashboard, type Dashboard } from "@/lib/goatcounter";
import { hasSession } from "@/lib/session";
import { logout } from "./actions";

const RANGES = [7, 30, 90] as const;

const fmt = (n: number) => n.toLocaleString("en-IN");
const prettyDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function failure(error: unknown) {
  if (error instanceof GoatCounterError) {
    if (error.status === 401) return "GoatCounter didn't accept the API key (401). Check GOATCOUNTER_API_KEY.";
    if (error.status === 403) return "The API key can't read statistics (403). Create a key with “Read statistics” ticked.";
    if (error.status === 404) return "GoatCounter couldn't find that site (404). Check GOATCOUNTER_URL.";
    if (error.status === 429) return "GoatCounter is rate-limiting requests right now. Wait a few seconds and refresh.";
    return `GoatCounter returned an error (${error.status}). Try again shortly.`;
  }
  return "Couldn't reach GoatCounter. Check the connection and refresh.";
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // settings and the session are only known when someone visits, never at build time
  await connection();
  const config = readConfig();
  if (!(await hasSession(config))) redirect("/login");

  const requested = Number((await searchParams).range);
  const days = (RANGES as readonly number[]).includes(requested) ? requested : 30;

  let data: Dashboard | null = null;
  let problem = "";
  try {
    data = await loadDashboard(config, days);
  } catch (error) {
    problem = failure(error);
  }

  return (
    <>
      <header className="top">
        <div className="wrap top-row">
          <div className="brand">
            <span>Aakash A</span>
            <span className="hud muted">Admin</span>
          </div>
          <nav className="tabs hud" aria-label="Date range">
            {RANGES.map((r) => (
              <a key={r} href={`/?range=${r}`} aria-current={r === days ? "page" : undefined}>
                {r} days
              </a>
            ))}
          </nav>
          <form action={logout}>
            <button type="submit" className="btn hud">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="wrap">
        <div className="intro">
          <div>
            <p className="hud muted" style={{ margin: "0 0 6px" }}>
              Last {days} days{data ? ` · ${prettyDay(data.from)} – ${prettyDay(data.to)}` : ""}
            </p>
            <h1>Who&rsquo;s visiting</h1>
          </div>
          <a className="btn hud" href={config.goatcounterUrl} target="_blank" rel="noreferrer">
            Open GoatCounter ↗
          </a>
        </div>

        {problem && (
          <p className="notice error" role="alert">
            {problem}
          </p>
        )}

        {data && (
          <>
            {data.visits === 0 && data.events.length === 0 && (
              <p className="notice" style={{ marginBottom: 16 }}>
                No visits counted in this period yet. Counting starts once the site is live with <code>NEXT_PUBLIC_GOATCOUNTER_URL</code> set, and visits from localhost are never counted.
              </p>
            )}

            <section className="grid tiles" aria-label="Summary">
              <Tile label="Page visits" value={data.visits} note="Each page someone opens counts once" />
              <Tile label="Enquiries sent" value={data.enquiries} note={data.delivered ? `${fmt(data.delivered)} confirmed by the form service` : "Form filled in and WhatsApp or email opened"} />
              <Tile label="WhatsApp taps" value={data.whatsappTaps} note="Pressed a WhatsApp link" />
              <Tile label="Button presses" value={data.buttonPresses} note="Hire me, Request a quote and others" />
            </section>

            <section className="card section">
              <h2>Page visits per day</h2>
              <p className="sub">Hover or tab through the columns for each day&rsquo;s number.</p>
              <DailyChart data={data.daily} />
            </section>

            <section className="grid two section">
              <div className="card">
                <h2>Top pages</h2>
                <p className="sub">Which pages people open.</p>
                <BarList items={data.pages.slice(0, 10).map((p) => ({ name: p.name, count: p.count, detail: p.title }))} />
              </div>
              <div className="card">
                <h2>Enquiries and taps</h2>
                <p className="sub">What people pressed, where on the site, and which ad campaign brought them.</p>
                {data.events.length ? (
                  data.events.map((group) => (
                    <div key={group.action} className="event-group">
                      <div className="event-head">
                        <span>{group.action}</span>
                        <span>{fmt(group.count)}</span>
                      </div>
                      <ul className="event-rows">
                        {group.rows.slice(0, 6).map((row) => (
                          <li key={`${row.from}|${row.campaign}`}>
                            <span>
                              {row.from || "—"}
                              {row.campaign && ` · ${row.campaign}`}
                            </span>
                            <span>{fmt(row.count)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p className="empty">No enquiries or taps in this period yet.</p>
                )}
              </div>
            </section>

            <section className="grid two section">
              <div className="card">
                <h2>Ad campaigns</h2>
                <p className="sub">
                  Visits by <code>utm_campaign</code>. Ad impressions and reach are only in{" "}
                  <a href="https://adsmanager.facebook.com" target="_blank" rel="noreferrer">
                    Meta Ads Manager ↗
                  </a>
                  .
                </p>
                <BarList items={data.campaigns} empty="No campaign visits yet. They appear once your ads link here with utm_campaign set." />
              </div>
              <div className="card">
                <h2>Where they came from</h2>
                <p className="sub">Sites and apps that sent visitors.</p>
                <BarList items={data.referrers} empty="No referrers yet. Direct visits and many apps don't share one." />
              </div>
            </section>

            <section className="grid three section">
              <div className="card">
                <h2>Countries</h2>
                <BarList items={data.countries} />
              </div>
              <div className="card">
                <h2>Screen sizes</h2>
                <BarList items={data.devices} />
              </div>
              <div className="card">
                <h2>Systems</h2>
                <BarList items={data.systems} />
              </div>
            </section>

            <p className="foot">
              Numbers come from GoatCounter, which counts without cookies and keeps no personal details, so these are visit counts, not people&rsquo;s identities.
              Enquiries sent counts forms that opened WhatsApp or email; WhatsApp still needs the visitor to press send.
              {data.partial && " Only the top 100 pages and events are included."} Figures refresh every minute.
            </p>
          </>
        )}
      </main>
    </>
  );
}

function Tile({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="card tile">
      <span className="hud muted">{label}</span>
      <span className="value">{fmt(value)}</span>
      <span className="note">{note}</span>
    </div>
  );
}
