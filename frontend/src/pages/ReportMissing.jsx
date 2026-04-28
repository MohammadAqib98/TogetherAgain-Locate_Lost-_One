import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { UserPlus, Image as ImageIcon, CheckCircle, AlertCircle, Activity } from 'lucide-react';

const ReportMissing = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    reportType: 'Seeker', // Seeker / Finder
    reporterType: 'Family', // NGO / Family / Police / Normal Person
    name: '',
    guardianName: '',
    age: '',
    gender: 'Male',
    lastSeenLocation: '',
    lastSeenDate: '',
    physicalDescription: '',
    bloodGroup: '',
    identifyingMarks: '',
    clothing: '',
    languageSpoken: '',
    mentalCondition: '',
    physicalDisability: ''
  });
  const [images, setImages] = useState(null);
  const [irisImage, setIrisImage] = useState(null);
  const [previewImages, setPreviewImages] = useState([]);
  const [previewIris, setPreviewIris] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: null, success: false });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Check file sizes (max 10MB per file)
    const oversizedFiles = files.filter(file => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setStatus({ ...status, error: "One or more images exceed the 10MB size limit. Please upload smaller images." });
      e.target.value = ''; // clear input
      return;
    }
    
    setStatus({ ...status, error: null }); // clear any previous size errors
    setImages(e.target.files);
    
    // Create previews
    const previews = files.map(file => URL.createObjectURL(file));
    setPreviewImages(previews);
  };

  const handleIrisImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setStatus({ ...status, error: "Iris image exceeds the 10MB size limit." });
      e.target.value = '';
      return;
    }

    setStatus({ ...status, error: null });
    setIrisImage(file);
    setPreviewIris(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null, success: false });

    // Validate that the date is not in the future (False Case Prevention)
    // We use YYYY-MM-DD string comparison to completely avoid timezone bugs that might accidentally block "today".
    const todayStr = new Date().toISOString().split('T')[0];
    
    if (formData.lastSeenDate > todayStr) {
      setStatus({ 
        loading: false, 
        error: "False Case Alert: You cannot submit a case with a date in the future.", 
        success: false 
      });
      return;
    }

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      
      if (images) {
        for (let i = 0; i < images.length; i++) {
          data.append('images', images[i]);
        }
      }
      if (irisImage) {
        data.append('irisImage', irisImage);
      }

      // We need to attach the token since this is a protected route
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      
      const response = await axios.post('/api/missing', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      setStatus({ 
        loading: false, 
        error: null, 
        success: true, 
        autoMatch: response.data.autoMatchFound,
        aiWarning: response.data.aiWarning 
      });
      setTimeout(() => navigate('/dashboard'), 5000); // Give them time to read the alert!
    } catch (err) {
      console.error(err);
      setStatus({ 
        loading: false, 
        error: err.response?.data?.message || 'Error submitting report', 
        success: false 
      });
    }
  };

  if (status.success) {
    if (status.autoMatch) {
      return (
        <div className="max-w-2xl mx-auto mt-20 p-10 bg-white rounded-3xl shadow-sm border-2 border-brand-500 text-center animate-pulse">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-brand-100 text-brand-600 mb-6">
            <CheckCircle size={50} />
          </div>
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4 uppercase tracking-wide">🚨 MATCH FOUND IN DATABASE! 🚨</h2>
          <p className="text-lg text-slate-700 mb-6">Our AI engine has automatically linked your submission with an existing case in the database with &gt;99% biometric certainty! The status of this individual has been updated to <strong className="text-brand-600">FOUND</strong>.</p>
          <p className="text-sm text-slate-400 font-bold">Redirecting to Dashboard...</p>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto mt-20 p-10 bg-white rounded-3xl shadow-sm border border-green-100 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-50 text-green-500 mb-6">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Report Submitted</h2>
        <p className="text-slate-600 mb-6">The missing person report has been logged. {status.aiWarning ? "" : "AI facial embeddings have been extracted and added to the secure database."}</p>
        
        {status.aiWarning && (
           <div className="bg-amber-50 text-amber-700 p-4 rounded-xl text-sm flex items-start gap-3 mb-6 border border-amber-200 text-left">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <span><strong>Warning:</strong> {status.aiWarning}</span>
           </div>
        )}

        <p className="text-sm text-slate-400">Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <UserPlus className="text-brand-600" /> Report Missing Person
        </h1>
        <p className="text-slate-500 mt-2">Fill out the details below. High-quality facial photos significantly improve AI matching accuracy.</p>
      </div>

      {status.error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 mb-6 border border-red-100">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <span>{status.error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">I am a/an *</label>
              <select name="reportType" value={formData.reportType} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors">
                <option value="Seeker">Seeker (Looking for someone)</option>
                <option value="Finder">Finder (Found someone lost)</option>
                <option value="PreRegistration">Pre-Register (Add Family Data Proactively)</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">Seekers are looking for lost people. Finders found someone. Pre-Register enrolls a family member proactively just in case.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Reporter Role *</label>
              <select name="reporterType" value={formData.reporterType} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors">
                <option value="Family">Family Member</option>
                <option value="Normal Person">Normal Person / Good Samaritan</option>
                <option value="NGO">NGO Organization</option>
                <option value="Police">Police / Law Enforcement</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Guardian Name</label>
              <input type="text" name="guardianName" value={formData.guardianName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors" placeholder="Jane Doe" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Age *</label>
                <input type="number" name="age" required value={formData.age} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors" placeholder="30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{formData.reportType === 'PreRegistration' ? 'Current City/Location *' : formData.reportType === 'Seeker' ? 'Last Seen Location *' : 'Found Location *'}</label>
              <input type="text" name="lastSeenLocation" required value={formData.lastSeenLocation} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors" placeholder="City, State" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{formData.reportType === 'PreRegistration' ? 'Registration Date *' : formData.reportType === 'Seeker' ? 'Last Seen Date *' : 'Found Date *'}</label>
              <input type="date" name="lastSeenDate" max={new Date().toISOString().split('T')[0]} required value={formData.lastSeenDate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Extended Identification Data</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Blood Group</label>
                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50">
                  <option value="">Unknown</option>
                  <option value="A+">A+</option><option value="A-">A-</option>
                  <option value="B+">B+</option><option value="B-">B-</option>
                  <option value="O+">O+</option><option value="O-">O-</option>
                  <option value="AB+">AB+</option><option value="AB-">AB-</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Language Spoken</label>
                <input type="text" name="languageSpoken" value={formData.languageSpoken} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50" placeholder="e.g. English, Spanish" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Identifying Marks (Scars, Tattoos)</label>
                <input type="text" name="identifyingMarks" value={formData.identifyingMarks} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50" placeholder="e.g. Scar on left cheek" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Clothing Worn</label>
                <input type="text" name="clothing" value={formData.clothing} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50" placeholder="e.g. Red jacket, blue jeans" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Mental Condition</label>
                <input type="text" name="mentalCondition" value={formData.mentalCondition} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50" placeholder="e.g. Dementia, Autism" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Physical Disability</label>
                <input type="text" name="physicalDisability" value={formData.physicalDisability} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50" placeholder="e.g. Uses a wheelchair" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Physical Description</label>
            <textarea name="physicalDescription" rows="3" value={formData.physicalDescription} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors" placeholder="Height, weight, clothing worn, distinguishing features..."></textarea>
          </div>

          {/* Photo Upload Area */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Biometric Data (Facial Photos) *</label>
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 bg-slate-50 hover:bg-slate-100 transition-colors text-center relative">
              <input type="file" multiple accept="image/*" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required />
              <div className="flex flex-col items-center justify-center pointer-events-none">
                <ImageIcon size={40} className="text-slate-400 mb-3" />
                <p className="text-sm font-medium text-slate-700">Click or drag images here to upload</p>
                <p className="text-xs text-slate-500 mt-1">Front-facing, clear lighting is required for ArcFace AI processing. Max 5 images.</p>
              </div>
            </div>
            
            {/* Preview Area */}
            {previewImages.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-4">
                {previewImages.map((src, idx) => (
                  <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                    <img src={src} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional Iris Upload Area */}
          <div className="border-t border-slate-100 pt-6">
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Activity size={18} className="text-indigo-600" />
              Advanced Biometrics: Close-up Eye Photo (Optional)
            </label>
            <p className="text-xs text-slate-500 mb-3">
              If available, upload a high-resolution, tightly cropped photo of the person's eye. This triggers our Iris Recognition AI for unparalleled age-invariant matching.
            </p>
            <div className="border-2 border-dashed border-indigo-200 rounded-2xl p-6 bg-indigo-50/30 hover:bg-indigo-50 transition-colors text-center relative">
              <input type="file" accept="image/*" onChange={handleIrisImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <div className="flex flex-col items-center justify-center pointer-events-none">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center mb-3">
                  <Activity size={24} />
                </div>
                <p className="text-sm font-medium text-slate-700">Upload single close-up eye photo</p>
              </div>
            </div>

            {/* Iris Preview Area */}
            {previewIris && (
              <div className="mt-4">
                <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-indigo-200 shadow-sm">
                  <img src={previewIris} alt="Iris Preview" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 px-8 py-5 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={status.loading}
            className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-70"
          >
            {status.loading ? (
              <><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span> Processing API...</>
            ) : (
              'Submit Report & Extract Embeddings'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportMissing;
