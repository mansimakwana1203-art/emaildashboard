// Mock CRM Data for Email Booster

export type OpportunityStage = 
  | 'new_lead'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'closed_won'
  | 'closed_lost';

export type InteractionType = 'email' | 'phone' | 'meeting' | 'demo' | 'follow_up';

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export type IssueCategory = 
  | 'billing'
  | 'technical'
  | 'sales'
  | 'support'
  | 'feature_request'
  | 'general';

export type UserRole = 'admin' | 'sales_manager' | 'sales_rep' | 'viewer';

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  stage: OpportunityStage;
  interactionType: InteractionType;
  dealValue: number;
  issueCategory: IssueCategory;
  ticketStatus: TicketStatus;
  accountManager: string;
  purchaseHistory: string;
  productInterest: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastContact: string;
  source: string;
  priority: 'low' | 'medium' | 'high';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin: string;
}

export interface Activity {
  id: string;
  leadId: string;
  userId: string;
  type: InteractionType;
  description: string;
  timestamp: string;
  outcome?: string;
}

export const stageColors: Record<OpportunityStage, string> = {
  new_lead: 'bg-blue-500',
  contacted: 'bg-indigo-500',
  qualified: 'bg-purple-500',
  proposal: 'bg-amber-500',
  negotiation: 'bg-orange-500',
  closed_won: 'bg-emerald-500',
  closed_lost: 'bg-red-500',
};

export const stageLabels: Record<OpportunityStage, string> = {
  new_lead: 'New Lead',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
};

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Sarah Johnson',
    email: 'sarah@emailbooster.com',
    role: 'admin',
    department: 'Sales',
    status: 'active',
    createdAt: '2024-01-15',
    lastLogin: '2024-01-20T09:30:00',
  },
  {
    id: 'user-2',
    name: 'Michael Chen',
    email: 'michael@emailbooster.com',
    role: 'sales_manager',
    department: 'Sales',
    status: 'active',
    createdAt: '2024-01-16',
    lastLogin: '2024-01-20T08:45:00',
  },
  {
    id: 'user-3',
    name: 'Emily Davis',
    email: 'emily@emailbooster.com',
    role: 'sales_rep',
    department: 'Sales',
    status: 'active',
    createdAt: '2024-01-17',
    lastLogin: '2024-01-19T16:20:00',
  },
  {
    id: 'user-4',
    name: 'James Wilson',
    email: 'james@emailbooster.com',
    role: 'sales_rep',
    department: 'Sales',
    status: 'active',
    createdAt: '2024-01-18',
    lastLogin: '2024-01-20T10:15:00',
  },
  {
    id: 'user-5',
    name: 'Lisa Anderson',
    email: 'lisa@emailbooster.com',
    role: 'viewer',
    department: 'Marketing',
    status: 'inactive',
    createdAt: '2024-01-10',
    lastLogin: '2024-01-15T14:00:00',
  },
];

