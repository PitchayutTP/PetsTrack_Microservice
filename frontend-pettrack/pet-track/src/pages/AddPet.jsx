import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, PawPrint, Save } from 'lucide-react';
import { apiRequest } from '../lib/api';

const initialForm = { name: '', type: '', gender: '', age: '', weight: '' };

export default function AddPet() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  useEffect(() => {
    let active = true;
    apiRequest('/pets')
      .then((data) => { if (active && Array.isArray(data) && data.length > 0) navigate('/mypets', { replace: true }); })
      .catch((err) => { if (active) setError(err.message || 'ตรวจสอบข้อมูลสัตว์เลี้ยงไม่สำเร็จ'); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/pets', {
        method: 'POST',
        body: JSON.stringify({ ...form, age: Number(form.age) || 0, weight: Number(form.weight) || 0 }),
      });
      navigate('/mypets', { replace: true });
    } catch (err) {
      setError(err.message || 'บันทึกข้อมูลไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  if (checking) return <main className="page-loading">กำลังตรวจสอบข้อมูล…</main>;
  return <main className="page-shell form-page"><Link to="/mypets" className="back-link"><ArrowLeft size={16} /> กลับไปสัตว์เลี้ยงของฉัน</Link><section className="form-panel"><div className="form-panel-heading"><span className="form-panel-icon"><PawPrint size={22} /></span><div><p className="eyebrow">สมาชิกใหม่ในครอบครัว</p><h1>เพิ่มสัตว์เลี้ยง</h1><p>บัญชีนี้ติดตามสัตว์เลี้ยงได้ 1 ตัว</p></div></div>{error && <div className="page-alert">{error}</div>}<form onSubmit={submit} className="pet-form"><label className="field-label">ชื่อสัตว์เลี้ยง<span className="required-dot">*</span><input className="text-input" value={form.name} onChange={update('name')} placeholder="เช่น โมจิ" required maxLength={80} /></label><div className="form-row"><label className="field-label">ประเภท<span className="required-dot">*</span><select className="text-input" value={form.type} onChange={update('type')} required><option value="" disabled>เลือกประเภท</option><option value="สุนัข">สุนัข</option><option value="แมว">แมว</option><option value="นก">นก</option><option value="กระต่าย">กระต่าย</option><option value="อื่น ๆ">อื่น ๆ</option></select></label><label className="field-label">เพศ<select className="text-input" value={form.gender} onChange={update('gender')}><option value="">ยังไม่ระบุ</option><option value="ผู้">ผู้</option><option value="เมีย">เมีย</option></select></label></div><div className="form-row"><label className="field-label">อายุ (ปี)<input className="text-input" type="number" min="0" max="100" step="1" value={form.age} onChange={update('age')} placeholder="เช่น 2" /></label><label className="field-label">น้ำหนัก (กก.)<input className="text-input" type="number" min="0" max="500" step="0.1" value={form.weight} onChange={update('weight')} placeholder="เช่น 4.5" /></label></div><p className="form-hint"><span className="required-dot">*</span> จำเป็นต้องกรอก</p><div className="form-actions"><Link to="/mypets" className="button button-quiet">ยกเลิก</Link><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'กำลังบันทึก…' : <><Save size={17} /> บันทึกข้อมูล</>}</button></div></form></section></main>;
}
