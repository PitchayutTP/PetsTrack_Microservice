import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PawPrint, Save } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function EditPet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', type: '', gender: '', age: '', weight: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  useEffect(() => {
    let active = true;
    apiRequest(`/pets/${id}`)
      .then((pet) => { if (active) setForm({ name: pet.name || '', type: pet.type || '', gender: pet.gender || '', age: pet.age || '', weight: pet.weight || '' }); })
      .catch((err) => { if (active) setError(err.message || 'ไม่พบข้อมูลสัตว์เลี้ยง'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/pets/${id}`, { method: 'PUT', body: JSON.stringify({ ...form, age: Number(form.age) || 0, weight: Number(form.weight) || 0 }) });
      navigate('/mypets', { replace: true });
    } catch (err) {
      setError(err.message || 'บันทึกข้อมูลไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="page-loading">กำลังโหลดข้อมูล…</main>;
  if (error && !form.name) return <main className="page-shell"><div className="page-alert">{error}</div><Link to="/mypets" className="back-link"><ArrowLeft size={16} /> กลับไปสัตว์เลี้ยงของฉัน</Link></main>;

  return <main className="page-shell form-page"><Link to="/mypets" className="back-link"><ArrowLeft size={16} /> กลับไปสัตว์เลี้ยงของฉัน</Link><section className="form-panel"><div className="form-panel-heading"><span className="form-panel-icon"><PawPrint size={22} /></span><div><p className="eyebrow">ปรับข้อมูลให้เป็นปัจจุบัน</p><h1>แก้ไขข้อมูลสัตว์เลี้ยง</h1><p>แก้รายละเอียดของ {form.name}</p></div></div>{error && <div className="page-alert">{error}</div>}<form onSubmit={submit} className="pet-form"><label className="field-label">ชื่อสัตว์เลี้ยง<span className="required-dot">*</span><input className="text-input" value={form.name} onChange={update('name')} required maxLength={80} /></label><div className="form-row"><label className="field-label">ประเภท<span className="required-dot">*</span><select className="text-input" value={form.type} onChange={update('type')} required><option value="" disabled>เลือกประเภท</option><option value="สุนัข">สุนัข</option><option value="แมว">แมว</option><option value="นก">นก</option><option value="กระต่าย">กระต่าย</option><option value="อื่น ๆ">อื่น ๆ</option></select></label><label className="field-label">เพศ<select className="text-input" value={form.gender} onChange={update('gender')}><option value="">ยังไม่ระบุ</option><option value="ผู้">ผู้</option><option value="เมีย">เมีย</option></select></label></div><div className="form-row"><label className="field-label">อายุ (ปี)<input className="text-input" type="number" min="0" max="100" value={form.age} onChange={update('age')} /></label><label className="field-label">น้ำหนัก (กก.)<input className="text-input" type="number" min="0" max="500" step="0.1" value={form.weight} onChange={update('weight')} /></label></div><div className="form-actions"><Link to="/mypets" className="button button-quiet">ยกเลิก</Link><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'กำลังบันทึก…' : <><Save size={17} /> บันทึกการแก้ไข</>}</button></div></form></section></main>;
}
