import { Link } from 'react-router-dom';
import { Search, ShieldAlert, Activity, ArrowRight, Globe, Users, TrendingUp, AlertTriangle, Github, Linkedin, Mail } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {/* Hero Section */}
      <div className="relative bg-white overflow-hidden flex-grow flex items-center">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-brand-50 blur-3xl opacity-50 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-50 blur-3xl opacity-60 pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full py-16 lg:py-0">
          <div className="md:w-3/4 lg:w-2/3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-sm font-semibold mb-6">
              <span className="flex h-2 w-2 rounded-full bg-brand-500"></span>
              Secure AI Biometric Matching
            </div>
            <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
              Bring Them Home. <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">Together.</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed max-w-2xl">
              TogetherAgain leverages advanced AI facial recognition to instantly connect missing persons reports with found individuals. Every second counts, whether you are looking for a loved one or trying to help someone find their family.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Link to="/report" state={{ type: 'Seeker' }} className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-full font-semibold transition-all shadow-lg hover:shadow-brand-500/30 transform hover:-translate-y-1 text-lg">
                <Search size={22} />
                I am looking for someone
              </Link>
              <Link to="/report" state={{ type: 'Finder' }} className="flex items-center justify-center gap-2 bg-white border-2 border-emerald-500 hover:border-emerald-600 text-emerald-700 px-8 py-4 rounded-full font-semibold transition-all hover:bg-emerald-50 text-lg">
                <ShieldAlert size={22} />
                I found someone
              </Link>
            </div>
            
            <div className="mt-8 text-sm text-slate-500 flex items-center gap-4">
               <span>✓ Free to use</span>
               <span>✓ Secure & Encrypted</span>
               <span>✓ Real-time Matching</span>
            </div>
          </div>
        </div>
      </div>

      {/* The Crisis in Numbers Section */}
      <div className="bg-slate-900 text-white py-24 relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-brand-400 text-sm font-semibold mb-6">
                <AlertTriangle size={14} /> The Reality
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-6 leading-tight">
                Millions Go Missing Every Year. <br/>
                <span className="text-slate-400 font-light">The Clock is Ticking.</span>
              </h2>
              <p className="text-slate-300 text-lg leading-relaxed mb-8">
                The global missing persons crisis is an escalating humanitarian emergency. Despite technological advancements, outdated databases and fragmented reporting systems leave countless families waiting for answers.
              </p>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="mt-1 flex-shrink-0 w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-brand-400 border border-slate-700">
                     <Globe size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-1">The Global Crisis</h4>
                    <p className="text-slate-400 leading-relaxed">
                      While there is no unified global registry, organizations like the <a href="https://www.icmp.int/" target="_blank" rel="noopener noreferrer" className="text-slate-200 hover:text-white underline decoration-slate-500 decoration-1 underline-offset-2 font-bold">ICMP (International Commission on Missing Persons)</a> report that millions remain unaccounted for worldwide due to human trafficking, migration, and conflict. The lack of standard definitions heavily suppresses actual numbers.
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="mt-1 flex-shrink-0 w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400 border border-slate-700">
                     <Users size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-1">The Reality in India</h4>
                    <p className="text-slate-400 leading-relaxed">
                      According to the official <a href="https://ncrb.gov.in/" target="_blank" rel="noopener noreferrer" className="text-slate-200 hover:text-white underline decoration-slate-500 decoration-1 underline-offset-2 font-bold">NCRB (National Crime Records Bureau)</a> "Crime in India" reports, the crisis is severe. In 2023 alone, approximately <strong className="text-brand-400">4,84,584</strong> persons were reported missing, including over <strong className="text-brand-400">91,000 children</strong>. 
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Stat Card 1 */}
              <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-3xl transform hover:-translate-y-1 transition-transform">
                <h3 className="text-4xl font-black text-white mb-2">4.8 Lakh+</h3>
                <p className="text-brand-400 font-bold mb-4">Missing Persons (2023)</p>
                <p className="text-slate-400 text-sm">Official <a href="https://ncrb.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300 underline">NCRB figures</a> for a single year in India, underscoring the massive scale of the challenge.</p>
              </div>
              
              {/* Stat Card 2 */}
              <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-3xl transform hover:-translate-y-1 transition-transform sm:translate-y-8">
                <h3 className="text-4xl font-black text-white mb-2">71.4%</h3>
                <p className="text-indigo-400 font-bold mb-4">Are Young Girls (2022)</p>
                <p className="text-slate-400 text-sm">Of the tens of thousands of missing children reported by <a href="https://ncrb.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300 underline">NCRB 2022</a>, a disproportionate majority are female, highly vulnerable to trafficking.</p>
              </div>
              
              {/* Stat Card 3 */}
              <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-3xl transform hover:-translate-y-1 transition-transform mt-6 sm:mt-0">
                <h3 className="text-4xl font-black text-white mb-2">3.2 Lakh+</h3>
                <p className="text-rose-400 font-bold mb-4">Missing Women (2023)</p>
                <p className="text-slate-400 text-sm">Adult women make up the largest demographic of missing persons, demanding urgent, coordinated tracing frameworks.</p>
              </div>
              
              {/* Stat Card 4 */}
              <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-3xl transform hover:-translate-y-1 transition-transform sm:translate-y-8 mt-6 sm:mt-0">
                <div className="w-12 h-12 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center mb-4">
                  <TrendingUp size={24} />
                </div>
                <p className="text-white font-bold mb-2">AI is the Solution</p>
                <p className="text-slate-400 text-sm">By utilizing cross-state AI matching grids, TogetherAgain directly combats the manual backlog of untraced cases.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Solution Section */}
      <div className="bg-white py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="w-full lg:w-1/2">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-100 transform hover:scale-[1.02] transition-transform duration-500">
                <img 
                  src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2070" 
                  alt="AI Biometric Matching Concept" 
                  className="w-full h-auto object-cover aspect-[4/3]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-white/95 backdrop-blur text-slate-900 px-4 py-3 rounded-xl shadow-lg inline-flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
                    <span className="font-bold text-sm tracking-wide">Multimodal Scan Active (Face + Iris)</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="w-full lg:w-1/2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-semibold mb-6">
                <Activity size={14} /> The Solution
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-6 leading-tight">
                An Autonomous Biometric Safety Net.
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-6">
                <strong>TogetherAgain</strong> was engineered to eliminate the manual search bottleneck through <strong className="text-brand-600">Multimodal Biometrics</strong>. We utilize state-of-the-art Deep Learning (ArcFace) to extract highly unique 512-dimensional facial signatures, combined with a dual-pipeline <strong className="text-brand-600">Iris Recognition</strong> system (Daugman Algorithm & DenseNet CNN fallback) for unparalleled accuracy even across decades of aging.
              </p>
              <p className="text-slate-600 text-lg leading-relaxed mb-8">
                Whenever a "Finder" submits a new report, our engine autonomously scans the entire database using complex vector math (Cosine Similarity). It matches the new facial and iris data against every known missing person in milliseconds, immediately alerting the families.
              </p>
              
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="flex flex-col gap-3">
                   <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-100">
                     <Search size={24} />
                   </div>
                   <h4 className="font-bold text-slate-900 text-lg">Vector Search</h4>
                   <p className="text-sm text-slate-500 leading-relaxed">Lightning-fast mathematical querying, entirely bypassing slow text-based databases.</p>
                </div>
                <div className="flex flex-col gap-3">
                   <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                     <ShieldAlert size={24} />
                   </div>
                   <h4 className="font-bold text-slate-900 text-lg">Privacy First</h4>
                   <p className="text-sm text-slate-500 leading-relaxed">We store encrypted mathematical vectors, not identifiable raw biometric data.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-slate-50 py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">How it works</h2>
            <p className="mt-4 text-lg text-slate-600">A streamlined process to maximize the chances of a successful match.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-6">
                <ShieldAlert size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">1. File a Report</h3>
              <p className="text-slate-600 leading-relaxed">
                Upload photos and vital information. Our system immediately extracts facial biometric points and stores the profile securely.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative transform md:-translate-y-4">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 to-indigo-500 rounded-t-3xl"></div>
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6">
                <Activity size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">2. AI Analysis</h3>
              <p className="text-slate-600 leading-relaxed">
                As new images are scanned across the network, our Deep Learning models continuously evaluate potential matches using Cosine Similarity.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mb-6">
                <Search size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">3. Search & Match</h3>
              <p className="text-slate-600 leading-relaxed">
                Law enforcement and the public can upload images of found individuals to instantly query the database for high-confidence matches.
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Creators / About Us Section */}
      <div className="bg-white py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">Meet the Creators</h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              We are a dedicated group of developers and researchers passionate about using AI for social good. Our mission is to bridge the gap between advanced biometric technology and humanitarian efforts.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Team Member 1: Yash Singh */}
            <div className="group bg-slate-50 rounded-3xl p-6 text-center border border-slate-100 hover:shadow-xl transition-all hover:border-brand-200">
              <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full mb-4 overflow-hidden shadow-inner border-4 border-white group-hover:border-brand-100 transition-colors">
                 <img src="https://ui-avatars.com/api/?name=Yash+Singh&background=e0e7ff&color=4f46e5&size=150" alt="Yash Singh" className="w-full h-full object-cover" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Yash Singh</h3>
              <p className="text-brand-600 text-sm font-medium mb-3">Aspiring AI/ML Developer</p>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                Specializing in machine learning models and data pipelines for intelligent biometric matching.
              </p>
              <div className="flex justify-center gap-3 text-slate-400">
                 <a href="mailto:scientistyyash@gmail.com" className="hover:text-brand-600 transition-colors"><Mail size={18} /></a>
              </div>
            </div>

            {/* Team Member 2: Mohammad Aqib */}
            <div className="group bg-slate-50 rounded-3xl p-6 text-center border border-slate-100 hover:shadow-xl transition-all hover:border-brand-200">
              <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full mb-4 overflow-hidden shadow-inner border-4 border-white group-hover:border-brand-100 transition-colors">
                 <img src="https://ui-avatars.com/api/?name=Mohammad+Aqib&background=e0e7ff&color=4f46e5&size=150" alt="Mohammad Aqib" className="w-full h-full object-cover" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Mohammad Aqib</h3>
              <p className="text-brand-600 text-sm font-medium mb-3">Aspiring AI/ML Developer</p>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                Focusing on artificial intelligence research and neural network optimization for real-time analysis.
              </p>
              <div className="flex justify-center gap-3 text-slate-400">
                 <a href="mailto:mdaqib9839@gmail.com" className="hover:text-brand-600 transition-colors"><Mail size={18} /></a>
              </div>
            </div>

            {/* Team Member 3: Deependra Pratap Singh */}
            <div className="group bg-slate-50 rounded-3xl p-6 text-center border border-slate-100 hover:shadow-xl transition-all hover:border-brand-200">
              <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full mb-4 overflow-hidden shadow-inner border-4 border-white group-hover:border-brand-100 transition-colors">
                 <img src="https://ui-avatars.com/api/?name=Deependra+Pratap+Singh&background=e0e7ff&color=4f46e5&size=150" alt="Deependra Pratap Singh" className="w-full h-full object-cover" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Deependra Pratap Singh</h3>
              <p className="text-brand-600 text-sm font-medium mb-3">Aspiring MERN Developer</p>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                Crafting robust backend architectures and dynamic user interfaces using the MERN stack.
              </p>
              <div className="flex justify-center gap-3 text-slate-400">
                 <a href="mailto:deeendrapratapsingh19@gmail.com" className="hover:text-brand-600 transition-colors"><Mail size={18} /></a>
              </div>
            </div>

            {/* Team Member 4: Narayan Tripathi */}
            <div className="group bg-slate-50 rounded-3xl p-6 text-center border border-slate-100 hover:shadow-xl transition-all hover:border-brand-200">
              <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full mb-4 overflow-hidden shadow-inner border-4 border-white group-hover:border-brand-100 transition-colors">
                 <img src="https://ui-avatars.com/api/?name=Narayan+Tripathi&background=e0e7ff&color=4f46e5&size=150" alt="Narayan Tripathi" className="w-full h-full object-cover" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Narayan Tripathi</h3>
              <p className="text-brand-600 text-sm font-medium mb-3">Aspiring Software Developer</p>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                Developing scalable software solutions and ensuring seamless integration across the platform.
              </p>
              <div className="flex justify-center gap-3 text-slate-400">
                 <a href="mailto:narayantripathi749@gmail.com" className="hover:text-brand-600 transition-colors"><Mail size={18} /></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
