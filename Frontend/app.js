//  Current User 

let _sessionUser = {};
try { _sessionUser = JSON.parse(sessionStorage.getItem("mtm_user") || "{}"); } catch (_) {}

function _initials(name) {
  const parts = (name || "").trim().split(" ").filter(Boolean);
  return parts.length >= 2 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0]?.[0] || "?");
}

const CURRENT_USER = {
  name:        _sessionUser.cm_name     || "Demo User",
  initials:    _initials(_sessionUser.cm_name || "Demo User"),
  employee_id: _sessionUser.employee_id || "—",
  role:        _sessionUser.role        || "Care Manager",
  email:       _sessionUser.email       || "",
  phone:       _sessionUser.phone       || "",
  department:  _sessionUser.department  || "MTM Clinical Operations",
  members_assigned: 0,
  last_login:  "—",
};

//  Dropdown 

function toggleDropdown() {
  const dd = document.getElementById("user-dropdown");
  dd.style.display = dd.style.display === "none" ? "block" : "none";
}

document.addEventListener("click", e => {
  const trigger = document.getElementById("user-menu-trigger");
  const dd = document.getElementById("user-dropdown");
  if (dd && trigger && !trigger.contains(e.target) && !dd.contains(e.target)) {
    dd.style.display = "none";
  }
});

//  Side Panel 

function openPanel(type) {
  document.getElementById("user-dropdown").style.display = "none";
  document.getElementById("panel-content").innerHTML = PANELS[type]();
  document.getElementById("panel-overlay").style.display = "block";
  document.getElementById("side-panel").style.display = "block";
}

function closePanel() {
  document.getElementById("panel-overlay").style.display = "none";
  document.getElementById("side-panel").style.display = "none";
}

//  Panel Content Renderers 

