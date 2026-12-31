import { useEffect, useState } from 'react'
import { ArrowRight, ShieldCheck, MapPin, QrCode, Radio, Eye, EyeOff, GraduationCap, BookOpen, UserRound, Sparkles, CheckCircle2, LoaderCircle } from 'lucide-react'
import axios from 'axios'
import Dashboard from './Dashboard.jsx'

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
const roles = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'teacher', label: 'Teacher', icon: BookOpen },
  { id: 'admin', label: 'Admin', icon: UserRound },
]
const highlights = [
  { icon: QrCode, title: 'Dynamic QR attendance', text: 'Short-lived QR tokens refresh every few seconds.' },
  { icon: MapPin, title: 'Location-aware checks', text: 'Campus radius verification adds another presence signal.' },
  { icon: Radio, title: 'Live session status', text: 'Attendance is validated against an active class session.' },
]
export default function App() {
  const [role, setRole] = useState('student')
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [studentId, setStudentId] = useState('')
  const [department, setDepartment] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem('attendx_auth') || 'null') } catch { return null }
  })

  useEffect(() => {
    if (!auth?.token) return
    axios.get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${auth.token}` } })
      .then(({ data }) => setAuth(current => ({ ...current, user: data.user })))
      .catch(() => { localStorage.removeItem('attendx_auth'); setAuth(null) })
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    if (mode === 'register' && role !== 'student') {
      setNotice('Only student self-registration is available. Contact your administrator for staff access.')
      return
    }
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? 'login' : 'register'
      const payload = mode === 'login'
        ? { email, password, role }
        : { name, email, password, role: 'student', studentId, department }
      const { data } = await axios.post(`${API}/api/auth/${endpoint}`, payload)
      const session = { token: data.token, user: data.user }
      localStorage.setItem('attendx_auth', JSON.stringify(session))
      setAuth(session)
    } catch (error) {
      setNotice(error.response?.data?.message || 'Unable to connect to AttendX API. Check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('attendx_auth')
    setAuth(null)
    setPassword('')
    setNotice('')
  }

  if (auth?.token && auth?.user) return <Dashboard role={auth.user.role} user={auth.user} onLogout={logout} />

  return <main className="page-shell">
    <nav className="topbar"><a className="brand" href="/" aria-label="AttendX home"><span className="brand-mark"><QrCode size={22} /></span><span>Attend<span className="brand-accent">X</span></span></a><div className="secure-note"><ShieldCheck size={15} /> Secure campus access</div></nav>
    <section className="hero-grid"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14} /> THE SMARTER WAY TO SHOW UP</div><h1>Every class.<br /><span>Accounted for.</span></h1><p className="hero-description">A smarter attendance experience built for modern campuses. Fast check-ins, trusted sessions, and a clearer view of every class.</p><div className="feature-list">{highlights.map(({ icon: Icon, title, text }) => <div className="feature-row" key={title}><div className="feature-icon"><Icon size={19} /></div><div><h3>{title}</h3><p>{text}</p></div></div>)}</div><div className="trust-line"><CheckCircle2 size={16} /> Built for students, teachers, and campus administrators</div></div>
    <section className="login-card" aria-labelledby="login-heading"><div className="card-orb orb-one" /><div className="card-orb orb-two" /><div className="card-content"><div className="card-kicker">{mode === 'login' ? 'WELCOME BACK' : 'JOIN ATTENDX'}</div><h2 id="login-heading">{mode === 'login' ? 'Sign in to continue' : 'Create your student account'}</h2><p className="card-subtitle">{mode === 'login' ? 'Choose your account type and enter your details.' : 'Register with your college details to get started.'}</p>
    {mode === 'login' && <div className="role-picker" role="group" aria-label="Account type">{roles.map(({ id, label, icon: Icon }) => <button type="button" key={id} className={role === id ? 'role-option active' : 'role-option'} onClick={() => { setRole(id); setNotice('') }}><Icon size={17} /><span>{label}</span></button>)}</div>}
    <form onSubmit={handleSubmit}>
      {mode === 'register' && <><label htmlFor="full-name">Full name</label><input id="full-name" type="text" placeholder="Your full name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required/><label htmlFor="student-id">Student ID (optional)</label><input id="student-id" type="text" placeholder="College roll number" value={studentId} onChange={e => setStudentId(e.target.value)}/><label htmlFor="department">Department (optional)</label><input id="department" type="text" placeholder="e.g. CSE" value={department} onChange={e => setDepartment(e.target.value)}/></>}
      <label htmlFor="email">College email</label><input id="email" type="email" placeholder="you@college.edu" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required />
      <label htmlFor="password">Password</label><div className="password-wrap"><input id="password" type={showPassword ? 'text' : 'password'} placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /><button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
      {mode === 'login' && <div className="form-meta"><label className="remember"><input type="checkbox" /> <span>Remember me</span></label><button type="button" className="text-button" onClick={() => setNotice('Password reset is not configured yet. Contact your campus administrator.')}>Forgot password?</button></div>}
      <button className="submit-button" type="submit" disabled={loading}>{loading ? <><LoaderCircle size={17} className="auth-spinner"/> Please wait...</> : <>{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={18} /></>}</button>
    </form>
    {notice && <div className="notice" role="alert">{notice}</div>}
    <div className="auth-switch">{mode === 'login' ? "Don't have a student account?" : 'Already registered?'} <button type="button" className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setNotice(''); setRole('student') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div>
    <div className="privacy-note"><ShieldCheck size={15} /> Protected sign-in · Passwords are securely hashed.</div></div></section></section><footer className="footer"><span>© {new Date().getFullYear()} AttendX</span><span>Attendance, made accountable.</span></footer></main>
}
