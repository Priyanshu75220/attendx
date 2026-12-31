import { useState } from 'react'
import { ArrowRight, ShieldCheck, MapPin, QrCode, Radio, Eye, EyeOff, GraduationCap, BookOpen, UserRound, Sparkles, CheckCircle2 } from 'lucide-react'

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
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setNotice('The sign-in interface is ready. Connect the API and create an account to enable authentication.')
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="/" aria-label="AttendX home">
          <span className="brand-mark"><QrCode size={22} /></span>
          <span>Attend<span className="brand-accent">X</span></span>
        </a>
        <div className="secure-note"><ShieldCheck size={15} /> Secure campus access</div>
      </nav>

      <section className="hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> THE SMARTER WAY TO SHOW UP</div>
          <h1>Every class.<br /><span>Accounted for.</span></h1>
          <p className="hero-description">A smarter attendance experience built for modern campuses. Fast check-ins, trusted sessions, and a clearer view of every class.</p>
          <div className="feature-list">
            {highlights.map(({ icon: Icon, title, text }) => (
              <div className="feature-row" key={title}>
                <div className="feature-icon"><Icon size={19} /></div>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
          <div className="trust-line"><CheckCircle2 size={16} /> Built for students, teachers, and campus administrators</div>
        </div>

        <section className="login-card" aria-labelledby="login-heading">
          <div className="card-orb orb-one" /><div className="card-orb orb-two" />
          <div className="card-content">
            <div className="card-kicker">WELCOME TO ATTENDX</div>
            <h2 id="login-heading">Sign in to continue</h2>
            <p className="card-subtitle">Choose your account type and enter your details.</p>
            <div className="role-picker" role="group" aria-label="Account type">
              {roles.map(({ id, label, icon: Icon }) => (
                <button type="button" key={id} className={role === id ? 'role-option active' : 'role-option'} onClick={() => setRole(id)}>
                  <Icon size={17} /><span>{label}</span>
                </button>
              ))}
            </div>
            <form onSubmit={handleSubmit}>
              <label htmlFor="email">College email</label>
              <input id="email" type="email" placeholder="you@college.edu" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required />
              <label htmlFor="password">Password</label>
              <div className="password-wrap">
                <input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
                <button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              <div className="form-meta"><label className="remember"><input type="checkbox" /> <span>Remember me</span></label><button type="button" className="text-button" onClick={() => setNotice('Password reset will be available when the authentication API is connected.')}>Forgot password?</button></div>
              <button className="submit-button" type="submit">Sign in as {role} <ArrowRight size={18} /></button>
            </form>
            {notice && <div className="notice" role="status">{notice}</div>}
            <div className="privacy-note"><ShieldCheck size={15} /> Your campus account stays protected.</div>
          </div>
        </section>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} AttendX</span><span>Attendance, made accountable.</span></footer>
    </main>
  )
}
