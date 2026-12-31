import { useEffect, useState } from 'react'
import axios from 'axios'
import { BookOpen, RefreshCw, Users, QrCode, Clock3, MapPin, PlayCircle } from 'lucide-react'

const API=(import.meta.env.VITE_API_URL||'http://localhost:5000').replace(/\/$/,'')
const authConfig=()=>({headers:{Authorization:`Bearer ${JSON.parse(localStorage.getItem('attendx_auth')||'null')?.token||''`}}})

export default function TeacherPanel(){
  const [classes,setClasses]=useState([])
  const [selectedClass,setSelectedClass]=useState('')
  const [title,setTitle]=useState('')
  const [duration,setDuration]=useState('60')
  const [session,setSession]=useState(null)
  const [qr,setQr]=useState(null)
  const [loading,setLoading]=useState(true)
  const [starting,setStarting]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')

  async function load(){
    setLoading(true);setError('')
    try{
      const cfg=authConfig()
      const [classRes,sessionRes]=await Promise.all([
        axios.get(`${API}/api/teacher/classes`,cfg),
        axios.get(`${API}/api/attendance/sessions`,cfg)
      ])
      const assigned=classRes.data.classes||[]
      setClasses(assigned)
      setSelectedClass(current=>current||assigned[0]?._id||'')
      const now=Date.now()
      const current=(sessionRes.data.sessions||[]).find(s=>new Date(s.startsAt).getTime()<=now&&new Date(s.endsAt).getTime()>now)
      if(current)setSession(current)
    }catch(e){setError(e.response?.data?.message||'Could not load classes or attendance sessions.')}
    finally{setLoading(false)}
  }

  useEffect(()=>{load()},[])

  useEffect(()=>{
    if(!session?._id)return
    let cancelled=false
    const refresh=async()=>{
      try{
        const {data}=await axios.get(`${API}/api/attendance/sessions/${session._id}/qr`,authConfig())
        if(!cancelled){setQr(data);setError('')}
      }catch(e){if(!cancelled)setError(e.response?.data?.message||'Could not refresh the live QR.')}
    }
    refresh()
    const timer=setInterval(refresh,15000)
    return()=>{cancelled=true;clearInterval(timer)}
  },[session?._id])

  async function startSession(event){
    event.preventDefault();setError('');setNotice('');setQr(null)
    if(!selectedClass){setError('No assigned class is available.');return}
    const selected=classes.find(c=>c._id===selectedClass)
    setStarting(true)
    try{
      const startsAt=new Date()
      const endsAt=new Date(startsAt.getTime()+Number(duration)*60000)
      const {data}=await axios.post(`${API}/api/attendance/sessions`,{
        classId:selectedClass,
        title:title.trim()||selected?.name||'Class attendance',
        startsAt:startsAt.toISOString(),
        endsAt:endsAt.toISOString()
      },authConfig())
      setSession(data.session)
      setNotice('Attendance session started. Display this live QR to your students.')
    }catch(e){setError(e.response?.data?.message||'Could not start the attendance session.')}
    finally{setStarting(false)}
  }

  const remaining=session?Math.max(0,Math.ceil((new Date(session.endsAt).getTime()-Date.now())/60000)):0

  return <div className="admin-panel">
    <div className="admin-panel-head"><div><div className="admin-kicker">TEACHER WORKSPACE</div><h2>My classes & live attendance</h2><p>Start a session for an assigned class and display its automatically refreshing QR code.</p></div><button className="admin-secondary" onClick={load} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    {error&&<div className="admin-alert error">{error}</div>}
    {notice&&<div className="admin-alert success">{notice}</div>}
    {loading?<div className="admin-empty">Loading your classes...</div>:classes.length===0?<div className="admin-empty"><BookOpen size={26}/><p>No classes assigned yet.</p><small>Ask your administrator to assign a class to your account.</small></div>:<>
      <form className="attendance-start-form" onSubmit={startSession}>
        <label>Assigned class<select value={selectedClass} onChange={e=>setSelectedClass(e.target.value)} required>{classes.map(c=><option key={c._id} value={c._id}>{c.name} · {c.code} · Sem {c.semester}</option>)}</select></label>
        <label>Session title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Data Structures - Lecture"/></label>
        <label>Duration<select value={duration} onChange={e=>setDuration(e.target.value)}><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">120 minutes</option></select></label>
        <button className="admin-primary" type="submit" disabled={starting}><PlayCircle size={15}/>{starting?'Starting...':'Start attendance session'}</button>
      </form>
      <div className="teacher-class-grid">{classes.map(c=><article className="teacher-class-card" key={c._id}><div className="teacher-class-icon"><BookOpen size={19}/></div><h3>{c.name}</h3><p>{c.code} · {c.department}</p><div className="teacher-class-meta"><span>Semester {c.semester}</span><span>{c.section||'No section'}</span></div><div className="teacher-class-foot"><Users size={14}/> Assigned class</div></article>)}</div>
    </>}
    {session&&<section className="live-qr-panel">
      <div className="live-qr-copy"><div className="admin-kicker">LIVE ATTENDANCE SESSION</div><h3>{session.title}</h3><p><BookOpen size={14}/> {session.courseCode||'Assigned class'}</p><p><Clock3 size={14}/> {remaining} minute(s) remaining</p><p><MapPin size={14}/> Campus location verification enabled</p><small>QR refreshes every 15 seconds. Each QR token expires after its configured short lifetime.</small></div>
      <div className="live-qr-frame">{qr?.dataUrl?<img src={qr.dataUrl} alt="Live attendance QR code"/>:<div className="qr-wait"><QrCode size={42}/><span>Generating secure QR...</span></div>}<span>Ask students to scan this code</span></div>
    </section>}
    <div className="admin-count">{classes.length} assigned class(es)</div>
  </div>
}
