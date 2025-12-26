
import React, { useState, useRef } from 'react';
import { X, Mail, Chrome, Facebook, Loader2, Camera, ChevronLeft, ChevronDown, Check, User as UserIcon, Lock, Calendar, Phone, Quote, Trash2, ChevronRight, Globe } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (userData: any) => void;
}

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia",
  "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon",
  "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia",
  "Cuba", "Cyprus", "Czech Republic", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador",
  "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia",
  "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti",
  "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia",
  "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia",
  "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco",
  "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand",
  "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine",
  "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia",
  "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia",
  "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan",
  "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania",
  "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda",
  "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe"
];

const GENDERS = ["Male", "Female", "Non-binary", "Prefer not to say"];

type AuthView = 'PROVIDERS' | 'SIGNUP' | 'LOGIN';

export default function AuthModal({ onClose, onLoginSuccess }: AuthModalProps) {
  const [view, setView] = useState<AuthView>('PROVIDERS');
  const [loading, setLoading] = useState(false);
  
  // Registration Form State
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [dob, setDob] = useState('');
  const [country, setCountry] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  
  // Login State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSocialClick = (provider: string) => {
    // User requested that clicking social buttons goes directly to Signup page
    setView('SIGNUP');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setProfileImage(url);
    }
  };

  const handleFinalRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const newUser = {
        id: 'user-' + Date.now(),
        username: username || 'new_viber',
        avatar: profileImage || `https://picsum.photos/seed/${username}/100/100`,
        bio: bio || `New user from ${country || 'the Yolaverse'}! 🌎`,
        phone: phone,
        country: country,
        gender: gender
      };
      onLoginSuccess(newUser);
      setLoading(false);
    }, 1500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const existingUser = {
        id: 'user-existing',
        username: loginIdentifier || 'back_again',
        avatar: `https://picsum.photos/seed/${loginIdentifier}/100/100`,
        bio: 'Continuing the journey... 🚀'
      };
      onLoginSuccess(existingUser);
      setLoading(false);
    }, 1500);
  };

  const getPasswordStrength = () => {
    if (password.length === 0) return 0;
    if (password.length < 6) return 1;
    if (password.length < 10) return 2;
    return 3;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/85 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-[#0a0a0a] rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-500 shadow-[0_-20px_80px_rgba(0,0,0,0.8)] border-t border-white/5 h-[92vh] sm:h-auto max-h-[95vh]">
        
        {/* Header Navigation */}
        <div className="flex items-center justify-between p-6 shrink-0 bg-[#0a0a0a] z-10">
          {view !== 'PROVIDERS' ? (
            <button onClick={() => setView('PROVIDERS')} className="p-2 text-zinc-500 hover:text-white transition-colors">
              <ChevronLeft size={24} />
            </button>
          ) : <div className="w-10" />}
          
          <h1 className="text-white font-black text-lg uppercase tracking-[0.2em] translate-x-3">Yola-talk</h1>

          <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-8 pb-10">
          {view === 'PROVIDERS' ? (
            <div className="flex flex-col animate-in fade-in slide-in-from-left duration-300">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black text-white mb-3 tracking-tight">Sign Up</h2>
                <p className="text-zinc-500 text-sm">Join the most intelligent social feed on the planet.</p>
              </div>

              <div className="space-y-4">
                {/* Email / Phone / Username - Leads to LOGIN page first */}
                <button 
                  onClick={() => setView('LOGIN')}
                  className="w-full flex items-center justify-between px-7 py-5 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-white rounded-[1.5rem] font-black transition-all active:scale-[0.97] shadow-2xl group ring-1 ring-white/5"
                >
                  <div className="flex items-center gap-5">
                    <Mail size={24} className="group-hover:scale-110 transition-transform text-white/90" />
                    <span className="text-lg tracking-tight">Email / Phone / Username</span>
                  </div>
                  <ChevronRight size={20} className="opacity-30 group-hover:opacity-60 transition-opacity" />
                </button>

                <div className="flex items-center gap-4 my-8 opacity-20">
                    <div className="flex-1 h-px bg-white" />
                    <span className="text-[11px] font-black text-white uppercase tracking-[0.3em]">or continue with</span>
                    <div className="flex-1 h-px bg-white" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {/* Google - Leads to SIGNUP page directly */}
                    <button 
                      onClick={() => handleSocialClick('google')}
                      className="flex items-center justify-center gap-3 p-5 bg-white hover:bg-zinc-100 text-black rounded-[1.25rem] font-black transition-all active:scale-[0.96] shadow-xl"
                    >
                        <Chrome size={22} />
                        <span className="text-sm">Google</span>
                    </button>

                    {/* Facebook - Leads to SIGNUP page directly */}
                    <button 
                      onClick={() => handleSocialClick('facebook')}
                      className="flex items-center justify-center gap-3 p-5 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-[1.25rem] font-black transition-all active:scale-[0.96] shadow-xl"
                    >
                        <Facebook size={22} fill="white" />
                        <span className="text-sm">Facebook</span>
                    </button>
                </div>

                <div className="mt-10 text-center">
                  <p className="text-[11px] text-zinc-700 leading-relaxed px-6">
                    By joining Yola-talk, you agree to our <span className="text-zinc-500 font-bold hover:underline cursor-pointer">Terms</span> and <span className="text-zinc-500 font-bold hover:underline cursor-pointer">Privacy Policy</span>.
                  </p>
                </div>
              </div>
            </div>
          ) : view === 'SIGNUP' ? (
            <form onSubmit={handleFinalRegister} className="flex flex-col animate-in fade-in slide-in-from-right duration-300">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Registration</h2>
                <p className="text-zinc-500 text-sm">Fill in your details to get started.</p>
              </div>

              {/* Profile Image Upload */}
              <div className="flex flex-col items-center mb-8">
                <div className="relative">
                    <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-28 h-28 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer transition-all overflow-hidden group shadow-2xl ${profileImage ? 'border-rose-500' : 'border-zinc-800 bg-zinc-900/50 hover:border-rose-500 hover:bg-rose-500/5'}`}
                    >
                    {profileImage ? (
                        <img src={profileImage} className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex flex-col items-center text-zinc-600 group-hover:text-rose-500 transition-colors">
                        <Camera size={32} strokeWidth={1.5} />
                        <span className="text-[9px] font-black uppercase mt-1.5 tracking-widest">Add Photo</span>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Camera size={24} className="text-white" />
                    </div>
                    </div>
                    {profileImage && (
                        <button 
                            type="button"
                            onClick={() => setProfileImage(null)}
                            className="absolute -right-2 -top-2 p-1.5 bg-zinc-900 border border-white/10 rounded-full text-zinc-500 hover:text-rose-500 transition-colors shadow-lg"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
              </div>

              <div className="space-y-6">
                {/* Username */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Username</label>
                  <div className="relative">
                    <UserIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      required type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. yola_viber"
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 pl-12 pr-4 text-white placeholder:text-zinc-700 outline-none focus:border-rose-500/50 transition-all font-medium text-lg"
                    />
                  </div>
                </div>

                {/* Email & Phone Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Email</label>
                        <div className="relative">
                            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                            <input 
                            required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                            placeholder="mail@yola.com"
                            className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 pl-12 pr-4 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-rose-500/50 transition-all font-medium text-base"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Phone</label>
                        <div className="relative">
                            <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                            <input 
                            type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                            placeholder="+880 1..."
                            className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 pl-12 pr-4 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-rose-500/50 transition-all font-medium text-base"
                            />
                        </div>
                    </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Bio (About You)</label>
                  <div className="relative">
                    <Quote size={20} className="absolute left-4 top-5 text-zinc-600" />
                    <textarea 
                      value={bio} onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell the world about your vibe..."
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-5 pl-12 pr-4 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-rose-500/50 transition-all font-medium h-28 resize-none text-base"
                    />
                  </div>
                </div>

                {/* DOB & Gender Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Birthday</label>
                        <div className="relative">
                            <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                            <input 
                            required type="date" value={dob} onChange={(e) => setDob(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 pl-12 pr-4 text-sm text-white outline-none focus:border-rose-500/50 transition-all font-medium appearance-none text-base"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Gender</label>
                        <div className="relative">
                            <select 
                                required value={gender} onChange={(e) => setGender(e.target.value)}
                                className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 px-6 text-sm text-white outline-none focus:border-rose-500/50 transition-all font-medium appearance-none cursor-pointer text-base"
                            >
                                <option value="" disabled>Select Gender</option>
                                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                            <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Country Dropdown */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Country / Region</label>
                  <div className="relative">
                    <Globe size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <select 
                      required value={country} onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-5 pl-12 pr-4 text-white outline-none focus:border-rose-500/50 transition-all font-medium appearance-none cursor-pointer text-lg"
                    >
                      <option value="" disabled>Where are you from?</option>
                      {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none" />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1 flex justify-between">
                    <span>Password</span>
                    {password && (
                        <span className={`text-[9px] ${getPasswordStrength() === 3 ? 'text-green-500' : getPasswordStrength() === 2 ? 'text-yellow-500' : 'text-rose-500'}`}>
                            {getPasswordStrength() === 3 ? 'STRONG' : getPasswordStrength() === 2 ? 'FAIR' : 'WEAK'}
                        </span>
                    )}
                  </label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                      placeholder="Secret vibe key"
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 pl-12 pr-4 text-white placeholder:text-zinc-700 outline-none focus:border-rose-500/50 transition-all font-medium text-lg"
                    />
                    {/* strength bar */}
                    <div className="absolute bottom-0 left-4 right-4 h-0.5 flex gap-1">
                        <div className={`flex-1 h-full rounded-full transition-all ${getPasswordStrength() >= 1 ? 'bg-rose-500' : 'bg-transparent'}`} />
                        <div className={`flex-1 h-full rounded-full transition-all ${getPasswordStrength() >= 2 ? 'bg-yellow-500' : 'bg-transparent'}`} />
                        <div className={`flex-1 h-full rounded-full transition-all ${getPasswordStrength() >= 3 ? 'bg-green-500' : 'bg-transparent'}`} />
                    </div>
                  </div>
                </div>
              </div>

              <button 
                type="submit" disabled={loading}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-black py-5 rounded-3xl mt-12 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 shadow-2xl shadow-rose-500/20 shrink-0 uppercase tracking-[0.2em] text-base"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : <Check size={24} strokeWidth={4} />}
                <span>Create Account</span>
              </button>
            </form>
          ) : (
            /* LOGIN VIEW */
            <form onSubmit={handleLogin} className="flex flex-col animate-in fade-in slide-in-from-right duration-300">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Welcome Back</h2>
                <p className="text-zinc-500 text-sm">Log in to continue your Yola experience.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Account ID</label>
                  <div className="relative">
                    <UserIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      required type="text" value={loginIdentifier} onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="Username, email or phone"
                      className="w-full bg-zinc-900 border border-rose-500/30 rounded-2xl py-5 pl-12 pr-4 text-white outline-none focus:border-rose-500/60 transition-all font-medium text-lg placeholder:text-zinc-700"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-1">Password</label>
                  <div className="relative">
                    <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      required type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Your secret vibe key"
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-5 pl-12 pr-4 text-white outline-none focus:border-rose-500/50 transition-all font-medium text-lg placeholder:text-zinc-700"
                    />
                  </div>
                </div>

                <p className="text-right text-xs text-zinc-600 hover:text-white cursor-pointer transition-colors font-bold">Forgot password?</p>
              </div>

              <button 
                type="submit" disabled={loading}
                className="w-full bg-white text-black font-black py-5 rounded-2xl mt-12 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 shadow-2xl uppercase tracking-widest text-base"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : <Check size={24} strokeWidth={4} />}
                <span>Log In</span>
              </button>
            </form>
          )}
        </div>

        {/* Footer Toggle */}
        <div className="bg-white/5 border-t border-white/5 p-8 text-center shrink-0">
          {view === 'LOGIN' ? (
            <p className="text-sm text-zinc-500 font-medium">
              Don't have an account? <span onClick={() => setView('SIGNUP')} className="text-rose-500 font-black hover:underline cursor-pointer ml-1">Sign up</span>
            </p>
          ) : (
            <p className="text-sm text-zinc-500 font-medium">
              Already have an account? <span onClick={() => setView('LOGIN')} className="text-rose-500 font-black hover:underline cursor-pointer ml-1">Log in</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
