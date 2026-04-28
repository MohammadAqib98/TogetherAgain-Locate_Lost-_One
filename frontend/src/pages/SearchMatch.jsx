import { useState } from 'react';
import axios from 'axios';
import { Upload, Search, ShieldAlert, BadgeCheck, AlertCircle, MapPin, Calendar, X } from 'lucide-react';

const SearchMatch = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: null });
  const [results, setResults] = useState(null);

  const [selectedPerson, setSelectedPerson] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState({ location: '', reporterContact: '' });
  const [reportTarget, setReportTarget] = useState(null);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSuccess, setReportSuccess] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResults(null); // Reset previous results
      setStatus({ loading: false, error: null });
    }
  };

  const handleSearch = async () => {
    if (!image) return;
    
    setStatus({ loading: true, error: null });
    setResults(null);

    try {
      const data = new FormData();
      data.append('image', image);

      // Search endpoint is public
      const res = await axios.post('/api/match', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setResults(res.data.matches);
    } catch (err) {
      setStatus({
        loading: false,
        error: err.response?.data?.message || 'Error occurred during AI search.'
      });
    } finally {
      setStatus(prev => ({ ...prev, loading: false }));
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportTarget) return;
    
    setSubmittingReport(true);
    setReportSuccess('');
    
    try {
      const payload = {
        matchedPersonId: reportTarget.person._id,
        confidenceScore: reportTarget.confidenceScore,
        location: reportData.location,
        reporterContact: reportData.reporterContact,
        uploadedImage: reportTarget.uploadedImage || ''
      };
      
      await axios.post('/api/match/report', payload);
      setReportSuccess('Confirmation report submitted successfully.');
      setTimeout(() => {
        setIsReportModalOpen(false);
        setReportSuccess('');
        setReportData({ location: '', reporterContact: '' });
      }, 2000);
      
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting report');
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[calc(100vh-64px)] flex flex-col">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">AI Match Search</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Upload an image of an individual to search against our biometric database of reported missing persons. 
          Powered by DeepFace cosine similarity.
        </p>
      </div>

      <div className="grid md:grid-cols-12 gap-8 flex-grow">
        
        {/* Upload Column */}
        <div className={`${results ? 'md:col-span-5' : 'md:col-span-12 lg:col-span-8 lg:col-start-3'} flex flex-col transition-all duration-500`}>
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
            
            <div className="border-2 border-dashed border-indigo-200 bg-indigo-50/50 rounded-2xl p-8 text-center relative group hover:bg-indigo-50 transition-colors">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              />
              
              {!preview ? (
                <div className="flex flex-col items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm text-indigo-500 mb-4 group-hover:scale-110 transition-transform">
                    <Upload size={28} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Upload Image</h3>
                  <p className="text-sm text-slate-500 mt-2">Clear, front-facing photos yield the highest match confidence.</p>
                </div>
              ) : (
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden shadow-inner bg-black">
                  <img src={preview} alt="Upload preview" className="w-full h-full object-contain" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white font-medium bg-black/60 px-4 py-2 rounded-lg backdrop-blur-sm">Click to change</span>
                  </div>
                </div>
              )}
            </div>

            {status.error && (
              <div className="mt-4 bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 border border-red-100">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <span>{status.error}</span>
              </div>
            )}

            <button
              onClick={handleSearch}
              disabled={!image || status.loading}
              className="mt-6 w-full flex items-center justify-center gap-2 py-4 px-4 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {status.loading ? (
                <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span> Analyzing Biometrics...</>
              ) : (
                <><Search size={20} /> Initiate AI Match Query</>
              )}
            </button>
          </div>
        </div>

        {/* Results Column */}
        {results && (
          <div className="md:col-span-7 flex flex-col animate-in fade-in slide-in-from-right-8 duration-500">
            <h3 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <BadgeCheck className="text-green-500" /> Match Results
            </h3>
            
            {results.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 shadow-sm border border-slate-200 text-center flex-grow flex flex-col justify-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert size={30} />
                </div>
                <h4 className="text-xl font-bold text-slate-800">No high-confidence matches found</h4>
                <p className="text-slate-500 mt-2">The AI could not identify this individual in our active database.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((match, idx) => (
                  <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-5 relative overflow-hidden">
                    {idx === 0 && match.confidenceScore > 80 && (
                      <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 uppercase tracking-wider rounded-bl-xl">
                        Top Match
                      </div>
                    )}
                    
                    <div className="sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <img 
                        src={match.person.images && match.person.images.length > 0 ? match.person.images[0] : `https://ui-avatars.com/api/?name=${match.person.name}`} 
                        alt="Match" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    
                    <div className="flex-grow flex flex-col justify-center">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-lg font-bold text-slate-900">{match.person.name}, {match.person.age}</h4>
                          <div className="flex items-center text-slate-500 text-sm mt-1">
                            <MapPin size={14} className="mr-1" />
                            {match.person.lastSeenLocation}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-2xl font-extrabold ${match.confidenceScore > 80 ? 'text-green-500' : 'text-amber-500'}`}>
                            {match.confidenceScore}%
                          </div>
                          <div className="text-xs text-slate-500 uppercase font-semibold">Confidence</div>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-slate-100 flex gap-3">
                        <button 
                          onClick={() => { setSelectedPerson(match.person); setIsDetailsModalOpen(true); }}
                          className="flex-1 bg-brand-50 text-brand-700 hover:bg-brand-100 py-2 rounded-lg text-sm font-semibold transition-colors border border-brand-200">
                          View Details
                        </button>
                        <button 
                          onClick={() => { setReportTarget(match); setIsReportModalOpen(true); }}
                          className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm">
                          Submit Confirmation Report
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* View Details Modal */}
      {isDetailsModalOpen && selectedPerson && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-900">Missing Person Details</h3>
              <button onClick={() => setIsDetailsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
               <div className="flex flex-col sm:flex-row gap-6 mb-6">
                 <div className="w-full sm:w-1/3 rounded-2xl overflow-hidden bg-slate-100 shadow-sm aspect-[3/4]">
                   <img src={selectedPerson.images && selectedPerson.images.length > 0 ? selectedPerson.images[0] : `https://ui-avatars.com/api/?name=${selectedPerson.name}`} alt={selectedPerson.name} className="w-full h-full object-cover" />
                 </div>
                 <div className="w-full sm:w-2/3 space-y-4">
                    <div>
                       <div className="text-sm font-semibold text-brand-600 tracking-wider uppercase mb-1">Full Name</div>
                       <div className="text-2xl font-bold text-slate-900">{selectedPerson.name}</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                         <div className="text-xs text-slate-500 font-medium mb-1">Age</div>
                         <div className="font-semibold text-slate-800">{selectedPerson.age}</div>
                       </div>
                       <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                         <div className="text-xs text-slate-500 font-medium mb-1">Gender</div>
                         <div className="font-semibold text-slate-800">{selectedPerson.gender}</div>
                       </div>
                    </div>
                    
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                       <div className="text-xs text-slate-500 font-medium mb-1 flex items-center"><Calendar size={12} className="mr-1"/> Last Seen Date</div>
                       <div className="font-semibold text-slate-800">{new Date(selectedPerson.lastSeenDate).toLocaleDateString()}</div>
                    </div>
                    
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                       <div className="text-xs text-slate-500 font-medium mb-1 flex items-center"><MapPin size={12} className="mr-1"/> Last Seen Location</div>
                       <div className="font-semibold text-slate-800">{selectedPerson.lastSeenLocation}</div>
                    </div>
                 </div>
               </div>
               
               <div className="border-t border-slate-100 pt-4">
                  <div className="text-sm font-semibold text-slate-800 mb-2">Physical Description & Additional Info</div>
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {selectedPerson.physicalDescription || 'No detailed physical description provided.'}
                  </p>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {isReportModalOpen && reportTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-900">Submit Match Report</h3>
              <button onClick={() => setIsReportModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleReportSubmit} className="p-6 overflow-y-auto">
              {reportSuccess ? (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl text-center mb-4 border border-green-200 relative">
                   <BadgeCheck size={32} className="mx-auto mb-2 text-green-500" />
                   <div className="font-bold">Success</div>
                   <div className="text-sm">{reportSuccess}</div>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                     <p className="text-sm text-slate-600 mb-4 bg-blue-50 p-3 rounded-xl border border-blue-100 text-blue-800 flex items-start gap-2">
                       <AlertCircle size={16} className="mt-0.5 shrink-0" />
                       Please provide your current location and contact info to assist authorities.
                     </p>
                     
                     <label className="block text-sm font-semibold text-slate-700 mb-1">Your Location</label>
                     <input 
                       type="text" 
                       required
                       placeholder="E.g., Central Station, Platform 4"
                       value={reportData.location}
                       onChange={(e) => setReportData({ ...reportData, location: e.target.value })}
                       className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                     />
                  </div>
                  <div className="mb-6">
                     <label className="block text-sm font-semibold text-slate-700 mb-1">Your Contact Info</label>
                     <input 
                       type="text" 
                       required
                       placeholder="Phone number or email"
                       value={reportData.reporterContact}
                       onChange={(e) => setReportData({ ...reportData, reporterContact: e.target.value })}
                       className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                     />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={submittingReport}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center"
                  >
                    {submittingReport ? <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></span> Submitting...</> : 'Submit Report'}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchMatch;
