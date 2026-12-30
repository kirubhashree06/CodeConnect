import {
  Answer,
  BookmarksState,
  CategoryItem,
  CodeComment,
  CodeSnippet,
  ContentReport,
  Discussion,
  DiscussionReply,
  KnowledgeArticle,
  NotificationItem,
  NotificationPrefs,
  TechnicalQuestion,
  UserProfile,
  UserRole,
} from '../types';

export interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first?: boolean;
  last?: boolean;
}

export interface BackendNotificationPrefsDto {
  answers: boolean;
  comments: boolean;
  likes: boolean;
  bookmarks: boolean;
  teamUpdates: boolean;
  announcements: boolean;
}

export interface BackendUserDto {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  team: string;
  designation: string;
  avatarUrl?: string | null;
  avatarTint?: string | null;
  skills: string[];
  joinedDate: string;
  status: string;
  bio?: string | null;
  location?: string | null;
  notificationPrefs?: BackendNotificationPrefsDto | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendCommentDto {
  id: number;
  targetType: string;
  targetId: number;
  authorId: number;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface BackendSnippetDto {
  id: number;
  title: string;
  language: string;
  categoryId?: number | null;
  category?: string | null;
  authorId: number;
  authorName: string;
  description: string;
  explanation?: string | null;
  code: string;
  inputOutputExample?: { input: string; output: string } | null;
  tags: string[];
  views: number;
  likes: number;
  status: string;
  comments: BackendCommentDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendAnswerDto {
  id: number;
  questionId: number;
  authorId: number;
  authorName: string;
  content: string;
  code?: string | null;
  language?: string | null;
  helpfulVotes: number;
  isAccepted: boolean;
  comments: BackendCommentDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendQuestionDto {
  id: number;
  title: string;
  description: string;
  technology: string;
  errorMessage?: string | null;
  codeExample?: string | null;
  codeLanguage?: string | null;
  authorId: number;
  authorName: string;
  tags: string[];
  views: number;
  likes: number;
  status: string;
  answerCount: number;
  comments: BackendCommentDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendDiscussionReplyDto {
  id: number;
  discussionId: number;
  authorId: number;
  authorName: string;
  content: string;
  likes: number;
  createdAt: string;
}

export interface BackendDiscussionDto {
  id: number;
  title: string;
  channel: string;
  authorId: number;
  authorName: string;
  content: string;
  tags: string[];
  views: number;
  likes: number;
  replies: BackendDiscussionReplyDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendNotificationDto {
  id: number;
  type: string;
  title: string;
  message: string;
  targetPath?: string | null;
  read: boolean;
  actorId?: number | null;
  actorName?: string | null;
  createdAt: string;
}

export interface BackendBookmarkDto {
  id: number;
  userId: number;
  targetType: string;
  targetId: number;
  createdAt: string;
}

export interface BackendCategoryDto {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  type: string;
  colorHex: string;
  itemCount: number;
}

export interface BackendReportDto {
  id: number;
  contentType: string;
  contentId: number;
  contentTitle: string;
  reporterId: number;
  reporterName: string;
  reviewerId?: number | null;
  reviewerName?: string | null;
  reason: string;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackendArticleDto {
  id: number;
  title: string;
  categoryId?: number | null;
  category?: string | null;
  authorId: number;
  authorName: string;
  summary: string;
  content?: string | null;
  readTime?: string | null;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReactionToggleDto {
  active: boolean;
  count: number;
}

export function toId(id: number | string): string {
  return String(id);
}

export function toLowerEnum<T extends string>(value: string, fallback: T): T {
  const normalized = value?.trim().toLowerCase();
  return (normalized || fallback) as T;
}

export function mapSpringPage<TDto, TModel>(
  page: SpringPage<TDto>,
  mapper: (item: TDto) => TModel
): SpringPage<TModel> {
  return {
    ...page,
    content: page.content.map(mapper),
  };
}

export function mapNotificationPrefs(dto?: BackendNotificationPrefsDto | null): NotificationPrefs {
  return {
    answers: dto?.answers ?? true,
    comments: dto?.comments ?? true,
    likes: dto?.likes ?? true,
    bookmarks: dto?.bookmarks ?? false,
    teamUpdates: dto?.teamUpdates ?? true,
    announcements: dto?.announcements ?? true,
  };
}

export function mapUser(dto: BackendUserDto): UserProfile {
  return {
    id: toId(dto.id),
    employeeId: dto.employeeId,
    name: dto.name,
    email: dto.email,
    role: dto.role,
    department: dto.department,
    team: dto.team,
    designation: dto.designation,
    avatarUrl: dto.avatarUrl ?? undefined,
    avatarTint: dto.avatarTint ?? 'bg-blue-600 text-white',
    skills: Array.isArray(dto.skills) ? dto.skills : [],
    joinedDate: dto.joinedDate,
    status: toLowerEnum<UserProfile['status']>(dto.status, 'active'),
    bio: dto.bio ?? '',
    location: dto.location ?? '',
  };
}

export function mapComment(dto: BackendCommentDto): CodeComment {
  return {
    id: toId(dto.id),
    authorId: toId(dto.authorId),
    content: dto.content,
    createdAt: dto.createdAt,
  };
}

export function mapSnippet(dto: BackendSnippetDto): CodeSnippet {
  return {
    id: toId(dto.id),
    title: dto.title,
    language: dto.language,
    category: dto.category ?? 'General',
    authorId: toId(dto.authorId),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    description: dto.description,
    explanation: dto.explanation ?? '',
    code: dto.code,
    inputOutputExample: dto.inputOutputExample ?? undefined,
    tags: Array.isArray(dto.tags) ? dto.tags : [],
    views: dto.views,
    likes: dto.likes,
    status: toLowerEnum<CodeSnippet['status']>(dto.status, 'published'),
    comments: (dto.comments ?? []).map(mapComment),
  };
}

export function mapAnswer(dto: BackendAnswerDto): Answer {
  return {
    id: toId(dto.id),
    questionId: toId(dto.questionId),
    authorId: toId(dto.authorId),
    content: dto.content,
    code: dto.code ?? undefined,
    language: dto.language ?? undefined,
    createdAt: dto.createdAt,
    helpfulVotes: dto.helpfulVotes,
    isAccepted: dto.isAccepted,
    comments: (dto.comments ?? []).map(mapComment),
  };
}

export function mapQuestion(dto: BackendQuestionDto): TechnicalQuestion {
  return {
    id: toId(dto.id),
    title: dto.title,
    description: dto.description,
    technology: dto.technology,
    errorMessage: dto.errorMessage ?? undefined,
    codeExample: dto.codeExample ?? undefined,
    codeLanguage: dto.codeLanguage ?? undefined,
    authorId: toId(dto.authorId),
    createdAt: dto.createdAt,
    tags: Array.isArray(dto.tags) ? dto.tags : [],
    views: dto.views,
    likes: dto.likes,
    status: toLowerEnum<TechnicalQuestion['status']>(dto.status, 'open'),
    comments: (dto.comments ?? []).map(mapComment),
  };
}

export function mapDiscussionReply(dto: BackendDiscussionReplyDto): DiscussionReply {
  return {
    id: toId(dto.id),
    authorId: toId(dto.authorId),
    content: dto.content,
    createdAt: dto.createdAt,
    likes: dto.likes,
  };
}

export function mapDiscussion(dto: BackendDiscussionDto): Discussion {
  return {
    id: toId(dto.id),
    title: dto.title,
    channel: dto.channel,
    authorId: toId(dto.authorId),
    content: dto.content,
    createdAt: dto.createdAt,
    tags: Array.isArray(dto.tags) ? dto.tags : [],
    views: dto.views,
    likes: dto.likes,
    replies: (dto.replies ?? []).map(mapDiscussionReply),
  };
}

export function mapNotification(dto: BackendNotificationDto): NotificationItem {
  return {
    id: toId(dto.id),
    type: toLowerEnum<NotificationItem['type']>(dto.type, 'team'),
    title: dto.title,
    message: dto.message,
    createdAt: dto.createdAt,
    read: dto.read,
    targetPath: dto.targetPath ?? '/',
    actorId: dto.actorId !== null && dto.actorId !== undefined ? toId(dto.actorId) : undefined,
  };
}

export function mapBookmarksToState(bookmarks: BackendBookmarkDto[]): BookmarksState {
  const state: BookmarksState = {
    snippets: [],
    questions: [],
    articles: [],
  };
  for (const bookmark of bookmarks) {
    const id = toId(bookmark.targetId);
    const type = bookmark.targetType.toUpperCase();
    if (type === 'SNIPPET') state.snippets.push(id);
    else if (type === 'QUESTION') state.questions.push(id);
    else if (type === 'ARTICLE') state.articles.push(id);
  }
  return state;
}

export function mapCategory(dto: BackendCategoryDto): CategoryItem {
  return {
    id: toId(dto.id),
    name: dto.name,
    description: dto.description ?? '',
    type: toLowerEnum<CategoryItem['type']>(dto.type, 'snippet'),
    colorHex: dto.colorHex,
    itemCount: dto.itemCount,
  };
}

export function mapReport(dto: BackendReportDto): ContentReport {
  return {
    id: toId(dto.id),
    contentType: toLowerEnum<ContentReport['contentType']>(dto.contentType, 'snippet'),
    contentId: toId(dto.contentId),
    contentTitle: dto.contentTitle,
    reporterId: toId(dto.reporterId),
    reason: dto.reason,
    status: toLowerEnum<ContentReport['status']>(dto.status, 'pending'),
    createdAt: dto.createdAt,
    notes: dto.notes ?? undefined,
  };
}

export function mapArticle(dto: BackendArticleDto): KnowledgeArticle {
  return {
    id: toId(dto.id),
    title: dto.title,
    category: dto.category ?? 'General',
    authorId: toId(dto.authorId),
    summary: dto.summary,
    readTime: dto.readTime ?? '5 min read',
    createdAt: dto.createdAt,
    tags: [],
    views: dto.views,
  };
}
