import { useMenuPermissions } from "../../hooks/useMenuPermissions";

const menuItems = [
  {
    id: "menu",
    label: "Menu",
    isHeader: true,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "mdi-home-variant-outline",
    link: "/dashboard",
    badge: 3,
    badgecolor: "bg-primary",
  },
  {
    id: "companymanagersDashboard",
    label: "Company Manager Dashboard",
    icon: "mdi-office-building-outline",
    link: "/companymanagersDashboard",
  },
  {
    id: "agent",
    label: "Agent Dashboard",
    icon: "mdi-account-tie-outline",
    link: "/agent",
  },
  {
    id: "companies",
    label: "Companies",
    icon: "mdi-domain",
    link: "/#",
    subItems: [
      {
        id: "companies-list",
        label: "Companies List",
        link: "/companies-list",
        parentId: "companies",
      },
      {
        id: "companies-create",
        label: "Create Company",
        link: "/companies-create",
        parentId: "companies",
      },
      {
        id: "companymanagers",
        label: "Company Managers",
        link: "/companymanagers",
        parentId: "companies",
      },
    ],
  },
  {
    id: "agencies",
    label: "Agencies",
    icon: "mdi-briefcase-outline",
    link: "/#",
    subItems: [
      {
        id: "adminagencies",
        label: "Admin Agencies",
        link: "/adminagencies",
        parentId: "agencies",
      },
      {
        id: "agencies",
        label: "Agencies List",
        link: "/agencies",
        parentId: "agencies",
      },
      {
        id: "agency-create",
        label: "Create Agency",
        link: "/agency-create",
        parentId: "agencies",
      },
    ],
  },
  {
    id: "licenses",
    label: "Licenses",
    icon: "mdi-license",
    link: "/#",
    subItems: [
      {
        id: "license-request",
        label: "License Request",
        link: "/license-request",
        parentId: "licenses",
      },
      {
        id: "licenses",
        label: "Licenses",
        link: "/licenses",
        parentId: "licenses",
      },
      {
        id: "create-license",
        label: "Create License",
        link: "/create-license",
        parentId: "licenses",
      },
      {
        id: "ecommerce-checkout",
        label: "Checkout",
        link: "/ecommerce-checkout",
        parentId: "licenses",
      },
    ],
  },
  {
    id: "invoices",
    label: "Invoices",
    icon: "mdi-file-document-outline",
    link: "/#",
    subItems: [
      {
        id: "invoices-list",
        label: "Invoices List",
        link: "/invoices-list",
        parentId: "invoices",
      },
      {
        id: "invoices-detail",
        label: "Invoice Detail",
        link: "/invoices-detail",
        parentId: "invoices",
      },
    ],
  },
  {
    id: "tasks",
    label: "Tasks",
    icon: "mdi-checkbox-marked-outline",
    link: "/#",
    subItems: [
      {
        id: "tasks-list",
        label: "Tasks List",
        link: "/tasks-list",
        parentId: "tasks",
      },
      {
        id: "tasks-kanban",
        label: "Tasks Kanban",
        link: "/tasks-kanban",
        parentId: "tasks",
      },
    ],
  },
  {
    id: "activity",
    label: "Activity",
    icon: "mdi-activity",
    link: "/activity",
  },
  {
    id: "charts",
    label: "Charts",
    icon: "mdi mdi-poll",
    link: "/#",
    subItems: [
      {
        id: "apex-charts",
        label: "Apex Charts",
        link: "/apex-charts",
        parentId: "charts",
      },
      {
        id: "chartjs-charts",
        label: "Chart JS",
        link: "/chartjs-charts",
        parentId: "charts",
      },
      {
        id: "e-charts",
        label: "E Charts",
        link: "/e-charts",
        parentId: "charts",
      },
      {
        id: "sparkline-charts",
        label: "Sparkline Charts",
        link: "/sparkline-charts",
        parentId: "charts",
      },
      {
        id: "charts-knob",
        label: "Charts Knob",
        link: "/charts-knob",
        parentId: "charts",
      },
      {
        id: "re-charts",
        label: "Re Charts",
        link: "/re-charts",
        parentId: "charts",
      },
    ],
  },
  {
    id: "forms",
    label: "Forms",
    icon: "mdi-form-select",
    link: "/#",
    subItems: [
      {
        id: "form-elements",
        label: "Form Elements",
        link: "/form-elements",
        parentId: "forms",
      },
      {
        id: "form-layouts",
        label: "Form Layouts",
        link: "/form-layouts",
        parentId: "forms",
      },
      {
        id: "form-advanced",
        label: "Form Advanced",
        link: "/form-advanced",
        parentId: "forms",
      },
      {
        id: "form-editors",
        label: "Form Editors",
        link: "/form-editors",
        parentId: "forms",
      },
      {
        id: "form-mask",
        label: "Form Mask",
        link: "/form-mask",
        parentId: "forms",
      },
      {
        id: "form-repeater",
        label: "Form Repeater",
        link: "/form-repeater",
        parentId: "forms",
      },
      {
        id: "form-uploads",
        label: "Form Uploads",
        link: "/form-uploads",
        parentId: "forms",
      },
      {
        id: "form-wizard",
        label: "Form Wizard",
        link: "/form-wizard",
        parentId: "forms",
      },
      {
        id: "form-validation",
        label: "Form Validation",
        link: "/form-validation",
        parentId: "forms",
      },
      {
        id: "dual-listbox",
        label: "Dual Listbox",
        link: "/dual-listbox",
        parentId: "forms",
      },
    ],
  },
  {
    id: "ui",
    label: "UI Elements",
    icon: "mdi mdi-briefcase-variant-outline",
    link: "/#",
    subItems: [
      {
        id: "ui-alerts",
        label: "Alerts",
        link: "/ui-alerts",
        parentId: "ui",
      },
      {
        id: "ui-buttons",
        label: "Buttons",
        link: "/ui-buttons",
        parentId: "ui",
      },
      {
        id: "ui-cards",
        label: "Cards",
        link: "/ui-cards",
        parentId: "ui",
      },
      {
        id: "ui-carousel",
        label: "Carousel",
        link: "/ui-carousel",
        parentId: "ui",
      },
      {
        id: "ui-colors",
        label: "Colors",
        link: "/ui-colors",
        parentId: "ui",
      },
      {
        id: "ui-dropdowns",
        label: "Dropdowns",
        link: "/ui-dropdowns",
        parentId: "ui",
      },
      {
        id: "ui-offcanvas",
        label: "Offcanvas",
        link: "/ui-offcanvas",
        parentId: "ui",
      },
      {
        id: "ui-general",
        label: "General",
        link: "/ui-general",
        parentId: "ui",
      },
      {
        id: "ui-grid",
        label: "Grid",
        link: "/ui-grid",
        parentId: "ui",
      },
      {
        id: "ui-images",
        label: "Images",
        link: "/ui-images",
        parentId: "ui",
      },
      {
        id: "ui-lightbox",
        label: "Lightbox",
        link: "/ui-lightbox",
        parentId: "ui",
      },
      {
        id: "ui-modals",
        label: "Modals",
        link: "/ui-modals",
        parentId: "ui",
      },
      {
        id: "ui-progressbars",
        label: "Progress Bars",
        link: "/ui-progressbars",
        parentId: "ui",
      },
      {
        id: "ui-tabs-accordions",
        label: "Tabs & Accordions",
        link: "/ui-tabs-accordions",
        parentId: "ui",
      },
      {
        id: "ui-typography",
        label: "Typography",
        link: "/ui-typography",
        parentId: "ui",
      },
      {
        id: "ui-video",
        label: "Video",
        link: "/ui-video",
        parentId: "ui",
      },
      {
        id: "ui-session-timeout",
        label: "Session Timeout",
        link: "/ui-session-timeout",
        parentId: "ui",
      },
      {
        id: "ui-rating",
        label: "Rating",
        link: "/ui-rating",
        parentId: "ui",
      },
      {
        id: "ui-rangeslider",
        label: "Range Slider",
        link: "/ui-rangeslider",
        parentId: "ui",
      },
      {
        id: "ui-notifications",
        label: "Notifications",
        link: "/ui-notifications",
        parentId: "ui",
      },
      {
        id: "ui-placeholders",
        label: "Placeholders",
        link: "/ui-placeholders",
        parentId: "ui",
      },
      {
        id: "ui-toasts",
        label: "Toasts",
        link: "/ui-toasts",
        parentId: "ui",
      },
      {
        id: "ui-utilities",
        label: "Utilities",
        link: "/ui-utilities",
        parentId: "ui",
      },
    ],
  },
  {
    id: "tables",
    label: "Tables",
    icon: "mdi-table",
    link: "/#",
    subItems: [
      {
        id: "tables-basic",
        label: "Basic Tables",
        link: "/tables-basic",
        parentId: "tables",
      },
      {
        id: "tables-datatable",
        label: "Data Tables",
        link: "/tables-datatable",
        parentId: "tables",
      },
    ],
  },
  {
    id: "maps",
    label: "Maps",
    icon: "mdi-map-marker-outline",
    link: "/#",
    subItems: [
      {
        id: "maps-google",
        label: "Google Maps",
        link: "/maps-google",
        parentId: "maps",
      },
    ],
  },
  {
    id: "filemanager",
    label: "File Manager",
    icon: "mdi-folder-outline",
    link: "/apps-filemanager",
  },
  {
    id: "crypto",
    label: "Crypto",
    icon: "mdi-currency-btc",
    link: "/#",
    subItems: [
      {
        id: "crypto-wallet",
        label: "Crypto Wallet",
        link: "/crypto-wallet",
        parentId: "crypto",
      },
      {
        id: "crypto-buy-sell",
        label: "Buy/Sell",
        link: "/crypto-buy-sell",
        parentId: "crypto",
      },
      {
        id: "mywallet",
        label: "My Wallet",
        link: "/mywallet",
        parentId: "crypto",
      },
      {
        id: "crypto-landing",
        label: "Crypto Landing",
        link: "/crypto-landing",
        parentId: "crypto",
      },
      {
        id: "payments",
        label: "Payments",
        link: "/payments",
        parentId: "crypto",
      },
    ],
  },
  {
    id: "quittance",
    label: "Quittance",
    icon: "mdi-file-document-outline",
    link: "/#",
    subItems: [
      {
        id: "import-quittance",
        label: "Import Quittance",
        link: "/import-quittance",
        parentId: "quittance",
      },
      {
        id: "quittance-list",
        label: "Quittance List",
        link: "/quittance-list",
        parentId: "quittance",
      },
      {
        id: "quittance-detail",
        label: "Quittance Detail",
        link: "/quittance-detail",
        parentId: "quittance",
      },
      {
        id: "quittance-reglement",
        label: "Quittance Règlement",
        link: "/quittance-reglement",
        parentId: "quittance",
      },
      {
        id: "quittance-edit",
        label: "Edit Quittance",
        link: "/quittance-edit",
        parentId: "quittance",
      },
    ],
  },
  {
    id: "utility",
    label: "Utility",
    icon: "mdi mdi-format-page-break",
    link: "/#",
    subItems: [
      {
        id: "pages-timeline",
        label: "Timeline",
        link: "/pages-timeline",
        parentId: "utility",
      },
      {
        id: "pages-faqs",
        label: "FAQs",
        link: "/pages-faqs",
        parentId: "utility",
      },
      {
        id: "pages-pricing",
        label: "Pricing",
        link: "/pages-pricing",
        parentId: "utility",
      },
    ],
  },
];

const MenuWithPermissions = () => {
  const { filterMenuItems } = useMenuPermissions();

  // Filtrer les éléments du menu selon les permissions
  const filteredMenuItems = filterMenuItems(menuItems);

  return filteredMenuItems;
};

export default MenuWithPermissions;
