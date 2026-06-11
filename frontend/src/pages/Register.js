// src/pages/Register.js
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = "http://localhost:5000/api";

export default function Register() {
  const navigate = useNavigate();
  const [role,    setRole]    = useState("student");
  const [step,    setStep]    = useState(1);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [form,    setForm]    = useState({
    name: "", email: "", password: "", confirm: "",
    education: "", interests: "", goals: "",
    expertise: "", linkedin: "", certifications: "", experience: "",
  });

  const update = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(""); };

  const handleStep1 = () => {
    if (!form.name.trim())                return setError("Please enter your full name.");
    if (!form.email.trim())               return setError("Please enter your email address.");
    if (!/\S+@\S+\.\S+/.test(form.email)) return setError("Please enter a valid email.");
    if (!form.password)                   return setError("Please enter a password.");
    if (form.password !== form.confirm)   return setError("Passwords do not match.");
    setError(""); setStep(2);
  };

  const handleStep2 = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (role === "student" && !form.education)        return setError("Please select your education level.");
    if (role === "mentor"  && !form.expertise.trim()) return setError("Please enter your expertise.");
    if (role === "mentor"  && !form.experience)       return setError("Please select years of experience.");
    setError(""); setStep(3);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    const payload = {
      name: form.name.trim(), email: form.email.trim().toLowerCase(),
      password: form.password, role,
      education: form.education, interests: form.interests, careerGoals: form.goals,
      expertise: form.expertise, linkedinUrl: form.linkedin,
      certifications: form.certifications, experience: form.experience,
    };
    try {
      const res  = await fetch(`${API_BASE}/auth/register`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let data;
      try { data = await res.json(); }
      catch { throw new Error("Server returned invalid response."); }
      if (!res.ok) { setError(data.message || "Registration failed."); setLoading(false); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify({ ...data.user, interests: form.interests, careerGoals: form.goals, education: form.education, expertise: form.expertise }));
      localStorage.removeItem("myBookings");
      localStorage.removeItem("notifications");
      localStorage.removeItem("quizCompleted");
      localStorage.removeItem("quizResults");
      navigate(`/${data.user.role}`);
    } catch (err) {
      setError(err.message.includes("fetch") ? "Cannot connect to server. Make sure backend is running on port 5000." : err.message || "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-body)", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontFamily: "var(--font-head)", fontSize: "1.5rem", fontWeight: 800, background: "linear-gradient(135deg,var(--accent),var(--accent2))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 6 }}>CareerBridge</div>
          <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Create your account — Step {step} of 3</div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
          {[1,2,3].map(s => <div key={s} style={{ flex: 1, height: 3, borderRadius: 99, background: s <= step ? "var(--accent)" : "var(--border)", transition: "background 0.3s" }} />)}
        </div>

        <div className="card">
          {error && <div className="alert alert-danger" style={{ marginBottom: 16 }}>⚠️ {error}</div>}

          {/* STEP 1 */}
          {step === 1 && (<>
            <div className="section-title mb-sm">Choose Your Role</div>
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              {["student","mentor"].map(r => (
                <div key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: 16, borderRadius: 12, border: `2px solid ${role===r?"var(--accent)":"var(--border)"}`, cursor: "pointer", textAlign: "center", background: role===r?"rgba(0,212,255,0.06)":"var(--surface2)", transition: "all 0.2s" }}>
                  <div style={{ fontSize: "1.6rem", marginBottom: 6 }}>{r==="student"?"🎓":"🧑‍💼"}</div>
                  <div style={{ fontWeight: 600, textTransform: "capitalize", fontSize: "0.9rem" }}>{r}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--muted)", marginTop: 3 }}>{r==="student"?"Find career guidance":"Share your expertise"}</div>
                </div>
              ))}
            </div>
            <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" placeholder="Your full name" value={form.name} onChange={e=>update("name",e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Email Address *</label><input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e=>update("email",e.target.value)} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Password *</label><input className="form-input" type="password" placeholder="Enter password" value={form.password} onChange={e=>update("password",e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Confirm Password *</label><input className="form-input" type="password" placeholder="Re-enter password" value={form.confirm} onChange={e=>update("confirm",e.target.value)} /></div>
            </div>
            <button className="btn btn-primary" onClick={handleStep1} style={{ width:"100%", justifyContent:"center" }}>Next →</button>
          </>)}

          {/* STEP 2 - Student */}
          {step===2 && role==="student" && (<>
            <div className="section-title mb-sm">Your Background</div>
            <div className="form-group"><label className="form-label">Highest Education *</label>
              <select className="form-select" value={form.education} onChange={e=>update("education",e.target.value)}>
                <option value="">Select...</option><option>High School</option><option>Diploma</option><option>Bachelor's</option><option>Master's</option><option>PhD</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Interests 🎯 <span style={{ color:"var(--accent)", fontSize:"0.72rem" }}>(Used to personalize your roadmap)</span></label>
              <input className="form-input" placeholder="e.g. Data Science, Web Development, Finance" value={form.interests} onChange={e=>update("interests",e.target.value)} />
            </div>
            <div className="form-group"><label className="form-label">Career Goals</label><textarea className="form-textarea" placeholder="What do you want to achieve?" value={form.goals} onChange={e=>update("goals",e.target.value)} rows={3} /></div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-ghost" onClick={()=>{setStep(1);setError("");}} style={{ flex:1, justifyContent:"center" }}>← Back</button>
              <button className="btn btn-primary" onClick={handleStep2} style={{ flex:2, justifyContent:"center" }}>Next →</button>
            </div>
          </>)}

          {/* STEP 2 - Mentor */}
          {step===2 && role==="mentor" && (<>
            <div className="section-title mb-sm">Professional Profile</div>
            <div className="form-group"><label className="form-label">Area of Expertise *</label><input className="form-input" placeholder="e.g. Data Science, Product Management" value={form.expertise} onChange={e=>update("expertise",e.target.value)} /></div>
            <div className="form-group"><label className="form-label">LinkedIn URL</label><input className="form-input" placeholder="https://linkedin.com/in/..." value={form.linkedin} onChange={e=>update("linkedin",e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Years of Experience *</label>
              <select className="form-select" value={form.experience} onChange={e=>update("experience",e.target.value)}>
                <option value="">Select...</option><option>1-3 years</option><option>3-5 years</option><option>5-10 years</option><option>10+ years</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Certifications</label><textarea className="form-textarea" placeholder="List your certifications..." value={form.certifications} onChange={e=>update("certifications",e.target.value)} rows={2} /></div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-ghost" onClick={()=>{setStep(1);setError("");}} style={{ flex:1, justifyContent:"center" }}>← Back</button>
              <button className="btn btn-primary" onClick={handleStep2} style={{ flex:2, justifyContent:"center" }}>Next →</button>
            </div>
          </>)}

          {/* STEP 3 */}
          {step===3 && (
            <div style={{ textAlign:"center", padding:"10px 0" }}>
              <div style={{ fontSize:"3rem", marginBottom:12 }}>🎉</div>
              <div style={{ fontFamily:"var(--font-head)", fontSize:"1.2rem", fontWeight:700, marginBottom:8 }}>Almost there, {form.name}!</div>
              <div style={{ color:"var(--text2)", fontSize:"0.85rem", marginBottom:20, lineHeight:1.6 }}>Review your details and complete registration.</div>
              <div className="card-sm mb" style={{ textAlign:"left" }}>
                {[
                  ["Name", form.name], ["Email", form.email],
                  ["Role", role.charAt(0).toUpperCase()+role.slice(1)],
                  role==="student" ? ["Education", form.education]        : ["Expertise",  form.expertise],
                  role==="student" ? ["Interests", form.interests||"—"]   : ["Experience", form.experience],
                  role==="student" ? ["Goals",     form.goals||"—"]       : null,
                ].filter(Boolean).map(([k,v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid var(--border)", fontSize:"0.82rem" }}>
                    <span style={{ color:"var(--muted)" }}>{k}</span>
                    <span style={{ fontWeight:500 }}>{v||"—"}</span>
                  </div>
                ))}
              </div>
              {role==="mentor" && (
                <div className="alert alert-info" style={{ textAlign:"left", marginBottom:16, fontSize:"0.8rem" }}>
                  ℹ️ Mentor accounts need <strong>admin approval</strong> before receiving bookings.
                </div>
              )}
              <div style={{ display:"flex", gap:10 }}>
                <button className="btn btn-ghost" onClick={()=>{setStep(2);setError("");}} style={{ flex:1, justifyContent:"center" }}>← Back</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={loading} style={{ flex:2, justifyContent:"center" }}>
                  {loading?"Creating account...":"Complete Registration ✓"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{ textAlign:"center", marginTop:20, fontSize:"0.82rem", color:"var(--muted)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color:"var(--accent)", textDecoration:"none" }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}