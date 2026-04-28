import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import axios from 'axios';
import { MapPin, Calendar, Activity, Eye, ShieldAlert, Search, Filter, Trash2, CheckCircle2, X } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { addToast } = useToast();
  const [missingPersons, setMissingPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Filtering states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/missing');
      setMissingPersons(data);
    } catch (error) {
      console.error("Failed to fetch reports", error);
      addToast('Failed to load active cases', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this case? This cannot be undone.")) return;
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      await axios.delete(`/api/missing/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast('Case permanently deleted', 'success');
      setMissingPersons(prev => prev.filter(p => p._id !== id));
    } catch (error) {
      addToast(error.response?.data?.message || 'Error deleting case', 'error');
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    let newStatus = 'Missing';
    if (currentStatus === 'Missing') newStatus = 'Found';
    else if (currentStatus === 'Found') newStatus = 'Missing';
    else if (currentStatus === 'Safe') newStatus = 'Missing';
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      await axios.put(`/api/missing/${id}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast(`Case marked as ${newStatus}`, 'success');
      setMissingPersons(prev => prev.map(p => p._id === id ? { ...p, status: newStatus } : p));
    } catch (error) {
       addToast(error.response?.data?.message || 'Error updating status', 'error');
    }
  };

  const getImageUrl = (images) => {
    if (images && images.length > 0) {
      return images[0]; 
    }
    return `https://ui-avatars.com/api/?name=Unknown&background=e0e7ff&color=4f46e5`;
  };

  // Safe client-side filtering (ideally would be done via API params in scale)
  const filteredPersons = missingPersons.filter(person => {
    const matchesSearch = person.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          person.lastSeenLocation.toLowerCase().includes(searchTerm.toLowerCase());
    // Only apply status/gender filters if active. Notice the user might want to see 'Found' if they select it.
    // The current API only returns 'Missing'. So 'Found' filtering here is slightly redundant unless API is changed to return all.
    // Assuming API returned all, here is the logic:
    const matchesStatus = statusFilter === 'All' ? true : person.status === statusFilter;
    const matchesGender = genderFilter === 'All' ? true : person.gender === genderFilter;
    
    return matchesSearch && matchesStatus && matchesGender;
  });

  // Calculate stats for the dashboard metrics
  const totalReports = missingPersons.length;
  const missingCount = missingPersons.filter(p => p.status === 'Missing').length;
  const foundCount = missingPersons.filter(p => p.status === 'Found').length;
  const successRate = totalReports > 0 ? Math.round((foundCount / totalReports) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-50 min-h-[calc(100vh-64px)]">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Active Cases Dashboard</h1>
          <p className="text-slate-500">Overview of currently reported missing individuals.</p>
        </div>
        {user?.role === 'Admin' && (
          <div className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-semibold border border-indigo-100 shadow-sm">
            <ShieldAlert size={16} />
            Administrator View Enabled
          </div>
        )}
      </div>

      {/* Real-time Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity size={48} className="text-blue-600" />
          </div>
          <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Reports</span>
          <div className="text-3xl font-bold text-slate-900">{totalReports}</div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Search size={48} className="text-orange-600" />
          </div>
          <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Currently Missing</span>
          <div className="text-3xl font-bold text-orange-600">{missingCount}</div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <CheckCircle2 size={48} className="text-green-600" />
          </div>
          <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Successfully Found</span>
          <div className="text-3xl font-bold text-green-600">{foundCount}</div>
        </div>
        
        <div className="bg-gradient-to-br from-brand-500 to-indigo-600 p-5 rounded-2xl shadow-sm flex flex-col justify-center relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <Activity size={48} />
          </div>
          <span className="text-sm font-medium text-brand-100 uppercase tracking-wider mb-1">Match Success Rate</span>
          <div className="flex items-end gap-2">
            <div className="text-3xl font-bold">{successRate}%</div>
          </div>
          <div className="w-full bg-black/20 rounded-full h-1.5 mt-3">
            <div className="bg-white h-1.5 rounded-full" style={{ width: `${successRate}%` }}></div>
          </div>
        </div>
      </div>

      {/* Advanced Filtering UI */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="relative col-span-1 md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or location..." 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
         <div>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all appearance-none"
            >
              <option value="All">All Statuses</option>
              <option value="Missing">Currently Missing</option>
              <option value="Found">Found</option>
              <option value="Safe">Safe (Pre-Registered)</option>
            </select>
         </div>
         <div>
            <select 
              value={genderFilter} 
              onChange={(e) => setGenderFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all appearance-none"
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
         </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      ) : filteredPersons.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Activity className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-2 text-sm font-medium text-slate-900">No active reports found</h3>
          <p className="mt-1 text-sm text-slate-500">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
          {filteredPersons.map((person) => (
            <div key={person._id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition-shadow group flex flex-col relative">
              
              {/* Admin Context Menu overlay */}
              {user?.role === 'Admin' && (
                <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                     onClick={() => handleStatusChange(person._id, person.status)}
                     title="Toggle Status"
                     className="bg-white/90 backdrop-blur text-green-600 p-1.5 rounded-lg shadow hover:bg-green-50 transition-colors"
                   >
                     <CheckCircle2 size={16} />
                   </button>
                   <button 
                     onClick={() => handleDelete(person._id)}
                     title="Delete Record"
                     className="bg-white/90 backdrop-blur text-red-600 p-1.5 rounded-lg shadow hover:bg-red-50 transition-colors"
                   >
                     <Trash2 size={16} />
                   </button>
                </div>
              )}

              <div className="relative h-60 bg-slate-100 overflow-hidden">
                <img 
                  src={getImageUrl(person.images)} 
                  alt={person.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                <div className={`absolute top-3 left-3 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm ${person.status === 'Missing' ? 'bg-red-500' : person.status === 'Safe' ? 'bg-blue-500' : 'bg-green-500'}`}>
                  {person.status}
                </div>
                
                {person.faceEmbeddings && person.faceEmbeddings.length > 0 && (
                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white px-2 py-1 flex items-center gap-1 rounded-md text-[10px] uppercase font-bold tracking-wider">
                    <Activity size={12} className="text-brand-400" /> Bio Scanned
                  </div>
                )}
              </div>
              <div className="p-5 flex-grow flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-1">{person.name}, {person.age}</h3>
                <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
                  <div className="flex items-center truncate">
                    <MapPin size={14} className="mr-1 shrink-0 text-slate-400" />
                    <span className="truncate">{person.lastSeenLocation}</span>
                  </div>
                  <span className="text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded text-slate-600">{person.gender}</span>
                </div>
                <div className="flex items-center text-slate-500 text-sm mb-4">
                  <Calendar size={14} className="mr-1 shrink-0 text-slate-400" />
                  <span>{new Date(person.lastSeenDate).toLocaleDateString()}</span>
                </div>
                
                <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                   <span className="text-xs text-slate-400 flex items-center gap-1">
                     <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-600">
                       {(person.reporterId?.name || 'U').charAt(0)}
                     </div>
                     {person.reporterId?.name || 'Unknown'}
                   </span>
                  <button 
                    onClick={() => { setSelectedPerson(person); setIsModalOpen(true); }}
                    className="text-brand-600 hover:text-brand-800 font-medium text-sm flex items-center gap-1 transition-colors bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg"
                  >
                    View Details <Eye size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && selectedPerson && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-900">Missing Person Details</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="flex flex-col sm:flex-row gap-6 mb-6">
                <div className="w-full sm:w-1/3 rounded-2xl overflow-hidden bg-slate-100 shadow-sm aspect-[3/4]">
                  <img src={getImageUrl(selectedPerson.images)} alt={selectedPerson.name} className="w-full h-full object-cover" />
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
                   
                   {selectedPerson.guardianName && (
                     <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="text-xs text-slate-500 font-medium mb-1 flex items-center">Guardian Name</div>
                        <div className="font-semibold text-slate-800">{selectedPerson.guardianName}</div>
                     </div>
                   )}
                   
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
                 <div className="text-sm font-semibold text-slate-800 mb-2">Extended Identification details</div>
                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Report Type</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.reportType || 'Seeker'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Reporter</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.reporterType || 'Family'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Blood Group</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.bloodGroup || 'N/A'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Marks/Scars</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.identifyingMarks || 'N/A'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Clothing</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.clothing || 'N/A'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Language</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.languageSpoken || 'N/A'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Mental Condition</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.mentalCondition || 'N/A'}</span>
                   </div>
                   <div className="bg-slate-50 p-2 rounded border border-slate-100">
                     <span className="text-[10px] uppercase font-bold text-slate-400 block">Disability</span>
                     <span className="text-sm font-medium text-slate-700">{selectedPerson.physicalDisability || 'N/A'}</span>
                   </div>
                 </div>

                 <div className="text-sm font-semibold text-slate-800 mb-2">Physical Description</div>
                 <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-100">
                   {selectedPerson.physicalDescription || 'No detailed physical description provided.'}
                 </p>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 border border-slate-300 bg-white text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
               >
                 Close window
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
