import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Plus, RefreshCw, Search, Trash2, Users, BookOpen, X, AlertCircle } from 'lucide-react'

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
const blankUser = { name:'', email:'', password:'', role:'student', studentId:'', department:'' }
const blankClass = { name:'', code:'', department:'', semester:'3', section:'', teacherId:'' }
const config = () => ({ headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('attendx_auth') || 'null')?.token || ''}` } })

export default function AdminPanel({ section }) {
  const [users,setUsers]=useState([]), [classes,setClasses]=useState([]), [teachers,setTeachers]=useState([]), [teachers,setTeachers]=useState([])
  const [query,setQuery]=useState(''), [loading,setLoading]=useState(false), [saving,setSaving]=useState(false)
  const [error,setError]=useState(''), [notice,setNotice]=useState(''), [showForm,setShowForm]=useState(false)
  const [userForm,setUserForm]=useState(blankUser), [classForm,setClassForm]=useState(blankClass)
  const isClasses=section==='Classes'
  const load=useCallback(async()=>{
    setLoading(true);setError('')
    try {
      if(isClasses){const cfg=config();const [classRes,teacherRes]=await Promise.all([axios.get(`${API}/api/admin/classes`,cfg),axios.get(`${API}/api/admin/users`,{...cfg,params:{role:'teacher'}})]);setClasses(classRes.data.classes||[]);setTeachers(teacherRes.data.users||[])}
      else {const role=section==='Students'?'student':'teacher';const {data}=await axios.get(`${API}/api/admin/users`,{...config(),params:{role,search:query}});setUsers(data.users||[])}
    } catch(e){setError(e.response?.data?.message||'Could not load records. Check backend and admin access.')}
    finally{setLoading(false)}
  },[isClasses,section,query])
  useEffect(()=>{load()},[load])
  async function submitUser(e){e.preventDefault();setSaving(true);setError('');setNotice('');try{await axios.post(`${API}/api/admin/users`,userForm,config());setNotice('Account created successfully.');setUserForm(blankUser);setShowForm(false);await load()}catch(e){setError(e.response?.data?.message||'Could not create account.')}finally{setSaving(false)}}
  async function submitClass(e){e.preventDefault();setSaving(true);setError('');setNotice('');try{await axios.post(`${API}/api/admin/classes`,{...classForm,semester:Number(classForm.semester),teacherId:classForm.teacherId||undefined},config());setNotice('Class created successfully.');setClassForm(blankClass);setShowForm(false);await load()}catch(e){setError(e.response?.data?.message||'Could not create class.')}finally{setSaving(false)}}
  async function removeClass(id){if(!window.confirm('Delete this class?'))return;try{await axios.delete(`${API}/api/admin/classes/${id}`,config());setNotice('Class deleted.');await load()}catch(e){setError(e.response?.data?.message||'Could not delete class.')}}
  return <div className="admin-panel">
    <div className="admin-panel-head"><div><div className="admin-kicker">ADMINISTRATION</div><h2>{isClasses?'Class management':section==='Students'?'Student management':'Teacher management'}</h2><p>Manage AttendX campus records using the connected database.</p></div><div className="admin-panel-actions"><button className="admin-secondary" onClick={load} disabled={loading}><RefreshCw size={15}/> Refresh</button><button className="admin-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={16}/> {isClasses?'Add class':'Add account'}</button></div></div>
    {error&&<div className="admin-alert error"><AlertCircle size={16}/>{error}</div>}{notice&&<div className="admin-alert success">{notice}</div>}
    {showForm&&<form className="admin-form" onSubmit={isClasses?submitClass:submitUser}><div className="admin-form-title"><b>{isClasses?'Create class':'Create account'}</b><button type="button" onClick={()=>setShowForm(false)}><X size={17}/></button></div>
      {isClasses?<><label>Class name<input required value={classForm.name} onChange={e=>setClassForm({...classForm,name:e.target.value})}/></label><label>Class code<input required value={classForm.code} onChange={e=>setClassForm({...classForm,code:e.target.value})}/></label><label>Department<input required value={classForm.department} onChange={e=>setClassForm({...classForm,department:e.target.value})}/></label><label>Semester<input required type="number" min="1" max="12" value={classForm.semester} onChange={e=>setClassForm({...classForm,semester:e.target.value})}/></label><label>Section<input value={classForm.section} onChange={e=>setClassForm({...classForm,section:e.target.value})}/></label><label>Assign teacher<select value={classForm.teacherId} onChange={e=>setClassForm({...classForm,teacherId:e.target.value})}><option value="">Unassigned</option>{teachers.map(t=><option key={t.id} value={t.id}>{t.name} · {t.email}</option>)}</select></label></>:<><label>Full name<input required value={userForm.name} onChange={e=>setUserForm({...userForm,name:e.target.value})}/></label><label>Email<input required type="email" value={userForm.email} onChange={e=>setUserForm({...userForm,email:e.target.value})}/></label><label>Temporary password<input required minLength="8" type="password" value={userForm.password} onChange={e=>setUserForm({...userForm,password:e.target.value})}/></label><label>Role<select value={userForm.role} onChange={e=>setUserForm({...userForm,role:e.target.value})}><option value="student">Student</option><option value="teacher">Teacher</option></select></label><label>Student ID<input value={userForm.studentId} onChange={e=>setUserForm({...userForm,studentId:e.target.value})}/></label><label>Department<input value={userForm.department} onChange={e=>setUserForm({...userForm,department:e.target.value})}/></label></>}
      <button className="admin-primary admin-submit" disabled={saving}>{saving?'Saving...':isClasses?'Create class':'Create account'}</button></form>}
    {!isClasses&&<div className="admin-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${section.toLowerCase()}...`}/></div>}
    <div className="admin-table-wrap">{loading?<div className="admin-empty">Loading records...</div>:isClasses?<table className="admin-table"><thead><tr><th>CLASS</th><th>CODE</th><th>DEPARTMENT</th><th>SEMESTER</th><th>TEACHER</th><th></th></tr></thead><tbody>{classes.map(c=><tr key={c._id}><td><b>{c.name}</b><small>{c.section||'No section'}</small></td><td>{c.code}</td><td>{c.department}</td><td>{c.semester}</td><td>{c.teacher?.name||'Unassigned'}</td><td><button className="admin-delete" onClick={()=>removeClass(c._id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table>:<table className="admin-table"><thead><tr><th>NAME</th><th>EMAIL</th><th>STUDENT ID</th><th>DEPARTMENT</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><b>{u.name}</b><small>{u.role}</small></td><td>{u.email}</td><td>{u.studentId||'—'}</td><td>{u.department||'—'}</td></tr>)}</tbody></table>}
      {!loading&&((isClasses&&!classes.length)||(!isClasses&&!users.length))&&<div className="admin-empty"><div className="admin-empty-icon">{isClasses?<BookOpen/>:<Users/>}</div>No records found.</div>}</div>
    <div className="admin-count">{isClasses?classes.length:users.length} record(s) shown · maximum 250</div>
  </div>
}