const PANELS = {

  profile: () => `
    <div class="panel-header">
      <span class="panel-title">&#128100; My Profile</span>
      <button class="panel-close" onclick="closePanel()"></button>
    </div>
    <div class="panel-body">
      <div style="display:flex;align-items:center;gap:16px;padding:16px;background:#f8fafc;border-radius:12px;margin-bottom:20px;">
        <div style="width:56px;height:56px;border-radius:50%;background:#6366f1;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:#fff;flex-shrink:0;">${CURRENT_USER.initials}</div>
        <div>
          <div style="font-weight:700;font-size:15px;color:#111827;">${CURRENT_USER.name}</div>
          <div style="font-size:12px;color:#6b7280;margin-top:2px;">${CURRENT_USER.role}  ${CURRENT_USER.department}</div>
        </div>
      </div>
      <div class="panel-section-title">Personal Information</div>
      ${[
        ["Employee ID",       CURRENT_USER.employee_id],
        ["Role",             CURRENT_USER.role],
        ["Email",            CURRENT_USER.email],
        ["Phone",            CURRENT_USER.phone],
        ["Department",       CURRENT_USER.department],
      ].map(([l,v]) => `<div class="panel-row"><span class="panel-label">${l}</span><span class="panel-value">${v}</span></div>`).join("")}
      <div class="panel-section-title">Activity</div>
      ${[
        ["Members Assigned", CURRENT_USER.members_assigned],
        ["Last Login",       CURRENT_USER.last_login],
      ].map(([l,v]) => `<div class="panel-row"><span class="panel-label">${l}</span><span class="panel-value">${v}</span></div>`).join("")}
    </div>`,

  notifications: () => `
    <div class="panel-header">
      <span class="panel-title">&#128276; Notifications</span>
      <button class="panel-close" onclick="closePanel()"></button>
    </div>
    <div class="panel-body">
      <div class="panel-section-title">Recent Alerts</div>
      ${[
        { dot:"#dc2626", text:"James Smith score jumped <strong>85 &rarr; 95</strong> &mdash; ER Visit Detected", time:"10 min ago" },
        { dot:"#eab308", text:"Claims lag detected &mdash; <strong>4 members</strong> have stale data (&gt;14 days)", time:"1 hr ago" },
        { dot:"#6366f1", text:"<strong>5 members</strong> are pending action &mdash; review required today", time:"2 hrs ago" },
        { dot:"#dc2626", text:"New Critical member added &mdash; <strong>Linda Davis</strong> scored 88", time:"3 hrs ago" },
        { dot:"#16a34a", text:"Michael Jones successfully <strong>actioned</strong> by care team", time:"4 hrs ago" },
      ].map(n => `
        <div class="notif-item">
          <div class="notif-dot" style="background:${n.dot}"></div>
          <div>
            <div class="notif-text">${n.text}</div>
            <div class="notif-time">${n.time}</div>
          </div>
        </div>`).join("")}
    </div>`,

  activity: () => `
    <div class="panel-header">
      <span class="panel-title">&#128203; My Activity</span>
      <button class="panel-close" onclick="closePanel()"></button>
    </div>
    <div class="panel-body">
      <div class="panel-section-title">Today &mdash; ${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</div>
      ${[
        { icon:"&#128222;", desc:"Called James Smith", time:"10:30 AM" },
        { icon:"&#9208;",   desc:"Deferred Linda Davis", time:"11:00 AM" },
        { icon:"&#8679;",   desc:"Escalated Patricia Brown", time:"11:30 AM" },
        { icon:"&#128172;", desc:"Submitted feedback - James Smith (False Positive)", time:"12:00 PM" },
        { icon:"&#10003;",  desc:"Actioned Michael Jones", time:"2:00 PM" },
      ].map(a => `
        <div class="activity-item">
          <div class="activity-icon">${a.icon}</div>
          <div>
            <div class="activity-desc">${a.desc}</div>
            <div class="activity-time">${a.time}</div>
          </div>
        </div>`).join("")}
    </div>`,

  settings: () => `
    <div class="panel-header">
      <span class="panel-title">&#9881;&#65039; Settings</span>
      <button class="panel-close" onclick="closePanel()"></button>
    </div>
    <div class="panel-body">
      <div class="panel-section-title">Notification Preferences</div>
      ${[
        ["Email Alerts", true],
        ["SMS Alerts",   false],
        ["Both (Email + SMS)", false],
      ].map(([l,on]) => `
        <div class="toggle-row">
          <span style="font-size:13px;color:#111827;">${l}</span>
          <button class="toggle ${on?'on':'off'}" onclick="this.classList.toggle('on');this.classList.toggle('off')"></button>
        </div>`).join("")}

      <div class="panel-section-title">Alert Threshold</div>
      <div class="panel-row">
        <span class="panel-label">Alert me when score &gt;</span>
        <input type="number" value="80" min="0" max="100"
          style="width:64px;padding:4px 8px;border:1px solid #e5e7eb;border-radius:8px;font-size:13px;text-align:center;font-family:inherit;color:#111827;">
      </div>

      <div class="panel-section-title">Dashboard Columns</div>
      ${["Risk Score","Risk Tier","Top Risk Reason","Freshness","Action"].map(col => `
        <div class="toggle-row">
          <span style="font-size:13px;color:#111827;">${col}</span>
          <button class="toggle on" onclick="this.classList.toggle('on');this.classList.toggle('off')"></button>
        </div>`).join("")}

      <div class="panel-section-title">Preferences</div>
      ${[["Language","English"],["Time Zone","UTC5 (Eastern)"]].map(([l,v]) => `
        <div class="panel-row">
          <span class="panel-label">${l}</span>
          <span class="panel-value">${v}</span>
        </div>`).join("")}

      <div class="panel-section-title">Security</div>
      <button style="width:100%;padding:10px;border:1px solid #e5e7eb;border-radius:10px;background:#fff;font-family:inherit;font-size:13px;font-weight:600;color:#6366f1;cursor:pointer;transition:background 0.12s;" onmouseover="this.style.background='#eef0ff'" onmouseout="this.style.background='#fff'">
        &#128274; Change Password
      </button>
    </div>`,

  help: () => `
    <div class="panel-header">
      <span class="panel-title">&#10067; Help & Support</span>
      <button class="panel-close" onclick="closePanel()"></button>
    </div>
    <div class="panel-body">
      <div class="panel-section-title">Resources</div>
      ${[
        ["&#128218;", "User Guide / Manual",         "Full documentation for the MTM Care Manager platform"],
        ["&#128203;", "How to Use the Worklist",      "Step-by-step guide to prioritising and actioning members"],
        ["&#128172;", "How to Submit Feedback",       "Guide to submitting accurate / false positive feedback"],
        ["&#127909;", "Training Videos",              "Video walkthroughs for new care managers"],
      ].map(([icon, title, sub]) => `
        <div class="help-item">
          <span class="help-icon">${icon}</span>
          <div>
            <div style="font-weight:600;font-size:13px;">${title}</div>
            <div style="font-size:11px;color:#6b7280;margin-top:2px;">${sub}</div>
          </div>
        </div>`).join("")}
      <div class="panel-section-title">Contact</div>
      ${[
        ["&#128222;", "Contact IT Support",  "it-support@infinite.com"],
        ["&#128030;", "Report a Bug",        "Submit via the internal ticketing portal"],
      ].map(([icon, title, sub]) => `
        <div class="help-item">
          <span class="help-icon">${icon}</span>
          <div>
            <div style="font-weight:600;font-size:13px;">${title}</div>
            <div style="font-size:11px;color:#6b7280;margin-top:2px;">${sub}</div>
          </div>
        </div>`).join("")}
    </div>`,

  logout: () => `
    <div class="panel-header">
      <span class="panel-title">&#128682; Logout</span>
      <button class="panel-close" onclick="closePanel()"></button>
    </div>
    <div class="panel-body">
      <div style="text-align:center;padding:32px 0;">
        <div style="font-size:48px;margin-bottom:16px;">&#128682;</div>
        <div style="font-weight:700;font-size:16px;color:#111827;margin-bottom:8px;">Goodbye, ${CURRENT_USER.name.split(" ")[0]}!</div>
        <div style="font-size:13px;color:#6b7280;margin-bottom:28px;">Are you sure you want to log out of SENZAI MTM?</div>
        <button onclick="alert('Logged out successfully.')" style="width:100%;padding:12px;background:#dc2626;color:#fff;border:none;border-radius:10px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;margin-bottom:10px;transition:background 0.15s;" onmouseover="this.style.background='#b91c1c'" onmouseout="this.style.background='#dc2626'">
          Confirm Logout
        </button>
        <button onclick="closePanel()" style="width:100%;padding:12px;background:#f3f4f6;color:#374151;border:none;border-radius:10px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.15s;" onmouseover="this.style.background='#e5e7eb'" onmouseout="this.style.background='#f3f4f6'">
          Cancel
        </button>
      </div>
    </div>`,
};

//  Live Data

const API_BASE = "http://localhost:8000";
let MEMBERS = [];

const TIER = {
  CRITICAL: { color: "#dc2626", bg: "rgba(220,38,38,0.08)" },
  HIGH:     { color: "#ea580c", bg: "rgba(234,88,12,0.08)" },
  MODERATE: { color: "#ca8a04", bg: "rgba(202,138,4,0.08)" },
  LOW:      { color: "#16a34a", bg: "rgba(22,163,74,0.08)" },
};

const MODEL_VERSION = "v2.1.0";
const LAST_SCORED = "2026-06-15 09:41 UTC";

//  Helpers 

function tierBadge(tier) {
  const t = TIER[tier] || TIER.LOW;
  return `<span class="tier-badge" style="color:${t.color};background:${t.bg};border-color:${t.color}">${tier}</span>`;
}

