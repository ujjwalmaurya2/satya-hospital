import { ConnectedRoutes } from './pwa/Pwa';
import React, { Suspense } from 'react';
import { BrowserRouter, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { LanguageProvider } from './context/LanguageContext';

// Layouts
import { Navbar } from './components/layout/Navbar';
import { SiteOpening } from './components/site/SiteOpening';
import { Footer } from './components/layout/Footer';
import { PatientLayout } from './components/layout/PatientLayout';
import { StaffLayout } from './components/layout/StaffLayout';

// Public Pages
import { HomeScreen } from './pages/public/HomeScreen';
import { lazyRoute } from './lib/routePreload';
import { RoutePreloader } from './components/layout/RoutePreloader';
const About = lazyRoute('/about', () => import('./pages/public/About').then(m => ({ default: m.About })));
const Services = lazyRoute(['/services', '/departments'], () => import('./pages/public/Services').then(m => ({ default: m.Services })));
const Doctors = lazyRoute('/doctors', () => import('./pages/public/Doctors').then(m => ({ default: m.Doctors })));
const Pathology = lazyRoute(['/pathology-lab', '/pathology'], () => import('./pages/public/Pathology').then(m => ({ default: m.Pathology })));
const Contact = lazyRoute('/contact', () => import('./pages/public/Contact').then(m => ({ default: m.Contact })));
const Faq = lazyRoute('/faq', () => import('./pages/public/Faq').then(m => ({ default: m.Faq })));
const BookAppointment = lazyRoute('/book-appointment', () => import('./pages/public/BookAppointment').then(m => ({ default: m.BookAppointment })));
const BookingStatus = lazyRoute('/booking/:reference', () => import('./pages/public/BookingStatus').then(m => ({ default: m.BookingStatus })));
const Journey = lazyRoute('/journey', () => import('./pages/public/Journey').then(m => ({ default: m.Journey })));
const Facilities = lazyRoute('/facilities', () => import('./pages/public/Facilities').then(m => ({ default: m.Facilities })));
const Gallery = lazyRoute('/gallery', () => import('./pages/public/Gallery').then(m => ({ default: m.Gallery })));
const Testimonials = lazyRoute('/testimonials', () => import('./pages/public/Testimonials').then(m => ({ default: m.Testimonials })));
const News = lazyRoute('/news', () => import('./pages/public/News').then(m => ({ default: m.News })));
const PediatricCare = lazyRoute('/pediatric-care', () => import('./pages/public/PediatricCare').then(m => ({ default: m.PediatricCare })));
const NewbornCare = lazyRoute('/newborn-care', () => import('./pages/public/NewbornCare').then(m => ({ default: m.NewbornCare })));
const PrivacyPolicy = lazyRoute('/privacy-policy', () => import('./pages/public/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })));
import { ScrollToTop } from './components/common/ScrollToTop';
import { PageSeo } from './components/common/PageSeo';
const TermsAndConditions = lazyRoute('/terms-and-conditions', () => import('./pages/public/TermsAndConditions').then(m => ({ default: m.TermsAndConditions })));
const CancellationPolicy = lazyRoute('/cancellation-policy', () => import('./pages/public/CancellationPolicy').then(m => ({ default: m.CancellationPolicy })));
const RefundPolicy = lazyRoute('/refund-policy', () => import('./pages/public/RefundPolicy').then(m => ({ default: m.RefundPolicy })));
const Accessibility = lazyRoute('/accessibility', () => import('./pages/public/Accessibility').then(m => ({ default: m.Accessibility })));
const Disclaimer = lazyRoute('/disclaimer', () => import('./pages/public/Disclaimer').then(m => ({ default: m.Disclaimer })));
const LabTests = lazyRoute('/lab-tests', () => import('./pages/public/LabTests').then(m => ({ default: m.LabTests })));
const LabCheckout = lazyRoute('/lab-tests/checkout', () => import('./pages/public/LabCheckout').then(m => ({ default: m.LabCheckout })));
const LabOrderStatus = lazyRoute('/lab-tests/orders/:orderNumber', () => import('./pages/public/LabOrderStatus').then(m => ({ default: m.LabOrderStatus })));

// Patient Pages
const PatientLogin = lazyRoute('/patient/login', () => import('./pages/patient/PatientLogin').then(m => ({ default: m.PatientLogin })));
const PatientDashboard = lazyRoute('/patient/dashboard', () => import('./pages/patient/PatientDashboard').then(m => ({ default: m.PatientDashboard })));
const PatientAppointments = lazyRoute('/patient/appointments', () => import('./pages/patient/PatientAppointments').then(m => ({ default: m.PatientAppointments })));
const PatientNotifications = lazyRoute('/patient/notifications', () => import('./pages/patient/PatientNotifications').then(m => ({ default: m.PatientNotifications })));
const AdminNotifications = lazyRoute('/admin/notifications', () => import('./pages/staff/AdminNotifications').then(m => ({ default: m.AdminNotifications })));
const PatientReports = lazyRoute('/patient/reports', () => import('./pages/patient/PatientReports').then(m => ({ default: m.PatientReports })));
const PatientPrescriptions = lazyRoute('/patient/prescriptions', () => import('./pages/patient/PatientPrescriptions').then(m => ({ default: m.PatientPrescriptions })));
const PatientProfilePage = lazyRoute('/patient/profile', () => import('./pages/patient/PatientProfile').then(m => ({ default: m.PatientProfilePage })));
const PatientConsent = lazyRoute('/patient/consent-and-privacy', () => import('./pages/patient/PatientConsent').then(m => ({ default: m.PatientConsent })));
const PatientLabOrders = lazyRoute('/patient/lab-orders', () => import('./pages/patient/PatientLabOrders').then(m => ({ default: m.PatientLabOrders })));

// Staff Pages
const StaffLogin = lazyRoute('/staff/login', () => import('./pages/staff/StaffLogin').then(m => ({ default: m.StaffLogin })));
const ReceptionDashboard = lazyRoute('/reception', () => import('./pages/staff/ReceptionDashboard').then(m => ({ default: m.ReceptionDashboard })));
const DoctorDashboard = lazyRoute('/doctor', () => import('./pages/staff/DoctorDashboard').then(m => ({ default: m.DoctorDashboard })));
const AdminDashboard = lazyRoute('/admin', () => import('./pages/staff/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const DeveloperPanel = lazyRoute('/developer', () => import('./pages/staff/DeveloperPanel').then(m => ({ default: m.DeveloperPanel })));
const QueueDesk = lazyRoute('/staff', () => import('./pages/staff/QueueDesk').then(m => ({ default: m.QueueDesk })));
const SalesPage = lazyRoute('/sales', () => import('./pages/staff/SalesPage').then(m => ({ default: m.SalesPage })));
const LabOrdersDesk = lazyRoute('/lab-orders', () => import('./pages/staff/LabOrdersDesk').then(m => ({ default: m.LabOrdersDesk })));
import { RequireRole } from './components/auth/RequireRole';
import { ROUTE_ROLES } from './lib/access';
import { UserRole } from './types';
import { NotFound } from './pages/NotFound';
import { FloatingAppointmentWidget } from './components/common/FloatingAppointmentWidget';
import { MobileTabBar } from './components/layout/MobileTabBar';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageFallback } from './components/common/MedicalLoader';

const ALL_STAFF_ROLES: UserRole[] = ['reception', 'doctor', 'pathology', 'admin', 'developer'];
const PATIENT_ROLES: UserRole[] = ['patient'];

// Public Layout Wrapper
const PublicLayout: React.FC<{ children: React.ReactNode; opening?: boolean }> = ({ children, opening }) => (
  <div className="public-site min-h-screen flex flex-col bg-canvas">
    {opening && <SiteOpening />}
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
    >
      Skip to content
    </a>
    <Navbar />
    <main id="main" className="flex-1">
      <ErrorBoundary>
        <Suspense fallback={<PageFallback />}>
          {children}
        </Suspense>
      </ErrorBoundary>
    </main>
    <FloatingAppointmentWidget />
    <Footer />
    <div aria-hidden="true" className="h-[var(--tabbar-space)] md:hidden" />
    <MobileTabBar />
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <PageSeo />
      <LanguageProvider>
      <AuthProvider>
        <RoutePreloader />
        <HospitalProvider>
          <ConnectedRoutes>
            {/* PUBLIC MULTI-PAGE ROUTES */}
            <Route path="/" element={<PublicLayout opening><HomeScreen /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
            <Route path="/pediatric-care" element={<PublicLayout><PediatricCare /></PublicLayout>} />
            <Route path="/newborn-care" element={<PublicLayout><NewbornCare /></PublicLayout>} />
            <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
            <Route path="/departments" element={<PublicLayout><Services /></PublicLayout>} />
            <Route path="/doctors" element={<PublicLayout><Doctors /></PublicLayout>} />
            <Route path="/pathology-lab" element={<PublicLayout><Pathology /></PublicLayout>} />
            <Route path="/pathology" element={<PublicLayout><Pathology /></PublicLayout>} />
            <Route path="/journey" element={<PublicLayout><Journey /></PublicLayout>} />
            <Route path="/facilities" element={<PublicLayout><Facilities /></PublicLayout>} />
            <Route path="/gallery" element={<PublicLayout><Gallery /></PublicLayout>} />
            <Route path="/testimonials" element={<PublicLayout><Testimonials /></PublicLayout>} />
            <Route path="/news" element={<PublicLayout><News /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
            <Route path="/faq" element={<PublicLayout><Faq /></PublicLayout>} />
            <Route path="/book-appointment" element={<PublicLayout><BookAppointment /></PublicLayout>} />
            <Route path="/booking/:reference" element={<PublicLayout><BookingStatus /></PublicLayout>} />
            <Route path="/lab-tests" element={<PublicLayout><LabTests /></PublicLayout>} />
            <Route path="/lab-tests/checkout" element={<PublicLayout><LabCheckout /></PublicLayout>} />
            <Route path="/lab-tests/orders/:orderNumber" element={<PublicLayout><LabOrderStatus /></PublicLayout>} />
            
            {/* LEGAL & STATUTORY POLICY ROUTES */}
            <Route path="/privacy-policy" element={<PublicLayout><PrivacyPolicy /></PublicLayout>} />
            <Route path="/terms-and-conditions" element={<PublicLayout><TermsAndConditions /></PublicLayout>} />
            <Route path="/cancellation-policy" element={<PublicLayout><CancellationPolicy /></PublicLayout>} />
            <Route path="/refund-policy" element={<PublicLayout><RefundPolicy /></PublicLayout>} />
            <Route path="/accessibility" element={<PublicLayout><Accessibility /></PublicLayout>} />
            <Route path="/disclaimer" element={<PublicLayout><Disclaimer /></PublicLayout>} />

            {/* PATIENT AUTH */}
            <Route path="/patient/login" element={<PublicLayout><PatientLogin /></PublicLayout>} />

            {/* PATIENT PORTAL ROUTES (NESTED UNDER PATIENT LAYOUT) */}
            <Route path="/patient" element={<RequireRole roles={PATIENT_ROLES} loginPath="/patient/login"><PatientLayout /></RequireRole>}>
              <Route index element={<Navigate to="/patient/dashboard" replace />} />
              <Route path="dashboard" element={<PatientDashboard />} />
              <Route path="appointments" element={<PatientAppointments />} />
              <Route path="reports" element={<PatientReports />} />
              <Route path="notifications" element={<PatientNotifications />} />
              <Route path="lab-orders" element={<PatientLabOrders />} />
              <Route path="prescriptions" element={<PatientPrescriptions />} />
              <Route path="profile" element={<PatientProfilePage />} />
              <Route path="consent-and-privacy" element={<PatientConsent />} />
            </Route>

            {/* STAFF AUTH */}
            <Route path="/staff/login" element={<PublicLayout><StaffLogin /></PublicLayout>} />

            {/* STAFF DASHBOARDS (NESTED UNDER STAFF LAYOUT, ROLE-GUARDED) */}
            <Route element={<RequireRole roles={ALL_STAFF_ROLES}><StaffLayout /></RequireRole>}>
              <Route path="/staff" element={<RequireRole roles={ROUTE_ROLES.staffDesk}><QueueDesk /></RequireRole>} />
              <Route path="/admin" element={<RequireRole roles={ROUTE_ROLES.admin}><AdminDashboard /></RequireRole>} />
              <Route path="/developer" element={<RequireRole roles={ROUTE_ROLES.developer}><DeveloperPanel /></RequireRole>} />
              <Route path="/admin/notifications" element={<RequireRole roles={ROUTE_ROLES.admin}><AdminNotifications /></RequireRole>} />
              <Route path="/reception" element={<RequireRole roles={ROUTE_ROLES.reception}><ReceptionDashboard /></RequireRole>} />
              <Route path="/doctor" element={<RequireRole roles={ROUTE_ROLES.doctor}><DoctorDashboard /></RequireRole>} />
              {/* The old browser-only lab worklist is retired; reports live on the Pathology orders desk. */}
              <Route path="/pathology-dashboard" element={<Navigate to="/lab-orders" replace />} />
              <Route path="/lab-orders" element={<RequireRole roles={ROUTE_ROLES.labOrders}><LabOrdersDesk /></RequireRole>} />
              <Route path="/sales" element={<RequireRole roles={ROUTE_ROLES.sales}><SalesPage /></RequireRole>} />
            </Route>

            {/* 404 CATCH ALL */}
            <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
          </ConnectedRoutes>
        </HospitalProvider>
      </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
};

export default App;
