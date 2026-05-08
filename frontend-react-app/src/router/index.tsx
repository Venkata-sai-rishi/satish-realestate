// src/router/index.tsx

import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from '@/components/common/Layout';
import AdminLayout from '@/components/admin/AdminLayout';
import PageLoader from '@/components/common/PageLoader';
import ProtectedRoute from '@/components/common/ProtectedRoute';

// ─── Public Pages (code split) ────────────────────────────────────────────────
const HomePage            = lazy(() => import('@/pages/HomePage'));
const SearchPage          = lazy(() => import('@/pages/SearchPage'));
const ListingDetailPage   = lazy(() => import('@/pages/ListingDetailPage'));
const SoldPage            = lazy(() => import('@/pages/SoldPage'));
const OpenHousesPage      = lazy(() => import('@/pages/OpenHousesPage'));
const MapSearchPage       = lazy(() => import('@/pages/MapSearchPage'));
const ValuationPage       = lazy(() => import('@/pages/ValuationPage'));
const MortgageCalcPage    = lazy(() => import('@/pages/MortgageCalcPage'));
const RentVsBuyPage       = lazy(() => import('@/pages/RentVsBuyPage'));
const ClosingCostsPage    = lazy(() => import('@/pages/ClosingCostsPage'));
const NewConstructionPage = lazy(() => import('@/pages/NewConstructionPage'));
const NeighborhoodsPage   = lazy(() => import('@/pages/NeighborhoodsPage'));
const NeighborhoodDetail  = lazy(() => import('@/pages/NeighborhoodDetailPage'));
const SchoolFinderPage    = lazy(() => import('@/pages/SchoolFinderPage'));
const MarketStatsPage     = lazy(() => import('@/pages/MarketStatsPage'));
const BuyerGuidePage      = lazy(() => import('@/pages/BuyerGuidePage'));
const SellerGuidePage     = lazy(() => import('@/pages/SellerGuidePage'));
const CommercialPage      = lazy(() => import('@/pages/CommercialPage'));
const ContactPage         = lazy(() => import('@/pages/ContactPage'));
const AboutPage           = lazy(() => import('@/pages/AboutPage'));
const BlogPage            = lazy(() => import('@/pages/BlogPage'));
const BlogPostPage        = lazy(() => import('@/pages/BlogPostPage'));
const SavedPage           = lazy(() => import('@/pages/SavedPage'));
const NotFoundPage        = lazy(() => import('@/pages/NotFoundPage'));

// ─── User Pages ───────────────────────────────────────────────────────────────
const UserDashboard  = lazy(() => import('@/pages/UserDashboard'));
const ContractsPage  = lazy(() => import('@/pages/ContractsPage'));

// ─── Admin Pages ──────────────────────────────────────────────────────────────
const AdminLoginPage      = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboard      = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminLeads          = lazy(() => import('@/pages/admin/AdminLeads'));
const AdminValuations     = lazy(() => import('@/pages/admin/AdminValuations'));
const AdminAppointments   = lazy(() => import('@/pages/admin/AdminAppointments'));
const AdminFeatured       = lazy(() => import('@/pages/admin/AdminFeatured'));
const AdminTestimonials   = lazy(() => import('@/pages/admin/AdminTestimonials'));
const AdminNeighborhoods  = lazy(() => import('@/pages/admin/AdminNeighborhoods'));
const AdminSchools        = lazy(() => import('@/pages/admin/AdminSchools'));
const AdminCommunities    = lazy(() => import('@/pages/admin/AdminCommunities'));
const AdminBlog           = lazy(() => import('@/pages/admin/AdminBlog'));
const AdminMarketReports  = lazy(() => import('@/pages/admin/AdminMarketReports'));
const AdminSettings       = lazy(() => import('@/pages/admin/AdminSettings'));
const AdminBridgeSync     = lazy(() => import('@/pages/admin/AdminBridgeSync'));

const wrap = (Page: React.ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Page />
  </Suspense>
);

const protect = (Page: React.ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <ProtectedRoute>
      <Page />
    </ProtectedRoute>
  </Suspense>
);

const router = createBrowserRouter([
  // ─── Public Routes ─────────────────────────────────────────────
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true,                         element: wrap(HomePage) },
      { path: 'search',                      element: wrap(SearchPage) },
      { path: 'listings/:listingId',         element: wrap(ListingDetailPage) },
      { path: 'sold',                        element: wrap(SoldPage) },
      { path: 'open-houses',                 element: wrap(OpenHousesPage) },
      { path: 'map',                         element: wrap(MapSearchPage) },
      { path: 'valuation',                   element: wrap(ValuationPage) },
      { path: 'mortgage-calculator',         element: wrap(MortgageCalcPage) },
      { path: 'rent-vs-buy',                 element: wrap(RentVsBuyPage) },
      { path: 'closing-costs',               element: wrap(ClosingCostsPage) },
      { path: 'new-construction',            element: wrap(NewConstructionPage) },
      { path: 'neighborhoods',               element: wrap(NeighborhoodsPage) },
      { path: 'neighborhoods/:slug',         element: wrap(NeighborhoodDetail) },
      { path: 'schools',                     element: wrap(SchoolFinderPage) },
      { path: 'market-stats',                element: wrap(MarketStatsPage) },
      { path: 'buyer-guide',                 element: wrap(BuyerGuidePage) },
      { path: 'seller-guide',                element: wrap(SellerGuidePage) },
      { path: 'commercial',                  element: wrap(CommercialPage) },
      { path: 'about',                       element: wrap(AboutPage) },
      { path: 'contact',                     element: wrap(ContactPage) },
      { path: 'blog',                        element: wrap(BlogPage) },
      { path: 'blog/:slug',                  element: wrap(BlogPostPage) },
      { path: 'saved',                       element: wrap(SavedPage) },
      // ─── Protected User Routes ────────────────────────────────
      { path: 'dashboard',                   element: protect(UserDashboard) },
      { path: 'dashboard/contracts',         element: protect(ContractsPage) },
      { path: '*',                           element: wrap(NotFoundPage) },
    ],
  },
  // ─── Admin Routes ──────────────────────────────────────────────
  { path: '/admin/login', element: wrap(AdminLoginPage) },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true,                    element: wrap(AdminDashboard) },
      { path: 'leads',                  element: wrap(AdminLeads) },
      { path: 'valuations',             element: wrap(AdminValuations) },
      { path: 'appointments',           element: wrap(AdminAppointments) },
      { path: 'featured',               element: wrap(AdminFeatured) },
      { path: 'testimonials',           element: wrap(AdminTestimonials) },
      { path: 'neighborhoods',          element: wrap(AdminNeighborhoods) },
      { path: 'schools',                element: wrap(AdminSchools) },
      { path: 'communities',            element: wrap(AdminCommunities) },
      { path: 'blog',                   element: wrap(AdminBlog) },
      { path: 'market-reports',         element: wrap(AdminMarketReports) },
      { path: 'bridge-sync',            element: wrap(AdminBridgeSync) },
      { path: 'settings',               element: wrap(AdminSettings) },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
