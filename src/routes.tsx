import { RouteObject } from 'react-router';
import { lazy } from 'react';
import HomePage from './pages/index';
import NotFoundPage from './pages/_404';

const VisitVisaPage = lazy(() => import('./pages/services/visit-visa/index'));
const VisaCountryRoute = lazy(() => import('./pages/services/visit-visa/[slug]'));
const WorkPermitPage = lazy(() => import('./pages/services/work-permit/index'));
const WorkPermitCountryRoute = lazy(() => import('./pages/services/work-permit/[slug]'));
const UmrahPackagesPage = lazy(() => import('./pages/services/umrah-packages/index'));
const UmrahPackagePage = lazy(() => import('./pages/services/umrah-packages/[slug]'));
const BusinessFormationPage = lazy(() => import('./pages/services/business-formation/index'));
const AboutPage = lazy(() => import('./pages/about'));
const ContactPage = lazy(() => import('./pages/contact'));
const PrivacyPage = lazy(() => import('./pages/privacy'));
const PoliciesPage = lazy(() => import('./pages/policies'));
const PhotoCreditsPage = lazy(() => import('./pages/photo-credits'));
const AdminLoginPage = lazy(() => import('./pages/admin/login'));
const AdminDashboardPage = lazy(() => import('./pages/admin/index'));

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/services/visit-visa',
    element: <VisitVisaPage />,
  },
  {
    path: '/services/visit-visa/:slug',
    element: <VisaCountryRoute />,
  },
  {
    path: '/services/work-permit',
    element: <WorkPermitPage />,
  },
  {
    path: '/services/work-permit/:slug',
    element: <WorkPermitCountryRoute />,
  },
  {
    path: '/services/umrah-packages',
    element: <UmrahPackagesPage />,
  },
  {
    path: '/services/umrah-packages/:slug',
    element: <UmrahPackagePage />,
  },
  {
    path: '/services/business-formation',
    element: <BusinessFormationPage />,
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '/contact',
    element: <ContactPage />,
  },
  {
    path: '/privacy',
    element: <PrivacyPage />,
  },
  {
    path: '/policies',
    element: <PoliciesPage />,
  },
  {
    path: '/photo-credits',
    element: <PhotoCreditsPage />,
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin',
    element: <AdminDashboardPage />,
  },
  {
    id: 'airo-not-found',
    path: '*',
    element: <NotFoundPage />,
  },
];

// Types for type-safe navigation
export type Path = '/' | '/services/visit-visa' | '/services/visit-visa/:slug' | '/services/work-permit' | '/services/work-permit/:slug' | '/services/umrah-packages' | '/services/umrah-packages/:slug' | '/services/business-formation' | '/contact' | '/privacy' | '/photo-credits';

export type Params = Record<string, string | undefined>;
