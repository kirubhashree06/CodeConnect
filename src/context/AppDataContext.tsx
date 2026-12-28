import React, { createContext, useContext, useEffect, useCallback, useMemo, useState } from 'react';
import {
  UserProfile,
  CodeSnippet,
  TechnicalQuestion,
  Answer,
  Discussion,
  NotificationItem,
  KnowledgeArticle,
  ContentReport,
  CategoryItem,
  BookmarksState,
  ThemePreference,
  NotificationPrefs,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_SNIPPETS,
  INITIAL_QUESTIONS,
  INITIAL_ANSWERS,
  INITIAL_DISCUSSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ARTICLES,
  INITIAL_REPORTS,
  INITIAL_CATEGORIES,
} from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'warning';
}

interface AppDataContextValue {
  users: UserProfile[];
  snippets: CodeSnippet[];
  questions: TechnicalQuestion[];
  answers: Answer[];
  discussions: Discussion[];
  notifications: NotificationItem[];
  articles: KnowledgeArticle[];
  reports: ContentReport[];
  categories: CategoryItem[];
  bookmarks: BookmarksState;
  likedSnippets: string[];
  likedQuestions: string[];
  votedAnswers: string[];
  likedDiscussions: string[];
  recentSearches: string[];
  theme: ThemePreference;
  notificationPrefs: NotificationPrefs;
  toasts: ToastMessage[];

