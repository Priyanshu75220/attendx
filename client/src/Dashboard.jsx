import { useMemo, useState } from 'react'
import AdminPanel from './AdminPanel.jsx'
import TeacherPanel from './TeacherPanel.jsx'
import StudentAttendance from './StudentAttendance.jsx'
import { Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, CalendarDays, CheckCircle2, ChevronDown, Clock3, Download, LayoutDashboard, LogOut, MapPin, Plus, QrCode, Search, Settings, ShieldCheck, Users, XCircle } from 'lucide-react'

const roleConfig = {
  admin: { title: 'Admin overview', subtitle: 'Monitor attendance and manage your campus.', nav: ['Overview', 'Students', 'Teachers', 'Classes', 'Reports', 'Settings'] },
  teacher: { title: 'Teacher dashboard', subtitle: 'Manage your classes and track attendance.', nav: ['Overview', 'My classes', 'Live sessions', 'Attendance', 'Reports'] },
  student: { title: 'Student dashboard', subtitle: 'Your attendance, classes and academic activity.', nav: ['Overview', 'My attendance', 'Timetable', 'History'] }
}

const statsByRole = {
  admin: [['Total students', '1,248', '+8.2%', Users], ['Teachers', '64', '+2 this month', BookOpen], ['Attendance today', '87.6%', '+4.3%', Activity], ['Active sessions', '12', 'Across campus', QrCode]],
  teacher: [['My students', '86', 'Across 3 classes', Users], ['Average attendance', '91.4%', '+2.1%', Activity], ['Classes today', '4', '2 completed', CalendarDays], ['Live sessions', '1', 'Session active', QrCode]],
  student: [['Overall attendance', '86.8%', '+1.4%', Activity], ['Classes attended', '104', 'This semester', CheckCircle2], ['Classes missed', '16', 'This semester', XCircle], ['Next class', '10:30 AM', 'Data Structures', Clock3]]
}

const recent = [
  { subject: 'Data Structures', person: 'CSE-28 · Room 204', time: 'Today, 09:00 AM', status: 'Present' },
  { subject: 'Database Management', person: 'CSE-28 · Lab 3', time: 'Yesterday, 02:00 PM', status: 'Present' },
  { subject: 'Operating Systems', person: 'CSE-28 · Room 108', time: 'Yesterday, 11:00 AM', status: 'Absent' },
  { subject: 'Computer Networks', person: 'CSE-28 · Room 204', time: 'Mon, 09:00 AM', status: 'Present' }
]

