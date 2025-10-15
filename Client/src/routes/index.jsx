import { Navigate } from "react-router-dom";

// // File Manager
import FileManager from "../pages/FileManager/index";

// Import AgencyCreate component
import AgencyCreate from "../pages/Agencies/Agency/agency-create";
import AgencyOverview from "../pages/Agencies/AgencyOverview/agency-overview";

// // //Tasks
import TasksList from "../pages/Tasks/tasks-list";
import TasksKanban from "../pages/Tasks/tasks-kanban";

//activity
import Activity from "../pages/Activities/index";

// // //Projects
import CompaniesList from "../pages/Companies/companies-list";
//import CompaniesOverview from "../pages/Companies/CompanyOverview/CompanyDetail";
import CompaniesCreate from "../pages/Companies/companies-create";

// // //Ecommerce Pages
import License from "../pages/Ecommerce/License/index";
import CreateLicense from "../pages/Ecommerce/CreateLicense";
import EcommerceCheckout from "../pages/Ecommerce/EcommerceCheckout";

// Email imports removed

// //Invoices
import InvoicesList from "../pages/Invoices/invoices-list";
import InvoiceDetail from "../pages/Invoices/invoices-detail";

// // Authentication related pages
import Login from "../pages/Authentication/Login";
import Logout from "../pages/Authentication/Logout";
import Register from "../pages/Authentication/Register";
import Recoverpw from "../pages/Authentication/Recoverpw2";
import ResetPwd from "../pages/Authentication/reset-pwd";
import EmailVerification from "../pages/Authentication/auth-email-verification";
import TwostepVerification from "../pages/Authentication/auth-two-step-verification";
import ConfirmMailing from "../pages/Authentication/page-confirm-mailing";
import HelpSupportPage from "../pages/HelpSupport/index";
import ReportsPage from "../pages/Reports/index";
import UploadGuide from "../pages/HelpSupport/UploadGuide";
import MyActivity from "../pages/Activities/MyActivity";
import LockScreenn from "../pages/Authentication/auth-lock-screenn";
import UserProfile from "../pages/Authentication/user-profile";

// // Dashboard
import Dashboard from "../pages/Dashboard/index";
import DashboardAgent from "../pages/Dashboard-agent/index";
import DashboardCompanyManager from "../pages/DashboardCompanyManager/index";
import Profile from "../pages/JobPages/Profile/index";

// //Crypto
import Mywallet from "../pages/Payment/Mywallet";
import Payments from "../pages/Payment/Payments";
import ImportQuittance from "../pages/Quittance/import-quittance";
import EditQuittance from "../pages/Quittance/edit-quittance";
import QuittanceList from "../pages/Quittance/QuittanceList";
import QuittanceDetail from "../pages/Quittance/QuittanceDetail";
import QuittanceReglement from "../pages/Quittance/QuittanceReglement";

// // Charts
import ChartApex from "../pages/Charts/Apexcharts";
import ChartjsChart from "../pages/Charts/ChartjsChart";
import EChart from "../pages/Charts/EChart";
import SparklineChart from "../pages/Charts/SparklineChart";
import ChartsKnob from "../pages/Charts/charts-knob";
import ReCharts from "../pages/Charts/ReCharts";

// // Maps
import MapsGoogle from "../pages/Maps/MapsGoogle";

// //Icons
import IconBoxicons from "../pages/Icons/IconBoxicons";
import IconDripicons from "../pages/Icons/IconDripicons";
import IconMaterialdesign from "../pages/Icons/IconMaterialdesign";
import IconFontawesome from "../pages/Icons/IconFontawesome";

// //Tables
import BasicTables from "../pages/Tables/BasicTables";
import DatatableTables from "../pages/Tables/DatatableTables";

//Job
import AdminAgencies from "../pages/Agencies/AdminAgencies/index";
import Agents from "../pages/Agencies/Agents";
import Details from "../pages/JobPages/JobDetails";
import JobCategories from "../pages/JobPages/JobCategories";
import AgencyList from "../pages/Agencies/AgencyList/index";
import ApplyJobs from "../pages/JobPages/ApplyJobs/index";
import CompanyManagers from "../pages/Companies/CompanyManagers";
import Overview from "../pages/Companies/CompanyOverview/companies-overview";
import MyCompany from "../pages/Companies/MyCompany";
//import CompanyManagerOverview from "../pages/Companies/CompanyManagerOverview";
// // Forms
import FormElements from "../pages/Forms/FormElements";
import FormLayouts from "../pages/Forms/FormLayouts";
import FormAdvanced from "../pages/Forms/FormAdvanced/index";
import FormEditors from "../pages/Forms/FormEditors";
import FormValidations from "../pages/Forms/FormValidations";
import FormMask from "../pages/Forms/FormMask";
import FormRepeater from "../pages/Forms/FormRepeater";
import FormUpload from "../pages/Forms/FormUpload";
import FormWizard from "../pages/Forms/FormWizard";
import DualListbox from "../pages/Tables/DualListbox";

