
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import OutingDetailsPage from './pages/OutingDetailsPage';
import OutingFormPage from './pages/OutingFormPage';
import ExpenseFormPage from './pages/ExpenseFormPage';
import SettlementPage from './pages/SettlementPage';
import { useAppStore } from './store/useAppStore';
import SplashScreen from './pages/SplashScreen';
import { AnimatePresence } from 'framer-motion';
import AnimatedPage from './components/common/AnimatedPage';

// This component lives at the "/" route to show the splash screen and then navigate to the main app.
const SplashScreenController: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            // Navigate to the new home route, replacing the history entry
            navigate('/home', { replace: true });
        }, 1500); // 1.5 seconds
        return () => clearTimeout(timer);
    }, [navigate]);

    return <SplashScreen />;
};

// This component contains all the routes and the animation wrapper.
const AppRoutes: React.FC = () => {
    const location = useLocation();
    
    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Route 1: The splash screen is the root route */}
                <Route path="/" element={<SplashScreenController />} />

                {/* Route 2: The main app home page */}
                <Route path="/home" element={<AnimatedPage><HomePage /></AnimatedPage>} />

                {/* Other app routes */}
                <Route path="/outing/new" element={<AnimatedPage><OutingFormPage /></AnimatedPage>} />
                <Route path="/outing/:outingId" element={<AnimatedPage><OutingDetailsPage /></AnimatedPage>} />
                <Route path="/outing/:outingId/edit" element={<AnimatedPage><OutingFormPage /></AnimatedPage>} />
                <Route path="/outing/:outingId/expense/new" element={<AnimatedPage><ExpenseFormPage /></AnimatedPage>} />
                <Route path="/outing/:outingId/expense/:expenseId/edit" element={<AnimatedPage><ExpenseFormPage /></AnimatedPage>} />
                <Route path="/outing/:outingId/settlement" element={<AnimatedPage><SettlementPage /></AnimatedPage>} />
                
                {/* Fallback Route: Redirect any unknown paths to the home page */}
                <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
        </AnimatePresence>
    );
};

const App: React.FC = () => {
    const { initializeStore } = useAppStore();

    useEffect(() => {
      initializeStore();
      // Force dark mode as per the design
      document.documentElement.classList.add('dark');
    }, [initializeStore]);

    return (
        <div className="min-h-screen bg-brand-dark text-brand-text">
            <div className="container mx-auto max-w-2xl p-0">
                <HashRouter>
                    <AppRoutes />
                </HashRouter>
            </div>
        </div>
    );
};

export default App;