export const mockLeads: Lead[] = [
  {
    id: 'lead-1',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@techcorp.com',
    phone: '+1 (555) 123-4567',
    company: 'TechCorp Solutions',
    jobTitle: 'CTO',
    stage: 'qualified',
    interactionType: 'meeting',
    dealValue: 75000,
    issueCategory: 'sales',
    ticketStatus: 'open',
    accountManager: 'Sarah Johnson',
    purchaseHistory: 'Previous customer - Email Pro Plan',
    productInterest: ['Enterprise Suite', 'API Access'],
    notes: 'Interested in upgrading to enterprise. Schedule demo next week.',
    createdAt: '2024-01-10T10:00:00',
    updatedAt: '2024-01-19T14:30:00',
    lastContact: '2024-01-19T14:30:00',
    source: 'Website',
    priority: 'high',
  },
  {
    id: 'lead-2',
    firstName: 'Emma',
    lastName: 'Williams',
    email: 'emma.w@startup.io',
    phone: '+1 (555) 234-5678',
    company: 'StartupIO',
    jobTitle: 'CEO',
    stage: 'proposal',
    interactionType: 'demo',
    dealValue: 120000,
    issueCategory: 'feature_request',
    ticketStatus: 'in_progress',
    accountManager: 'Michael Chen',
    purchaseHistory: 'New prospect',
    productInterest: ['Full Platform', 'Custom Integration'],
    notes: 'Fast-growing startup. Very interested in automation features.',
    createdAt: '2024-01-12T09:00:00',
    updatedAt: '2024-01-18T11:00:00',
    lastContact: '2024-01-18T11:00:00',
    source: 'Referral',
    priority: 'high',
  },
  {
    id: 'lead-3',
    firstName: 'David',
    lastName: 'Brown',
    email: 'dbrown@megacorp.com',
    phone: '+1 (555) 345-6789',
    company: 'MegaCorp Industries',
    jobTitle: 'VP of Operations',
    stage: 'negotiation',
    interactionType: 'phone',
    dealValue: 250000,
    issueCategory: 'billing',
    ticketStatus: 'open',
    accountManager: 'Sarah Johnson',
    purchaseHistory: 'Enterprise customer since 2022',
    productInterest: ['Enterprise Plus', 'Dedicated Support'],
    notes: 'Discussing contract renewal with expanded scope.',
    createdAt: '2024-01-05T14:00:00',
    updatedAt: '2024-01-20T09:00:00',
    lastContact: '2024-01-20T09:00:00',
    source: 'Existing Customer',
    priority: 'high',
  },
  {
    id: 'lead-4',
    firstName: 'Sophie',
    lastName: 'Taylor',
    email: 'sophie@creativestudio.com',
    phone: '+1 (555) 456-7890',
    company: 'Creative Studio',
    jobTitle: 'Marketing Director',
    stage: 'contacted',
    interactionType: 'email',
    dealValue: 15000,
    issueCategory: 'general',
    ticketStatus: 'closed',
    accountManager: 'Emily Davis',
    purchaseHistory: 'New prospect',
    productInterest: ['Starter Plan'],
    notes: 'Small agency looking for email marketing solution.',
    createdAt: '2024-01-15T11:00:00',
    updatedAt: '2024-01-17T10:00:00',
    lastContact: '2024-01-17T10:00:00',
    source: 'LinkedIn',
    priority: 'medium',
  },
  {
    id: 'lead-5',
    firstName: 'Robert',
    lastName: 'Miller',
    email: 'rmiller@financeplus.com',
    phone: '+1 (555) 567-8901',
    company: 'Finance Plus',
    jobTitle: 'CFO',
    stage: 'closed_won',
    interactionType: 'meeting',
    dealValue: 95000,
    issueCategory: 'sales',
    ticketStatus: 'resolved',
    accountManager: 'Michael Chen',
    purchaseHistory: 'Converted from competitor',
    productInterest: ['Business Suite', 'Analytics'],
    notes: 'Deal closed. Onboarding scheduled for next month.',
    createdAt: '2024-01-01T10:00:00',
    updatedAt: '2024-01-16T15:00:00',
    lastContact: '2024-01-16T15:00:00',
    source: 'Trade Show',
    priority: 'high',
  },
  {
    id: 'lead-6',
    firstName: 'Jennifer',
    lastName: 'Garcia',
    email: 'jgarcia@healthtech.com',
    phone: '+1 (555) 678-9012',
    company: 'HealthTech Inc',
    jobTitle: 'IT Manager',
    stage: 'new_lead',
    interactionType: 'email',
    dealValue: 45000,
    issueCategory: 'technical',
    ticketStatus: 'open',
    accountManager: 'James Wilson',
    purchaseHistory: 'New prospect',
    productInterest: ['Professional Plan', 'HIPAA Compliance'],
    notes: 'Healthcare company requiring compliance features.',
    createdAt: '2024-01-19T09:00:00',
    updatedAt: '2024-01-19T09:00:00',
    lastContact: '2024-01-19T09:00:00',
    source: 'Google Ads',
    priority: 'medium',
  },
  {
    id: 'lead-7',
    firstName: 'William',
    lastName: 'Martinez',
    email: 'william@retailmax.com',
    phone: '+1 (555) 789-0123',
    company: 'RetailMax',
    jobTitle: 'E-commerce Manager',
    stage: 'closed_lost',
    interactionType: 'phone',
    dealValue: 35000,
    issueCategory: 'sales',
    ticketStatus: 'closed',
    accountManager: 'Emily Davis',
    purchaseHistory: 'Lost to competitor',
    productInterest: ['E-commerce Integration'],
    notes: 'Lost deal - went with competitor due to pricing.',
    createdAt: '2024-01-08T13:00:00',
    updatedAt: '2024-01-14T16:00:00',
    lastContact: '2024-01-14T16:00:00',
    source: 'Website',
    priority: 'low',
  },
  {
    id: 'lead-8',
    firstName: 'Amanda',
    lastName: 'Lee',
    email: 'alee@edutech.org',
    phone: '+1 (555) 890-1234',
    company: 'EduTech Foundation',
    jobTitle: 'Program Director',
    stage: 'qualified',
    interactionType: 'demo',
    dealValue: 55000,
    issueCategory: 'support',
    ticketStatus: 'in_progress',
    accountManager: 'Sarah Johnson',
    purchaseHistory: 'New prospect - non-profit',
    productInterest: ['Education Package', 'Non-profit Discount'],
    notes: 'Educational institution interested in bulk email features.',
    createdAt: '2024-01-11T10:00:00',
    updatedAt: '2024-01-18T14:00:00',
    lastContact: '2024-01-18T14:00:00',
    source: 'Partner Referral',
    priority: 'medium',
  },
  {
    id: 'lead-9',
    firstName: 'Christopher',
    lastName: 'White',
    email: 'cwhite@lawfirm.com',
    phone: '+1 (555) 901-2345',
    company: 'White & Associates Law',
    jobTitle: 'Managing Partner',
    stage: 'proposal',
    interactionType: 'meeting',
    dealValue: 85000,
    issueCategory: 'sales',
    ticketStatus: 'open',
    accountManager: 'Michael Chen',
    purchaseHistory: 'New prospect',
    productInterest: ['Legal Suite', 'Document Management'],
    notes: 'Law firm needing secure document handling.',
    createdAt: '2024-01-13T11:00:00',
    updatedAt: '2024-01-19T10:00:00',
    lastContact: '2024-01-19T10:00:00',
    source: 'Webinar',
    priority: 'high',
  },
  {
    id: 'lead-10',
    firstName: 'Rachel',
    lastName: 'Thompson',
    email: 'rthompson@mediagroup.com',
    phone: '+1 (555) 012-3456',
    company: 'Media Group International',
    jobTitle: 'Digital Director',
    stage: 'contacted',
    interactionType: 'follow_up',
    dealValue: 65000,
    issueCategory: 'general',
    ticketStatus: 'open',
    accountManager: 'James Wilson',
    purchaseHistory: 'Previous trial user',
    productInterest: ['Media Kit', 'Bulk Sending'],
    notes: 'Following up after trial period ended.',
    createdAt: '2024-01-16T09:00:00',
    updatedAt: '2024-01-20T08:00:00',
    lastContact: '2024-01-20T08:00:00',
    source: 'Free Trial',
    priority: 'medium',
  },
];

