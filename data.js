const STAGES = [
  { key: "Applied",   var: "--st-applied",   icon: "bi-send",          hint: "Sent, waiting for a reply" },
  { key: "Interview", var: "--st-interview", icon: "bi-chat-dots",     hint: "Interview booked or done" },
  { key: "Offer",     var: "--st-offer",     icon: "bi-envelope-open", hint: "Offer letter received" },
  { key: "Accepted",  var: "--st-accepted",  icon: "bi-patch-check",   hint: "You said yes" },
  { key: "Rejected",  var: "--st-rejected",  icon: "bi-x-circle",      hint: "Closed by the company" }
];

const SEED_COMPANIES = [
  { id: "c01", name: "Kelana Data Sdn Bhd",        sector: "Data & Analytics",  city: "Petaling Jaya", allowance: 1200, slots: 4, mode: "Hybrid",  closes: "2027-01-15", tags: ["Power BI", "SQL", "Records"] },
  { id: "c02", name: "Arkib Digital Nusantara",    sector: "Records & Archives",city: "Shah Alam",     allowance: 900,  slots: 3, mode: "On-site", closes: "2027-01-08", tags: ["Digitisation", "Metadata"] },
  { id: "c03", name: "Teras Fintech Berhad",       sector: "Finance",           city: "Kuala Lumpur",  allowance: 1500, slots: 2, mode: "Hybrid",  closes: "2026-12-20", tags: ["Compliance", "Dashboards"] },
  { id: "c04", name: "Pustaka Awan Sdn Bhd",       sector: "Library & Info",    city: "Cyberjaya",     allowance: 1000, slots: 5, mode: "Remote",  closes: "2027-01-31", tags: ["Cataloguing", "CMS"] },
  { id: "c05", name: "Jendela Media Group",        sector: "Media & Content",   city: "Kuala Lumpur",  allowance: 1100, slots: 3, mode: "On-site", closes: "2026-12-28", tags: ["WordPress", "SEO", "Content"] },
  { id: "c06", name: "Sinar Health Systems",       sector: "Healthcare IT",     city: "Seremban",      allowance: 1000, slots: 2, mode: "On-site", closes: "2027-01-10", tags: ["EMR", "Data quality"] },
  { id: "c07", name: "Majlis Perbandaran Bestari", sector: "Public Sector",     city: "Shah Alam",     allowance: 800,  slots: 6, mode: "On-site", closes: "2027-02-05", tags: ["Records", "e-Gov"] },
  { id: "c08", name: "Rangkai Logistics",          sector: "Logistics",         city: "Klang",         allowance: 1100, slots: 2, mode: "Hybrid",  closes: "2027-01-20", tags: ["ERP", "Reporting"] },
  { id: "c09", name: "Ilham UX Studio",            sector: "Media & Content",   city: "Bangsar South", allowance: 1300, slots: 1, mode: "Hybrid",  closes: "2026-12-18", tags: ["Figma", "Research"] },
  { id: "c10", name: "Gemilang Insurans",          sector: "Finance",           city: "Kuala Lumpur",  allowance: 1400, slots: 3, mode: "On-site", closes: "2027-01-12", tags: ["Document mgmt", "SharePoint"] },
  { id: "c11", name: "Cerdik EduTech",             sector: "Education",         city: "Cyberjaya",     allowance: 1000, slots: 4, mode: "Remote",  closes: "2027-01-25", tags: ["LMS", "Content"] },
  { id: "c12", name: "Muzium Warisan Selangor",    sector: "Records & Archives",city: "Shah Alam",     allowance: 700,  slots: 2, mode: "On-site", closes: "2027-02-12", tags: ["Collections", "Metadata"] }
];

const SEED_APPLICATIONS = [
  { id: "A-101", company: "c01", role: "Data Analyst Intern",          applied: "2026-10-06", status: "Interview", next: { what: "Second interview", when: "2026-12-09T10:00" } },
  { id: "A-102", company: "c02", role: "Digital Archivist Intern",     applied: "2026-10-08", status: "Offer",     next: { what: "Reply to offer",   when: "2026-12-12T17:00" } },
  { id: "A-103", company: "c03", role: "Compliance Records Intern",    applied: "2026-10-09", status: "Rejected" },
  { id: "A-104", company: "c04", role: "Cataloguing Intern",           applied: "2026-10-13", status: "Accepted" },
  { id: "A-105", company: "c05", role: "Content Management Intern",    applied: "2026-10-15", status: "Interview", next: { what: "Portfolio review", when: "2026-12-08T14:30" } },
  { id: "A-106", company: "c06", role: "Health Records Intern",        applied: "2026-10-20", status: "Applied" },
  { id: "A-107", company: "c07", role: "e-Government Records Intern",  applied: "2026-10-22", status: "Rejected" },
  { id: "A-108", company: "c08", role: "ERP Reporting Intern",         applied: "2026-10-27", status: "Applied" },
  { id: "A-109", company: "c09", role: "UX Research Intern",           applied: "2026-10-29", status: "Interview", next: { what: "Design task due",  when: "2026-12-11T09:00" } },
  { id: "A-110", company: "c10", role: "Document Control Intern",      applied: "2026-11-03", status: "Offer",     next: { what: "Reply to offer",   when: "2026-12-16T17:00" } },
  { id: "A-111", company: "c11", role: "LMS Content Intern",           applied: "2026-11-04", status: "Applied" },
  { id: "A-112", company: "c12", role: "Collections Metadata Intern",  applied: "2026-11-05", status: "Interview", next: { what: "Panel interview",  when: "2026-12-15T11:00" } },
  { id: "A-113", company: "c01", role: "BI Dashboard Intern",          applied: "2026-11-10", status: "Rejected" },
  { id: "A-114", company: "c05", role: "SEO & Web Intern",             applied: "2026-11-11", status: "Applied" },
  { id: "A-115", company: "c03", role: "Data Governance Intern",       applied: "2026-11-12", status: "Interview", next: { what: "HR call",          when: "2026-12-10T16:00" } },
  { id: "A-116", company: "c07", role: "Records Digitisation Intern",  applied: "2026-11-17", status: "Applied" },
  { id: "A-117", company: "c04", role: "Library Systems Intern",       applied: "2026-11-18", status: "Rejected" },
  { id: "A-118", company: "c11", role: "Instructional Content Intern", applied: "2026-11-19", status: "Applied" },
  { id: "A-119", company: "c06", role: "Data Quality Intern",          applied: "2026-11-24", status: "Applied" },
  { id: "A-120", company: "c08", role: "Warehouse Data Intern",        applied: "2026-11-25", status: "Rejected" },
  { id: "A-121", company: "c10", role: "SharePoint Admin Intern",      applied: "2026-11-26", status: "Applied" },
  { id: "A-122", company: "c02", role: "Metadata Specialist Intern",   applied: "2026-12-01", status: "Applied" },
  { id: "A-123", company: "c12", role: "Exhibition Content Intern",    applied: "2026-12-02", status: "Applied" },
  { id: "A-124", company: "c09", role: "Content Design Intern",        applied: "2026-12-03", status: "Applied" }
];

const SECTORS = ["Data & Analytics", "Records & Archives", "Finance", "Library & Info", "Media & Content",
  "Healthcare IT", "Public Sector", "Logistics", "Education", "Other"];

const stageColor = (key) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--st-${key.toLowerCase()}`).trim();