function scoreRing(score, tier) {
  const t = TIER[tier] || TIER.LOW;
  return `<span class="score-ring" style="color:${t.color};border-color:${t.color}">${score}</span>`;
}

function gapBadge(r) {
  if (r.status === "gap") {
    return `<span class="status-badge" style="color:#dc2626;background:rgba(220,38,38,0.08);border-color:#dc2626">Gap ${r.gap_days}d</span>`;
  }
  return `<span class="status-badge" style="color:#16a34a;background:rgba(22,163,74,0.08);border-color:#16a34a">On track</span>`;
}

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

function dateRangeCell(enrollIso, scoredIso) {
  const from = fmtDate(enrollIso);
  const to   = fmtDate(scoredIso);
  let duration = "";
  if (enrollIso && scoredIso) {
    const a = new Date(enrollIso), b = new Date(scoredIso);
    const totalMonths = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (totalMonths < 1) {
      duration = "< 1 month";
    } else if (totalMonths < 12) {
      duration = `${totalMonths} month${totalMonths !== 1 ? "s" : ""}`;
    } else {
      const yrs = Math.floor(totalMonths / 12);
      const mos = totalMonths % 12;
      duration = `${yrs} yr${yrs !== 1 ? "s" : ""}${mos ? " " + mos + " mo" : ""}`;
    }
  }
  return `
    <div style="font-size:12px;color:#374151;line-height:1.6;">
      <span style="color:#6b7280;font-size:11px;">from</span> <strong>${from}</strong>
      <span style="color:#6b7280;font-size:11px;"> to </span> <strong>${to}</strong>
      ${duration ? `<div style="font-size:11px;color:#6366f1;font-weight:600;margin-top:1px;">(${duration})</div>` : ""}
    </div>`;
}

function activeBadge() {
  return `<span class="status-badge" style="color:#ca8a04;background:rgba(202,138,4,0.08);border-color:#ca8a04">Active</span>`;
}

//  Screen Router 

function showScreen(name, memberId = null) {
  if (name === "detail" && memberId) {
    openModal(memberId);
    return;
  }

  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-tab[data-screen]").forEach(t => t.classList.remove("active"));

  if (name === "worklist") {
    document.getElementById("screen-worklist").classList.add("active");
    document.getElementById("tab-worklist").classList.add("active");
  } else if (name === "dashboard") {
    renderDashboard();
    document.getElementById("screen-dashboard").classList.add("active");
    document.getElementById("tab-dashboard").classList.add("active");
  }
}

//  Member Detail Modal 

async function openModal(memberId) {
  _currentMemberId = memberId;
  document.getElementById("member-modal-backdrop").style.display = "block";
  document.getElementById("member-modal").style.display = "block";
  document.body.style.overflow = "hidden";
  document.getElementById("member-detail-content").innerHTML = `
    <div style="padding:64px;text-align:center;">
      <div style="width:40px;height:40px;border:3px solid #e5e7eb;border-top-color:#6366f1;border-radius:50%;animation:spin 0.7s linear infinite;margin:0 auto 16px;"></div>
      <div style="font-size:14px;color:#6b7280;">Loading member details...</div>
    </div>`;
  try {
    const res = await fetch(`${API_BASE}/member/${memberId}/detail`);
    if (!res.ok) throw new Error("Not found");
    const data = await res.json();
    const idx = MEMBERS.findIndex(x => x.member_id === memberId);
    if (idx !== -1) {
      const m = MEMBERS[idx];
      m.age        = data.age        || "—";
      m.gender     = data.gender     || "";
      m.plan_type  = data.plan_type  || "";
      m.state      = data.state      || "";
      m.cm_assigned = data.cm_assigned || "—";
      if (data.first_name) m.first_name = data.first_name;
      if (data.last_name)  m.last_name  = data.last_name;
      m.diagnoses        = (data.diagnoses        || []).map(d => d.label  || String(d));
      m.medications      = (data.medications      || []).map(d => d.label  || String(d));
      m.refill_adherence = (data.refill_adherence || []);
      m.er_visits        = (data.er_visits        || []);
    }
    renderDetail(memberId);
  } catch (e) {
    document.getElementById("member-detail-content").innerHTML = `
      <div style="padding:48px;text-align:center;color:#dc2626;font-size:14px;">
        Failed to load member details. Please try again.
      </div>`;
  }
}

function closeModal() {
  document.getElementById("member-modal-backdrop").style.display = "none";
  document.getElementById("member-modal").style.display = "none";
  document.body.style.overflow = "";
}

let CARE_MANAGERS = [];
let _availableCms  = [];

async function loadCareManagers() {
  try {
    const res = await fetch(`${API_BASE}/care-managers`);
    if (!res.ok) return;
    const rows = await res.json();
    CARE_MANAGERS = rows.map(r => ({
      name:        r.cm_name     || "",
      role:        r.role        || r.department || "",
      employee_id: r.employee_id || "",
      cm_id:       r.cm_id       || "",
    }));
  } catch (_) {}
}

//  View More Popup

