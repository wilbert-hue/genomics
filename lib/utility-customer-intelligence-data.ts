export interface CustomerIntelligenceRow {
  sNo: number | string
  customerCompanyName: string
  businessOverview: string
  industryVertical: string
  totalAnnualRevenue: string
  customerSizeScale: string
  keyContactPerson: string
  designationRole: string
  emailAddress: string
  phoneWhatsappNumber: string
  linkedInProfile: string
  websiteUrl: string
  keyBuyingCriteria?: string
  keyPainPoints?: string
  upcomingTriggersAndInitiatives?: string
  budgetOwnership?: string
  procurementModel?: string
  preferredEngagementType?: string
  preferredSolutionType?: string
  preferredDeploymentModel?: string
  performanceExpectations?: string
  customerBenchmarkingSummary?: string
  additionalCommentsNotesByCmiTeam?: string
}

export interface CustomerIntelligenceProposition {
  id: string
  label: string
  titleLines: string[]
  rows: CustomerIntelligenceRow[]
}

export interface CustomerIntelligenceData {
  marketTitle: string
  subtitle: string
  entityNote: string
  proposition1: CustomerIntelligenceProposition
  proposition2: CustomerIntelligenceProposition
  proposition3: CustomerIntelligenceProposition
}

export interface TableColumnGroup {
  label: string
  colSpan: number
  headerClass: string
}

export interface TableColumn {
  key: keyof CustomerIntelligenceRow
  label: string
  headerClass: string
  minWidth?: string
  isLink?: 'email' | 'url'
}

export const CUSTOMER_INFO_COLUMNS: TableColumn[] = [
  { key: 'customerCompanyName', label: 'Customer Name/Company Name', headerClass: 'bg-[#FFF8DC]', minWidth: '180px' },
  { key: 'businessOverview', label: 'Business Overview', headerClass: 'bg-[#FFF8DC]', minWidth: '160px' },
  {
    key: 'industryVertical',
    label: 'Industry Vertical (BFSI / Government / Telecom / Healthcare / Retail & E-commerce / Travel & Hospitality / Education / IT & ITES / Defense & Security / Manufacturing / Smart Cities / Crypto & FinTech / Others)',
    headerClass: 'bg-[#FFF8DC]',
    minWidth: '220px',
  },
  { key: 'totalAnnualRevenue', label: 'Total Annual Revenue (US$ Million)', headerClass: 'bg-[#FFF8DC]', minWidth: '180px' },
  {
    key: 'customerSizeScale',
    label: 'Customer Size / Scale (Large Enterprise / SME / Government Authority / Multi-country Organization / Public Sector / Digital-first Enterprise)',
    headerClass: 'bg-[#FFF8DC]',
    minWidth: '220px',
  },
]

export const CONTACT_COLUMNS: TableColumn[] = [
  { key: 'keyContactPerson', label: 'Key Contact Person', headerClass: 'bg-[#B0E0E6]', minWidth: '130px' },
  { key: 'designationRole', label: 'Designation/Role', headerClass: 'bg-[#B0E0E6]', minWidth: '150px' },
  { key: 'emailAddress', label: 'Email Address', headerClass: 'bg-[#B0E0E6]', minWidth: '150px', isLink: 'email' },
  { key: 'phoneWhatsappNumber', label: 'Phone/WhatsApp Number', headerClass: 'bg-[#B0E0E6]', minWidth: '150px' },
  { key: 'linkedInProfile', label: 'LinkedIn Profile', headerClass: 'bg-[#B0E0E6]', minWidth: '150px', isLink: 'url' },
  { key: 'websiteUrl', label: 'Website URL', headerClass: 'bg-[#B0E0E6]', minWidth: '130px', isLink: 'url' },
]

export const PROFESSIONAL_DRIVERS_COLUMNS: TableColumn[] = [
  {
    key: 'keyBuyingCriteria',
    label: 'Key Buying Criteria (Identity verification accuracy / Authentication reliability / Fraud prevention capability / Biometric accuracy / Regulatory compliance support / Interoperability with existing IAM systems / API integration capability / Scalability / User onboarding speed / MFA / Passwordless authentication / Data privacy / Cross-platform compatibility / Decentralized identity support / Blockchain integration / User experience / Real-time verification / Cloud-native architecture / Auditability & reporting)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '280px',
  },
  {
    key: 'keyPainPoints',
    label: 'Key Pain Points (Identity fraud & account takeover risks / Increasing cyberattacks & phishing incidents / Compliance complexity across regions / Legacy IAM infrastructure limitations / High implementation & integration costs / Poor user onboarding experience / Authentication latency / Data privacy concerns / Cross-border digital identity verification challenges / Biometric spoofing risks / Vendor lock-in concerns / Difficulty managing decentralized identities / Scalability challenges / Multi-device authentication complexity)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '280px',
  },
  {
    key: 'upcomingTriggersAndInitiatives',
    label: 'Upcoming Triggers and Initiatives (Digital banking rollout / National digital identity initiatives / eKYC modernization / Zero Trust security implementation / Expansion of remote onboarding services / Cross-border digital commerce initiatives / Passwordless enterprise transition / Adoption of decentralized identity (DID) frameworks / Digital wallet integration / Smart city programs / Citizen identity digitization / AI-driven fraud prevention implementation / Mobile identity expansion / Workforce identity modernization / Cloud migration & IAM modernization)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '280px',
  },
]