// //Ui
import UiAlert from "../pages/Ui/UiAlerts/index";
import UiButtons from "../pages/Ui/UiButtons/index";
import UiCards from "../pages/Ui/UiCard/index";
import UiCarousel from "../pages/Ui/UiCarousel";
import UiColors from "../pages/Ui/UiColors";
import UiDropdown from "../pages/Ui/UiDropdown/index";
import UiOffCanvas from "../pages/Ui/UiOffCanvas";

import UiGeneral from "../pages/Ui/UiGeneral";
import UiGrid from "../pages/Ui/UiGrid";
import UiImages from "../pages/Ui/UiImages";
import UiLightbox from "../pages/Ui/UiLightbox";
import UiModal from "../pages/Ui/UiModal/index";

import UiTabsAccordions from "../pages/Ui/UiTabsAccordions";
import UiTypography from "../pages/Ui/UiTypography";
import UiVideo from "../pages/Ui/UiVideo";
import UiSessionTimeout from "../pages/Ui/UiSessionTimeout";
import UiRating from "../pages/Ui/UiRating";
import UiRangeSlider from "../pages/Ui/UiRangeSlider";
import UiNotifications from "../pages/Ui/UINotifications";

// Import the new Notifications page
import Notifications from "../pages/Notifications";

import UiPlaceholders from "../pages/Ui/UiPlaceholders";
import UiToasts from "../pages/Ui/UiToast";
import UiUtilities from "../pages/Ui/UiUtilities";

// //Pages
import PagesMaintenance from "../pages/Utility/pages-maintenance";
import PagesComingsoon from "../pages/Utility/pages-comingsoon";
import PagesTimeline from "../pages/Utility/pages-timeline";
import PagesFaqs from "../pages/Utility/pages-faqs";
import PagesPricing from "../pages/Utility/pages-pricing";
import Pages404 from "../pages/Utility/pages-404";

import UiProgressbar from "../pages/Ui/UiProgressbar";
// import UiProgressbar from "../../src/pages/Ui/UiProgressbar"