function openViewMore(section) {
  const m = MEMBERS.find(x => x.member_id === _currentMemberId);
  if (!m) return;

  const config = {
    diagnoses:       { title: "Diagnosis History",  rows: m.diagnoses.map(d => ({ label: d, badge: 'active' })) },
    medications:     { title: "Medication List",     rows: m.medications.map(d => ({ label: d })) },
    refill_adherence:{ title: "Refill Adherence",   rows: m.refill_adherence.map(r => ({ label: r.drug, gap: r.gap_days })) },
    er_visits:       { title: "ER Visit History",   rows: m.er_visits.length ? m.er_visits.map(e => ({ label: e })) : [{ label: "No ER visits on record" }] },
  };

  const { title, rows } = config[section];
  document.getElementById("viewmore-title").textContent = title;
  document.getElementById("viewmore-list").innerHTML = rows.map(item => `
    <div style="padding:11px 20px;border-bottom:1px solid #f3f4f6;display:flex;align-items:center;justify-content:space-between;">
      <span style="font-size:13px;color:#111827;">${item.label}</span>
      ${item.badge === 'active' ? `<span style="font-size:11px;font-weight:600;color:#ca8a04;border:1px solid #ca8a04;border-radius:999px;padding:1px 8px;">Active</span>` : ''}
      ${item.gap !== undefined ? `<span style="font-size:11px;font-weight:600;color:${item.gap > 7 ? '#dc2626' : '#16a34a'};border:1px solid ${item.gap > 7 ? '#dc2626' : '#16a34a'};border-radius:999px;padding:1px 8px;">${item.gap > 7 ? item.gap + 'd gap' : 'On track'}</span>` : ''}
    </div>`).join("");

  document.getElementById("viewmore-backdrop").style.display = "block";
  const modal = document.getElementById("viewmore-modal");
  modal.style.display = "block";
  modal.style.animation = "popInScale 0.22s cubic-bezier(0.34,1.56,0.64,1)";
}

function closeViewMore() {
  document.getElementById("viewmore-backdrop").style.display = "none";
  document.getElementById("viewmore-modal").style.display = "none";
}

//  Defer Modal 

let _currentMemberId = null;
let _deferMemberId = null;

function openDeferModal(memberId) {
  _deferMemberId = memberId;
  document.getElementById("defer-reason").value = "";
  document.getElementById("defer-backdrop").style.display = "block";
  document.getElementById("defer-modal").style.display = "block";
  setTimeout(() => document.getElementById("defer-reason").focus(), 50);
}

function closeDeferModal() {
  _deferMemberId = null;
  document.getElementById("defer-backdrop").style.display = "none";
  document.getElementById("defer-modal").style.display = "none";
}

