export type UserRole = 'ADMIN' | 'TEAM_LEADER' | 'DEVELOPER';

export type ThemePreference = 'light' | 'dark';

export interface NotificationPrefs {
  answers: boolean;
  comments: boolean;
  likes: boolean;
  bookmarks: boolean;
  teamUpdates: boolean;
  announcements: boolean;
}

export interface UserProfile {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  team: string;
  designation: string;
  avatarUrl?: string;
  avatarTint: string;
  skills: string[];
  joinedDate: string;
  status: 'active' | 'inactive';
  bio: string;
  location: string;
}

export interface CodeComment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface CodeSnippet {
  id: string;
  title: string;
  language: string;
  category: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  description: string;
  explanation: string;
  code: string;
  inputOutputExample?: {
    input: string;
    output: string;
  };
  tags: string[];
  views: number;
  likes: number;
  status: 'published' | 'draft' | 'flagged';
  comments: CodeComment[];
}

export interface Answer {
  id: string;
  questionId: string;
  authorId: string;
  content: string;
  code?: string;
  language?: string;
  createdAt: string;
  helpfulVotes: number;
  isAccepted?: boolean;
  comments: CodeComment[];
}

export interface TechnicalQuestion {
  id: string;
  title: string;
  description: string;
  technology: string;
  errorMessage?: string;
  codeExample?: string;
  codeLanguage?: string;
  authorId: string;
  createdAt: string;
  tags: string[];
  views: number;
  likes: number;
  status: 'open' | 'answered' | 'flagged';
  comments: CodeComment[];
}

export interface DiscussionReply {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface Discussion {
  id: string;
  title: string;
  channel: string;
  authorId: string;
  content: string;
  createdAt: string;
  tags: string[];
  views: number;
  likes: number;
  replies: DiscussionReply[];
}

export interface NotificationItem {
  id: string;
  type: 'answer' | 'comment' | 'like' | 'bookmark' | 'team' | 'announcement';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  targetPath: string;
  actorId?: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  authorId: string;
  summary: string;
  readTime: string;
  createdAt: string;
  tags: string[];
  views: number;
}

export interface ContentReport {
  id: string;
  contentType: 'snippet' | 'question' | 'discussion';
  contentId: string;
  contentTitle: string;
  reporterId: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
  notes?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  type: 'snippet' | 'language' | 'topic';
  colorHex: string;
  itemCount: number;
}

export interface BookmarksState {
  snippets: string[];
  questions: string[];
  articles: string[];
}
