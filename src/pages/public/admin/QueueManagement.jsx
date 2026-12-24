import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  CheckCircle,
  Clock,
  PhoneCall,
  RefreshCw,
  SkipForward,
  Users
} from "lucide-react";

import API from "../../../services/api";
import AdminSidebar from "./AdminSidebar";
import "./AdminDashboard.css";
import "./QueueManagement.css";

const getTodayDate = () => new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
}).format(new Date());

function QueueManagement() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [callDepartment, setCallDepartment] = useState("");
  const [busyId, setBusyId] = useState("");
  const [busyDepartment, setBusyDepartment] = useState("");
  const [clock, setClock] = useState(() => new Date());
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchQueue = useCallback(async () => {
    try {
      setError("");
      const today = getTodayDate();
      const [queueResult, appointmentsResult] = await Promise.allSettled([
        API.get("/queue/admin"),
        API.get("/admin/appointments", { params: { date: today } })
      ]);
      if (queueResult.status === "fulfilled") {
        setQueue(queueResult.value.data.queue || []);
      } else {
        setQueue([]);
        if ([401, 403].includes(queueResult.reason.response?.status)) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          navigate("/login");
          return;
        }
        setError(queueResult.reason.response?.data?.message || "Unable to load queue tokens");
      }

      if (appointmentsResult.status === "fulfilled") {
        setAppointments(appointmentsResult.value.data.appointments || []);
      } else {
        setAppointments([]);
        if ([401, 403].includes(appointmentsResult.reason.response?.status)) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          navigate("/login");
          return;
        }
        setError(appointmentsResult.reason.response?.data?.message || "Unable to load today's appointments");
      }
      setLastUpdated(new Date());
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        navigate("/login");
        return;
      }
      setError(err.response?.data?.message || "Unable to load the queue");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    let user;

    try {
      user = JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      user = null;
    }

    if (!token || user?.role !== "admin") {
      navigate("/login");
      return undefined;
    }

    const initialFetchId = window.setTimeout(() => {
      void fetchQueue();
    }, 0);
    const intervalId = window.setInterval(fetchQueue, 15000);
    const clockIntervalId = window.setInterval(() => setClock(new Date()), 1000);
    return () => {
      window.clearTimeout(initialFetchId);
      window.clearInterval(intervalId);
      window.clearInterval(clockIntervalId);
    };
  }, [fetchQueue, navigate]);

  const departments = useMemo(
    () => [...new Set([
      ...queue.map((entry) => entry.department),
      ...appointments.map((appointment) => appointment.department)
    ])].sort(),
    [appointments, queue]
  );
  const appointmentEntries = [
    ...appointments
    .filter((appointment) => ["waiting", "in-progress"].includes(appointment.status))
    .map((appointment) => {
      const queueEntry = queue.find((entry) =>
        entry.department === appointment.department &&
        entry.tokenNumber === appointment.tokenNumber &&
        String(entry.patient?._id || entry.patient) === String(appointment.patient?._id || appointment.patient)
      );
      return {
        ...appointment,
        status: appointment.status === "in-progress" ? "serving" : "waiting",
        queueEntry
      };
    }),
    ...queue
      .filter((entry) => ["waiting", "serving"].includes(entry.status))
      .filter((entry) => !appointments.some((appointment) =>
        entry.department === appointment.department &&
        entry.tokenNumber === appointment.tokenNumber &&
        String(entry.patient?._id || entry.patient) === String(appointment.patient?._id || appointment.patient)
      ))
      .map((entry) => ({ ...entry, queueEntry: entry, appointmentTime: "" }))
  ]
    .sort((a, b) => {
      const timeA = a.appointmentTime || "99:99";
      const timeB = b.appointmentTime || "99:99";
      return timeA.localeCompare(timeB) || a.tokenNumber - b.tokenNumber;
    });
  const waitingEntries = appointmentEntries.filter((entry) => entry.status === "waiting");
  const servingEntries = queue.filter((entry) => entry.status === "serving");
  const waitingAppointmentCount = appointments.filter((appointment) => appointment.status === "waiting").length;
  const servedAppointmentCount = appointments.filter((appointment) => appointment.status === "completed").length;
  const departmentStats = departments.map((department) => {
    const departmentEntries = queue
      .filter((entry) => entry.department === department && ["waiting", "serving"].includes(entry.status))
      .sort((a, b) => a.tokenNumber - b.tokenNumber);
    const departmentWaiting = departmentEntries.filter((entry) => entry.status === "waiting");
    const departmentServing = departmentEntries.some((entry) => entry.status === "serving");
    const averageServiceMinutes = departmentEntries.length
      ? Math.round(departmentEntries.reduce((sum, entry) => sum + (entry.avgServiceMinutes || 10), 0) / departmentEntries.length)
      : 10;
    const waitEstimates = departmentWaiting.map((entry, index) =>
      Math.max(0, index + (departmentServing ? 1 : 0)) * averageServiceMinutes
    );
    const averageWait = waitEstimates.length
      ? Math.round(waitEstimates.reduce((sum, value) => sum + value, 0) / waitEstimates.length)
      : 0;
    const appointmentCount = appointments.filter((appointment) => appointment.department === department).length;

    return {
      department,
      waiting: departmentWaiting.length,
      serving: departmentServing,
      appointmentCount,
      averageWait
    };
  });
  const totalEstimatedWait = departmentStats.reduce(
    (sum, department) => sum + department.averageWait * department.waiting,
    0
  );
  const averageWaitMinutes = waitingEntries.length
    ? Math.round(totalEstimatedWait / waitingEntries.length)
    : 0;
  const departmentTotals = departmentStats.filter((item) => item.appointmentCount > 0);
  let donutProgress = 0;
  const donutColors = ["#20b8c2", "#3985f6", "#7962df", "#f2a640", "#55b58a", "#e879a9"];
  const donutGradient = departmentTotals.length
    ? `conic-gradient(${departmentTotals.map((item, index) => {
      const start = donutProgress;
      donutProgress += (item.appointmentCount / appointments.length) * 100;
      return `${donutColors[index % donutColors.length]} ${start}% ${donutProgress}%`;
    }).join(", ")})`
    : "conic-gradient(#e2e8f0 0% 100%)";
  const departmentChartMax = Math.max(10, ...departmentStats.map((item) => item.averageWait));
  const chartPoints = departmentStats.map((item, index) => {
    const x = departmentStats.length === 1
      ? 390
      : 54 + (index * 672) / (departmentStats.length - 1);
    const y = 205 - (item.averageWait / departmentChartMax) * 155;
    return `${x},${y}`;
  }).join(" ");
  const chartAreaPoints = departmentStats.length
    ? `54,215 ${chartPoints} 726,215`
    : "";
  const currentServing = servingEntries[0] || appointmentEntries.find((entry) => entry.status === "serving") || null;
  const bannerWaitingEntries = waitingEntries.slice(0, 8);
  const activeEntries = appointmentEntries
    .filter((entry) => departmentFilter === "all" || entry.department === departmentFilter)
    .sort((a, b) => (a.appointmentTime || "99:99").localeCompare(b.appointmentTime || "99:99") || a.tokenNumber - b.tokenNumber);

  const handleCallNext = async (department) => {
    try {
      setBusyDepartment(department);
      setError("");
      setNotice("");
      const response = await API.post("/queue/admin/call-next", { department });
      setNotice(response.data.message);
      await fetchQueue();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to call the next patient");
      await fetchQueue();
    } finally {
      setBusyDepartment("");
    }
  };

  const handleQueueAction = async (entry, status) => {
    const actionLabel = status === "completed" ? "complete" : "skip";
    const queueEntryId = entry.queueEntry?._id || entry._id;

    if (!queueEntryId || !entry.queueEntry) {
      setError("This appointment is not linked to an active queue token yet. Refresh the queue or ask an administrator to sync the queue.");
      return;
    }

    try {
      setBusyId(queueEntryId);
      setError("");
      setNotice("");
      const response = await API.patch(`/queue/${queueEntryId}/status`, { status });
      setNotice(response.data.message || `Patient marked as ${status}`);
      await fetchQueue();
    } catch (err) {
      setError(err.response?.data?.message || `Unable to ${actionLabel} this patient`);
    } finally {
      setBusyId("");
    }
  };

  const getTokenLabel = (entry) => {
    const prefix = entry.department?.split(/\s+/).map((word) => word[0]).join("").toUpperCase() || "Q";
    return `${prefix}-${String(entry.tokenNumber).padStart(3, "0")}`;
  };

  return (
    <div className="admin-dashboard">
      <AdminSidebar active="queue" />
      <main className="admin-main queue-admin-main">
        <div className="queue-dashboard">
          <header className="queue-dashboard-heading">
            <div>
              <span className="queue-eyebrow"><i /> LIVE QUEUE OPERATIONS</span>
              <h1>Queue Overview</h1>
              <p>Monitor today’s patient flow and manage service counters.</p>
            </div>
            <div className="queue-heading-tools">
              {lastUpdated && <span>Updated {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>}
              <button className="refresh-btn" type="button" onClick={fetchQueue} disabled={loading}>
                <RefreshCw size={17} /> Refresh
              </button>
            </div>
          </header>

          {departments.length > 0 && (
            <div className="queue-call-toolbar">
              <label htmlFor="call-next-department">Call next patient</label>
              <select
                id="call-next-department"
                value={callDepartment || departments[0]}
                onChange={(event) => setCallDepartment(event.target.value)}
              >
                {departments.map((department) => <option value={department} key={department}>{department}</option>)}
              </select>
              <button
                type="button"
                className="call-next-btn"
                disabled={busyDepartment === (callDepartment || departments[0])}
                onClick={() => handleCallNext(callDepartment || departments[0])}
              >
                <PhoneCall size={16} />
                {busyDepartment ? "Calling..." : "Call Next Patient"}
              </button>
            </div>
          )}

          {notice && <div className="queue-notice" role="status">{notice}</div>}
          {error && <div className="dashboard-error" role="alert">{error}</div>}

          <section className="queue-live-banner" aria-label="Live queue display">
            <div className="queue-now-serving">
              <span className="queue-banner-label">NOW SERVING</span>
              <strong>{currentServing ? getTokenLabel(currentServing) : "—"}</strong>
              <span className="queue-banner-at">{currentServing ? "CURRENT PATIENT" : "NO ACTIVE TOKEN"}</span>
              <div className="queue-serving-details">
                <PhoneCall size={25} />
                <div>
                  <b>{currentServing?.department || "Queue is ready"}</b>
                  <small>{currentServing?.patient?.name || "Call the next patient when ready"}</small>
                </div>
              </div>
            </div>

            <div className="queue-waiting-board">
              <div className="queue-banner-label">WAITING TOKENS</div>
              {bannerWaitingEntries.length ? (
                <div className="queue-waiting-token-list">
                  {bannerWaitingEntries.map((entry) => (
                    <div className="queue-waiting-token" key={entry._id}>
                      <strong>{getTokenLabel(entry)}</strong>
                      <span>{entry.department}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="queue-banner-empty">No patients are waiting right now.</div>
              )}
              {waitingEntries.length > bannerWaitingEntries.length && (
                <small className="queue-more-waiting">+{waitingEntries.length - bannerWaitingEntries.length} more waiting</small>
              )}
            </div>

            <aside className="queue-banner-aside">
              <Clock size={25} />
              <strong>{clock.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</strong>
              <span>{clock.toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "short", year: "numeric" })}</span>
              <div className="queue-banner-thanks">
                <Users size={29} />
                <b>PLEASE KEEP YOUR TOKEN READY</b>
                <small>Patients are called in token order.</small>
              </div>
            </aside>
          </section>

          <section className="queue-overview-panel">
            <div className="queue-widget-heading">
              <div><h2>Live Overview</h2><p>Today’s appointment and queue activity</p></div>
              <small>{clock.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</small>
            </div>
            <div className="queue-overview-metrics">
              <article className="queue-overview-metric">
                <span className="metric-icon patients"><Users size={20} /></span>
                <div><small>Total Patients</small><strong>{appointments.length}</strong><em>Today</em></div>
              </article>
              <article className="queue-overview-metric">
                <span className="metric-icon served"><CheckCircle size={20} /></span>
                <div><small>Served</small><strong>{servedAppointmentCount}</strong><em>Today</em></div>
              </article>
              <article className="queue-overview-metric">
                <span className="metric-icon waiting"><Clock size={20} /></span>
                <div><small>Waiting</small><strong>{waitingAppointmentCount}</strong><em>Now</em></div>
              </article>
              <article className="queue-overview-metric">
                <span className="metric-icon average"><Activity size={20} /></span>
                <div><small>Avg. Wait Time</small><strong>{averageWaitMinutes}<sup> min</sup></strong><em>Estimated now</em></div>
              </article>
            </div>
          </section>

          <section className="queue-analytics-grid">
            <article className="queue-widget queue-wait-chart-widget">
              <div className="queue-widget-heading">
                <div><h2>Estimated Wait by Department</h2><p>Live estimate based on each department’s waiting line</p></div>
                <span className="queue-today-chip">Today</span>
              </div>
              {departmentStats.length ? (
                <div className="queue-wait-chart-wrap">
                  <div className="queue-chart-y-labels"><span>{departmentChartMax} min</span><span>{Math.round(departmentChartMax / 2)} min</span><span>0 min</span></div>
                  <svg className="queue-wait-chart" viewBox="0 0 780 260" role="img" aria-label="Estimated wait time by department">
                    <defs>
                      <linearGradient id="queueWaitFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#35b7be" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#35b7be" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    {[50, 127, 205].map((y) => <line key={y} x1="45" x2="735" y1={y} y2={y} className="queue-chart-gridline" />)}
                    {departmentStats.length > 1 && <polygon points={chartAreaPoints} fill="url(#queueWaitFill)" />}
                    {departmentStats.length > 1 && <polyline points={chartPoints} className="queue-chart-line" />}
                    {departmentStats.map((item, index) => {
                      const x = departmentStats.length === 1 ? 390 : 54 + (index * 672) / (departmentStats.length - 1);
                      const y = 205 - (item.averageWait / departmentChartMax) * 155;
                      return (
                        <g key={item.department}>
                          <circle cx={x} cy={y} r="5" className="queue-chart-point" />
                          <text x={x} y="240" textAnchor="middle" className="queue-chart-label">{item.department.slice(0, 12)}</text>
                          <text x={x} y={Math.max(y - 12, 35)} textAnchor="middle" className="queue-chart-value">{item.averageWait}m</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              ) : (
                <div className="queue-widget-empty">No department wait estimates are available yet.</div>
              )}
            </article>

            <article className="queue-widget queue-department-widget">
              <div className="queue-widget-heading"><div><h2>Department Queue</h2><p>Appointments scheduled today</p></div></div>
              {departmentTotals.length ? (
                <>
                  <div className="queue-donut-layout">
                    <div className="queue-donut" style={{ background: donutGradient }}>
                      <div><strong>{appointments.length}</strong><span>Total</span></div>
                    </div>
                    <div className="queue-donut-legend">
                      {departmentTotals.map((item, index) => (
                        <div key={item.department}>
                          <i style={{ backgroundColor: donutColors[index % donutColors.length] }} />
                          <span>{item.department}</span>
                          <strong>{item.appointmentCount}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="queue-widget-empty">No appointments scheduled today.</div>
              )}
            </article>

          </section>

          <section className="queue-widget queue-table-section">
            <div className="queue-widget-heading queue-table-heading">
              <div><h2>Waiting Tokens</h2><p>{activeEntries.length} active patients · refreshed every 15 seconds</p></div>
              <select aria-label="Filter queue by department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
                <option value="all">All Departments</option>
                {departments.map((department) => <option value={department} key={department}>{department}</option>)}
              </select>
            </div>
            {loading ? (
              <div className="queue-widget-empty"><RefreshCw size={20} /> Loading queue data...</div>
            ) : activeEntries.length === 0 ? (
              <div className="queue-widget-empty">There are no waiting or serving patients in this view.</div>
            ) : (
              <div className="queue-widget-table-wrap">
                <table className="queue-widget-table queue-full-table">
                  <thead><tr><th>Token</th><th>Patient</th><th>Department</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {activeEntries.map((entry) => (
                      <tr key={entry._id}>
                        <td><strong className="queue-table-token">{getTokenLabel(entry)}</strong></td>
                        <td><b>{entry.patient?.name || "Unknown"}</b><small>{entry.patient?.email || "—"}</small></td>
                        <td>{entry.department}</td>
                        <td>{entry.appointmentTime || <span className="queue-time-unassigned">Not assigned</span>}</td>
                        <td><span className={`queue-admin-status ${entry.status}`}>{entry.status === "serving" ? "Now Serving" : "Waiting"}</span></td>
                        <td><div className="queue-row-actions">
                          {entry.status === "serving" && <button type="button" className="queue-complete-btn" disabled={!entry.queueEntry || busyId === entry.queueEntry?._id} onClick={() => handleQueueAction(entry, "completed")}><CheckCircle size={15} /> Complete</button>}
                          <button type="button" className="queue-skip-btn" disabled={!entry.queueEntry || busyId === entry.queueEntry?._id} onClick={() => handleQueueAction(entry, "skipped")}><SkipForward size={15} /> Skip</button>
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default QueueManagement;
