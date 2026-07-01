/* ================================================================
   HSE MANAGEMENT SYSTEM — Stylesheet
   Developed by M de Wet
   ================================================================ */
:root {
  --navy:        #0D1B2A;
  --navy-mid:    #1A2E42;
  --navy-soft:   #243B55;
  --steel:       #344D6B;
  --mist:        #F0F4F8;
  --paper:       #FFFFFF;
  --line:        #DDE2EA;
  --line-soft:   #EDF0F4;
  --graphite:    #3A3D42;
  --slate:       #6B7A8D;
  --accent:      #F5C400;   /* overridden by JS from setup */
  --accent-dark: #D4A800;

  --signal-green:  #1A7A4A;
  --signal-amber:  #C97D10;
  --signal-red:    #B5271E;
  --signal-blue:   #1565A8;

  --green-tint:  #E8F5EE;
  --amber-tint:  #FEF3E2;
  --red-tint:    #FDECEA;
  --blue-tint:   #E8F0FB;
  --yellow-tint: #FFFBE6;

  --font:      'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-head: 'Barlow', 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', 'Consolas', monospace;

  --sidebar-w: 252px;
  --topbar-h:  52px;
  --radius:    5px;
  --radius-lg: 8px;
}
@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; height: 100%; }
body { font-family: var(--font); font-size: 13.5px; line-height: 1.5; color: var(--graphite); background: var(--mist); }
h1,h2,h3,h4,h5 { font-family: var(--font-head); color: var(--navy); margin: 0; }
a { color: var(--signal-blue); }
button { font-family: var(--font); cursor: pointer; }
input,select,textarea { font-family: var(--font); }

/* ---- APP SHELL ---- */
#app { display: flex; height: 100vh; overflow: hidden; }

