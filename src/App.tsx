import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { AppProvider } from "./components/layout/AppContext";
import { Layout } from "./components/layout/Layout";
import Home from "./pages/Home";

const About = lazy(() => import("./pages/About"));
const ServicePage = lazy(() => import("./pages/ServicePage"));
const YogadhanPage = lazy(() => import("./pages/YogadhanPage"));
const GeneralConsultation = lazy(() => import("./pages/GeneralConsultation"));
const PriceList = lazy(() => import("./pages/PriceList"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const Contact = lazy(() => import("./pages/Contact"));
const Book = lazy(() => import("./pages/Book"));
const BookConsultation = lazy(() => import("./pages/BookConsultation"));
const GeneralBooking = lazy(() => import("./pages/GeneralBooking"));
const QuotePage = lazy(() => import("./pages/QuotePage"));
const BookingConfirmation = lazy(() => import("./pages/BookingConfirmation"));
const TrackBooking = lazy(() => import("./pages/TrackBooking"));
const ManageBooking = lazy(() => import("./pages/ManageBooking"));
const SessionTranscript = lazy(() => import("./pages/SessionTranscript"));
const ClientLogin = lazy(() => import("./pages/ClientLogin"));
const ClientDashboard = lazy(() => import("./pages/ClientDashboard"));
const ClientChangePassword = lazy(() => import("./pages/ClientChangePassword"));
const NotFound = lazy(() => import("./pages/NotFound"));

function PageFallback() {
  return <div className="min-h-[100svh] bg-ivory" aria-busy="true" />;
}

export function App() {
  return (
    <AppProvider>
      <Layout>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/consultation/:slug" element={<ServicePage />} />
            <Route path="/yogadhan" element={<YogadhanPage />} />
            <Route path="/general-consultation" element={<GeneralConsultation />} />
            <Route path="/general-consultation/:category/:service" element={<GeneralBooking />} />
            <Route path="/price-list" element={<PriceList />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/:slug" element={<ArticlePage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/book" element={<Book />} />
            <Route path="/book/track" element={<TrackBooking />} />
            <Route path="/book/manage" element={<ManageBooking />} />
            <Route path="/transcript" element={<SessionTranscript />} />
            <Route path="/book/confirmation/:reference" element={<BookingConfirmation />} />
            <Route path="/book/quote/:reference" element={<QuotePage />} />
            <Route path="/book/:category" element={<BookConsultation />} />
            <Route path="/login" element={<ClientLogin />} />
            <Route path="/client/dashboard" element={<ClientDashboard />} />
            <Route path="/client/change-password" element={<ClientChangePassword />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </AppProvider>
  );
}
