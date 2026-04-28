import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Shield, MapPin, Calendar, Activity, Eye, UserPlus, CheckCircle2, Trash2 } from 'lucide-react';

const MyFamily = () => {
  const { user } = useContext(AuthContext);
  const { addToast } = useToast();
  const [familyMembers, setFamilyMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFamilyMembers();
  }, []);

  const fetchFamilyMembers = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      const { data } = await axios.get('/api/missing/family', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFamilyMembers(data);
    } catch (error) {
      console.error("Failed to fetch family members", error);
      addToast('Failed to load your family data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    let newStatus = 'Missing';
    if (currentStatus === 'Missing') newStatus = 'Found';
    else if (currentStatus === 'Found') newStatus = 'Missing';
    else if (currentStatus === 'Safe') newStatus = 'Missing';

    try {
      if(newStatus === 'Missing') {
         if(!window.confirm("Are you sure you want to mark this family member as MISSING? This will alert searchers.")) return;
      }
      
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      await axios.put(`/api/missing/${id}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast(`Status updated to ${newStatus}`, 'success');
      setFamilyMembers(prev => prev.map(p => p._id === id ? { ...p, status: newStatus } : p));
    } catch (error) {
       addToast(error.response?.data?.message || 'Error updating status', 'error');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure you want to permanently delete this family member profile? This action cannot be undone.")) return;
    
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      await axios.delete(`/api/missing/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast('Profile deleted successfully', 'success');
      setFamilyMembers(prev => prev.filter(p => p._id !== id));
    } catch (error) {
       addToast(error.response?.data?.message || 'Error deleting profile', 'error');
    }
  };

  const getImageUrl = (images) => {
    if (images && images.length > 0) {
      return images[0]; 
    }
    return `https://ui-avatars.com/api/?name=Unknown&background=e0e7ff&color=4f46e5`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-50 min-h-[calc(100vh-64px)]">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Shield className="text-brand-600" /> My Family Vault
          </h1>
          <p className="text-slate-500">Manage pre-registered family members securely under your ID.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link to="/report" className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm">
            <UserPlus size={18} /> Register Member
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      ) : familyMembers.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center">
          <Shield className="h-16 w-16 text-slate-200 mb-4" />
          <h3 className="text-xl font-bold text-slate-900">Your Vault is Empty</h3>
          <p className="mt-2 text-slate-500 max-w-md">Pre-register your family members securely. If anyone ever goes missing, you can activate their profile instantly.</p>
          <Link to="/report" className="mt-6 bg-brand-50 text-brand-600 hover:bg-brand-100 font-semibold px-6 py-3 rounded-xl transition-colors">
            Register First Member
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {familyMembers.map((person) => (
            <div key={person._id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition-all group flex flex-col relative">
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img 
                  src={getImageUrl(person.images)} 
                  alt={person.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className={`absolute top-3 left-3 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm shadow-black/20 ${person.status === 'Missing' ? 'bg-red-500' : person.status === 'Safe' ? 'bg-blue-500' : 'bg-green-500'}`}>
                  {person.status}
                </div>
                {person.faceEmbeddings && person.faceEmbeddings.length > 0 && (
                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white px-2 py-1 flex items-center gap-1 rounded-md text-[10px] uppercase font-bold tracking-wider">
                    <Activity size={12} className="text-brand-400" /> Bio Scanned
                  </div>
                )}
              </div>
              <div className="p-5 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                   <div>
                      <h3 className="text-lg font-bold text-slate-900 leading-tight">{person.name}</h3>
                      <p className="text-slate-500 text-sm">{person.age} yrs • {person.gender}</p>
                   </div>
                   <div className="text-[10px] font-bold uppercase tracking-wide bg-slate-100 text-slate-500 px-2 py-1 rounded">
                     {person.reportType}
                   </div>
                </div>
                
                <div className="flex flex-col gap-2 my-4">
                  <div className="flex items-center text-slate-500 text-xs">
                    <MapPin size={14} className="mr-2 text-slate-400" />
                    <span>{person.lastSeenLocation || 'Location Unknown'}</span>
                  </div>
                  <div className="flex items-center text-slate-500 text-xs">
                    <Calendar size={14} className="mr-2 text-slate-400" />
                    <span>Reg: {new Date(person.lastSeenDate || person.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-2">
                  <button 
                    onClick={() => handleStatusChange(person._id, person.status)}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors ${
                       person.status === 'Safe' || person.status === 'Found' 
                       ? 'bg-red-50 hover:bg-red-100 text-red-600'
                       : 'bg-green-50 hover:bg-green-100 text-green-600'
                    }`}
                  >
                    {person.status === 'Safe' || person.status === 'Found' ? 'Mark as Missing!' : 'Mark as Found'}
                  </button>
                  <button 
                    onClick={() => handleDelete(person._id)}
                    className="w-full py-2 rounded-xl text-sm font-medium flex justify-center items-center gap-2 transition-colors bg-white hover:bg-slate-50 text-slate-500 border border-slate-200"
                  >
                    <Trash2 size={16} /> Delete Profile
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyFamily;