/* SIDEBAR */
#sidebar {
  width: var(--sidebar-w); flex-shrink: 0;
  background: var(--navy);
  display: flex; flex-direction: column;
  overflow: hidden;
}
.brand-block {
  padding: 14px 16px 12px;
  border-bottom: 1px solid rgba(255,255,255,0.07);
  display: flex; align-items: center; gap: 10px; flex-shrink: 0;
}
.brand-icon {
  width: 36px; height: 36px; border-radius: 6px;
  background: var(--accent); color: var(--navy);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-head); font-weight: 800; font-size: 13px;
  flex-shrink: 0; overflow: hidden;
}
.brand-icon img { width:100%; height:100%; object-fit:cover; border-radius:6px; }
.brand-name { font-family: var(--font-head); font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brand-sub { font-size: 9.5px; color: var(--accent); text-transform: uppercase; letter-spacing: .08em; font-weight: 600; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

#nav-scroll { flex: 1; overflow-y: auto; padding: 6px 0 12px; }
#nav-scroll::-webkit-scrollbar { width: 4px; }
#nav-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 2px; }

.nav-section { margin-bottom: 2px; }
.nav-section-label { font-size: 9px; text-transform: uppercase; letter-spacing: .12em; color: rgba(255,255,255,0.26); padding: 11px 16px 4px; font-weight: 700; }
.nav-item {
  display: flex; align-items: center; gap: 9px;
  padding: 7px 16px; color: rgba(255,255,255,0.6);
  cursor: pointer; border-left: 3px solid transparent;
  font-size: 12.5px; transition: all .1s; user-select: none;
}
.nav-item:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,.9); }
.nav-item.active { background: rgba(245,196,0,0.12); border-left-color: var(--accent); color: #fff; font-weight: 600; }
.nav-item .n-icon { width: 17px; text-align: center; font-size: 13px; flex-shrink: 0; }
.nav-item .n-label { flex: 1; }
.nav-item .n-badge { font-size: 10px; background: var(--signal-red); color: #fff; border-radius: 8px; padding: 1px 6px; font-weight: 700; }

.sidebar-foot {
  padding: 10px 16px 12px;
  border-top: 1px solid rgba(255,255,255,0.07);
  font-size: 9.5px; color: rgba(255,255,255,0.28); flex-shrink: 0;
}
.sidebar-foot a { color: var(--accent); opacity: .8; text-decoration: none; }
.sidebar-foot a:hover { opacity: 1; }
#brand-footer { display: block; font-size: 9px; color: rgba(255,255,255,0.2); margin-top: 4px; }

/* MAIN */
#main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
#topbar {
  height: var(--topbar-h); background: var(--paper);
  border-bottom: 1px solid var(--line);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px; flex-shrink: 0; gap: 16px;
}
.topbar-title { font-family: var(--font-head); font-size: 16px; font-weight: 700; color: var(--navy); }
.topbar-right { display: flex; align-items: center; gap: 8px; }
#canvas { flex: 1; overflow-y: auto; padding: 22px 26px 60px; }
.view { max-width: 1200px; margin: 0 auto; display: none; }
.view.active { display: block; }

/* ---- COMPONENTS ---- */
/* Buttons */
.btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 13px; border-radius: var(--radius);
  border: 1px solid var(--line); background: var(--paper); color: var(--navy);
  font-size: 12.5px; font-weight: 500; white-space: nowrap; transition: all .1s;
}
.btn:hover { border-color: var(--navy-mid); background: var(--mist); }
.btn-primary { background: var(--navy); border-color: var(--navy); color: #fff; }
.btn-primary:hover { background: var(--navy-mid); }
.btn-accent { background: var(--accent); border-color: var(--accent); color: var(--navy); font-weight: 700; }
.btn-accent:hover { background: var(--accent-dark); border-color: var(--accent-dark); }
.btn-green { background: var(--signal-green); border-color: var(--signal-green); color: #fff; }
.btn-red { background: var(--signal-red); border-color: var(--signal-red); color: #fff; }
.btn-danger { color: var(--signal-red); }
.btn-danger:hover { background: var(--red-tint); border-color: var(--signal-red); }
.btn-sm { padding: 4px 9px; font-size: 11.5px; }
.btn:disabled { opacity: .4; cursor: not-allowed; }

/* Cards */
.card { background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius-lg); }
.card-pad { padding: 16px 18px; }
.card-header {
  padding: 12px 18px; border-bottom: 1px solid var(--line-soft);
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.card-header h3 { font-size: 13.5px; font-weight: 600; }

/* Grid */
.grid { display: grid; gap: 12px; }
.g2 { grid-template-columns: 1fr 1fr; }
.g3 { grid-template-columns: 1fr 1fr 1fr; }
.g4 { grid-template-columns: repeat(4,1fr); }

/* View head */
.view-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
.view-head h2 { font-size: 21px; font-weight: 800; margin-bottom: 2px; }
.view-head .desc { font-size: 11.5px; color: var(--slate); }
.view-head .actions { display: flex; gap: 8px; flex-shrink: 0; flex-wrap: wrap; }

/* Stats */
.stats-row { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 16px; }
.stat-card { background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 13px 15px; }
.stat-card .s-label { font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: var(--slate); font-weight: 600; }
.stat-card .s-value { font-family: var(--font-head); font-size: 26px; font-weight: 800; color: var(--navy); line-height: 1.1; margin: 5px 0 2px; }
.stat-card .s-sub { font-size: 10.5px; color: var(--slate); }

/* Forms */
.field { margin-bottom: 11px; }
.field label { display: block; font-size: 11.5px; font-weight: 600; color: var(--navy); margin-bottom: 4px; }
.field .hint { font-size: 10.5px; color: var(--slate); margin-top: 3px; }
.req::after { content:' *'; color: var(--signal-red); }
input[type=text],input[type=number],input[type=date],input[type=email],
input[type=tel],input[type=url],input[type=time],select,textarea {
  width: 100%; padding: 7px 9px;
  border: 1px solid #c8d0db; border-radius: var(--radius);
  font-size: 13px; color: var(--navy); background: #fff;
  transition: border-color .1s;
}
input:focus,select:focus,textarea:focus { outline: 2px solid var(--accent); outline-offset:0; border-color: var(--accent); }
textarea { resize: vertical; min-height: 60px; }
input[type=color]  { width:44px; height:34px; padding:2px; cursor:pointer; }
input[type=file]   { padding:5px; font-size:12px; }
input[type=checkbox] { width:auto; cursor:pointer; }
.cb-row { display:flex; align-items:center; gap:8px; margin-bottom:8px; cursor:pointer; }
.cb-row label { margin:0; font-size:12.5px; cursor:pointer; }
select[multiple] { min-height: 90px; }

/* Tables */
.tbl-wrap { overflow-x: auto; }
table { width:100%; border-collapse:collapse; font-size:12.5px; }
table th { text-align:left; font-size:10px; text-transform:uppercase; letter-spacing:.05em; color:var(--slate); font-weight:600; padding:7px 9px; border-bottom:2px solid var(--line-soft); background:var(--mist); white-space:nowrap; }
table td { padding:8px 9px; border-bottom:1px solid var(--line-soft); vertical-align:middle; }
table tr:last-child td { border-bottom:none; }
table tbody tr:hover td { background:#f5f7fa; }
table td.num,table th.num { text-align:right; font-family:var(--font-mono); }
.empty-row td { text-align:center; color:var(--slate); padding:28px; font-style:italic; }
.mono { font-family: var(--font-mono); }

/* Tabs */
.tabs { display:flex; gap:1px; border-bottom:2px solid var(--line-soft); margin-bottom:16px; flex-wrap:wrap; }
.tab { padding:7px 14px; font-size:12.5px; font-weight:500; color:var(--slate); cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-2px; white-space:nowrap; }
.tab:hover { color:var(--navy); }
.tab.active { color:var(--navy); border-bottom-color:var(--accent); font-weight:700; }

/* Pills */
.pill { display:inline-block; padding:2px 8px; border-radius:9px; font-size:10.5px; font-weight:700; white-space:nowrap; }
.pill-green  { background:var(--green-tint); color:var(--signal-green); }
.pill-red    { background:var(--red-tint);   color:var(--signal-red); }
.pill-amber  { background:var(--amber-tint); color:var(--signal-amber); }
.pill-blue   { background:var(--blue-tint);  color:var(--signal-blue); }
.pill-yellow { background:var(--yellow-tint);color:#8a6900; }
.pill-grey   { background:var(--line-soft);  color:var(--slate); }

/* Risk badges */
.risk-badge { display:inline-block; padding:2px 9px; border-radius:3px; font-size:11px; font-weight:700; }
.risk-vh { background:#B5271E; color:#fff; }
.risk-h  { background:#D45A10; color:#fff; }
.risk-m  { background:#C97D10; color:#fff; }
.risk-l  { background:#5BA03A; color:#fff; }
.risk-vl { background:#1A7A4A; color:#fff; }

/* Compliance strip */
.cs-strip { display:flex; border-radius:var(--radius-lg); overflow:hidden; margin-bottom:16px; border:1px solid var(--line); }
.cs-cell { flex:1; padding:9px 14px; display:flex; align-items:center; gap:9px; }
.cs-cell.red   { background:var(--red-tint);   border-right:1px solid #f0b8b4; }
.cs-cell.amber { background:var(--amber-tint);  border-right:1px solid #f0cf8a; }
.cs-cell.green { background:var(--green-tint); }
.cs-dot { width:11px; height:11px; border-radius:50%; flex-shrink:0; }
.cs-cell.red   .cs-dot { background:var(--signal-red); }
.cs-cell.amber .cs-dot { background:var(--signal-amber); }
.cs-cell.green .cs-dot { background:var(--signal-green); }
.cs-num { font-family:var(--font-head); font-size:22px; font-weight:800; line-height:1; }
.cs-cell.red   .cs-num { color:var(--signal-red); }
.cs-cell.amber .cs-num { color:var(--signal-amber); }
.cs-cell.green .cs-num { color:var(--signal-green); }
.cs-lbl { font-size:10.5px; color:var(--slate); line-height:1.3; }
.cs-lbl strong { display:block; font-size:11.5px; color:var(--graphite); }

/* Modal */
.modal-bg { position:fixed; inset:0; background:rgba(13,27,42,.6); display:none; align-items:center; justify-content:center; z-index:300; padding:18px; }
.modal-bg.open { display:flex; }
.modal { background:var(--paper); border-radius:var(--radius-lg); max-width:780px; width:100%; max-height:92vh; display:flex; flex-direction:column; box-shadow:0 24px 64px rgba(0,0,0,.35); }
.modal-head { padding:14px 18px; border-bottom:1px solid var(--line-soft); display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
.modal-head h3 { font-size:14.5px; font-weight:700; }
.modal-body { padding:18px; overflow-y:auto; flex:1; }
.modal-foot { padding:11px 18px; border-top:1px solid var(--line-soft); display:flex; justify-content:flex-end; gap:8px; flex-shrink:0; }
.modal-x { background:none; border:none; font-size:20px; color:var(--slate); cursor:pointer; padding:2px 6px; line-height:1; }
.modal-x:hover { color:var(--signal-red); }
.scrollbar-thin::-webkit-scrollbar { width:7px; }
.scrollbar-thin::-webkit-scrollbar-thumb { background:var(--line); border-radius:4px; }

/* Toast */
.toast { position:fixed; bottom:18px; right:18px; background:var(--navy); color:#fff; padding:10px 15px; border-radius:var(--radius-lg); font-size:13px; z-index:500; display:flex; align-items:center; gap:9px; box-shadow:0 8px 24px rgba(0,0,0,.28); opacity:0; transform:translateY(8px); transition:all .22s; pointer-events:none; max-width:340px; }
.toast.show { opacity:1; transform:translateY(0); }
.toast-dot { width:7px; height:7px; border-radius:50%; background:var(--accent); flex-shrink:0; }

/* Doc preview */
.doc-preview-wrap { background:#c0c8d0; padding:22px; border-radius:6px; overflow:auto; max-height:66vh; }
.doc-page { background:#fff; width:700px; min-height:880px; margin:0 auto; padding:44px 48px; box-shadow:0 4px 18px rgba(0,0,0,.2); font-size:12px; color:#222; }

/* PTW status */
.ptw-active { background:var(--signal-green);color:#fff;padding:4px 12px;border-radius:var(--radius);font-weight:700;font-size:11.5px; }
.ptw-closed { background:var(--slate);color:#fff;padding:4px 12px;border-radius:var(--radius);font-weight:700;font-size:11.5px; }
.ptw-draft  { background:#c8d0db;color:var(--navy);padding:4px 12px;border-radius:var(--radius);font-weight:700;font-size:11.5px; }

/* Info / warn boxes */
.info-box  { background:var(--blue-tint); border:1px solid #b8d0f0; border-radius:var(--radius); padding:9px 13px; font-size:12px; color:#1a3a6b; margin-bottom:12px; }
.warn-box  { background:var(--amber-tint);border:1px solid #f0c880; border-radius:var(--radius); padding:9px 13px; font-size:12px; color:#6a3d00; margin-bottom:12px; }
.success-box{ background:var(--green-tint);border:1px solid #9dd4b5;border-radius:var(--radius); padding:9px 13px; font-size:12px; color:#0d4a28; margin-bottom:12px; }

/* Ref badges */
.ref { font-family:var(--font-mono); font-size:11px; color:var(--slate); }
.reg-ref { display:inline-flex; align-items:center; font-family:var(--font-mono); font-size:10px; background:var(--blue-tint); color:var(--signal-blue); border:1px solid #b8d0f0; border-radius:3px; padding:1px 5px; }

/* List editor (setup) */
.list-editor { border:1px solid var(--line); border-radius:var(--radius); padding:10px; background:var(--mist); }
.list-editor-items { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:6px; min-height:28px; }
.list-item { display:flex; align-items:center; gap:5px; background:var(--paper); border:1px solid var(--line); border-radius:var(--radius); padding:3px 8px; font-size:12px; }
.list-item span { color:var(--navy); }

/* Employee profile card */
.emp-profile { display:grid; grid-template-columns:160px 1fr; gap:20px; }
.emp-avatar { width:120px; height:120px; border-radius:50%; background:var(--mist); border:3px solid var(--line); display:flex; align-items:center; justify-content:center; font-size:36px; color:var(--slate); overflow:hidden; }
.emp-avatar img { width:100%; height:100%; object-fit:cover; }

/* Reward badge */
.reward-badge { display:inline-flex; align-items:center; gap:6px; background:var(--yellow-tint); border:1px solid #e8c800; border-radius:var(--radius); padding:4px 10px; font-size:12px; font-weight:600; color:#6a5200; }

/* Dashboard alert rows */
.db-alert { display:flex; align-items:center; gap:10px; padding:8px 12px; border-radius:var(--radius); margin-bottom:7px; font-size:12.5px; cursor:pointer; }
.db-alert:hover { opacity:.85; }
.db-alert.red    { background:var(--red-tint);   border:1px solid #f0b8b4; }
.db-alert.amber  { background:var(--amber-tint);  border:1px solid #f0cf8a; }
.db-alert.green  { background:var(--green-tint);  border:1px solid #9dd4b5; }
.db-alert.grey   { background:var(--mist);        border:1px solid var(--line); }
.db-alert .da-icon { font-size:15px; flex-shrink:0; }
.db-alert .da-text { flex:1; }
.db-alert .da-arrow { color:var(--signal-blue); font-size:12px; font-weight:700; }

/* Utility */
.flex { display:flex; } .flex-between { display:flex; justify-content:space-between; align-items:center; }
.gap-8 { gap:8px; } .gap-12 { gap:12px; }
.mt-8 { margin-top:8px; } .mt-12 { margin-top:12px; } .mt-16 { margin-top:16px; }
.mb-8 { margin-bottom:8px; } .mb-12 { margin-bottom:12px; }
.divider { height:1px; background:var(--line-soft); margin:14px 0; }
.text-muted { color:var(--slate); } .text-red { color:var(--signal-red); }
.text-green { color:var(--signal-green); } .text-amber { color:var(--signal-amber); }
.bold { font-weight:700; } .small { font-size:11px; }
.section-head { font-size:11px; font-weight:700; color:var(--slate); text-transform:uppercase; letter-spacing:.06em; margin-bottom:8px; padding-bottom:4px; border-bottom:1px solid var(--line-soft); }
.rate-box { background:var(--mist); border:1px solid var(--line); border-radius:var(--radius); padding:10px 14px; margin-bottom:12px; }
.rate-grid { display:grid; grid-template-columns:repeat(5,1fr); gap:8px; }
.rate-item .r-label { font-size:9.5px; color:var(--slate); text-transform:uppercase; letter-spacing:.04em; }
.rate-item .r-val { font-family:var(--font-head); font-size:22px; font-weight:800; line-height:1.1; }

/* Trend bar chart */
.trend-bars { display:flex; gap:3px; align-items:flex-end; height:80px; padding-bottom:0; }
.trend-bar-wrap { display:flex; flex-direction:column; align-items:center; gap:3px; flex:1; }
.trend-bar { width:100%; border-radius:2px 2px 0 0; min-height:2px; }
.trend-label { font-size:8.5px; color:var(--slate); white-space:nowrap; }
.trend-val { font-size:8.5px; font-family:var(--font-mono); color:var(--graphite); }

/* Permit status */
.ptw-strip { padding:6px 14px; border-radius:var(--radius); font-weight:700; font-size:12px; display:inline-block; }

@media print {
  #sidebar,#topbar,.no-print { display:none !important; }
  #canvas { padding:0; overflow:visible; }
  body { background:#fff; }
}

/* ---- LETTERHEAD DESIGNER ---- */
.lh-designer-grid { display:grid; grid-template-columns: 380px 1fr; gap:16px; align-items:start; }
@media (max-width: 980px) { .lh-designer-grid { grid-template-columns: 1fr; } }
.lh-controls { max-height: calc(100vh - 160px); overflow-y:auto; padding-right:4px; }
.opt-cards { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:4px; }
.opt-card { border:1.5px solid var(--line); border-radius:var(--radius); padding:9px 10px; cursor:pointer; font-size:11.5px; font-weight:600; color:var(--slate); text-align:center; transition:.12s; }
.opt-card:hover { border-color:var(--steel); color:var(--navy); }
.opt-card.active { border-color:var(--accent); background:var(--yellow-tint); color:var(--navy); }
.check-row { display:flex; align-items:center; gap:8px; padding:6px 0; border-bottom:1px solid var(--line-soft); font-size:12px; }
.check-row:last-child { border-bottom:none; }
.check-row label { flex:1; font-weight:500; color:var(--graphite); cursor:pointer; }
.check-row input[type=checkbox] { width:16px; height:16px; }
input[type=range] { width:100%; accent-color: var(--accent); cursor:pointer; }
.range-row { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
.range-row .range-val { width:52px; text-align:right; font-family:var(--font-mono); font-size:11px; color:var(--slate); flex-shrink:0; }
.lh-preview-wrap { background:#c0c8d0; padding:18px; border-radius:6px; overflow:auto; max-height:calc(100vh - 160px); position:sticky; top:0; }
.lh-preview-page { background:#fff; width:720px; margin:0 auto; box-shadow:0 4px 18px rgba(0,0,0,.2); font-size:12px; color:#222; }
.lh-section-title { font-size:11.5px; font-weight:700; color:var(--navy); text-transform:uppercase; letter-spacing:.04em; margin:16px 0 8px; }
.lh-section-title:first-child { margin-top:0; }
