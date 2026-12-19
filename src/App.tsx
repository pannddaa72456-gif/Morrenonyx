import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowDownToLine, Check, FileVideo, Gauge, HardDriveUpload, Play, RefreshCw, ShieldCheck, UploadCloud } from 'lucide-react'

type Spec = {
  resolution: string
  fps: string
  codec: string
  bitrate: string
  duration: string
  size: string
  audio: string
}

type ApiResult = { id: string; filename: string; source: Spec; output: Spec }

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')
const emptySpec: Spec = { resolution: '—', fps: '—', codec: '—', bitrate: '—', duration: '—', size: '—', audio: '—' }

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes)) return '—'
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`
}

function formatSeconds(seconds: number) {
  if (!Number.isFinite(seconds)) return '—'
  const total = Math.round(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

function SpecCard({ title, spec, error }: { title: string; spec: Spec; error?: string }) {
  const rows: [string, keyof Spec][] = [['Resolusi', 'resolution'], ['FPS', 'fps'], ['Codec', 'codec'], ['Bitrate', 'bitrate'], ['Durasi', 'duration'], ['Ukuran', 'size'], ['Audio', 'audio']]
  return <section className="spec-card">
    <div className="card-title"><span>{title}</span><span className="stamp">{title === 'SEBELUM' ? 'INPUT' : 'OUTPUT'}</span></div>
    {error && <div className="inline-error"><AlertTriangle size={16} />{error}</div>}
    <dl>{rows.map(([label, key]) => <div className="spec-row" key={key}><dt>{label}</dt><dd className={spec[key] === '—' ? 'muted' : ''}>{spec[key]}</dd></div>)}</dl>
  </section>
}

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [before, setBefore] = useState<Spec>(emptySpec)
  const [after, setAfter] = useState<Spec>(emptySpec)
  const [metadataError, setMetadataError] = useState('')
  const [error, setError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processProgress, setProcessProgress] = useState(0)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<ApiResult | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])
  const busy = status === 'uploading' || status === 'processing'
  const statusLabel = useMemo(() => ({ idle: 'SIAP', uploading: 'MENGIRIM', processing: 'MERAPIKAN', done: 'SELESAI', error: 'PERLU CEK' }[status]), [status])

  const inspectLocal = (selected: File) => {
    setMetadataError('')
    const url = URL.createObjectURL(selected)
    setPreviewUrl(url)
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.onloadedmetadata = () => {
      const duration = video.duration
      const estimatedBitrate = duration > 0 ? `${Math.round((selected.size * 8) / duration / 1000)} kbps (estimasi)` : 'Tidak terbaca'
      setBefore({ resolution: `${video.videoWidth} × ${video.videoHeight}`, fps: 'Perlu ffprobe', codec: selected.type || 'Perlu ffprobe', bitrate: estimatedBitrate, duration: formatSeconds(duration), size: formatBytes(selected.size), audio: 'Perlu ffprobe' })
      URL.revokeObjectURL(url)
    }
    video.onerror = () => {
      setBefore({ ...emptySpec, size: formatBytes(selected.size), codec: selected.type || 'Tidak terbaca' })
      setMetadataError('Metadata video tidak bisa dibaca di browser. Tombol PROSES tetap bisa dicoba; server akan memberi detail ffprobe atau alasan gagalnya.')
      URL.revokeObjectURL(url)
    }
    video.src = url
  }

  const chooseFile = (selected?: File) => {
    if (!selected) return
    if (!selected.type.startsWith('video/')) { setError('File harus berupa video. Pilih MP4, MOV, WebM, atau format video lain.'); return }
    setError(''); setResult(null); setAfter(emptySpec); setStatus('idle'); setUploadProgress(0); setProcessProgress(0); setFile(selected); inspectLocal(selected)
  }
  const onDrop = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); chooseFile(event.dataTransfer.files[0]) }
  const onPick = (event: ChangeEvent<HTMLInputElement>) => chooseFile(event.target.files?.[0])

  const process = () => {
    if (!file || busy) { if (!file) setError('Pilih video dulu supaya proses bisa dijalankan.'); return }
    setError(''); setStatus('uploading'); setUploadProgress(0); setProcessProgress(0)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_URL}/transcode`)
    xhr.responseType = 'json'
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) setUploadProgress(Math.round(event.loaded / event.total * 100)) }
    xhr.upload.onloadend = () => { setUploadProgress(100); setStatus('processing'); setProcessProgress(35) }
    xhr.upload.onerror = () => { setStatus('error'); setError('Upload terputus. Server tidak terjangkau. Periksa koneksi lalu coba lagi.'); }
    xhr.onerror = () => { setStatus('error'); setError('Server tidak terjangkau atau CORS menolak origin ini. Cek URL API dan ALLOWED_ORIGIN di backend.'); }
    xhr.onreadystatechange = () => {
      if (xhr.readyState !== XMLHttpRequest.DONE) return
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response) { setProcessProgress(100); setStatus('done'); setResult(xhr.response as ApiResult); setBefore(xhr.response.source); setAfter(xhr.response.output) }
      else { setStatus('error'); setError(xhr.response?.error || (xhr.status === 413 ? 'File terlalu besar untuk batas upload server.' : `Server menolak proses (HTTP ${xhr.status || 'tidak diketahui'}).`)); setProcessProgress(0) }
    }
    const form = new FormData(); form.append('video', file); xhr.send(form)
    const ticker = window.setInterval(() => setProcessProgress((current) => Math.min(current + 5, 90)), 350)
    window.setTimeout(() => window.clearInterval(ticker), 120000)
  }

  return <main className="app-shell">
    <header className="topbar"><div className="wordmark"><span>morren/</span><strong>ONYX</strong></div><div className="status-chip"><span className={`status-dot ${status}`} />{statusLabel}</div></header>
    <section className="hero"><p className="eyebrow">TIKTOK HD PREP / 01</p><h1>Jangan biarkan<br /><em>algoritma</em> mengunyah videomu.</h1><p className="lede">Rapikan container, codec, audio, dan metadata tanpa drama. Input tetap tajam. Output siap upload.</p></section>
    <section className="workbench">
      <div className="upload-bay" onDragOver={(event) => event.preventDefault()} onDrop={onDrop} onClick={() => inputRef.current?.click()} role="button" tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && inputRef.current?.click()}>
        <input ref={inputRef} type="file" accept="video/*" onChange={onPick} hidden />
        <div className="upload-icon"><UploadCloud size={28} strokeWidth={2.5} /></div><div><strong>{file ? file.name : 'JATUHKAN VIDEO DI SINI'}</strong><span>{file ? `${formatBytes(file.size)} · siap dianalisis` : 'atau tap untuk pilih file dari HP'}</span></div><FileVideo className="upload-file-icon" size={26} />
      </div>
      {previewUrl && <div className="preview-frame"><video src={previewUrl} controls playsInline /><div className="preview-label"><Play size={14} fill="currentColor" /> PREVIEW INPUT</div></div>}
      <div className="spec-grid"><SpecCard title="SEBELUM" spec={before} error={metadataError} /><SpecCard title="SESUDAH" spec={after} /></div>
      <div className="action-rail"><div className="action-copy"><Gauge size={20} /><div><strong>{file ? 'Siap dirapikan.' : 'Pilih video untuk mulai.'}</strong><span>Server menentukan remux atau re-encode secara otomatis.</span></div></div><button className="primary-button" onClick={process} disabled={busy}>{busy ? <RefreshCw className="spin" size={20} /> : <HardDriveUpload size={20} />} {busy ? 'JALAN...' : 'PROSES'}</button></div>
      {(busy || status === 'done') && <div className="progress-stack"><div className="progress-line"><div><span>UPLOAD</span><b>{uploadProgress}%</b></div><progress value={uploadProgress} max="100" /></div><div className="progress-line"><div><span>PROSES / FFMPEG</span><b>{processProgress}%</b></div><progress className="lime-progress" value={processProgress} max="100" /></div></div>}
      {error && <div className="error-banner"><AlertTriangle size={20} /><span>{error}</span></div>}
      {result && <div className="result-banner"><div><Check size={22} /><span><strong>MP4 sudah siap.</strong> Faststart aktif, audio satu track, metadata dibersihkan.</span></div><a className="download-button" href={`${API_URL}/download/${result.id}`} download><ArrowDownToLine size={20} /> AMBIL MP4</a></div>}
    </section>
    <footer><span><ShieldCheck size={16} /> FILE SEMENTARA DIHAPUS OTOMATIS DALAM 10 MENIT</span><span>NO LOGIN · NO WATERMARK</span></footer>
  </main>
}
