import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Edit3, Plus, Trash2, Weight } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function MyPets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const loadPets = useCallback(async () => {
    setError('');
    try {
      const data = await apiRequest('/pets');
      setPets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'โหลดข้อมูลสัตว์เลี้ยงไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadPets(); }, [loadPets]);

  const removePet = async (pet) => {
    if (!window.confirm(`ลบข้อมูล “${pet.name}” ใช่ไหม?`)) return;
    setDeleting(pet.ID);
    setError('');
    try {
      await apiRequest(`/pets/${pet.ID}`, { method: 'DELETE' });
      setPets((current) => current.filter((item) => item.ID !== pet.ID));
    } catch (err) {
      setError(err.message || 'ลบข้อมูลไม่สำเร็จ');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <main className="page-loading">กำลังโหลดข้อมูลสัตว์เลี้ยง…</main>;

  return (
    <main className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">สมาชิกในครอบครัว</p><h1>สัตว์เลี้ยงของฉัน</h1><p>บัญชีนี้ติดตามสัตว์เลี้ยงได้ 1 ตัว จัดการข้อมูลและตำแหน่งได้ที่นี่</p></div>{pets.length === 0 && <Link to="/addpet" className="button button-primary"><Plus size={18} /> เพิ่มสัตว์เลี้ยง</Link>}</div>
      {error && <div className="page-alert"><AlertCircle size={18} /> {error}</div>}
      {pets.length ? <div className="pet-grid">{pets.map((pet) => <article className="pet-card" key={pet.ID}><div className="pet-card-top"><div className="pet-avatar">{(pet.name || '?').slice(0, 1).toUpperCase()}</div><span className="pet-id">PET #{String(pet.ID).padStart(3, '0')}</span></div><div className="pet-card-info"><h2>{pet.name}</h2><p>{[pet.type, pet.breed].filter(Boolean).join(' · ') || 'ยังไม่ได้ระบุประเภท'}</p></div><div className="pet-card-stats"><span>{pet.gender || 'ไม่ระบุเพศ'}</span><span>{pet.age ? `${pet.age} ปี` : 'ไม่ระบุอายุ'}</span><span><Weight size={14} /> {pet.weight ? `${pet.weight} กก.` : 'ไม่ระบุน้ำหนัก'}</span></div><div className="pet-card-actions"><Link to={`/editpet/${pet.ID}`} className="button button-secondary"><Edit3 size={16} /> แก้ไข</Link><button className="button button-danger-quiet" onClick={() => removePet(pet)} disabled={deleting === pet.ID}>{deleting === pet.ID ? 'กำลังลบ…' : <><Trash2 size={16} /> ลบ</>}</button></div></article>)}</div> : <section className="empty-state empty-state-compact"><span className="empty-icon"><Plus size={27} /></span><p className="eyebrow">เริ่มต้นดูแลให้ใกล้ขึ้น</p><h2>ยังไม่มีสัตว์เลี้ยงในบัญชี</h2><p>เพิ่มข้อมูลสัตว์เลี้ยงเพื่อเริ่มติดตามตำแหน่งและดูแลรายละเอียดได้ในที่เดียว</p><Link to="/addpet" className="button button-primary"><Plus size={18} /> เพิ่มสัตว์เลี้ยง</Link></section>}
    </main>
  );
}