export const mockActivities: Activity[] = [
  {
    id: 'act-1',
    leadId: 'lead-1',
    userId: 'user-1',
    type: 'meeting',
    description: 'Discovery call with John - discussed enterprise requirements',
    timestamp: '2024-01-19T14:30:00',
    outcome: 'Positive - moving to proposal stage',
  },
  {
    id: 'act-2',
    leadId: 'lead-2',
    userId: 'user-2',
    type: 'demo',
    description: 'Product demo for StartupIO team',
    timestamp: '2024-01-18T11:00:00',
    outcome: 'Very interested in automation',
  },
  {
    id: 'act-3',
    leadId: 'lead-3',
    userId: 'user-1',
    type: 'phone',
    description: 'Contract renewal discussion',
    timestamp: '2024-01-20T09:00:00',
    outcome: 'Negotiating terms',
  },
  {
    id: 'act-4',
    leadId: 'lead-4',
    userId: 'user-3',
    type: 'email',
    description: 'Sent pricing information',
    timestamp: '2024-01-17T10:00:00',
    outcome: 'Awaiting response',
  },
  {
    id: 'act-5',
    leadId: 'lead-5',
    userId: 'user-2',
    type: 'meeting',
    description: 'Contract signing meeting',
    timestamp: '2024-01-16T15:00:00',
    outcome: 'Deal closed!',
  },
];

// Helper functions
export const getLeadsByStage = (stage: OpportunityStage): Lead[] => {
  return mockLeads.filter(lead => lead.stage === stage);
};

export const getLeadStats = () => {
  const totalLeads = mockLeads.length;
  const closedWon = mockLeads.filter(l => l.stage === 'closed_won').length;
  const closedLost = mockLeads.filter(l => l.stage === 'closed_lost').length;
  const activeLeads = totalLeads - closedWon - closedLost;
  const totalPipelineValue = mockLeads
    .filter(l => !['closed_won', 'closed_lost'].includes(l.stage))
    .reduce((sum, lead) => sum + lead.dealValue, 0);
  const wonValue = mockLeads
    .filter(l => l.stage === 'closed_won')
    .reduce((sum, lead) => sum + lead.dealValue, 0);
  const winRate = totalLeads > 0 ? (closedWon / (closedWon + closedLost)) * 100 : 0;

  return {
    totalLeads,
    closedWon,
    closedLost,
    activeLeads,
    totalPipelineValue,
    wonValue,
    winRate: winRate.toFixed(1),
  };
};

export const getInteractionStats = () => {
  const stats = mockLeads.reduce((acc, lead) => {
    acc[lead.interactionType] = (acc[lead.interactionType] || 0) + 1;
    return acc;
  }, {} as Record<InteractionType, number>);

  return Object.entries(stats).map(([type, count]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' '),
    value: count,
    type: type as InteractionType,
  }));
};

export const getSalesFunnelData = () => {
  const stages: OpportunityStage[] = [
    'new_lead',
    'contacted',
    'qualified',
    'proposal',
    'negotiation',
    'closed_won',
  ];

  return stages.map(stage => ({
    stage: stageLabels[stage],
    count: mockLeads.filter(l => l.stage === stage).length,
    value: mockLeads
      .filter(l => l.stage === stage)
      .reduce((sum, l) => sum + l.dealValue, 0),
  }));
};