function confirmDefer() {
  const reason = document.getElementById("defer-reason").value.trim();
  if (!reason) {
    document.getElementById("defer-reason").style.borderColor = "#dc2626";
    document.getElementById("defer-reason").placeholder = "Reason is required.";
    return;
  }
  const memberId = _deferMemberId;
  closeDeferModal();
  setTimeout(() => showActionStatus("Deferring...", "Deferred Successfully", "Member has been deferred.", "#ca8a04", "rgba(202,138,4,0.1)", () => {
    const m = MEMBERS.find(x => x.member_id === memberId);
    if (m) { m.worklist_status = "deferred"; m._defer_reason = reason; }
    const actionRow = document.querySelector("#member-detail-content .action-row");
    if (actionRow) {
      actionRow.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#fefce8;border:1.5px solid #fde68a;border-radius:10px;animation:popInScale 0.22s cubic-bezier(0.34,1.56,0.64,1);">
          <div style="width:28px;height:28px;border-radius:50%;background:#fef9c3;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="14" height="14" fill="none" stroke="#ca8a04" stroke-width="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
          </div>
          <span style="font-size:13px;font-weight:700;color:#ca8a04;">Deferred</span>
        </div>`;
    }
  }), 170);
}

function showAcknowledge(memberId) {
  const m = MEMBERS.find(x => x.member_id === memberId);
  showActionStatus("Acknowledging...", "Acknowledged", "Member has been acknowledged.", "#16a34a", "rgba(22,163,74,0.1)", () => {
    if (m) m.worklist_status = "acknowledged";
    // Swap action row to view mode
    const actionRow = document.querySelector("#member-detail-content .action-row");
    if (actionRow) {
      actionRow.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:10px;">
          <div style="width:28px;height:28px;border-radius:50%;background:#dcfce7;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="14" height="14" fill="none" stroke="#16a34a" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
          </div>
          <span style="font-size:13px;font-weight:700;color:#16a34a;">Acknowledged</span>
          <span style="font-size:12px;color:#6b7280;margin-left:4px;">&#8212; ${new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})}</span>
        </div>`;
    }
    // Remove from worklist
    const idx = MEMBERS.findIndex(x => x.member_id === memberId);
    if (idx !== -1) MEMBERS.splice(idx, 1);
    renderWorklist();
  });
}

function showActionStatus(loadingText, successTitle, successSub, color, bgColor, onDone) {
  const existing = document.getElementById("action-status-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "action-status-overlay";
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:900;display:flex;align-items:center;justify-content:center;animation:fadeIn 0.2s ease;";

  overlay.innerHTML = `
    <div id="action-status-box" style="background:#fff;border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,0.18);padding:40px 48px;display:flex;flex-direction:column;align-items:center;gap:16px;min-width:280px;animation:popInScale 0.25s cubic-bezier(0.34,1.56,0.64,1);">
      <div id="action-status-icon"><div class="reassign-spinner"></div></div>
      <div id="action-status-title" style="font-size:15px;font-weight:700;color:#111827;">${loadingText}</div>
      <div id="action-status-sub" style="font-size:13px;color:#6b7280;text-align:center;">Please wait...</div>
    </div>`;

  document.body.appendChild(overlay);

  setTimeout(() => {
    document.getElementById("action-status-icon").innerHTML = `
      <div style="width:56px;height:56px;border-radius:50%;background:${bgColor};display:flex;align-items:center;justify-content:center;animation:popInScale 0.3s cubic-bezier(0.34,1.56,0.64,1);">
        <svg width="28" height="28" fill="none" stroke="${color}" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
      </div>`;
    document.getElementById("action-status-title").textContent = successTitle;
    document.getElementById("action-status-title").style.color = color;
    document.getElementById("action-status-sub").textContent = successSub;

    setTimeout(() => {
      overlay.style.animation = "fadeOut 0.2s ease forwards";
      setTimeout(() => { overlay.remove(); if (onDone) onDone(); }, 200);
    }, 2000);
  }, 1500);
}

// Reassign Modal 

let _reassignMemberId  = null;
let _myReassignedIds   = [];

function openReassignModal(memberId) {
  _reassignMemberId = memberId;
  const m = MEMBERS.find(x => x.member_id === memberId);
  document.getElementById("reassign-member-name").textContent = m ? (m.member_name || `${m.first_name} ${m.last_name}`) : memberId;

  // Exclude the currently logged-in care manager
  let loggedInEmpId = null;
  try {
    const u = JSON.parse(sessionStorage.getItem("mtm_user") || "{}");
    loggedInEmpId = u.employee_id || null;
  } catch (_) {}
  _availableCms = CARE_MANAGERS.filter(cm => cm.employee_id !== loggedInEmpId);

  const list = document.getElementById("reassign-cm-list");
  if (_availableCms.length === 0) {
    list.innerHTML = `<div style="padding:24px;text-align:center;font-size:13px;color:#6b7280;">No other care managers available.</div>`;
  } else {
    list.innerHTML = _availableCms.map((cm, i) => `
      <button onclick="confirmReassign(${i})" class="reassign-cm-btn" style="display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;background:transparent;border:none;border-bottom:1px solid #f3f4f6;cursor:pointer;text-align:left;transition:background 0.15s,transform 0.15s;animation:fadeSlideIn 0.2s ease both;animation-delay:${i * 50}ms;" onmouseover="this.style.background='#f3f4ff';this.style.transform='translateX(4px)'" onmouseout="this.style.background='transparent';this.style.transform='translateX(0)'">
        <div style="width:38px;height:38px;border-radius:50%;background:#e0e7ff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#6366f1;flex-shrink:0;transition:background 0.15s;">${cm.name.split(" ").map(w=>w[0]).slice(0,2).join("")}</div>
        <div style="flex:1;">
          <div style="font-size:13px;font-weight:600;color:#111827;">${cm.name}</div>
          <div style="font-size:11px;color:#6b7280;margin-top:1px;">${cm.role}</div>
        </div>
        <svg width="14" height="14" fill="none" stroke="#c7d2fe" stroke-width="2.5" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
      </button>`).join("");
  }
  const backdrop = document.getElementById("reassign-backdrop");
  const modal = document.getElementById("reassign-modal");
  backdrop.style.display = "block";
  backdrop.style.animation = "fadeIn 0.2s ease";
  modal.style.display = "block";
  modal.style.animation = "popIn 0.22s cubic-bezier(0.34,1.56,0.64,1)";
}

function closeReassignModal() {
  const modal = document.getElementById("reassign-modal");
  modal.style.animation = "popOut 0.16s ease forwards";
  setTimeout(() => {
    _reassignMemberId = null;
    document.getElementById("reassign-backdrop").style.display = "none";
    modal.style.display = "none";
    modal.style.animation = "";
  }, 150);
}

function confirmReassign(cmIndex) {
  const cm = _availableCms[cmIndex];
  const m = MEMBERS.find(x => x.member_id === _reassignMemberId);
  const memberId = _reassignMemberId;
  if (m) {
    m.cm_assigned = cm.name;
    m.worklist_status = "reassigned";
    if (!_myReassignedIds.includes(memberId)) _myReassignedIds.push(memberId);
  }
  closeReassignModal();
  setTimeout(() => {
    showReassignStatus(cm, memberId);
    _refreshReassignedCount();
  }, 170);
}

function _refreshReassignedCount() {
  const el = document.getElementById("stat-reassigned-count");
  if (el) el.textContent = _myReassignedIds.length;
}

function showReassignStatus(cm, memberId) {
  const existing = document.getElementById("reassign-status-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "reassign-status-overlay";
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:900;display:flex;align-items:center;justify-content:center;animation:fadeIn 0.2s ease;";

  overlay.innerHTML = `
    <div id="reassign-status-box" style="background:#fff;border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,0.18);padding:40px 48px;display:flex;flex-direction:column;align-items:center;gap:16px;min-width:280px;animation:popInScale 0.25s cubic-bezier(0.34,1.56,0.64,1);">
      <div id="reassign-status-icon">
        <div class="reassign-spinner"></div>
      </div>
      <div id="reassign-status-title" style="font-size:15px;font-weight:700;color:#111827;">Reassigning...</div>
      <div id="reassign-status-sub" style="font-size:13px;color:#6b7280;text-align:center;">Updating care manager assignment</div>
    </div>`;

  document.body.appendChild(overlay);

  // After 1.5s  switch to success state
  setTimeout(() => {
    document.getElementById("reassign-status-icon").innerHTML = `
      <div style="width:56px;height:56px;border-radius:50%;background:#dcfce7;display:flex;align-items:center;justify-content:center;animation:popIn 0.3s cubic-bezier(0.34,1.56,0.64,1);">
        <svg width="28" height="28" fill="none" stroke="#16a34a" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
      </div>`;
    document.getElementById("reassign-status-title").textContent = "Reassigned Successfully";
    document.getElementById("reassign-status-title").style.color = "#16a34a";
    document.getElementById("reassign-status-sub").innerHTML = `
      <span style="color:#374151;">Now assigned to</span><br>
      <strong style="color:#111827;font-size:14px;">${cm.name}</strong><br>
      <span style="font-size:11px;color:#6b7280;">${cm.role}</span>`;

    // Swap action row to view mode in open modal
    const actionRow = document.querySelector("#member-detail-content .action-row");
    if (actionRow) {
      actionRow.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:10px;animation:popInScale 0.22s cubic-bezier(0.34,1.56,0.64,1);">
          <div style="width:28px;height:28px;border-radius:50%;background:#dbeafe;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="14" height="14" fill="none" stroke="#2563eb" stroke-width="2.5" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0"/></svg>
          </div>
          <span style="font-size:13px;font-weight:700;color:#2563eb;">Reassigned</span>
          <span style="font-size:12px;color:#6b7280;">&#8212; to <strong style="color:#111827;">${cm.name}</strong></span>
        </div>`;
    }

    // Auto-close after 2s
    setTimeout(() => {
      overlay.style.animation = "fadeOut 0.2s ease forwards";
      setTimeout(() => overlay.remove(), 200);
    }, 2000);
  }, 1500);
}

//  Screen 1: Worklist 

let _scoreAsc = false;
let _tierFilter = "All";

function toggleScoreSort() {
  _scoreAsc = !_scoreAsc;
  const btn = document.getElementById("filter-score-btn");
  if (btn) btn.innerHTML = _scoreAsc ? "&#8593;" : "&#8595;";
  renderWorklist();
}

function toggleTierDropdown(e) {
  e.stopPropagation();
  const dd = document.getElementById("tier-filter-dropdown");
  if (!dd) return;
  const isOpen = dd.style.display !== "none";
  if (isOpen) { dd.style.display = "none"; return; }
  const rect = e.currentTarget.getBoundingClientRect();
  dd.style.top = (rect.bottom + 6) + "px";
  dd.style.left = rect.left + "px";
  dd.style.display = "block";
  const close = () => { dd.style.display = "none"; document.removeEventListener("click", close); };
  setTimeout(() => document.addEventListener("click", close), 0);
}

function goToTierFilter(tier) {
  _reassignedFilter = false;
  setTierFilter(tier);
  showScreen("worklist");
}

let _reassignedFilter = false;

function goToReassigned() {
  if (_myReassignedIds.length === 0) return;
  _reassignedFilter = true;
  _tierFilter = "All";
  const btn = document.getElementById("filter-tier-btn");
  if (btn) btn.innerHTML = `<svg width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M3 6h18M7 12h10M11 18h2"/></svg> All`;
  showScreen("worklist");
  renderWorklist();
}

function clearReassignedFilter() {
  _reassignedFilter = false;
  renderWorklist();
}

function setTierFilter(tier) {
  _reassignedFilter = false;
  _tierFilter = tier;
  const btn = document.getElementById("filter-tier-btn");
  if (btn) btn.innerHTML = `<svg width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M3 6h18M7 12h10M11 18h2"/></svg> ${tier}`;
  const dd = document.getElementById("tier-filter-dropdown");
  if (dd) dd.style.display = "none";
  renderWorklist();
}

function renderWorklist() {
  let base = _tierFilter === "All" ? [...MEMBERS] : MEMBERS.filter(m => m.risk_tier === _tierFilter);
  let filtered = _reassignedFilter ? base.filter(m => _myReassignedIds.includes(m.member_id)) : base;
  const sorted = filtered.sort((a, b) => _scoreAsc ? a.risk_score - b.risk_score : b.risk_score - a.risk_score);

  const label = _reassignedFilter
    ? `${filtered.length} reassigned member${filtered.length !== 1 ? "s" : ""}`
    : `${filtered.length} member${filtered.length !== 1 ? "s" : ""}${_tierFilter !== "All" ? "  " + _tierFilter : ""}`;
  document.getElementById("worklist-count-pill").textContent = label;

  const clearBtn = `
    <button onclick="clearReassignedFilter()" style="display:inline-flex;align-items:center;gap:6px;padding:7px 14px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;font-size:13px;font-weight:600;color:#374151;cursor:pointer;transition:background 0.15s;" onmouseover="this.style.background='#e5e7eb'" onmouseout="this.style.background='#f3f4f6'">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
      Back to Worklist
    </button>`;

  document.getElementById("worklist-freshness-alert").innerHTML =
    _reassignedFilter ? `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
        ${clearBtn}
        <span style="font-size:13px;color:#6b7280;">Showing <strong style="color:#6366f1;">Reassigned</strong> members</span>
      </div>` :
    _tierFilter !== "All" ? `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
        <button onclick="setTierFilter('All')" style="display:inline-flex;align-items:center;gap:6px;padding:7px 14px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;font-size:13px;font-weight:600;color:#374151;cursor:pointer;transition:background 0.15s;" onmouseover="this.style.background='#e5e7eb'" onmouseout="this.style.background='#f3f4f6'">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          Back to Worklist
        </button>
        <span style="font-size:13px;color:#6b7280;">Showing <strong style="color:#111827;">${_tierFilter}</strong> members</span>
      </div>` : "";

  document.getElementById("worklist-body").innerHTML = sorted.map((m, i) => `
    <tr data-member="${m.member_id}">
      <td style="color:var(--text-muted);font-weight:600;font-size:13px">${i + 1}</td>
      <td>
        <div class="member-name">${m.member_name || (m.first_name + " " + m.last_name).trim()}</div>
        <div class="member-meta">${m.member_id}${m.age && m.age !== "—" ? "  " + m.age + "y" : ""}${m.gender ? "  " + m.gender : ""}</div>
      </td>
      <td>${scoreRing(m.risk_score, m.risk_tier)}</td>
      <td>${tierBadge(m.risk_tier)}</td>
      <td style="font-size:13px;color:var(--text-secondary);max-width:240px">${m.risk_drivers[0]}</td>
      <td>${dateRangeCell(m.enrollment_date, m.scored_date)}</td>
      <td>
        <button class="btn btn-primary" data-action="view" data-member="${m.member_id}">
          Review
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </button>
      </td>
    </tr>
  `).join("");
}

//  Screen 2: Member Detail 

function renderDetail(memberId) {
  const m = MEMBERS.find(x => x.member_id === memberId);
  if (!m) return;
  const t = TIER[m.risk_tier] || TIER.LOW;

  document.getElementById("member-detail-content").innerHTML = `
    <div class="card detail-header" style="align-items:stretch;gap:0;">
      <div style="display:flex;align-items:center;gap:16px;flex:0 0 auto;padding-right:24px;border-right:1px solid #e5e7eb;">
        <div class="detail-avatar">${(m.first_name||"?")[0]}${(m.last_name||"")[0]||""}</div>
        <div class="detail-info">
          <h2 class="detail-name">${m.first_name} ${m.last_name}</h2>
          <div class="detail-meta">${m.member_id}  ${m.age} yrs  ${m.gender}  ${m.plan_type}  ${m.state}</div>
          <div class="detail-cm">Care Manager: ${m.cm_assigned}</div>
        </div>
      </div>
      <div style="flex:1;padding:0 24px;display:flex;flex-direction:column;justify-content:center;border-right:1px solid #e5e7eb;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6b7280;text-transform:uppercase;margin-bottom:10px;">AI Risk Drivers</div>
        ${m.risk_drivers.map(d => `
          <div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:6px;">
            <div style="width:7px;height:7px;border-radius:50%;background:${t.color};flex-shrink:0;margin-top:5px;"></div>
            <span style="font-size:13px;color:#374151;line-height:1.4;">${d}</span>
          </div>`).join("")}
      </div>
      <div class="detail-score-block" style="flex:0 0 auto;padding-left:24px;">
        <div class="detail-score" style="color:${t.color}">${m.risk_score}</div>
        <div style="margin-top:8px">${tierBadge(m.risk_tier)}</div>
        <div class="detail-score-label">AI Risk Score</div>
      </div>
    </div>

    <div class="action-row">
      ${m.worklist_status === "acknowledged" ? `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:10px;">
          <div style="width:28px;height:28px;border-radius:50%;background:#dcfce7;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="14" height="14" fill="none" stroke="#16a34a" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
          </div>
          <span style="font-size:13px;font-weight:700;color:#16a34a;">Acknowledged</span>
        </div>` :
      m.worklist_status === "deferred" ? `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#fefce8;border:1.5px solid #fde68a;border-radius:10px;">
          <div style="width:28px;height:28px;border-radius:50%;background:#fef9c3;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="14" height="14" fill="none" stroke="#ca8a04" stroke-width="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
          </div>
          <span style="font-size:13px;font-weight:700;color:#ca8a04;">Deferred</span>
        </div>` :
      m.worklist_status === "reassigned" ? `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:10px;">
          <div style="width:28px;height:28px;border-radius:50%;background:#dbeafe;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="14" height="14" fill="none" stroke="#2563eb" stroke-width="2.5" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0"/></svg>
          </div>
          <span style="font-size:13px;font-weight:700;color:#2563eb;">Reassigned</span>
          <span style="font-size:12px;color:#6b7280;">&#8212; to <strong style="color:#111827;">${m.cm_assigned || ""}</strong></span>
        </div>` : `
      <button class="btn-action actioned" onclick="showAcknowledge('${m.member_id}')">Acknowledged</button>
      <button class="btn-action deferred" onclick="openDeferModal('${m.member_id}')">Deferred</button>
      <button class="btn-action escalated" onclick="openReassignModal('${m.member_id}')">Reassign</button>`}
    </div>

    <div class="grid-2">
      <div class="card card-body" style="min-height:220px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div class="card-header" style="margin-bottom:0;">Diagnosis History</div>
          <button class="view-more-btn" onclick="openViewMore('diagnoses')">View More</button>
        </div>
        ${m.diagnoses.slice(0,4).map(d => `
          <div class="list-row">
            <span>${d}</span>
            ${activeBadge()}
          </div>`).join("")}
      </div>
      <div class="card card-body" style="min-height:220px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div class="card-header" style="margin-bottom:0;">Medication List</div>
          <button class="view-more-btn" onclick="openViewMore('medications')">View More</button>
        </div>
        ${m.medications.slice(0,4).map(med => `
          <div class="list-row"><span>${med}</span></div>`).join("")}
      </div>
    </div>

    <div class="grid-2">
      <div class="card card-body" style="min-height:220px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div class="card-header" style="margin-bottom:0;">Refill Adherence</div>
          <button class="view-more-btn" onclick="openViewMore('refill_adherence')">View More</button>
        </div>
        ${m.refill_adherence.slice(0,4).map(r => `
          <div class="list-row">
            <span>${r.drug}</span>
            ${gapBadge(r)}
          </div>`).join("")}
      </div>
      <div class="card card-body" style="min-height:220px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div class="card-header" style="margin-bottom:0;">ER Visit History</div>
          <button class="view-more-btn" onclick="openViewMore('er_visits')">View More</button>
        </div>
        ${m.er_visits.length
          ? m.er_visits.slice(0,4).map(e => `<div class="list-row"><span>${e}</span></div>`).join("")
          : `<div class="list-row"><span style="color:var(--text-muted)">No ER visits on record</span></div>`}
      </div>
    </div>

  `;
}

//  Screen 3: Dashboard 

function renderDashboard() {
  const tiers = { CRITICAL: 0, HIGH: 0, MODERATE: 0, LOW: 0 };
  MEMBERS.forEach(m => tiers[m.risk_tier]++);
  const total = MEMBERS.length;
  const staleCount = MEMBERS.filter(m => m.data_freshness_warning).length;

  document.getElementById("dashboard-content").innerHTML = `

    <div class="stats-grid">
      <div class="card stat-card hero-stat">
        <div class="stat-label">Total Members</div>
        <div class="stat-value">${total}</div>
        <div class="stat-sub">Active in program</div>
      </div>
      <div class="card stat-card hero-stat" id="stat-reassigned-card" onclick="goToReassigned()" style="cursor:pointer;transition:box-shadow 0.15s,transform 0.15s;border:2px solid transparent;" onmouseover="this.style.boxShadow='0 4px 20px rgba(99,102,241,0.15)';this.style.transform='translateY(-2px)';this.style.borderColor='#c7d2fe'" onmouseout="this.style.boxShadow='';this.style.transform='';this.style.borderColor='transparent'">
        <div class="stat-label" style="display:flex;align-items:center;gap:6px;">
          Worklist Reassigned
          <svg width="13" height="13" fill="none" stroke="#6366f1" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </div>
        <div class="stat-value" id="stat-reassigned-count">0</div>
        <div class="stat-sub">Reassigned this session</div>
      </div>
      <div class="card stat-card hero-stat">
        <div class="stat-label">Interventions Completed</div>
        <div class="stat-value">31</div>
        <div class="stat-sub">Actioned this month</div>
      </div>
    </div>

    <div class="section-title">Members by Risk Tier</div>
    <div class="tier-bar-wrap">
      <div class="tier-bar">
        ${Object.entries(tiers).map(([tier, count]) => {
          const pct = total ? (count / total) * 100 : 0;
          const color = (TIER[tier] || TIER.LOW).color;
          return pct > 0 ? `<div class="tier-bar-segment" style="width:${pct}%;background:${color}" title="${tier}: ${count}"></div>` : "";
        }).join("")}
      </div>
    </div>

    <div class="tier-grid">
      ${Object.entries(tiers).map(([tier, count]) => {
        const t = TIER[tier] || TIER.LOW;
        return `
          <div class="card tier-card" onclick="goToTierFilter('${tier}')" style="cursor:pointer;transition:box-shadow 0.15s,transform 0.15s;" onmouseover="this.style.boxShadow='0 4px 16px rgba(0,0,0,0.10)';this.style.transform='translateY(-2px)'" onmouseout="this.style.boxShadow='';this.style.transform=''">
            <div class="tier-count" style="color:${t.color}">${count}</div>
            ${tierBadge(tier)}
          </div>`;
      }).join("")}
    </div>
  `;
}

//  Event Delegation 

function initApp() {
  document.getElementById("nav-avatar").textContent   = CURRENT_USER.initials;
  document.getElementById("nav-user-name").textContent = CURRENT_USER.name;
  document.getElementById("dd-user-name").textContent  = CURRENT_USER.name;
  document.getElementById("dd-user-role").textContent  = `${CURRENT_USER.role} · ${CURRENT_USER.department}`;

  document.getElementById("nav-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".nav-tab[data-screen]");
    if (tab) showScreen(tab.dataset.screen);
  });

  document.getElementById("worklist-body").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action='view']");
    const row = e.target.closest("tr[data-member]");
    const memberId = btn?.dataset.member || row?.dataset.member;
    if (memberId) openModal(memberId);
  });

  document.getElementById("member-detail-content").addEventListener("click", (e) => {
    const actionBtn = e.target.closest(".btn-action");
    if (actionBtn) {
      actionBtn.closest(".action-row").querySelectorAll(".btn-action").forEach(b => {
        b.classList.remove("selected", "dimmed");
        b.classList.add("dimmed");
      });
      actionBtn.classList.remove("dimmed");
      actionBtn.classList.add("selected");
      return;
    }

    const feedbackBtn = e.target.closest(".btn-feedback");
    if (feedbackBtn) {
      feedbackBtn.closest(".feedback-row").querySelectorAll(".btn-feedback").forEach(b => b.classList.remove("selected"));
      feedbackBtn.classList.add("selected");
    }
  });

  loadWorklist();
  loadCareManagers();
}

async function loadWorklist() {
  document.getElementById("worklist-body").innerHTML = `
    <tr><td colspan="7" style="text-align:center;padding:48px;color:#6b7280;">
      <div style="width:32px;height:32px;border:3px solid #e5e7eb;border-top-color:#6366f1;border-radius:50%;animation:spin 0.7s linear infinite;margin:0 auto 12px;"></div>
      Loading members...
    </td></tr>`;
  try {
    const res = await fetch(`${API_BASE}/worklist`);
    if (!res.ok) throw new Error("API error");
    const rows = await res.json();
    MEMBERS = rows.map(row => {
      const nameParts = (row.member_name || "").trim().split(" ");
      const first_name = nameParts[0] || "Unknown";
      const last_name  = nameParts.slice(1).join(" ") || "";
      let risk_drivers = [];
      if (Array.isArray(row.risk_drivers)) {
        risk_drivers = row.risk_drivers;
      } else if (typeof row.risk_drivers === "string") {
        try { risk_drivers = JSON.parse(row.risk_drivers); } catch { risk_drivers = [row.risk_drivers]; }
      }
      const scored_date = row.scored_at ? row.scored_at.split("T")[0] : (row.scored_at || "");
      return {
        member_id:            String(row.member_id),
        member_name:          row.member_name || "",
        first_name,
        last_name,
        risk_score:           parseFloat(row.risk_score) || 0,
        risk_tier:            (row.risk_tier || "").toUpperCase(),
        risk_drivers:         Array.isArray(risk_drivers) ? risk_drivers : [String(risk_drivers)],
        scored_date,
        enrollment_date:      row.enrollment_date || null,
        worklist_status:      row.worklist_status,
        claims_lag_days:      row.claims_lag_days,
        data_freshness_warning: row.data_freshness_flag === "True" || row.data_freshness_flag === true,
        age:             "—",
        gender:          "",
        plan_type:       "",
        state:           "",
        cm_assigned:     "—",
        diagnoses:       [],
        medications:     [],
        refill_adherence:[],
        er_visits:       [],
      };
    });
    renderWorklist();
    renderDashboard();
  } catch (e) {
    document.getElementById("worklist-body").innerHTML = `
      <tr><td colspan="7" style="text-align:center;padding:48px;color:#dc2626;font-size:14px;">
        Failed to load worklist. Ensure the API is running at ${API_BASE}.
      </td></tr>`;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}


