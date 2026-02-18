// // app/admin/monitor/page.tsx
// "use client";
// import { useEffect, useState } from "react";

// type Run = { id?: string; created_at?: string; status: string; latency_ms?: number; details?: any; error_text?: string };

// export default function MonitorPage() {
//   const [runs, setRuns] = useState<Run[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [running, setRunning] = useState(false);

//   useEffect(() => { fetchRuns(); }, []);

//   async function fetchRuns() {
//     setLoading(true);
//     const res = await fetch("/api/monitor/run");
//     const json = await res.json();
//     setRuns(json || []);
//     setLoading(false);
//   }

//   async function runNow() {
//     setRunning(true);
//     // include an admin auth header or rely on cookies
//     const res = await fetch("/api/monitor/run", { method: "POST", headers: { "authorization": "Admin-Token" } });
//     if (res.ok) {
//       await fetchRuns();
//     } else {
//       alert("Run failed or unauthorized");
//     }
//     setRunning(false);
//   }

//   return (
//     <div style={{ padding: 20 }}>
//       <h1>Synthetic Monitor</h1>
//       <p>Quick status: <strong>{runs[0]?.status ?? "no data"}</strong></p>
//       <button onClick={runNow} disabled={running}>{running ? "Running…" : "Run check now"}</button>
//       <button onClick={fetchRuns} disabled={loading} style={{ marginLeft: 8 }}>{loading ? "Loading…" : "Refresh"}</button>

//       <h2 style={{ marginTop: 20 }}>Recent runs</h2>
//       <table style={{ width: "100%", borderCollapse: "collapse" }}>
//         <thead><tr><th>Time</th><th>Status</th><th>Latency (ms)</th><th>Details</th></tr></thead>
//         <tbody>
//           {runs.map(r => (
//             <tr key={r.id}>
//               <td>{new Date(r.created_at || "").toLocaleString()}</td>
//               <td>{r.status}</td>
//               <td>{r.latency_ms ?? "-"}</td>
//               <td><pre style={{ whiteSpace: "pre-wrap", maxHeight: 200, overflow: "auto" }}>{JSON.stringify(r.details || r.error_text, null, 2)}</pre></td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }
// // src/components/MonitoringDashboard.tsx

// app/admin/monitor/page.tsx (or src/components/MonitoringPage.tsx)
"use client";
import { useEffect, useState } from "react";

type Run = { id?: string; created_at?: string; status: string; latency_ms?: number; details?: Record<string, unknown> | null; error_text?: string };

export default function MonitorPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { fetchRuns(); }, []);

  async function fetchRuns() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/monitor/history");
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok) {
        // try to parse any JSON error; otherwise show status text
        let bodyText = await res.text();
        try { bodyText = JSON.parse(bodyText); } catch {}
        setError(`Failed to fetch runs: ${res.status} ${res.statusText} - ${String(bodyText)}`);
        setRuns([]);
        setLoading(false);
        return;
      }

      if (contentType.includes("application/json")) {
        const json = await res.json();
        setRuns(json || []);
      } else {
        // server returned HTML or plain text — show it to help debug
        const text = await res.text();
        setError("Server returned non-JSON response for history: " + text.slice(0, 1000));
        setRuns([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setRuns([]);
    } finally {
      setLoading(false);
    }
  }

  async function runNow() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/monitor/run", {
        method: "POST",
        headers: {
          "authorization": "Admin-Token", // REPLACE: use your real auth (cookie, csrf, or admin token)
          "content-type": "application/json",
        },
      });

      if (!res.ok) {
        // try to get JSON error
        const text = await res.text();
        let parsed = text;
        try { parsed = JSON.parse(text); } catch {}
        setError(`Run failed: ${res.status} ${res.statusText} - ${JSON.stringify(parsed)}`);
        setRunning(false);
        return;
      }

      // success, refresh runs
      await fetchRuns();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Synthetic Monitor</h1>

      <div style={{ marginBottom: 12 }}>
        <strong>Quick status:</strong> <span>{runs[0]?.status ?? "no data"}</span>
      </div>

      <div style={{ marginBottom: 12 }}>
        <button onClick={runNow} disabled={running}>{running ? "Running…" : "Run check now"}</button>
        <button onClick={fetchRuns} disabled={loading} style={{ marginLeft: 8 }}>{loading ? "Loading…" : "Refresh"}</button>
      </div>

      {error && <div style={{ color: "crimson", marginBottom: 12 }}><strong>Error:</strong> {error}</div>}

      <h2 style={{ marginTop: 20 }}>Recent runs</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead><tr><th>Time</th><th>Status</th><th>Latency (ms)</th><th>Details</th></tr></thead>
        <tbody>
          {runs.map(r => (
            <tr key={r.id}>
              <td>{r.created_at ? new Date(r.created_at).toLocaleString() : "-"}</td>
              <td>{r.status}</td>
              <td>{r.latency_ms ?? "-"}</td>
              <td><pre style={{ whiteSpace: "pre-wrap", maxHeight: 200, overflow: "auto" }}>{JSON.stringify(r.details || r.error_text, null, 2)}</pre></td>
            </tr>
          ))}
          {runs.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", padding: 12 }}>No runs yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
