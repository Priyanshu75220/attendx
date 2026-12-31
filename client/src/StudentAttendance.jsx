import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Html5Qrcode } from 'html5-qrcode'
import { Camera, CheckCircle2, MapPin, QrCode, RefreshCw, ShieldCheck } from 'lucide-react'

const API=(import.meta.env.VITE_API_URL||'http://localhost:5000').replace(/\/$/,'')
const authConfig=()=>({headers:{Authorization:`Bearer ${JSON.parse(localStorage.getItem('attendx_auth')||'null')?.token||''}`}})

export default function StudentAttendance(){
  const [scanning,setScanning]=useState(false)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const scannerRef=useRef(null)

  useEffect(()=>{
    if(!scanning)return
    let disposed=false
    let handled=false
    const scanner=new Html5Qrcode('attendx-qr-reader')
    scannerRef.current=scanner
    const onScan=async(decodedText)=>{
      if(handled)return
      let payload
      try{payload=JSON.parse(decodedText)}catch{setError('This is not a valid AttendX attendance QR.');return}
      if(!payload?.sessionId||!payload?.token){setError('QR payload is incomplete. Scan the latest class QR.');return}
      handled=true
      setBusy(true);setError('');setMessage('QR verified. Checking your device location...')
      try{
        await scanner.stop()
        await scanner.clear()
      }catch{}
      if(!disposed)setScanning(false)
      if(!navigator.geolocation){
        setBusy(false);setError('This browser does not support location access.');return
      }
      navigator.geolocation.getCurrentPosition(async position=>{
        try{
          const {latitude,longitude,accuracy}=position.coords
          const {data}=await axios.post(`${API}/api/attendance/check-in`,{
            sessionId:payload.sessionId,token:payload.token,latitude,longitude,accuracyMeters:accuracy
          },authConfig())
          if(!disposed){setMessage(data.message||'Attendance marked successfully.');setError('')}
        }catch(e){
          if(!disposed){setError(e.response?.data?.message||'Attendance could not be marked.');setMessage('')}
        }finally{if(!disposed)setBusy(false)}
      },geoError=>{
        if(!disposed){setBusy(false);setMessage('');setError(geoError.code===1?'Location permission was denied. Allow location access and try again.':'Could not get your location. Turn on device location and retry.')}
      },{enableHighAccuracy:true,timeout:15000,maximumAge:0})
    }
    scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:230,height:230}},onScan,()=>{})
      .catch(err=>{if(!disposed){setError(err?.message||'Could not start camera. Allow camera access and use localhost or HTTPS.');setScanning(false)}})
    return()=>{
      disposed=true
      if(scanner.isScanning)scanner.stop().then(()=>scanner.clear()).catch(()=>{})
      else scanner.clear().catch(()=>{})
      scannerRef.current=null
    }
  },[scanning])

  return <div className="admin-panel student-attendance-panel">
    <div className="admin-panel-head"><div><div className="admin-kicker">STUDENT WORKSPACE</div><h2>Mark your attendance</h2><p>Scan the live QR displayed by your teacher, then allow location verification.</p></div><span className="attendance-secure"><ShieldCheck size={16}/> Secure check-in</span></div>
    {error&&<div className="admin-alert error">{error}</div>}
    {message&&<div className="admin-alert success">{message}</div>}
    <div className="student-scan-layout">
      <div className="student-scan-card">
        <div id="attendx-qr-reader" className={scanning?'qr-reader-active':'qr-reader-idle'}>
          {!scanning&&<div className="qr-reader-placeholder"><QrCode size={54}/><span>Camera scanner is stopped</span></div>}
        </div>
        <button className="admin-primary student-scan-action" disabled={busy} onClick={()=>{setError('');setMessage('');setScanning(v=>!v)}}>{scanning?<><Camera size={16}/> Stop camera</>:<><QrCode size={16}/> Scan attendance QR</>}</button>
      </div>
      <div className="student-scan-instructions">
        <h3>Before you scan</h3>
        <p><Camera size={16}/> Allow camera access to scan your teacher's QR code.</p>
        <p><MapPin size={16}/> Allow precise location access when prompted.</p>
        <p><RefreshCw size={16}/> Scan the current QR; expired codes are rejected automatically.</p>
        <p><CheckCircle2 size={16}/> You can mark attendance only once per session.</p>
        {busy&&<div className="scan-progress">Verifying attendance...</div>}
      </div>
    </div>
    <div className="admin-count">Location is checked against the configured campus radius. GPS can be spoofed and is not proof of identity by itself.</div>
  </div>
}
