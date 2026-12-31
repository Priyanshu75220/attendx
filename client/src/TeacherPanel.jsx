import { useEffect, useState } from 'react'
import axios from 'axios'
import { BookOpen, RefreshCw, Users } from 'lucide-react'

const API=(import.meta.env.VITE_API_URL||'http://localhost:5000').replace(/\/$/,'')
export default function TeacherPanel(){
  const [classes,setClasses]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  async function load(){
    setLoading(true);setError('')
    try{
      const session=JSON.parse(localStorage.getItem('attendx_auth')||'null')
      const {data}=await axios.get(`${API}/api/teacher/classes`,{headers:{Authorization:`Bearer ${session?.token||''}`}})
      setClasses(data.classes||[])
    }catch(e){setError(e.response?.data?.message||'Could not load assigned classes.')}
    finally{setLoading(false)}
  }
  useEffect(()=>{load()},[])
  return <div className="admin-panel">
    <div className="admin-panel-head"><div><div className="admin-kicker">TEACHER WORKSPACE</div><h2>My assigned classes</h2><p>Classes assigned to your teacher account by the administrator.</p></div><button className="admin-secondary" onClick={load} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    {error&&<div className="admin-alert error">{error}</div>}
    {loading?<div className="admin-empty">Loading your classes...</div>:classes.length===0?<div className="admin-empty"><BookOpen size={26}/><p>No classes assigned yet.</p><small>Ask your administrator to assign a class to your account.</small></div>:<div className="teacher-class-grid">{classes.map(c=><article className="teacher-class-card" key={c._id}><div className="teacher-class-icon"><BookOpen size={19}/></div><h3>{c.name}</h3><p>{c.code} · {c.department}</p><div className="teacher-class-meta"><span>Semester {c.semester}</span><span>{c.section||'No section'}</span></div><div className="teacher-class-foot"><Users size={14}/> Student roster will be available after enrollment is enabled.</div></article>)}</div>}
    <div className="admin-count">{classes.length} assigned class(es)</div>
  </div>
}
