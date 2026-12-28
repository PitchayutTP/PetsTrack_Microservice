import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Heart, LockKeyhole, Mail, PawPrint } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignIn() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      if (!data.token || !data.user) throw new Error('ข้อมูลจากระบบไม่ครบ ลองใหม่อีกครั้ง');
      login(data.user, data.token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'เชื่อมต่อระบบไม่ได้ ลองอีกครั้งนะ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page"><section className="auth-card">
      <div className="auth-story"><div className="auth-story-top"><span className="story-paw"><PawPrint size={20} /></span> PETS TRACK</div><div className="story-content"><div className="story-orbit orbit-one" /><div className="story-orbit orbit-two" /><div className="story-heart"><Heart size={40} fill="currentColor" /></div><p className="eyebrow">อยู่ใกล้กัน แม้อยู่ไกล</p><h2>ดูแลเพื่อนตัวโปรด<br />ได้ทุกที่ทุกเวลา</h2><p className="story-copy">ติดตามตำแหน่งและจัดการข้อมูลสัตว์เลี้ยงของคุณได้ในที่เดียว</p></div><div className="story-foot"><span className="online-dot" /> พื้นที่เล็ก ๆ สำหรับคนรักสัตว์</div></div>
      <div className="auth-form-wrap"><div className="auth-heading"><p className="eyebrow">ยินดีต้อนรับกลับมา</p><h1>เข้าสู่ระบบ</h1><p>ล็อกอินเพื่อดูแลสัตว์เลี้ยงของคุณต่อ</p></div>
        {location.state?.notice && <div className="form-success">{location.state.notice}</div>}
        {error && <div className="form-alert" role="alert">{error}</div>}
        <form onSubmit={submit} className="form-stack">
          <label className="field-label">อีเมล<span className="input-wrap"><Mail size={18} /><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></span></label>
          <label className="field-label">รหัสผ่าน<span className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="กรอกรหัสผ่าน" required /><button type="button" className="input-action" aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <button className="button button-primary button-wide" type="submit" disabled={loading}>{loading ? 'กำลังเข้าสู่ระบบ…' : <>เข้าสู่ระบบ <ArrowRight size={17} /></>}</button>
        </form><p className="auth-switch">ยังไม่มีบัญชี? <Link to="/signup">สมัครสมาชิก</Link></p>
      </div>
    </section></main>
  );
}