export default function Dashboard({ role = 'student', user, onLogout }) {
  const [active, setActive] = useState('Overview')
  const [query, setQuery] = useState('')
  const config = roleConfig[role] || roleConfig.student
  const stats = statsByRole[role] || statsByRole.student
  const rows = useMemo(() => recent.filter(r => (r.subject + r.person).toLowerCase().includes(query.toLowerCase())), [query])
  const [showQr, setShowQr] = useState(false)

  return <div className="dash-shell">
    <aside className="dash-sidebar">
      <a className="brand dash-brand" href="#" onClick={e => e.preventDefault()}><span className="brand-mark"><QrCode size={21}/></span><span>Attend<span className="brand-accent">X</span></span></a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="dash-nav">{config.nav.map((item, i) => <button key={item} className={active === item ? 'dash-nav-item selected' : 'dash-nav-item'} onClick={() => setActive(item)}>{i === 0 ? <LayoutDashboard/> : item.toLowerCase().includes('class') ? <BookOpen/> : item.toLowerCase().includes('report') || item.toLowerCase().includes('history') ? <Activity/> : item.toLowerCase().includes('setting') ? <Settings/> : item.toLowerCase().includes('attendance') ? <CheckCircle2/> : <Users/>}<span>{item}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="campus-card"><ShieldCheck size={17}/><div><b>Campus secure</b><span>AttendX protection active</span></div></div><button className="dash-nav-item" onClick={onLogout}><LogOut/><span>Sign out</span></button></div>
    </aside>
    <main className="dash-main">
      <header className="dash-topbar"><div className="dash-breadcrumb">Workspace <span>/</span> {active}</div><div className="dash-top-actions"><button className="icon-action" aria-label="Search"><Search size={18}/></button><button className="icon-action notification-button" aria-label="Notifications"><Bell size={18}/><i/></button><div className="profile-chip"><div className="avatar">{role[0].toUpperCase()}</div><div><b>{user?.name || (role === 'admin' ? 'Campus Admin' : role === 'teacher' ? 'Faculty Member' : 'Student Account')}</b><span>{user?.email || role[0].toUpperCase()+role.slice(1)}</span></div><ChevronDown size={15}/></div></div></header>
      {role === "admin" && ["Students", "Teachers", "Classes"].includes(active) ? <section className="dash-content"><AdminPanel section={active}/></section> : role === "teacher" && ["My classes", "Live sessions"].includes(active) ? <section className="dash-content"><TeacherPanel/></section> : role === "student" && ["My attendance", "History"].includes(active) ? <section className="dash-content"><StudentAttendance/></section> : <section className="dash-content">
        <div className="dash-heading"><div><div className="dash-eyebrow">THURSDAY, DECEMBER 31, 2026</div><h1>{config.title}</h1><p>{config.subtitle}</p></div><div className="heading-actions"><button className="outline-action" onClick={() => setActive('Reports')}><Download size={16}/> Export report</button>{role !== 'student' && <button className="primary-action" onClick={() => role === 'teacher' ? setActive('Live sessions') : setShowQr(true)}><Plus size={17}/> {role === 'teacher' ? 'Start class' : 'Create session'}</button>}</div></div>
        <div className="stats-grid">{stats.map(([label, value, trend, Icon]) => <article className="stat-card" key={label}><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className="stat-trend"><ArrowUpRight size={14}/><span>{trend}</span></div></article>)}</div>
        <div className="dash-panels">
          <section className="panel attendance-panel"><div className="panel-heading"><div><h2>{role === 'student' ? 'Recent attendance' : 'Attendance activity'}</h2><p>Latest class attendance records</p></div><button className="view-link" onClick={() => setActive(role === 'student' ? 'History' : 'Attendance')}>View all <ArrowDownRight size={14}/></button></div>
            <div className="table-tools"><div className="search-field"><Search size={15}/><input placeholder="Search classes..." value={query} onChange={e => setQuery(e.target.value)}/></div><button className="filter-button">Last 7 days <ChevronDown size={14}/></button></div>
            <div className="attendance-table"><div className="table-row table-head"><span>CLASS / SUBJECT</span><span>DATE & TIME</span><span>STATUS</span></div>{rows.map(r => <div className="table-row" key={r.subject}><div className="subject-cell"><span className="subject-dot"/><div><b>{r.subject}</b><small>{r.person}</small></div></div><span className="date-cell">{r.time}</span><span><i className={r.status === 'Present' ? 'status-pill present' : 'status-pill absent'}>{r.status}</i></span></div>)}{rows.length === 0 && <div className="empty-state">No matching attendance records.</div>}</div>
          </section>
          <aside className="panel side-panel"><div className="panel-heading"><div><h2>{role === 'student' ? 'Next class' : 'Live session'}</h2><p>{role === 'student' ? 'Your upcoming schedule' : 'Real-time classroom status'}</p></div><span className="live-dot"/></div>
            <div className="next-class-card"><div className="class-date"><CalendarDays size={17}/><span>Today · 10:30 AM</span></div><h3>{role === 'student' ? 'Database Management' : role === 'teacher' ? 'Data Structures' : 'CSE Department'}</h3><div className="class-meta"><span><MapPin size={14}/> Room 204</span><span><Clock3 size={14}/> 50 minutes</span></div><div className="class-footer"><span>{role === 'student' ? 'Dr. A. Sharma' : role === 'teacher' ? 'CSE-28 · 42 students' : '12 sessions running'}</span><span className="class-tag">{role === 'student' ? 'Upcoming' : 'Active'}</span></div></div>
            {role === 'student' ? <button className="scan-button" onClick={() => setActive('My attendance')}><QrCode size={17}/> Scan attendance QR</button> : <button className="scan-button" onClick={() => setActive('Live sessions')}><QrCode size={17}/> Display live QR code</button>}
            <div className="location-note"><MapPin size={15}/><span>Location verification is required during check-in.</span></div>
          </aside>
        </div>
        <div className="dash-footnote"><ShieldCheck size={15}/> Attendance data is protected. Location is used only as a supporting verification signal.</div>
      </section>}
    </main>
    {showQr && <div className="modal-backdrop" onClick={() => setShowQr(false)}><div className="qr-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowQr(false)}><XCircle size={20}/></button><div className="stat-icon modal-icon"><QrCode size={23}/></div><h2>{role === 'student' ? 'Scan class QR' : 'Session preview'}</h2><p>{role === 'student' ? 'QR scanning will activate after connecting the attendance API.' : 'Live QR generation will be enabled when the session API is connected.'}</p><div className="qr-placeholder"><QrCode size={86}/><span>API connection pending</span></div><button className="primary-action modal-done" onClick={() => setShowQr(false)}>Got it</button></div></div>}
  </div>
}
