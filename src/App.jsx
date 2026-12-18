import { Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import SiteLayout from './components/SiteLayout.jsx';
import Home from './pages/Home.jsx';
import Properties from './pages/Properties.jsx';
import PropertyDetails from './pages/PropertyDetails.jsx';
import Services from './pages/Services.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Privacy from './pages/Privacy.jsx';
import NotFound from './pages/NotFound.jsx';
import { CrmApp, CrmLogin, CrmOverview, CrmLeads, CrmProperties } from './crm/CrmApp.jsx';
import { asset } from './lib/runtime.js';


function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function LoadingScreen() {
  return <div className="page-loader"><img src={asset('/images/logo-mark.png')} alt="" /><span /></div>;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/:id" element={<PropertyDetails />} />
            <Route path="/services" element={<Services />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/crm/login" element={<CrmLogin />} />
          <Route path="/crm" element={<CrmApp />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<CrmOverview />} />
            <Route path="leads" element={<CrmLeads />} />
            <Route path="properties" element={<CrmProperties />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
