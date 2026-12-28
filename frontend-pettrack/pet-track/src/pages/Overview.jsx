import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertCircle, Check, Copy, Crosshair, MapPin, PawPrint, Plus, Radio, ShieldCheck } from 'lucide-react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { apiRequest } from '../lib/api';

const petIcon = L.icon({ iconUrl: markerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
const defaultCenter = [13.7563, 100.5018];

function MapRecenter({ position }) {
  const map = useMap();
  useEffect(() => { if (position) map.setView(position, map.getZoom()); }, [map, position]);
  return null;
}

function FencePicker({ onSelect }) {
  useMapEvents({ click: (event) => onSelect(event.latlng) });
  return null;
}

function Overview() {
  const [pets, setPets] = useState([]);
  const [location, setLocation] = useState(null);
  const [fenceCenter, setFenceCenter] = useState(null);
  const [radius, setRadius] = useState(500);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [trackerCopied, setTrackerCopied] = useState(false);

  const pet = pets[0] || null;
  const mapPosition = location ? [location.lat, location.lng] : defaultCenter;
  const trackerUrl = 'https://refutative-whackier-jodi.ngrok-free.dev/';
  const safe = location && fenceCenter
    ? L.latLng(location.lat, location.lng).distanceTo(L.latLng(fenceCenter.lat, fenceCenter.lng)) <= radius
    : null;

  useEffect(() => {
    let active = true;
    apiRequest('/pets')
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setPets(list);
      })
      .catch((error) => { if (active) setLocationError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const fetchLocation = useCallback(async () => {
    if (!pet) return;
    try {
      const data = await apiRequest(`/tracking/latest?pet_id=${pet.ID}`);
      const next = { lat: Number(data.latitude), lng: Number(data.longitude) };
      if (!Number.isFinite(next.lat) || !Number.isFinite(next.lng)) throw new Error('พิกัดที่ได้รับไม่ถูกต้อง');
      setLocation(next);
      setUpdatedAt(new Date());
      setLocationError('');
    } catch (error) {
      setLocationError(error.message.includes('404') || error.message.includes('no data')
        ? 'ยังไม่มีพิกัดของสัตว์เลี้ยงตัวนี้ ส่งตำแหน่งจากมือถือก่อนนะ'
        : error.message);
    }
  }, [pet]);

  const copyTrackerLink = async () => {
    try {
      await navigator.clipboard.writeText(trackerUrl);
      setTrackerCopied(true);
      window.setTimeout(() => setTrackerCopied(false), 2500);
    } catch {
      setLocationError('คัดลอกลิงก์ไม่ได้ ลองเปิด tracker จากปุ่มด้านล่างแทน');
    }
  };

  useEffect(() => {
    setLocation(null);
    setUpdatedAt(null);
    if (!pet) return undefined;
    fetchLocation();
    const timer = window.setInterval(fetchLocation, 5000);
    return () => window.clearInterval(timer);
  }, [pet, fetchLocation]);

  if (loading) return <main className="page-loading">กำลังโหลดข้อมูลสัตว์เลี้ยง…</main>;
  if (locationError && !pets.length) return <main className="page-shell"><div className="page-alert"><AlertCircle size={19} /> {locationError}</div></main>;
  if (!pets.length) return <main className="page-shell"><section className="empty-state"><span className="empty-icon"><PawPrint size={30} /></span><p className="eyebrow">เริ่มต้นติดตามเพื่อนตัวโปรด</p><h1>เพิ่มสัตว์เลี้ยงตัวแรกของคุณ</h1><p>เพิ่มข้อมูลสัตว์เลี้ยง แล้วเชื่อมตำแหน่งจากมือถือเพื่อดูบนแผนที่</p><Link to="/addpet" className="button button-primary"><Plus size={18} /> เพิ่มสัตว์เลี้ยง</Link></section></main>;

  return (
    <main className="page-shell overview-shell">
      <div className="page-heading overview-heading"><div><p className="eyebrow">ยินดีต้อนรับสู่บ้านของ {pet?.name || 'เพื่อนตัวโปรด'}</p><h1>ภาพรวมการติดตาม</h1><p>ตำแหน่งและสถานะล่าสุดของสัตว์เลี้ยงของคุณ</p></div></div>

      <div className="summary-grid">
        <article className="summary-card"><span className="summary-icon summary-icon-mint"><PawPrint size={19} /></span><div><span className="summary-label">สัตว์เลี้ยงที่ติดตาม</span><strong>{pet?.name}</strong><small>{pet?.type || 'เพื่อนตัวโปรด'}{pet?.breed ? ` · ${pet.breed}` : ''}</small></div></article>
        <article className="summary-card"><span className="summary-icon summary-icon-blue"><Radio size={19} /></span><div><span className="summary-label">สัญญาณตำแหน่ง</span><strong className={location ? 'status-online' : 'status-muted'}>{location ? 'กำลังติดตาม' : 'รอพิกัด'}</strong><small>{updatedAt ? `อัปเดต ${updatedAt.toLocaleTimeString('th-TH')}` : 'ตรวจสอบทุก 5 วินาที'}</small></div></article>
        <article className="summary-card"><span className={`summary-icon ${safe === false ? 'summary-icon-red' : 'summary-icon-amber'}`}><ShieldCheck size={19} /></span><div><span className="summary-label">โซนปลอดภัย</span><strong>{safe === null ? 'ยังไม่ได้ตั้งค่า' : safe ? 'อยู่ในโซน' : 'ออกนอกโซน'}</strong><small>{fenceCenter ? `รัศมี ${radius} เมตร` : 'คลิกบนแผนที่เพื่อตั้งโซน'}</small></div></article>
      </div>

      <section className="dashboard-grid">
        <article className="panel map-panel"><div className="panel-heading"><div><h2><MapPin size={19} /> แผนที่ติดตาม</h2><p>คลิกบนแผนที่เพื่อตั้งจุดกึ่งกลางโซนปลอดภัย</p></div><div className="radius-control"><label htmlFor="radius">รัศมี <strong>{radius} ม.</strong></label><input id="radius" type="range" min="100" max="2000" step="100" value={radius} onChange={(event) => setRadius(Number(event.target.value))} /></div></div>
          <div className="map-frame"><MapContainer center={mapPosition} zoom={15} scrollWheelZoom style={{ height: '100%', width: '100%' }}><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><FencePicker onSelect={setFenceCenter} /><MapRecenter position={location ? mapPosition : null} />{location && <Marker position={mapPosition} icon={petIcon}><Popup><strong>{pet?.name}</strong><br />{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</Popup></Marker>}{fenceCenter && <Circle center={fenceCenter} radius={radius} pathOptions={{ color: safe === false ? '#dc6655' : '#4f9a83', fillColor: safe === false ? '#dc6655' : '#4f9a83', fillOpacity: 0.13 }} />}</MapContainer>{!location && <div className="map-empty"><span className="map-empty-icon"><Crosshair size={21} /></span><strong>ยังไม่มีตำแหน่งล่าสุด</strong><span>{locationError || 'รอข้อมูลจาก tracker บนมือถือ'}</span></div>}</div>
          <div className="map-footer"><span><span className={`live-dot ${location ? '' : 'live-dot-idle'}`} /> {location ? 'ติดตามตำแหน่งอัตโนมัติ' : 'กำลังรอตำแหน่ง'}</span><button className="text-button" onClick={fetchLocation} disabled={!pet}>อัปเดตตอนนี้</button></div>
        </article>

        <aside className="panel pet-detail-panel"><div className="pet-portrait"><span>{(pet?.name || 'P').slice(0, 1).toUpperCase()}</span><span className="portrait-paw"><PawPrint size={16} /></span></div><p className="eyebrow">โปรไฟล์สัตว์เลี้ยง</p><h2>{pet?.name}</h2><p className="pet-subtitle">{[pet?.type, pet?.breed].filter(Boolean).join(' · ') || 'ยังไม่ได้ระบุประเภท'}</p><div className="pet-facts"><div><span>เพศ</span><strong>{pet?.gender || 'ยังไม่ระบุ'}</strong></div><div><span>อายุ</span><strong>{pet?.age ? `${pet.age} ปี` : 'ยังไม่ระบุ'}</strong></div><div><span>น้ำหนัก</span><strong>{pet?.weight ? `${pet.weight} กก.` : 'ยังไม่ระบุ'}</strong></div></div>{location && <div className="coordinate-box"><span>พิกัดล่าสุด</span><strong>{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</strong></div>}<button className="button button-secondary button-wide" onClick={copyTrackerLink}>{trackerCopied ? <><Check size={16} /> คัดลอกลิงก์แล้ว</> : <><Copy size={16} /> คัดลอกลิงก์ tracker มือถือ</>}</button><a className="tracker-link-hint" href={trackerUrl} target="_blank" rel="noreferrer">เปิดหน้าส่งพิกัดมือถือ</a><Link to={`/editpet/${pet?.ID}`} className="button button-quiet button-wide">แก้ไขข้อมูล</Link><Link to="/mypets" className="button button-quiet button-wide">จัดการสัตว์เลี้ยง</Link></aside>
      </section>
      <footer className="page-footer"><Activity size={15} /> ข้อมูลตำแหน่งอัปเดตทุก 5 วินาที <span>·</span> PetsTrack</footer>
    </main>
  );
}

export default Overview;
