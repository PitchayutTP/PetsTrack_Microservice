import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', address: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/user/me')
      .then((data) => {
        if (!active) return;
        setForm({ name: data.name || '', phone: data.phone || '', address: data.address || '', description: data.description || '' });
        login(data, localStorage.getItem('token'));
      })
      .catch((err) => { if (active) setError(err.message || 'โหลดโปรไฟล์ไม่สำเร็จ'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [login]);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest('/user/profile', { method: 'PUT', body: JSON.stringify(form) });
      login(data, localStorage.getItem('token'));
      setSuccess('บันทึกข้อมูลโปรไฟล์แล้ว');
    } catch (err) {
      setError(err.message || 'บันทึกโปรไฟล์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="page-loading">กำลังโหลดโปรไฟล์…</main>;
  return <main className="page-shell form-page"><Link to="/" className="back-link"><ArrowLeft size={16} /> กลับสู่ภาพรวม</Link><section className="form-panel"><div className="form-panel-heading"><span className="form-panel-icon"><UserRound size={22} /></span><div><p className="eyebrow">บัญชีของคุณ</p><h1>โปรไฟล์</h1><p>ข้อมูลนี้ใช้สำหรับบัญชี PetsTrack ของคุณ</p></div></div>{error && <div className="page-alert">{error}</div>}{success && <div className="form-success">{success}</div>}<form onSubmit={submit} className="pet-form"><label className="field-label">อีเมล<input className="text-input text-input-disabled" type="email" value={user?.email || ''} disabled /></label><label className="field-label">ชื่อที่ใช้แสดง<input className="text-input" value={form.name} onChange={update('name')} placeholder="ชื่อของคุณ" maxLength={100} /></label><label className="field-label">เบอร์โทรศัพท์<input className="text-input" type="tel" value={form.phone} onChange={update('phone')} placeholder="เช่น 0812345678" /></label><label className="field-label">ที่อยู่<textarea className="text-input textarea" value={form.address} onChange={update('address')} rows={3} placeholder="ที่อยู่สำหรับติดต่อ" /></label><label className="field-label">เกี่ยวกับคุณ<textarea className="text-input textarea" value={form.description} onChange={update('description')} rows={3} placeholder="เล่าเกี่ยวกับตัวคุณสั้น ๆ" /></label><div className="form-actions"><Link to="/" className="button button-quiet">ยกเลิก</Link><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'กำลังบันทึก…' : <><Save size={17} /> บันทึกโปรไฟล์</>}</button></div></form></section></main>;
}
