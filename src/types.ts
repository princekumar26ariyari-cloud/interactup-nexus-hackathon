export type OpportunityCategory =
  | 'Hackathon'
  | 'Internship'
  | 'Competition'
  | 'Workshop'
  | 'Scholarship';

export type OpportunityMode = 'Online' | 'Hybrid' | 'In-Person';

export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Shortlisted' | 'Confirmed';

export interface Opportunity {
  id: string;
  slug: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  mode: OpportunityMode;
  location: string;
  deadline: string;
  eventDate: string;
  reward: string;
  teamSize: string;
  cost: string;
  featured: boolean;
  spotsFilled: number;
  spotsTotal: number;
  image?: string;
  imageAlt?: string;
  summary: string;
  description: string;
  eligibility: string[];
  prizes: { place: string; value: string; perk: string }[];
  rules: string[];
  timeline: { label: string; date: string }[];
  skills: string[];
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  college: string;
  degree: string;
  city: string;
  graduationYear: string;
  bio: string;
  skills: string[];
  github?: string;
  linkedin?: string;
  role: 'Student Builder' | 'Chapter Lead' | 'Mentor';
  joinedAt: string;
}

export interface Registration {
  id: string;
  opportunityId: string;
  userId: string;
  teamName?: string;
  institution: string;
  roleTrack: string;
  motivation: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface CommunityMember {
  id: string;
  name: string;
  initials: string;
  college: string;
  city: string;
  year: string;
  focus: string;
  skills: string[];
  bio: string;
  openTo: string;
  accentTone: 'navy' | 'electric' | 'violet';
}

export interface TeamListing {
  id: string;
  name: string;
  eventId: string;
  eventTitle: string;
  creatorName: string;
  creatorCollege: string;
  summary: string;
  lookingFor: string[];
  currentMembers: number;
  maxMembers: number;
  members: string[];
  createdAt: string;
}

export interface ProjectShowcase {
  id: string;
  title: string;
  tagline: string;
  teamName: string;
  eventOrigin: string;
  builders: string[];
  category: string;
  summary: string;
  stack: string[];
  image?: string;
  imageAlt?: string;
  demoUrl: string;
  repoUrl: string;
  upvotes: number;
  upvotedByMe?: boolean;
}

export interface DiscussionReply {
  id: string;
  authorName: string;
  authorCollege: string;
  body: string;
  createdAt: string;
}

export interface DiscussionThread {
  id: string;
  title: string;
  topic: 'Hackathons' | 'Internships' | 'Public Speaking' | 'Team Building' | 'Scholarships';
  authorName: string;
  authorCollege: string;
  body: string;
  createdAt: string;
  replies: DiscussionReply[];
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  institution: string;
  outcome: string;
}

export interface AuthAccount extends StudentProfile {
  password: string;
}

export interface UserDataBucket {
  savedOpportunityIds: string[];
  registrations: Registration[];
  notifications: NotificationItem[];
  connectedMemberIds: string[];
}