export const PURCHASING_BEHAVIOUR_COLUMNS: TableColumn[] = [
  {
    key: 'budgetOwnership',
    label: 'Budget Ownership (CIO / CISO / Chief Digital Officer / Head of Identity & Access Management / Head of Digital Transformation / Head of Security / Head of Customer Onboarding / Head of Compliance / Head of IT Infrastructure / Procurement / Vendor Management)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '260px',
  },
  {
    key: 'procurementModel',
    label: 'Procurement Model (Direct procurement from vendors / System integrator-led procurement / Managed service provider engagement / Public tender / RFP-based procurement / Consortium procurement / Pilot-to-production procurement / Subscription-based SaaS procurement)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '260px',
  },
  {
    key: 'preferredEngagementType',
    label: 'Preferred Engagement Type (Pilot projects / Proof-of-concept deployment / Multi-year enterprise contracts / Subscription-based licensing / Managed identity services / Co-development partnerships / Government framework agreements / Consortium-based procurement)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '260px',
  },
]

export const SOLUTION_REQUIREMENTS_COLUMNS: TableColumn[] = [
  {
    key: 'preferredSolutionType',
    label: 'Preferred Solution Type (Biometric Digital Identity Platforms / Mobile ID Solutions / eKYC & Identity Verification Platforms / IAM & CIAM Platforms / Decentralized Identity (DID) Solutions / Blockchain Identity Solutions / National Digital ID Systems / Workforce Identity Platforms / Customer Identity Platforms / Fraud Detection & Risk Analytics Platforms)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '280px',
  },
  {
    key: 'preferredDeploymentModel',
    label: 'Preferred Deployment Model (Cloud-based deployment / Hybrid deployment / On-premise deployment / Sovereign cloud deployment / Edge-based identity verification / Multi-cloud deployment / Government secure cloud deployment)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '260px',
  },
  {
    key: 'performanceExpectations',
    label: 'Performance Expectations (High authentication accuracy / Low verification latency / High system availability / Scalability for millions of users / Regulatory compliance readiness / Real-time fraud detection / Cross-border identity interoperability / High biometric matching accuracy / Secure API performance / Low false acceptance & rejection rates)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '280px',
  },
]

export const CMI_INSIGHTS_COLUMNS: TableColumn[] = [
  {
    key: 'customerBenchmarkingSummary',
    label: 'Customer Benchmarking Summary (Potential Customers)',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '240px',
  },
  {
    key: 'additionalCommentsNotesByCmiTeam',
    label: 'Additional Comments/Notes By CMI team',
    headerClass: 'bg-[#B0E0E6]',
    minWidth: '220px',
  },
]

export type PropositionTableConfig = {
  groups: TableColumnGroup[]
  columns: TableColumn[]
}

export const PROPOSITION_TABLE_CONFIG: Record<'proposition1' | 'proposition2' | 'proposition3', PropositionTableConfig> = {
  proposition1: {
    groups: [
      { label: 'Customer Information', colSpan: 5, headerClass: 'bg-[#E8C4A0]' },
      { label: 'Contact Details', colSpan: 6, headerClass: 'bg-[#87CEEB]' },
    ],
    columns: [...CUSTOMER_INFO_COLUMNS, ...CONTACT_COLUMNS],
  },
  proposition2: {
    groups: [
      { label: 'Customer Information', colSpan: 5, headerClass: 'bg-[#E8C4A0]' },
      { label: 'Contact Details', colSpan: 6, headerClass: 'bg-[#87CEEB]' },
      { label: 'Professional Drivers', colSpan: 3, headerClass: 'bg-[#87CEEB]' },
    ],
    columns: [...CUSTOMER_INFO_COLUMNS, ...CONTACT_COLUMNS, ...PROFESSIONAL_DRIVERS_COLUMNS],
  },
  proposition3: {
    groups: [
      { label: 'Customer Information', colSpan: 5, headerClass: 'bg-[#E8C4A0]' },
      { label: 'Contact Details', colSpan: 6, headerClass: 'bg-[#87CEEB]' },
      { label: 'Professional Drivers', colSpan: 3, headerClass: 'bg-[#87CEEB]' },
      { label: 'Purchasing Behaviour Metrics', colSpan: 3, headerClass: 'bg-[#87CEEB]' },
      { label: 'Solution Requirements', colSpan: 3, headerClass: 'bg-[#87CEEB]' },
      { label: 'CMI Insights', colSpan: 2, headerClass: 'bg-[#87CEEB]' },
    ],
    columns: [
      ...CUSTOMER_INFO_COLUMNS,
      ...CONTACT_COLUMNS,
      ...PROFESSIONAL_DRIVERS_COLUMNS,
      ...PURCHASING_BEHAVIOUR_COLUMNS,
      ...SOLUTION_REQUIREMENTS_COLUMNS,
      ...CMI_INSIGHTS_COLUMNS,
    ],
  },
}

export async function loadCustomerIntelligenceData(): Promise<CustomerIntelligenceData> {
  const response = await fetch('/data/customer-intelligence.json')
  if (!response.ok) {
    throw new Error('Failed to load customer intelligence data')
  }
  return response.json()
}