const authProtectedRoutes = [
  { path: "/dashboard", component: <Dashboard /> },
  {
    path: "/companymanagersDashboard",
    component: <DashboardCompanyManager />,
  },
  { path: "/agent", component: <DashboardAgent /> },

  //   //Crypto
  { path: "/mywallet", component: <Mywallet /> },
  { path: "/payments", component: <Payments /> },
  { path: "/import-quittance", component: <ImportQuittance /> },
  { path: "/quittance-edit", component: <EditQuittance /> },
  { path: "/quittance-list", component: <QuittanceList /> },
  { path: "/quittance/:id", component: <EditQuittance /> },
  { path: "/quittance-detail/:id", component: <QuittanceDetail /> },
  { path: "/quittance-reglement/:id", component: <QuittanceReglement /> },

  //File Manager
  { path: "/apps-filemanager", component: <FileManager /> },

  //activity
  { path: "/activity", component: <Activity /> },

  //   //Notifications
  { path: "/notifications", component: <Notifications /> },

  //   //Ecommerce

  { path: "/licenses", component: <License /> },
  { path: "/create-license", component: <CreateLicense /> },
  { path: "/ecommerce-checkout", component: <EcommerceCheckout /> },

  // Email routes removed

  //   //Invoices
  { path: "/invoices-list", component: <InvoicesList /> },
  { path: "/invoices-detail", component: <InvoiceDetail /> },
  { path: "/invoices-detail/:id?", component: <InvoiceDetail /> },

  //   // Tasks
  { path: "/tasks-list", component: <TasksList /> },
  { path: "/tasks-kanban", component: <TasksKanban /> },

  //   //Companies
  { path: "/companies-list", component: <CompaniesList /> },
  { path: "/companies-create", component: <CompaniesCreate /> },
  { path: "/company/:id", component: <Overview /> },
  { path: "/companies-overview/:id", component: <Overview /> },
  { path: "/my-company", component: <MyCompany /> },
  { path: "/adminagencies", component: <AdminAgencies /> },
  { path: "/agents", component: <Agents /> },
  { path: "/agent/:id", component: <Profile /> },
  { path: "/agency/:id", component: <Details /> },
  { path: "/agency-overview/:id", component: <AgencyOverview /> },
  { path: "/overview", component: <Details /> },
  { path: "/job-categories", component: <JobCategories /> },
  { path: "/agencies", component: <AgencyList /> },
  { path: "/job-apply", component: <ApplyJobs /> },
  { path: "/companymanagers", component: <CompanyManagers /> },
  { path: "/adminagency/:id", component: <Profile /> },
  { path: "/super-admin-abshore/:id", component: <Profile /> },
  { path: "/companymanager/:id", component: <Profile /> },
  { path: "/user-profile", component: <UserProfile /> },

  //{ path: "/adminagency/:id", component: <AdminAgencyProfile /> },

  // Add the new route for AgencyCreate
  { path: "/agency-create", component: <AgencyCreate /> },
  { path: "/agency-overview/:id", component: <AgencyOverview /> },

  //   //Charts
  { path: "/apex-charts", component: <ChartApex /> },
  { path: "/chartjs-charts", component: <ChartjsChart /> },
  { path: "/e-charts", component: <EChart /> },
  { path: "/sparkline-charts", component: <SparklineChart /> },
  { path: "/charts-knob", component: <ChartsKnob /> },
  { path: "/re-charts", component: <ReCharts /> },

  //   // Icons
  { path: "/icons-boxicons", component: <IconBoxicons /> },
  { path: "/icons-dripicons", component: <IconDripicons /> },
  { path: "/icons-materialdesign", component: <IconMaterialdesign /> },
  { path: "/icons-fontawesome", component: <IconFontawesome /> },

  //   // Tables
  { path: "/tables-basic", component: <BasicTables /> },
  { path: "/tables-datatable", component: <DatatableTables /> },

  //   // Maps
  { path: "/maps-google", component: <MapsGoogle /> },

  //   // Forms
  { path: "/form-elements", component: <FormElements /> },
  { path: "/form-layouts", component: <FormLayouts /> },
  { path: "/form-advanced", component: <FormAdvanced /> },
  { path: "/form-editors", component: <FormEditors /> },
  { path: "/form-mask", component: <FormMask /> },
  { path: "/form-repeater", component: <FormRepeater /> },
  { path: "/form-uploads", component: <FormUpload /> },
  { path: "/form-wizard", component: <FormWizard /> },
  { path: "/form-validation", component: <FormValidations /> },
  { path: "/dual-listbox", component: <DualListbox /> },

  //   // Ui
  { path: "/ui-alerts", component: <UiAlert /> },
  { path: "/ui-buttons", component: <UiButtons /> },
  { path: "/ui-cards", component: <UiCards /> },
  { path: "/ui-carousel", component: <UiCarousel /> },
  { path: "/ui-colors", component: <UiColors /> },
  { path: "/ui-dropdowns", component: <UiDropdown /> },
  { path: "/ui-offcanvas", component: <UiOffCanvas /> },
  { path: "/ui-general", component: <UiGeneral /> },
  { path: "/ui-grid", component: <UiGrid /> },
  { path: "/ui-images", component: <UiImages /> },
  { path: "/ui-lightbox", component: <UiLightbox /> },
  { path: "/ui-modals", component: <UiModal /> },
  { path: "/ui-progressbars", component: <UiProgressbar /> },
  { path: "/ui-tabs-accordions", component: <UiTabsAccordions /> },
  { path: "/ui-typography", component: <UiTypography /> },
  { path: "/ui-video", component: <UiVideo /> },
  { path: "/ui-session-timeout", component: <UiSessionTimeout /> },
  { path: "/ui-rating", component: <UiRating /> },
  { path: "/ui-rangeslider", component: <UiRangeSlider /> },
  { path: "/ui-notifications", component: <UiNotifications /> },
  { path: "/ui-placeholders", component: <UiPlaceholders /> },
  { path: "/ui-toasts", component: <UiToasts /> },
  { path: "/ui-utilities", component: <UiUtilities /> },

  //   //Utility
  { path: "/pages-timeline", component: <PagesTimeline /> },
  { path: "/pages-faqs", component: <PagesFaqs /> },
  { path: "/pages-pricing", component: <PagesPricing /> },

  //   // Help & Support and Reports
  { path: "/help-support", component: <HelpSupportPage /> },
  { path: "/help-support/upload-guide", component: <UploadGuide /> },
  { path: "/reports", component: <ReportsPage /> },
  { path: "/my-activity", component: <MyActivity /> },

  { path: "/", exact: true, component: <Navigate to="/dashboard" /> },
];

const publicRoutes = [
  { path: "/login", component: <Login /> },
  { path: "/logout", component: <Logout /> },
  { path: "/register", component: <Register /> },
  { path: "/pages-maintenance", component: <PagesMaintenance /> },
  { path: "/pages-comingsoon", component: <PagesComingsoon /> },
  { path: "/pages-404", component: <Pages404 /> },
  { path: "/reset-password", component: <ResetPwd /> },
  { path: "/forget-password", component: <Recoverpw /> },
  { path: "/auth-lock-screenn", component: <LockScreenn /> },
  { path: "/auth-email-verification", component: <EmailVerification /> },
  {
    path: "/auth-two-step-verification",
    component: <TwostepVerification />,
  },

  { path: "/page-confirm-mailing", component: <ConfirmMailing /> },
];

// export { authProtectedRoutes, publicRoutes };
export { authProtectedRoutes, publicRoutes };