  getUserById: (id: string) => UserProfile | undefined;
  showToast: (message: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  setTheme: (theme: ThemePreference) => void;
  setNotificationPrefs: (prefs: NotificationPrefs) => void;
  addRecentSearch: (term: string) => void;

  // Snippets CRUD & interactions
  addSnippet: (snippet: Omit<CodeSnippet, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'likes' | 'comments'>) => CodeSnippet;
  updateSnippet: (id: string, patch: Partial<CodeSnippet>) => void;
  deleteSnippet: (id: string) => void;
  toggleLikeSnippet: (id: string) => void;
  addSnippetComment: (snippetId: string, authorId: string, content: string) => void;

  // Questions & Answers CRUD
  addQuestion: (q: Omit<TechnicalQuestion, 'id' | 'createdAt' | 'views' | 'likes' | 'status' | 'comments'>) => TechnicalQuestion;
  updateQuestion: (id: string, patch: Partial<TechnicalQuestion>) => void;
  deleteQuestion: (id: string) => void;
  toggleLikeQuestion: (id: string) => void;
  addQuestionComment: (questionId: string, authorId: string, content: string) => void;
  addAnswer: (questionId: string, authorId: string, content: string, code?: string, language?: string) => void;
  toggleHelpfulVote: (answerId: string) => void;
  acceptAnswer: (questionId: string, answerId: string) => void;

  // Bookmarks
  toggleBookmark: (type: keyof BookmarksState, id: string) => void;
  isBookmarked: (type: keyof BookmarksState, id: string) => boolean;

  // Discussions
  addDiscussion: (authorId: string, title: string, channel: string, content: string, tags: string[]) => void;
  addDiscussionReply: (discussionId: string, authorId: string, content: string) => void;
  toggleLikeDiscussion: (discussionId: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Users CRUD
  addUser: (user: Omit<UserProfile, 'id'>) => UserProfile;
  updateUser: (id: string, patch: Partial<UserProfile>) => void;
  deleteUser: (id: string) => void;

  // Reports & Moderation
  addReport: (report: Omit<ContentReport, 'id' | 'createdAt' | 'status'>) => void;
  updateReportStatus: (id: string, status: ContentReport['status'], notes?: string) => void;

  // Categories CRUD
  addCategory: (cat: Omit<CategoryItem, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<CategoryItem>) => void;
  deleteCategory: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const DEFAULT_BOOKMARKS: BookmarksState = {
  snippets: ['sn-1', 'sn-4'],
  questions: ['q-1', 'q-2'],
  articles: ['ka-2'],
};

const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  answers: true,
  comments: true,
  likes: true,
  bookmarks: false,
  teamUpdates: true,
  announcements: true,
};

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { syncCurrentUser } = useAuth();

  const [users, setUsers] = useLocalStorage<UserProfile[]>('cc_users', INITIAL_USERS);
  const [snippets, setSnippets] = useLocalStorage<CodeSnippet[]>('cc_snippets', INITIAL_SNIPPETS);
  const [questions, setQuestions] = useLocalStorage<TechnicalQuestion[]>('cc_questions', INITIAL_QUESTIONS);
  const [answers, setAnswers] = useLocalStorage<Answer[]>('cc_answers', INITIAL_ANSWERS);
  const [discussions, setDiscussions] = useLocalStorage<Discussion[]>('cc_discussions', INITIAL_DISCUSSIONS);
  const [notifications, setNotifications] = useLocalStorage<NotificationItem[]>('cc_notifications', INITIAL_NOTIFICATIONS);
  const [articles] = useLocalStorage<KnowledgeArticle[]>('cc_articles', INITIAL_ARTICLES);
  const [reports, setReports] = useLocalStorage<ContentReport[]>('cc_reports', INITIAL_REPORTS);
  const [categories, setCategories] = useLocalStorage<CategoryItem[]>('cc_categories', INITIAL_CATEGORIES);
  const [bookmarks, setBookmarks] = useLocalStorage<BookmarksState>('cc_bookmarks', DEFAULT_BOOKMARKS);
  const [likedSnippets, setLikedSnippets] = useLocalStorage<string[]>('cc_liked_snippets', ['sn-1']);
  const [likedQuestions, setLikedQuestions] = useLocalStorage<string[]>('cc_liked_questions', []);
  const [votedAnswers, setVotedAnswers] = useLocalStorage<string[]>('cc_voted_answers', ['a-1']);
  const [likedDiscussions, setLikedDiscussions] = useLocalStorage<string[]>('cc_liked_discussions', []);
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>('cc_recent_searches', [
    'fetch retry',
    'Tailwind v4',
    'HikariCP',
  ]);
  const [theme, setThemeState] = useLocalStorage<ThemePreference>('cc_theme', 'light');
  const [notificationPrefs, setNotificationPrefs] = useLocalStorage<NotificationPrefs>(
    'cc_notif_prefs',
    DEFAULT_NOTIFICATION_PREFS
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const showToast = useCallback((message: string, variant: ToastMessage['variant'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      setThemeState(next);
      showToast(`Switched to ${next === 'dark' ? 'Dark Navy' : 'Light'} theme`, 'info');
    },
    [setThemeState, showToast]
  );

  const getUserById = useCallback(
    (id: string) => users.find((u) => u.id === id),
    [users]
  );

  const addRecentSearch = useCallback(
    (term: string) => {
      const cleaned = term.trim();
      if (!cleaned) return;
      setRecentSearches((prev) => [
        cleaned,
        ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, 6));
    },
    [setRecentSearches]
  );

  // Snippets
  const addSnippet = useCallback(
    (data: Omit<CodeSnippet, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'likes' | 'comments'>) => {
      const now = new Date().toISOString();
      const created: CodeSnippet = {
        ...data,
        id: `sn-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        views: 1,
        likes: 0,
        comments: [],
      };
      setSnippets((prev) => [created, ...prev]);
      showToast(data.status === 'draft' ? 'Snippet saved as draft.' : 'Snippet published to CodeConnect.');
      return created;
    },
    [setSnippets, showToast]
  );

  const updateSnippet = useCallback(
    (id: string, patch: Partial<CodeSnippet>) => {
      setSnippets((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s))
      );
      showToast('Snippet updated.');
    },
    [setSnippets, showToast]
  );

  const deleteSnippet = useCallback(
    (id: string) => {
      setSnippets((prev) => prev.filter((s) => s.id !== id));
      setBookmarks((prev) => ({
        ...prev,
        snippets: prev.snippets.filter((item) => item !== id),
      }));
      showToast('Snippet deleted.', 'info');
    },
    [setSnippets, setBookmarks, showToast]
  );

  const toggleLikeSnippet = useCallback(
    (id: string) => {
      const already = likedSnippets.includes(id);
      setLikedSnippets((prev) => (already ? prev.filter((x) => x !== id) : [...prev, id]));
      setSnippets((prev) =>
        prev.map((s) => (s.id === id ? { ...s, likes: Math.max(0, s.likes + (already ? -1 : 1)) } : s))
      );
    },
    [likedSnippets, setLikedSnippets, setSnippets]
  );

  const addSnippetComment = useCallback(
    (snippetId: string, authorId: string, content: string) => {
      const comment = {
        id: `c-${Date.now()}`,
        authorId,
        content,
        createdAt: new Date().toISOString(),
      };
      setSnippets((prev) =>
        prev.map((s) => (s.id === snippetId ? { ...s, comments: [...s.comments, comment] } : s))
      );
      showToast('Comment posted.');
    },
    [setSnippets, showToast]
  );

  // Questions & Answers
  const addQuestion = useCallback(
    (data: Omit<TechnicalQuestion, 'id' | 'createdAt' | 'views' | 'likes' | 'status' | 'comments'>) => {
      const created: TechnicalQuestion = {
        ...data,
        id: `q-${Date.now()}`,
        createdAt: new Date().toISOString(),
        views: 1,
        likes: 0,
        status: 'open',
        comments: [],
      };
      setQuestions((prev) => [created, ...prev]);
      showToast('Question posted to Q&A.');
      return created;
    },
    [setQuestions, showToast]
  );

  const updateQuestion = useCallback(
    (id: string, patch: Partial<TechnicalQuestion>) => {
      setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
      showToast('Question updated.');
    },
    [setQuestions, showToast]
  );

  const deleteQuestion = useCallback(
    (id: string) => {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      setAnswers((prev) => prev.filter((a) => a.questionId !== id));
      setBookmarks((prev) => ({
        ...prev,
        questions: prev.questions.filter((item) => item !== id),
      }));
      showToast('Question removed.', 'info');
    },
    [setQuestions, setAnswers, setBookmarks, showToast]
  );

  const toggleLikeQuestion = useCallback(
    (id: string) => {
      const already = likedQuestions.includes(id);
      setLikedQuestions((prev) => (already ? prev.filter((x) => x !== id) : [...prev, id]));
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, likes: Math.max(0, q.likes + (already ? -1 : 1)) } : q))
      );
    },
    [likedQuestions, setLikedQuestions, setQuestions]
  );

  const addQuestionComment = useCallback(
    (questionId: string, authorId: string, content: string) => {
      const comment = {
        id: `qc-${Date.now()}`,
        authorId,
        content,
        createdAt: new Date().toISOString(),
      };
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, comments: [...q.comments, comment] } : q))
      );
      showToast('Comment added.');
    },
    [setQuestions, showToast]
  );

  const addAnswer = useCallback(
    (questionId: string, authorId: string, content: string, code?: string, language?: string) => {
      const created: Answer = {
        id: `a-${Date.now()}`,
        questionId,
        authorId,
        content,
        code: code?.trim() ? code : undefined,
        language,
        createdAt: new Date().toISOString(),
        helpfulVotes: 0,
        comments: [],
      };
      setAnswers((prev) => [...prev, created]);
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId && q.status === 'open' ? { ...q, status: 'answered' } : q))
      );
      const targetQ = questions.find((q) => q.id === questionId);
      if (targetQ) {
        setNotifications((prev) => [
          {
            id: `n-${Date.now()}`,
            type: 'answer',
            title: 'New answer posted',
            message: `A new solution was added to "${targetQ.title}".`,
            createdAt: new Date().toISOString(),
            read: false,
            targetPath: `/questions/${questionId}`,
            actorId: authorId,
          },
          ...prev,
        ]);
      }
      showToast('Answer submitted.');
    },
    [setAnswers, setQuestions, questions, setNotifications, showToast]
  );

  const toggleHelpfulVote = useCallback(
    (answerId: string) => {
      const already = votedAnswers.includes(answerId);
      setVotedAnswers((prev) => (already ? prev.filter((x) => x !== answerId) : [...prev, answerId]));
      setAnswers((prev) =>
        prev.map((a) =>
          a.id === answerId ? { ...a, helpfulVotes: Math.max(0, a.helpfulVotes + (already ? -1 : 1)) } : a
        )
      );
    },
    [votedAnswers, setVotedAnswers, setAnswers]
  );

  const acceptAnswer = useCallback(
    (questionId: string, answerId: string) => {
      setAnswers((prev) =>
        prev.map((a) => (a.questionId === questionId ? { ...a, isAccepted: a.id === answerId } : a))
      );
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, status: 'answered' } : q))
      );
      showToast('Marked as accepted solution.');
    },
    [setAnswers, setQuestions, showToast]
  );

  // Bookmarks
  const toggleBookmark = useCallback(
    (type: keyof BookmarksState, id: string) => {
      const list = bookmarks[type];
      const exists = list.includes(id);
      setBookmarks((prev) => ({
        ...prev,
        [type]: exists ? prev[type].filter((item) => item !== id) : [id, ...prev[type]],
      }));
      showToast(exists ? 'Removed from bookmarks.' : 'Saved to bookmarks.', 'info');
    },
    [bookmarks, setBookmarks, showToast]
  );

  const isBookmarked = useCallback(
    (type: keyof BookmarksState, id: string) => bookmarks[type].includes(id),
    [bookmarks]
  );

  // Discussions
  const addDiscussion = useCallback(
    (authorId: string, title: string, channel: string, content: string, tags: string[]) => {
      const created: Discussion = {
        id: `d-${Date.now()}`,
        title,
        channel,
        authorId,
        content,
        createdAt: new Date().toISOString(),
        tags,
        views: 1,
        likes: 0,
        replies: [],
      };
      setDiscussions((prev) => [created, ...prev]);
      showToast('Discussion started.');
    },
    [setDiscussions, showToast]
  );

  const addDiscussionReply = useCallback(
    (discussionId: string, authorId: string, content: string) => {
      const reply = {
        id: `dr-${Date.now()}`,
        authorId,
        content,
        createdAt: new Date().toISOString(),
        likes: 0,
      };
      setDiscussions((prev) =>
        prev.map((d) => (d.id === discussionId ? { ...d, replies: [...d.replies, reply] } : d))
      );
      showToast('Reply posted.');
    },
    [setDiscussions, showToast]
  );

  const toggleLikeDiscussion = useCallback(
    (discussionId: string) => {
      const already = likedDiscussions.includes(discussionId);
      setLikedDiscussions((prev) =>
        already ? prev.filter((x) => x !== discussionId) : [...prev, discussionId]
      );
      setDiscussions((prev) =>
        prev.map((d) =>
          d.id === discussionId ? { ...d, likes: Math.max(0, d.likes + (already ? -1 : 1)) } : d
        )
      );
    },
    [likedDiscussions, setLikedDiscussions, setDiscussions]
  );

  // Notifications
  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    },
    [setNotifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  }, [setNotifications, showToast]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    showToast('Notifications cleared.', 'info');
  }, [setNotifications, showToast]);

  // Users CRUD
  const addUser = useCallback(
    (data: Omit<UserProfile, 'id'>) => {
      const created: UserProfile = { ...data, id: `u-${Date.now()}` };
      setUsers((prev) => [created, ...prev]);
      showToast(`Added employee ${created.name}.`);
      return created;
    },
    [setUsers, showToast]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<UserProfile>) => {
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id === id) {
            const next = { ...u, ...patch };
            syncCurrentUser(next);
            return next;
          }
          return u;
        })
      );
      showToast('Profile saved.');
    },
    [setUsers, syncCurrentUser, showToast]
  );

  const deleteUser = useCallback(
    (id: string) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('Employee removed.', 'info');
    },
    [setUsers, showToast]
  );

  // Reports
  const addReport = useCallback(
    (data: Omit<ContentReport, 'id' | 'createdAt' | 'status'>) => {
      const created: ContentReport = {
        ...data,
        id: `rp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'pending',
      };
      setReports((prev) => [created, ...prev]);
      showToast('Content reported for review.', 'warning');
    },
    [setReports, showToast]
  );

  const updateReportStatus = useCallback(
    (id: string, status: ContentReport['status'], notes?: string) => {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, notes: notes ?? r.notes } : r))
      );
      showToast(`Report marked as ${status}.`, 'info');
    },
    [setReports, showToast]
  );

  // Categories
  const addCategory = useCallback(
    (cat: Omit<CategoryItem, 'id'>) => {
      setCategories((prev) => [...prev, { ...cat, id: `cat-${Date.now()}` }]);
      showToast(`Category "${cat.name}" created.`);
    },
    [setCategories, showToast]
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<CategoryItem>) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      showToast('Category updated.');
    },
    [setCategories, showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category removed.', 'info');
    },
    [setCategories, showToast]
  );

  const value = useMemo<AppDataContextValue>(
    () => ({
      users,
      snippets,
      questions,
      answers,
      discussions,
      notifications,
      articles,
      reports,
      categories,
      bookmarks,
      likedSnippets,
      likedQuestions,
      votedAnswers,
      likedDiscussions,
      recentSearches,
      theme,
      notificationPrefs,
      toasts,
      getUserById,
      showToast,
      dismissToast,
      setTheme,
      setNotificationPrefs,
      addRecentSearch,
      addSnippet,
      updateSnippet,
      deleteSnippet,
      toggleLikeSnippet,
      addSnippetComment,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      toggleLikeQuestion,
      addQuestionComment,
      addAnswer,
      toggleHelpfulVote,
      acceptAnswer,
      toggleBookmark,
      isBookmarked,
      addDiscussion,
      addDiscussionReply,
      toggleLikeDiscussion,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      addUser,
      updateUser,
      deleteUser,
      addReport,
      updateReportStatus,
      addCategory,
      updateCategory,
      deleteCategory,
    }),
    [
      users,
      snippets,
      questions,
      answers,
      discussions,
      notifications,
      articles,
      reports,
      categories,
      bookmarks,
      likedSnippets,
      likedQuestions,
      votedAnswers,
      likedDiscussions,
      recentSearches,
      theme,
      notificationPrefs,
      toasts,
      getUserById,
      showToast,
      dismissToast,
      setTheme,
      setNotificationPrefs,
      addRecentSearch,
      addSnippet,
      updateSnippet,
      deleteSnippet,
      toggleLikeSnippet,
      addSnippetComment,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      toggleLikeQuestion,
      addQuestionComment,
      addAnswer,
      toggleHelpfulVote,
      acceptAnswer,
      toggleBookmark,
      isBookmarked,
      addDiscussion,
      addDiscussionReply,
      toggleLikeDiscussion,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      addUser,
      updateUser,
      deleteUser,
      addReport,
      updateReportStatus,
      addCategory,
      updateCategory,
      deleteCategory,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
