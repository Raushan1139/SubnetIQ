import React, { Suspense, lazy, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';

// Lazy loading pages for better performance
const Calculator = lazy(() => import('./pages/Calculator').then(module => ({ default: module.Calculator })));
const Practice = lazy(() => import('./pages/Practice').then(module => ({ default: module.Practice })));
const Learn = lazy(() => import('./pages/Learn').then(module => ({ default: module.Learn })));
const RealWorld = lazy(() => import('./pages/RealWorld').then(module => ({ default: module.RealWorld })));

// Error boundary to prevent entire app crash
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen items-center justify-center bg-dark text-white text-center">
          <div>
            <h1 className="text-4xl text-red-500 font-bold mb-4">System Anomaly Detected</h1>
            <p className="text-slate-400">An unexpected error occurred in this module.</p>
            <button 
              className="mt-6 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              onClick={() => window.location.reload()}
            >
              Reboot System
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [activeTab, setActiveTab] = useState('calculator');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen gradient-mesh overflow-hidden font-sans relative">
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: '#121214',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
          },
          success: {
            iconTheme: {
              primary: '#00f0ff',
              secondary: '#000',
            },
          },
        }}
      />

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
      />

      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'} relative z-10`}>
        <Navbar />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 w-full">
          <div className="max-w-7xl mx-auto">
            <ErrorBoundary>
              <Suspense fallback={
                <div className="flex items-center justify-center h-64">
                  <div className="w-8 h-8 border-2 border-glow-blue border-t-transparent rounded-full animate-spin" />
                </div>
              }>
                {activeTab === 'calculator' && <Calculator />}
                {activeTab === 'practice' && <Practice />}
                {activeTab === 'learn' && <Learn />}
                {activeTab === 'realworld' && <RealWorld />}
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
