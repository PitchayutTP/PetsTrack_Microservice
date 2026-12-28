import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, PawPrint } from 'lucide-react';

export default function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) return setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
    if (password !== confirmPassword) return setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
    setLoading(true);
    try {
      const response = await fetch('/user/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'สมัครสมาชิกไม่สำเร็จ');
      navigate('/login', { replace: true, state: { notice: 'สร้างบัญชีเรียบร้อยแล้ว เข้าสู่ระบบได้เลย' } });
    } catch (err) {
      setError(err.message || 'เชื่อมต่อระบบไม่ได้ ลองอีกครั้งนะ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page"><section className="auth-card auth-card-signup">
      <div className="auth-story auth-story-signup"><div className="auth-story-top"><span className="story-paw"><PawPrint size={20} /></span> PETS TRACK</div><div className="story-content"><div className="signup-illustration"><span>🐾</span><span>♡</span><span>🐕</span></div><p className="eyebrow">เริ่มต้นได้ง่าย ๆ</p><h2>ทุกการผจญภัย<br />มีเราอยู่ข้าง ๆ</h2><p className="story-copy">สร้างบัญชีเพื่อเริ่มบันทึกและติดตามเพื่อนตัวโปรด</p></div><div className="story-foot"><span className="online-dot" /> สมัครฟรี ใช้งานได้ทันที</div></div>
      <div className="auth-form-wrap"><div className="auth-heading"><p className="eyebrow">ยินดีที่ได้รู้จัก</p><h1>สร้างบัญชีใหม่</h1><p>กรอกข้อมูลเพื่อเริ่มต้นใช้งาน PetsTrack</p></div>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <form onSubmit={submit} className="form-stack">
          <label className="field-label">อีเมล<span className="input-wrap"><Mail size={18} /><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></span></label>
          <label className="field-label">รหัสผ่าน<span className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="อย่างน้อย 8 ตัวอักษร" minLength={8} required /><button type="button" className="input-action" aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <label className="field-label">ยืนยันรหัสผ่าน<span className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="กรอกรหัสผ่านอีกครั้ง" required /></span></label>
          <button className="button button-primary button-wide" type="submit" disabled={loading}>{loading ? 'กำลังสร้างบัญชี…' : <>สร้างบัญชี <ArrowRight size={17} /></>}</button>
        </form><p className="auth-switch">มีบัญชีอยู่แล้ว? <Link to="/login">เข้าสู่ระบบ</Link></p>
      </div>
    </section></main>
  );
}
