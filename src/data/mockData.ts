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
} from '../types';

export const LOGIN_BACKDROP_IMAGE =
  '/src/assets/images/login_navy_abstract_1798096710316.jpg';

export const DATA_SCHEMA_VERSION = '2026-12-27-v2';

export const DEMO_CREDENTIALS = {
  ADMIN: {
    name: 'Kirubhashree S',
    email: 'admin@codeconnect.com',
    password: 'Admin@123',
    role: 'ADMIN' as const,
    roleTitle: 'Administrator',
  },
  TEAM_LEADER: {
    name: 'Saajid V',
    email: 'leader@codeconnect.com',
    password: 'Leader@123',
    role: 'TEAM_LEADER' as const,
    roleTitle: 'Team Leader',
  },
  DEVELOPER: {
    name: 'Kavitha S',
    email: 'developer@codeconnect.com',
    password: 'Developer@123',
    role: 'DEVELOPER' as const,
    roleTitle: 'Developer',
  },
};

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'u-1',
    employeeId: 'CC-1042',
    name: 'Kavitha S',
    email: 'developer@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Core Platform',
    team: 'Frontend Architecture',
    designation: 'Senior Software Engineer',
    avatarTint: 'bg-blue-600 text-white',
    skills: ['TypeScript', 'React', 'Node.js', 'GraphQL', 'PostgreSQL', 'Tailwind CSS'],
    joinedDate: '2023-03-14',
    status: 'active',
    bio: 'Focused on resilient UI architecture, design systems, and predictable client state across internal developer tooling.',
    location: 'Bengaluru, IN',
  },
  {
    id: 'u-2',
    employeeId: 'CC-1008',
    name: 'Saajid V',
    email: 'leader@codeconnect.com',
    role: 'TEAM_LEADER',
    department: 'Core Platform',
    team: 'Frontend Architecture',
    designation: 'Engineering Team Lead',
    avatarTint: 'bg-violet-600 text-white',
    skills: ['System Design', 'TypeScript', 'Go', 'Kubernetes', 'CI/CD', 'Observability'],
    joinedDate: '2021-07-05',
    status: 'active',
    bio: 'Leading the Frontend Architecture and Developer Experience squads. Advocates for practical documentation and fast review loops.',
    location: 'Chennai, IN',
  },
  {
    id: 'u-3',
    employeeId: 'CC-1002',
    name: 'Kirubhashree S',
    email: 'admin@codeconnect.com',
    role: 'ADMIN',
    department: 'Engineering Enablement',
    team: 'Platform Governance',
    designation: 'Principal Systems Administrator',
    avatarTint: 'bg-[#111827] text-white',
    skills: ['Security', 'IAM', 'Terraform', 'Linux', 'Python', 'Compliance'],
    joinedDate: '2020-11-18',
    status: 'active',
    bio: 'Oversees internal developer portal governance, access management, taxonomy standards, and platform reliability.',
    location: 'Chennai, IN',
  },
  {
    id: 'u-4',
    employeeId: 'CC-1055',
    name: 'David Chen',
    email: 'd.chen@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Data Engineering',
    team: 'Analytics Pipeline',
    designation: 'Staff Backend Engineer',
    avatarTint: 'bg-sky-600/15 text-sky-700 dark:text-sky-300',
    skills: ['Go', 'SQL', 'PostgreSQL', 'Kafka', 'Redis'],
    joinedDate: '2022-01-24',
    status: 'active',
    bio: 'Builds low-latency event ingestion pipelines and tunes high-throughput relational queries.',
    location: 'Toronto, CA',
  },
  {
    id: 'u-5',
    employeeId: 'CC-1061',
    name: 'Amara Okafor',
    email: 'a.okafor@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Cloud Infrastructure',
    team: 'Reliability Engineering',
    designation: 'Senior SRE',
    avatarTint: 'bg-purple-600/15 text-purple-700 dark:text-purple-300',
    skills: ['Kubernetes', 'Docker', 'Terraform', 'Bash', 'Prometheus'],
    joinedDate: '2022-06-12',
    status: 'active',
    bio: 'Automates cluster upgrades, chaos drills, and zero-downtime deployment patterns.',
    location: 'London, UK',
  },
  {
    id: 'u-6',
    employeeId: 'CC-1074',
    name: 'Kenji Takahashi',
    email: 'k.takahashi@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Payments',
    team: 'Ledger Services',
    designation: 'Backend Engineer',
    avatarTint: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
    skills: ['Java', 'Spring Boot', 'Kafka', 'SQL', 'gRPC'],
    joinedDate: '2023-08-01',
    status: 'active',
    bio: 'Works on idempotent settlement workflows and strict transactional consistency guarantees.',
    location: 'Tokyo, JP',
  },
  {
    id: 'u-7',
    employeeId: 'CC-1089',
    name: 'Sofia Morales',
    email: 's.morales@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Core Platform',
    team: 'Frontend Architecture',
    designation: 'UI Systems Engineer',
    avatarTint: 'bg-fuchsia-600/15 text-fuchsia-700 dark:text-fuchsia-300',
    skills: ['React', 'CSS', 'Accessibility', 'TypeScript', 'Storybook'],
    joinedDate: '2024-01-08',
    status: 'active',
    bio: 'Maintains WCAG AA component primitives, keyboard navigation patterns, and responsive layout grids.',
    location: 'Madrid, ES',
  },
  {
    id: 'u-8',
    employeeId: 'CC-1093',
    name: 'Liam Gallagher',
    email: 'l.gallagher@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Machine Learning',
    team: 'Applied Search',
    designation: 'Senior Python Engineer',
    avatarTint: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    skills: ['Python', 'FastAPI', 'PyTorch', 'PostgreSQL', 'Docker'],
    joinedDate: '2022-10-17',
    status: 'active',
    bio: 'Designs semantic ranking endpoints and offline evaluation harnesses for internal code search.',
    location: 'Dublin, IE',
  },
  {
    id: 'u-9',
    employeeId: 'CC-1102',
    name: 'Nadia Haddad',
    email: 'n.haddad@codeconnect.com',
    role: 'TEAM_LEADER',
    department: 'Cloud Infrastructure',
    team: 'Reliability Engineering',
    designation: 'Infrastructure Team Lead',
    avatarTint: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    skills: ['Rust', 'Kubernetes', 'AWS', 'Go', 'Security'],
    joinedDate: '2021-04-20',
    status: 'active',
    bio: 'Directs platform uptime, multi-region failover architecture, and cloud spend optimization.',
    location: 'Zurich, CH',
  },
  {
    id: 'u-10',
    employeeId: 'CC-1115',
    name: 'Rohan Deshmukh',
    email: 'r.deshmukh@codeconnect.com',
    role: 'DEVELOPER',
    department: 'Core Platform',
    team: 'Frontend Architecture',
    designation: 'Software Engineer',
    avatarTint: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
    skills: ['JavaScript', 'React', 'Jest', 'Playwright', 'CSS'],
    joinedDate: '2024-04-02',
    status: 'inactive',
    bio: 'Currently on sabbatical leave. Contributed end-to-end test fixtures and CI sharding helpers.',
    location: 'Pune, IN',
  },
];

export const INITIAL_SNIPPETS: CodeSnippet[] = [
  {
    id: 'sn-1',
    title: 'Abort-safe fetch with exponential backoff retry',
    language: 'TypeScript',
    category: 'Networking',
    authorId: 'u-1',
    createdAt: '2026-12-21T09:15:00Z',
    updatedAt: '2026-12-22T14:30:00Z',
    description:
      'Production-ready wrapper around the Fetch API that retries transient 5xx and network failures with full jitter while honoring AbortSignal cancellation.',
    explanation:
      'Transient gateway errors should never trigger retry storms. This helper separates non-retryable 4xx responses from 429/5xx responses, applies exponential backoff with jitter, and aborts immediately when the caller cancels the request.',
    code: `interface RetryOptions {
  retries?: number;
  baseDelayMs?: number;
  signal?: AbortSignal;
}

export async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  options: RetryOptions = {}
): Promise<Response> {
  const { retries = 3, baseDelayMs = 250, signal } = options;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, { ...init, signal });

      if (response.ok || (response.status < 500 && response.status !== 429)) {
        return response;
      }

      if (attempt === retries) return response;
    } catch (error) {
      if (signal?.aborted || attempt === retries) {
        throw error;
      }
    }

    const jitter = Math.random() * 0.3 + 0.85;
    const delay = baseDelayMs * Math.pow(2, attempt) * jitter;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  throw new Error('Retry loop exhausted unexpectedly');
}`,
    inputOutputExample: {
      input: 'fetchWithRetry("/api/v2/catalog", { method: "GET" }, { retries: 3 })',
      output: 'Promise<Response> — resolves on 200 OK after retrying a transient 503 with ~260ms jittered delay.',
    },
    tags: ['fetch', 'retry', 'resilience', 'async'],
    views: 1284,
    likes: 94,
    status: 'published',
    comments: [
      {
        id: 'c-1',
        authorId: 'u-2',
        content: 'We dropped this into the dashboard gateway client and cut flaky timeout tickets by roughly 40%.',
        createdAt: '2026-12-21T16:12:00Z',
      },
      {
        id: 'c-2',
        authorId: 'u-7',
        content: 'Consider honoring the Retry-After header when status === 429.',
        createdAt: '2026-12-22T08:40:00Z',
      },
    ],
  },
  {
    id: 'sn-2',
    title: 'PostgreSQL rolling 7-day active user retention query',
    language: 'SQL',
    category: 'Database',
    authorId: 'u-4',
    createdAt: '2026-12-19T11:20:00Z',
    updatedAt: '2026-12-20T09:00:00Z',
    description:
      'Computes rolling 7-day unique active users and week-over-week delta using window functions and a single indexed scan over event_logs.',
    explanation:
      'Instead of issuing correlated subqueries per day, this CTE first aggregates distinct daily actors and joins against a continuous generate_series calendar so zero-traffic days never disappear from charts.',
    code: `WITH calendar AS (
  SELECT generate_series(
    CURRENT_DATE - INTERVAL '29 days',
    CURRENT_DATE,
    INTERVAL '1 day'
  )::date AS metric_date
),
daily_users AS (
  SELECT
    DATE(occurred_at) AS activity_date,
    user_id
  FROM event_logs
  WHERE occurred_at >= CURRENT_DATE - INTERVAL '36 days'
  GROUP BY 1, 2
)
SELECT
  c.metric_date,
  COUNT(DISTINCT d.user_id) AS wau_7d,
  COUNT(DISTINCT d.user_id)
    FILTER (WHERE d.activity_date = c.metric_date) AS dau
FROM calendar c
LEFT JOIN daily_users d
  ON d.activity_date BETWEEN c.metric_date - 6 AND c.metric_date
GROUP BY c.metric_date
ORDER BY c.metric_date ASC;`,
    inputOutputExample: {
      input: 'event_logs table containing 1.4M rows over 60 days',
      output: '30 rows: (2026-12-21, wau_7d: 4820, dau: 1294)',
    },
    tags: ['postgresql', 'analytics', 'window-functions'],
    views: 942,
    likes: 76,
    status: 'published',
    comments: [
      {
        id: 'c-3',
        authorId: 'u-8',
        content: 'Adding the composite index on (occurred_at, user_id) kept execution under 180ms.',
        createdAt: '2026-12-20T10:15:00Z',
      },
    ],
  },
  {
    id: 'sn-3',
    title: 'Thread-safe LRU cache with TTL expiration in Go',
    language: 'Go',
    category: 'Performance',
    authorId: 'u-4',
    createdAt: '2026-12-18T15:05:00Z',
    updatedAt: '2026-12-18T15:05:00Z',
    description:
      'Lightweight generic in-memory cache with O(1) lookup, bounded capacity eviction, and per-entry expiration timestamps.',
    explanation:
      'Useful for caching hot configuration payloads inside microservices where pulling in an external Redis round-trip adds unnecessary tail latency.',
    code: `package cache

import (
	"container/list"
	"sync"
	"time"
)

type entry[V any] struct {
	key       string
	value     V
	expiresAt time.Time
}

type TTLCache[V any] struct {
	mu       sync.Mutex
	capacity int
	ttl      time.Duration
	items    map[string]*list.Element
	order    *list.List
}

func New[V any](capacity int, ttl time.Duration) *TTLCache[V] {
	return &TTLCache[V]{
		capacity: capacity,
		ttl:      ttl,
		items:    make(map[string]*list.Element, capacity),
		order:    list.New(),
	}
}

func (c *TTLCache[V]) Get(key string) (V, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()

	var zero V
	el, ok := c.items[key]
	if !ok {
		return zero, false
	}
	e := el.Value.(*entry[V])
	if time.Now().After(e.expiresAt) {
		c.order.Remove(el)
		delete(c.items, key)
		return zero, false
	}
	c.order.MoveToFront(el)
	return e.value, true
}`,
    inputOutputExample: {
      input: 'c := cache.New[string](500, 30*time.Second); val, ok := c.Get("tenant:42")',
      output: 'Returns ("eu-west-1", true) within TTL or ("", false) after expiration.',
    },
    tags: ['go', 'caching', 'concurrency', 'generics'],
    views: 815,
    likes: 68,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-4',
    title: 'useDebouncedValue hook for reactive React search inputs',
    language: 'TypeScript',
    category: 'Frontend',
    authorId: 'u-7',
    createdAt: '2026-12-17T08:45:00Z',
    updatedAt: '2026-12-17T12:10:00Z',
    description:
      'Clean React hook that delays propagating rapidly changing state values until the user pauses typing for a specified interval.',
    explanation:
      'Prevents excessive filter recomputations or downstream requests while keeping the controlled input completely responsive on every keystroke.',
    code: `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}`,
    inputOutputExample: {
      input: 'const query = useDebouncedValue(rawInput, 250);',
      output: 'Updates once 250ms after the last keystroke instead of on every character.',
    },
    tags: ['react', 'hooks', 'search', 'ux'],
    views: 1520,
    likes: 121,
    status: 'published',
    comments: [
      {
        id: 'c-4',
        authorId: 'u-1',
        content: 'Used this across our Explore and Snippet directory filters. Super clean.',
        createdAt: '2026-12-18T09:10:00Z',
      },
    ],
  },
  {
    id: 'sn-5',
    title: 'Structured JSON logger middleware for FastAPI',
    language: 'Python',
    category: 'Observability',
    authorId: 'u-8',
    createdAt: '2026-12-16T13:30:00Z',
    updatedAt: '2026-12-16T13:30:00Z',
    description:
      'Logs method, path, response status, latency in ms, and correlation request ID as single-line JSON compatible with our log aggregator.',
    explanation:
      'Propagating X-Request-Id across service boundaries cuts incident triage time sharply when tracing downstream errors.',
    code: `import json
import logging
import time
import uuid
from fastapi import Request

logger = logging.getLogger("api.access")

async def access_log_middleware(request: Request, call_next):
    request_id = request.headers.get("x-request-id", str(uuid.uuid4()))
    start = time.perf_counter()

    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["x-request-id"] = request_id

    payload = {
        "request_id": request_id,
        "method": request.method,
        "path": request.url.path,
        "status": response.status_code,
        "duration_ms": duration_ms,
    }
    logger.info(json.dumps(payload))
    return response`,
    inputOutputExample: {
      input: 'GET /v1/search?q=kubernetes',
      output: '{"request_id":"...","method":"GET","path":"/v1/search","status":200,"duration_ms":14.32}',
    },
    tags: ['python', 'fastapi', 'logging', 'observability'],
    views: 684,
    likes: 54,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-6',
    title: 'Idempotent payment command handler with optimistic locking',
    language: 'Java',
    category: 'Backend',
    authorId: 'u-6',
    createdAt: '2026-12-15T10:00:00Z',
    updatedAt: '2026-12-15T16:40:00Z',
    description:
      'Guards ledger mutations against duplicate webhook deliveries using an idempotency key table and short transactional retry window.',
    explanation:
      'Retries from payment gateways can arrive seconds apart or simultaneously. Persisting the idempotency record inside the same database transaction guarantees at-most-once settlement.',
    code: `public SettlementResult settle(SettleCommand command) {
    Optional<SettlementRecord> existing =
        settlementRepository.findByIdempotencyKey(command.idempotencyKey());

    if (existing.isPresent()) {
        return SettlementResult.duplicate(existing.get());
    }

    LedgerAccount account = accountRepository
        .findByIdForUpdate(command.accountId())
        .orElseThrow(() -> new AccountNotFoundException(command.accountId()));

    account.applyDebit(command.amount());

    SettlementRecord saved = settlementRepository.save(
        SettlementRecord.completed(command.idempotencyKey(), account.getId(), command.amount())
    );
    return SettlementResult.created(saved);
}`,
    inputOutputExample: {
      input: 'Two identical requests with idempotencyKey="pay_88421a"',
      output: 'First returns CREATED; second returns DUPLICATE without double-debiting.',
    },
    tags: ['java', 'payments', 'idempotency', 'transactions'],
    views: 742,
    likes: 61,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-7',
    title: 'Multi-stage distroless Dockerfile for Node.js services',
    language: 'Dockerfile',
    category: 'DevOps',
    authorId: 'u-5',
    createdAt: '2026-12-14T14:22:00Z',
    updatedAt: '2026-12-14T14:22:00Z',
    description:
      'Produces minimal production images under 140MB with non-root runtime user and strict layer caching for npm dependencies.',
    explanation:
      'Separating dependency installation from application compilation cuts CI build times while distroless removes shells and package managers from the final attack surface.',
    code: `# Stage 1: Install dependencies
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Stage 2: Build bundle
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 3: Minimal runtime image
FROM gcr.io/distroless/nodejs22-debian12:nonroot
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json ./
ENV NODE_ENV=production
EXPOSE 3000
CMD ["dist/server.js"]`,
    tags: ['docker', 'security', 'nodejs', 'containers'],
    views: 1104,
    likes: 88,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-8',
    title: 'Zero-downtime Kubernetes rolling check script',
    language: 'Bash',
    category: 'DevOps',
    authorId: 'u-5',
    createdAt: '2026-12-13T07:50:00Z',
    updatedAt: '2026-12-13T07:50:00Z',
    description:
      'Verifies rollout completion, pod readiness, and recent crashloop events before allowing a CI release job to promote traffic.',
    explanation:
      'Runs in CI immediately after helm upgrade so broken readiness probes fail fast instead of stalling silently for 10 minutes.',
    code: `#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="\${1:?Namespace required}"
DEPLOYMENT="\${2:?Deployment name required}"
TIMEOUT="\${3:-180s}"

echo "Waiting for \${DEPLOYMENT} in \${NAMESPACE}..."
if ! kubectl rollout status "deployment/\${DEPLOYMENT}" -n "\${NAMESPACE}" --timeout="\${TIMEOUT}"; then
  echo "Rollout failed. Recent warning events:"
  kubectl get events -n "\${NAMESPACE}" --field-selector type=Warning --sort-by='.lastTimestamp' | tail -n 15
  exit 1
fi

echo "Rollout completed cleanly."`,
    tags: ['bash', 'kubernetes', 'ci-cd', 'sre'],
    views: 498,
    likes: 41,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-9',
    title: 'Accessible focus-trap helper for modal dialogs',
    language: 'TypeScript',
    category: 'Frontend',
    authorId: 'u-7',
    createdAt: '2026-12-12T17:15:00Z',
    updatedAt: '2026-12-12T17:15:00Z',
    description:
      'Loops Tab and Shift+Tab keyboard focus within an active dialog container and restores focus to the trigger element on unmount.',
    explanation:
      'Meets WCAG 2.1 AA focus management expectations without adding a heavy third-party accessibility dependency.',
    code: `export function trapFocus(container: HTMLElement): () => void {
  const selector =
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
  const previousActive = document.activeElement as HTMLElement | null;

  const focusables = () =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));

  const first = focusables()[0];
  first?.focus();

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    const list = focusables();
    if (!list.length) return;

    const firstEl = list[0];
    const lastEl = list[list.length - 1];

    if (event.shiftKey && document.activeElement === firstEl) {
      event.preventDefault();
      lastEl.focus();
    } else if (!event.shiftKey && document.activeElement === lastEl) {
      event.preventDefault();
      firstEl.focus();
    }
  };

  container.addEventListener('keydown', onKeyDown);
  return () => {
    container.removeEventListener('keydown', onKeyDown);
    previousActive?.focus();
  };
}`,
    tags: ['accessibility', 'wcag', 'keyboard', 'modals'],
    views: 562,
    likes: 49,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-10',
    title: 'Rust sliding-window rate limiter using VecDeque',
    language: 'Rust',
    category: 'Security',
    authorId: 'u-9',
    createdAt: '2026-12-11T11:30:00Z',
    updatedAt: '2026-12-11T11:30:00Z',
    description:
      'Accurate sliding-window limiter with bounded memory per tenant for internal edge proxy middleware.',
    explanation:
      'Unlike fixed-window counters that permit 2x bursts across minute boundaries, tracking monotonic timestamps prevents burst edge spikes.',
    code: `use std::collections::VecDeque;
use std::time::{Duration, Instant};

pub struct SlidingWindowLimiter {
    max_requests: usize,
    window: Duration,
    timestamps: VecDeque<Instant>,
}

impl SlidingWindowLimiter {
    pub fn new(max_requests: usize, window: Duration) -> Self {
        Self {
            max_requests,
            window,
            timestamps: VecDeque::with_capacity(max_requests),
        }
    }

    pub fn allow(&mut self) -> bool {
        let now = Instant::now();
        while let Some(&front) = self.timestamps.front() {
            if now.duration_since(front) > self.window {
                self.timestamps.pop_front();
            } else {
                break;
            }
        }
        if self.timestamps.len() < self.max_requests {
            self.timestamps.push_back(now);
            true
        } else {
            false
        }
    }
}`,
    tags: ['rust', 'rate-limiting', 'security', 'proxy'],
    views: 612,
    likes: 57,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-11',
    title: 'CSV export helper with formula-injection neutralization',
    language: 'JavaScript',
    category: 'Security',
    authorId: 'u-1',
    createdAt: '2026-12-10T10:12:00Z',
    updatedAt: '2026-12-10T10:12:00Z',
    description:
      'Safely escapes cells starting with =, +, -, or @ before triggering browser CSV downloads so spreadsheets never execute untrusted formulas.',
    explanation:
      'Internal admin exports often include user-supplied strings. Prefixing risky characters with a single quote neutralizes spreadsheet injection attacks.',
    code: `export function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
  return '"' + neutralized.replaceAll('"', '""') + '"';
}

export function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((row) => headers.map((key) => sanitizeCsvCell(row[key])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}`,
    tags: ['javascript', 'csv', 'security', 'exports'],
    views: 438,
    likes: 35,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-12',
    title: 'Batch chunk processor with concurrency cap in Python',
    language: 'Python',
    category: 'Performance',
    authorId: 'u-8',
    createdAt: '2026-12-09T16:40:00Z',
    updatedAt: '2026-12-09T16:40:00Z',
    description:
      'Runs async coroutines over thousands of items with an asyncio.Semaphore cap to avoid overwhelming internal APIs.',
    explanation:
      'Unbounded asyncio.gather calls frequently exhaust connection pools. Capping active tasks preserves steady throughput.',
    code: `import asyncio
from typing import Awaitable, Callable, Iterable, TypeVar

T = TypeVar("T")
R = TypeVar("R")

async def map_with_concurrency(
    items: Iterable[T],
    worker: Callable[[T], Awaitable[R]],
    limit: int = 10,
) -> list[R]:
    semaphore = asyncio.Semaphore(limit)

    async def run(item: T) -> R:
        async with semaphore:
            return await worker(item)

    return await asyncio.gather(*(run(item) for item in items))`,
    tags: ['python', 'asyncio', 'concurrency'],
    views: 724,
    likes: 63,
    status: 'published',
    comments: [],
  },
  {
    id: 'sn-13',
    title: 'Legacy token decoder draft (flagged for review)',
    language: 'JavaScript',
    category: 'Security',
    authorId: 'u-10',
    createdAt: '2026-12-04T09:10:00Z',
    updatedAt: '2026-12-04T09:10:00Z',
    description:
      'Quick payload base64 decoder shared during migration. Flagged because developers may mistake decode for signature verification.',
    explanation:
      'Never rely on client-side base64 decoding for authorization decisions. Use the central OAuth verification middleware instead.',
    code: `export function decodePayloadUnsafe(token) {
  const [, payload] = token.split('.');
  return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
}`,
    tags: ['jwt', 'security', 'deprecated'],
    views: 210,
    likes: 4,
    status: 'flagged',
    comments: [],
  },
];

export const INITIAL_QUESTIONS: TechnicalQuestion[] = [
  {
    id: 'q-1',
    title: 'Why does Tailwind v4 ignore manual .dark class toggles on document.documentElement?',
    description:
      'After upgrading our internal component library to Tailwind CSS v4, toggling the dark class on the html element no longer switches surface or text utilities. System preference mode still works, so only manual user overrides are broken.',
    technology: 'CSS',
    errorMessage: 'No console error — dark:* utilities remain locked to @media (prefers-color-scheme: dark).',
    codeExample: `@import "tailwindcss";\n\n/* Expected manual toggle to match <html class="dark"> */`,
    codeLanguage: 'CSS',
    authorId: 'u-1',
    createdAt: '2026-12-22T10:15:00Z',
    tags: ['tailwind-v4', 'css', 'theming'],
    views: 428,
    likes: 34,
    status: 'answered',
    comments: [
      {
        id: 'qc-1',
        authorId: 'u-7',
        content: 'Ran into this exact issue during the Portal v3 migration last sprint.',
        createdAt: '2026-12-22T11:02:00Z',
      },
    ],
  },
  {
    id: 'q-2',
    title: 'Handling HikariCP connection pool exhaustion during batch ledger sync',
    description:
      'Every Friday at 02:00 UTC our ledger reconciliation job causes API pods to stall for 18 seconds waiting for database connections. The pool size is 25 per pod across 6 replicas.',
    technology: 'Java',
    errorMessage: 'SQLTransientConnectionException: HikariPool-1 - Connection is not available, request timed out after 30000ms.',
    codeExample: `@Transactional\npublic void reconcileBatch(List<Entry> entries) {\n  for (Entry e : entries) {\n    gatewayClient.verifyRemote(e);\n    repo.save(e);\n  }\n}`,
    codeLanguage: 'Java',
    authorId: 'u-6',
    createdAt: '2026-12-21T14:40:00Z',
    tags: ['java', 'hikaricp', 'postgresql', 'transactions'],
    views: 612,
    likes: 47,
    status: 'answered',
    comments: [],
  },
  {
    id: 'q-3',
    title: 'Preventing stale closures inside React 19 setInterval analytics polling',
    description:
      'We have a dashboard widget that polls every 10 seconds with the currently selected date range. Even after switching from 7d to 30d, the interval continues fetching the initial 7d parameter.',
    technology: 'TypeScript',
    authorId: 'u-7',
    createdAt: '2026-12-20T09:30:00Z',
    tags: ['react', 'hooks', 'closures', 'typescript'],
    views: 356,
    likes: 28,
    status: 'answered',
    comments: [],
  },
  {
    id: 'q-4',
    title: 'Best strategy for zero-downtime PostgreSQL column rename with active workers?',
    description:
      'We need to rename customer_tier to plan_tier on a 45M row table without taking write downtime or causing rolling pod deployment failures while old and new binaries overlap.',
    technology: 'SQL',
    authorId: 'u-4',
    createdAt: '2026-12-19T16:05:00Z',
    tags: ['postgresql', 'migrations', 'zero-downtime'],
    views: 504,
    likes: 42,
    status: 'answered',
    comments: [],
  },
  {
    id: 'q-5',
    title: 'Kubernetes HPA oscillating rapidly on spiky Go worker CPU metrics',
    description:
      'Our ingestion workers scale from 4 to 22 pods on brief Kafka bursts and immediately scale back down 2 minutes later, triggering unnecessary cold starts.',
    technology: 'Kubernetes',
    authorId: 'u-5',
    createdAt: '2026-12-18T12:20:00Z',
    tags: ['kubernetes', 'hpa', 'autoscaling', 'kafka'],
    views: 389,
    likes: 25,
    status: 'answered',
    comments: [],
  },
  {
    id: 'q-6',
    title: 'Why does asyncio.create_task silently swallow exceptions until garbage collection?',
    description:
      'Background indexing jobs inside our FastAPI service stop updating documents with no traceback in stdout until pod shutdown prints "Task exception was never retrieved".',
    technology: 'Python',
    errorMessage: 'ERROR:asyncio:Task exception was never retrieved',
    authorId: 'u-8',
    createdAt: '2026-12-17T10:12:00Z',
    tags: ['python', 'asyncio', 'debugging'],
    views: 294,
    likes: 19,
    status: 'answered',
    comments: [],
  },
  {
    id: 'q-7',
    title: 'Configuring Vite optimizeDeps when workspace libraries share React 19',
    description:
      'After adding a new internal charting dependency in dev mode with HMR disabled, React occasionally throws an invalid hook call error when navigating to a lazy route.',
    technology: 'JavaScript',
    errorMessage: 'TypeError: Cannot read properties of null (reading "useState")',
    authorId: 'u-1',
    createdAt: '2026-12-16T11:45:00Z',
    tags: ['vite', 'react-19', 'bundling'],
    views: 271,
    likes: 22,
    status: 'answered',
    comments: [],
  },
  {
    id: 'q-8',
    title: 'Recommended Go context timeout propagation across chained gRPC hops?',
    description:
      'Should downstream services subtract a fixed buffer (e.g. 50ms) from the incoming context deadline so callers can return structured fallback responses before the upstream SLA expires?',
    technology: 'Go',
    authorId: 'u-2',
    createdAt: '2026-12-23T08:15:00Z',
    tags: ['go', 'grpc', 'reliability', 'timeouts'],
    views: 118,
    likes: 11,
    status: 'open',
    comments: [],
  },
  {
    id: 'q-9',
    title: 'Is it safe to expose Prometheus /metrics inside an internal VPC service mesh without mTLS?',
    description:
      'One legacy monitoring collector cannot yet present client certificates. Are there approved network policy exceptions or should we deploy a sidecar proxy?',
    technology: 'Kubernetes',
    authorId: 'u-9',
    createdAt: '2026-12-22T18:00:00Z',
    tags: ['security', 'prometheus', 'mtls', 'vpc'],
    views: 94,
    likes: 8,
    status: 'open',
    comments: [],
  },
  {
    id: 'q-10',
    title: 'Comparing Playwright visual snapshots reliably across Linux CI and macOS laptops',
    description:
      'Sub-pixel font rasterization differs between local macOS runs and our Ubuntu CI containers, causing noisy 0.4% pixel diffs on PR checks.',
    technology: 'TypeScript',
    authorId: 'u-10',
    createdAt: '2026-12-15T13:10:00Z',
    tags: ['playwright', 'testing', 'ci-cd'],
    views: 245,
    likes: 17,
    status: 'open',
    comments: [],
  },
];

export const INITIAL_ANSWERS: Answer[] = [
  {
    id: 'a-1',
    questionId: 'q-1',
    authorId: 'u-7',
    content:
      'Tailwind v4 defaults `dark:` to `@media (prefers-color-scheme: dark)`. Add `@custom-variant dark` immediately beneath `@import "tailwindcss";` in your global CSS so class-based toggles on `<html>` work everywhere.',
    code: `@import "tailwindcss";\n@custom-variant dark (&:where(.dark, .dark *));`,
    language: 'CSS',
    createdAt: '2026-12-22T10:42:00Z',
    helpfulVotes: 29,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-2',
    questionId: 'q-1',
    authorId: 'u-2',
    content:
      'Also make sure you avoid global `!important` override stylesheets; pair every surface and text utility with an explicit `dark:*` counterpart to prevent contrast regressions inside primary buttons.',
    createdAt: '2026-12-22T11:30:00Z',
    helpfulVotes: 12,
    comments: [],
  },
  {
    id: 'a-3',
    questionId: 'q-2',
    authorId: 'u-4',
    content:
      'Never perform remote HTTP calls inside an open `@Transactional` block. Each call holds a pooled JDBC connection idle for the full network RTT. Fetch external verification results first, then open a short write transaction only for the batch `saveAll`.',
    code: `Map<String, VerifyResult> results = verifyAllConcurrently(entries);\ntransactionTemplate.executeWithoutResult(status -> {\n  repo.saveAll(applyResults(entries, results));\n});`,
    language: 'Java',
    createdAt: '2026-12-21T15:10:00Z',
    helpfulVotes: 38,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-4',
    questionId: 'q-2',
    authorId: 'u-9',
    content:
      'Setting `hikari.leak-detection-threshold: 5000` in staging also surfaces any other code path holding connections longer than 5 seconds.',
    createdAt: '2026-12-21T16:40:00Z',
    helpfulVotes: 15,
    comments: [],
  },
  {
    id: 'a-5',
    questionId: 'q-3',
    authorId: 'u-1',
    content:
      'Include `dateRange` in the `useEffect` dependency array and tear down the previous interval on cleanup, or keep the latest callback in a ref if you want steady cadence without resetting the timer.',
    code: `useEffect(() => {\n  const id = window.setInterval(() => fetchMetrics(dateRange), 10_000);\n  return () => window.clearInterval(id);\n}, [dateRange]);`,
    language: 'TypeScript',
    createdAt: '2026-12-20T10:05:00Z',
    helpfulVotes: 24,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-6',
    questionId: 'q-3',
    authorId: 'u-2',
    content:
      'Consider pausing polling when `document.hidden` is true using the Page Visibility API to reduce idle API load.',
    createdAt: '2026-12-20T11:20:00Z',
    helpfulVotes: 9,
    comments: [],
  },
  {
    id: 'a-7',
    questionId: 'q-4',
    authorId: 'u-5',
    content:
      'Use the expand-and-contract pattern: (1) add nullable `plan_tier`, (2) add a dual-write trigger or application dual-write, (3) backfill in small batches of 10k rows, (4) switch reads, (5) drop `customer_tier` in a later release.',
    createdAt: '2026-12-19T16:45:00Z',
    helpfulVotes: 31,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-8',
    questionId: 'q-4',
    authorId: 'u-6',
    content:
      'Always wrap DDL statements in `SET lock_timeout = "2s";` so a blocked ALTER never queues behind a long analytics read and halts production writes.',
    createdAt: '2026-12-19T17:12:00Z',
    helpfulVotes: 19,
    comments: [],
  },
  {
    id: 'a-9',
    questionId: 'q-5',
    authorId: 'u-9',
    content:
      'Configure `behavior.scaleDown.stabilizationWindowSeconds: 300` and limit scale-down rate to 20% per minute. That absorbs short Kafka bursts without thrashing pods.',
    createdAt: '2026-12-18T13:05:00Z',
    helpfulVotes: 21,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-10',
    questionId: 'q-5',
    authorId: 'u-4',
    content:
      'Even better long-term: switch HPA from raw CPU to KEDA scaling on Kafka consumer group lag so pod count mirrors real backlog depth.',
    createdAt: '2026-12-18T14:30:00Z',
    helpfulVotes: 16,
    comments: [],
  },
  {
    id: 'a-11',
    questionId: 'q-6',
    authorId: 'u-3',
    content:
      'Keep a strong reference to fire-and-forget tasks in a set and attach a `done_callback` that logs any raised exception immediately.',
    code: `def _handle_result(task: asyncio.Task):\n    if not task.cancelled() and task.exception():\n        logger.exception("Background task failed", exc_info=task.exception())\n\ntask = asyncio.create_task(reindex())\ntask.add_done_callback(_handle_result)`,
    language: 'Python',
    createdAt: '2026-12-17T10:55:00Z',
    helpfulVotes: 18,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-12',
    questionId: 'q-6',
    authorId: 'u-4',
    content:
      'On Python 3.11+, `asyncio.TaskGroup` automatically coordinates cancellation and surfaces failures via `ExceptionGroup`.',
    createdAt: '2026-12-17T12:15:00Z',
    helpfulVotes: 11,
    comments: [],
  },
  {
    id: 'a-13',
    questionId: 'q-7',
    authorId: 'u-7',
    content:
      'Add `react`, `react-dom`, `react-dom/client`, and the icon/router libraries to `optimizeDeps.include` AND set `resolve.dedupe: ["react", "react-dom"]` in `vite.config.ts`.',
    createdAt: '2026-12-16T12:20:00Z',
    helpfulVotes: 20,
    isAccepted: true,
    comments: [],
  },
  {
    id: 'a-14',
    questionId: 'q-7',
    authorId: 'u-2',
    content:
      'Clearing `node_modules/.vite` once after updating `optimizeDeps` ensures no stale chunk hash stays cached in dev.',
    createdAt: '2026-12-16T13:02:00Z',
    helpfulVotes: 8,
    comments: [],
  },
  {
    id: 'a-15',
    questionId: 'q-8',
    authorId: 'u-4',
    content:
      'Yes, shaving a 50–75ms deadline margin at each gateway hop gives the upstream caller enough time to serialize a cached or partial fallback instead of surfacing a hard `DEADLINE_EXCEEDED`.',
    createdAt: '2026-12-23T09:10:00Z',
    helpfulVotes: 9,
    comments: [],
  },
];

export const INITIAL_DISCUSSIONS: Discussion[] = [
  {
    id: 'd-1',
    title: 'Standardizing error response envelopes across internal REST APIs',
    channel: 'Architecture',
    authorId: 'u-2',
    content:
      'We currently have three slightly different JSON error shapes between Core Platform, Payments, and Data APIs. I propose adopting RFC 9457 Problem Details starting Q1 2027 so frontend clients can share one error handler.',
    createdAt: '2026-12-22T15:00:00Z',
    tags: ['api-design', 'rfc-9457', 'standards'],
    views: 284,
    likes: 31,
    replies: [
      {
        id: 'dr-1',
        authorId: 'u-1',
        content: 'Strong +1 from Frontend. Having a guaranteed `type`, `title`, and `request_id` simplifies toast and form error mapping.',
        createdAt: '2026-12-22T16:12:00Z',
        likes: 9,
      },
      {
        id: 'dr-2',
        authorId: 'u-6',
        content: 'Payments can expose an adapter filter in Q1 without breaking existing webhook subscribers.',
        createdAt: '2026-12-22T17:45:00Z',
        likes: 7,
      },
    ],
  },
  {
    id: 'd-2',
    title: 'Design system dark navy contrast review checklist',
    channel: 'Frontend Guild',
    authorId: 'u-7',
    content:
      'Sharing our updated contrast tokens for slate text on `#0C1322` surfaces. Secondary metadata should stay at `#94A3B8` or brighter to pass WCAG AA comfortably on non-retina office monitors.',
    createdAt: '2026-12-21T12:30:00Z',
    tags: ['design-system', 'accessibility', 'css'],
    views: 198,
    likes: 24,
    replies: [
      {
        id: 'dr-3',
        authorId: 'u-1',
        content: 'Love this. Let us also pin tabular-nums on every dashboard stat and table column.',
        createdAt: '2026-12-21T13:18:00Z',
        likes: 5,
      },
    ],
  },
  {
    id: 'd-3',
    title: 'Lessons from our December multi-region failover drill',
    channel: 'Reliability',
    authorId: 'u-9',
    content:
      'Traffic shifted from us-east to eu-west in 4m 12s. Primary bottleneck was stale DNS TTL caching in one legacy internal cron runner. Full writeup attached in the runbook library.',
    createdAt: '2026-12-20T16:20:00Z',
    tags: ['sre', 'failover', 'dns'],
    views: 342,
    likes: 45,
    replies: [
      {
        id: 'dr-4',
        authorId: 'u-5',
        content: 'Lowered the TTL on internal records to 30s and added an automated probe to the post-drill checklist.',
        createdAt: '2026-12-20T18:04:00Z',
        likes: 11,
      },
    ],
  },
  {
    id: 'd-4',
    title: 'Should we retire Jest in favor of Vitest for new React packages?',
    channel: 'Frontend Guild',
    authorId: 'u-1',
    content:
      'Teams piloting Vitest saw local watch test runs drop from 11s to 1.8s with zero ESM config hacks. Curious if anyone hit gaps with snapshot serializers or fake timers.',
    createdAt: '2026-12-19T10:15:00Z',
    tags: ['testing', 'vitest', 'tooling'],
    views: 267,
    likes: 29,
    replies: [
      {
        id: 'dr-5',
        authorId: 'u-7',
        content: 'Zero blockers on our 140 UI component tests. MSW works identically out of the box.',
        createdAt: '2026-12-19T11:30:00Z',
        likes: 6,
      },
    ],
  },
  {
    id: 'd-5',
    title: 'PostgreSQL 17 upgrade schedule and staging validation window',
    channel: 'Data Platform',
    authorId: 'u-4',
    content:
      'Staging clusters move to PostgreSQL 17 next Tuesday. Please verify any custom extensions and ORM query plans before January 8.',
    createdAt: '2026-12-18T14:50:00Z',
    tags: ['postgresql', 'upgrade', 'database'],
    views: 221,
    likes: 18,
    replies: [],
  },
  {
    id: 'd-6',
    title: 'Reducing CI pipeline queue times during peak PR hours',
    channel: 'Developer Experience',
    authorId: 'u-2',
    content:
      'Splitting Playwright shards and enabling remote build caching cut median PR check time from 14m to 6m 20s. Next step is trimming duplicate lint steps.',
    createdAt: '2026-12-17T09:40:00Z',
    tags: ['ci-cd', 'performance', 'dx'],
    views: 194,
    likes: 22,
    replies: [],
  },
  {
    id: 'd-7',
    title: 'Quarterly security hygiene: secret scanning & token rotation',
    channel: 'Announcements',
    authorId: 'u-3',
    content:
      'Reminder to verify pre-commit secret hooks are active on local clones and retire any personal API tokens unused in the past 60 days.',
    createdAt: '2026-12-16T08:00:00Z',
    tags: ['security', 'policy', 'compliance'],
    views: 412,
    likes: 37,
    replies: [],
  },
  {
    id: 'd-8',
    title: 'Python 3.13 migration checklist for ML inference services',
    channel: 'Applied ML',
    authorId: 'u-8',
    content:
      'All core wheel dependencies now ship prebuilt binaries for 3.13. Sharing benchmark notes on memory footprint improvements during batch embedding jobs.',
    createdAt: '2026-12-14T15:15:00Z',
    tags: ['python', 'ml', 'upgrade'],
    views: 165,
    likes: 14,
    replies: [],
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    type: 'answer',
    title: 'New accepted answer',
    message: 'Sofia Morales answered your question on Tailwind v4 dark class toggles.',
    createdAt: '2026-12-22T10:42:00Z',
    read: false,
    targetPath: '/questions/q-1',
    actorId: 'u-7',
  },
  {
    id: 'n-2',
    type: 'comment',
    title: 'Comment on your snippet',
    message: 'Saajid V commented on "Abort-safe fetch with exponential backoff retry".',
    createdAt: '2026-12-21T16:12:00Z',
    read: false,
    targetPath: '/snippets/sn-1',
    actorId: 'u-2',
  },
  {
    id: 'n-3',
    type: 'like',
    title: 'Snippet reached 90+ likes',
    message: 'Your TypeScript retry utility is now in the top 3 most-liked snippets this month.',
    createdAt: '2026-12-21T11:20:00Z',
    read: false,
    targetPath: '/snippets/sn-1',
  },
  {
    id: 'n-4',
    type: 'team',
    title: 'Team architecture discussion',
    message: 'Saajid V started a thread on standardizing RFC 9457 error responses.',
    createdAt: '2026-12-22T15:05:00Z',
    read: false,
    targetPath: '/discussions',
    actorId: 'u-2',
  },
  {
    id: 'n-5',
    type: 'announcement',
    title: 'Security hygiene reminder',
    message: 'Kirubhashree S posted the Q4 secret scanning and token rotation checklist.',
    createdAt: '2026-12-16T08:05:00Z',
    read: true,
    targetPath: '/discussions',
    actorId: 'u-3',
  },
  {
    id: 'n-6',
    type: 'bookmark',
    title: 'Popular bookmark',
    message: '14 engineers bookmarked "useDebouncedValue hook for reactive React search inputs".',
    createdAt: '2026-12-18T09:12:00Z',
    read: true,
    targetPath: '/snippets/sn-4',
    actorId: 'u-7',
  },
  {
    id: 'n-7',
    type: 'team',
    title: 'Failover drill report published',
    message: 'Nadia Haddad shared the December multi-region failover postmortem summary.',
    createdAt: '2026-12-20T16:25:00Z',
    read: true,
    targetPath: '/discussions',
    actorId: 'u-9',
  },
  {
    id: 'n-8',
    type: 'answer',
    title: 'Helpful solution voted',
    message: 'Your answer on React 19 setInterval stale closures received 24 helpful votes.',
    createdAt: '2026-12-20T14:00:00Z',
    read: true,
    targetPath: '/questions/q-3',
  },
];

export const INITIAL_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'ka-1',
    title: 'Internal API Versioning & Deprecation Policy',
    category: 'Architecture',
    authorId: 'u-2',
    summary: 'Guidelines for URL versioning, 90-day sunset headers, and communicating breaking changes to consuming squads.',
    readTime: '6 min read',
    createdAt: '2026-12-10',
    tags: ['api', 'governance', 'versioning'],
    views: 814,
  },
  {
    id: 'ka-2',
    title: 'Zero-Downtime PostgreSQL Schema Migration Handbook',
    category: 'Database',
    authorId: 'u-4',
    summary: 'Step-by-step expand-and-contract playbook covering lock timeouts, backfill batching, and rollback safety.',
    readTime: '8 min read',
    createdAt: '2026-12-08',
    tags: ['postgresql', 'migrations', 'reliability'],
    views: 962,
  },
  {
    id: 'ka-3',
    title: 'Accessible Component Authoring Standards (WCAG AA)',
    category: 'Frontend',
    authorId: 'u-7',
    summary: 'Practical checklist covering focus management, keyboard roving tabindex, reduced motion, and contrast ratios.',
    readTime: '5 min read',
    createdAt: '2026-12-06',
    tags: ['accessibility', 'ui', 'wcag'],
    views: 618,
  },
  {
    id: 'ka-4',
    title: 'Incident Severity Matrix & Postmortem Template',
    category: 'Reliability',
    authorId: 'u-9',
    summary: 'Clear definitions for SEV-1 through SEV-4 triage, escalation paths, and blameless retrospective authoring.',
    readTime: '7 min read',
    createdAt: '2026-12-03',
    tags: ['sre', 'incidents', 'runbook'],
    views: 745,
  },
  {
    id: 'ka-5',
    title: 'Securing Browser Downloads & Client-Side Exports',
    category: 'Security',
    authorId: 'u-3',
    summary: 'Mitigating CSV formula injection, open redirects, and accidental PII retention in client exports.',
    readTime: '4 min read',
    createdAt: '2026-11-29',
    tags: ['security', 'frontend', 'compliance'],
    views: 486,
  },
  {
    id: 'ka-6',
    title: 'Observability Naming Conventions for Metrics & Traces',
    category: 'Observability',
    authorId: 'u-5',
    summary: 'Standardized span attributes, cardinality guardrails, and structured JSON access log schemas.',
    readTime: '5 min read',
    createdAt: '2026-11-25',
    tags: ['telemetry', 'logging', 'opentelemetry'],
    views: 530,
  },
];

export const INITIAL_REPORTS: ContentReport[] = [
  {
    id: 'rp-1',
    contentType: 'snippet',
    contentId: 'sn-13',
    contentTitle: 'Legacy token decoder draft (flagged for review)',
    reporterId: 'u-5',
    reason: 'Missing warning about signature verification; risk of unsafe copy-paste in auth handlers.',
    status: 'pending',
    createdAt: '2026-12-21T11:10:00Z',
  },
  {
    id: 'rp-2',
    contentType: 'question',
    contentId: 'q-9',
    contentTitle: 'Is it safe to expose Prometheus /metrics inside an internal VPC service mesh without mTLS?',
    reporterId: 'u-3',
    reason: 'Contains internal topology phrasing — confirm no sensitive hostnames before featuring.',
    status: 'pending',
    createdAt: '2026-12-22T19:20:00Z',
  },
  {
    id: 'rp-3',
    contentType: 'discussion',
    contentId: 'd-5',
    contentTitle: 'PostgreSQL 17 upgrade schedule and staging validation window',
    reporterId: 'u-2',
    reason: 'Confirm maintenance window date with Platform Governance calendar.',
    status: 'reviewed',
    createdAt: '2026-12-18T16:00:00Z',
    notes: 'Verified with SRE calendar for Tuesday 01:00 UTC.',
  },
  {
    id: 'rp-4',
    contentType: 'snippet',
    contentId: 'sn-8',
    contentTitle: 'Zero-downtime Kubernetes rolling check script',
    reporterId: 'u-6',
    reason: 'Requested check for deprecated kubectl flag syntax.',
    status: 'resolved',
    createdAt: '2026-12-14T08:15:00Z',
    notes: 'Confirmed compatible with kubectl 1.30+.',
  },
];

export const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat-1', name: 'Frontend', description: 'React hooks, CSS patterns, accessibility, and browser APIs.', type: 'snippet', colorHex: '#8b5cf6', itemCount: 14 },
  { id: 'cat-2', name: 'Backend', description: 'Service handlers, idempotency, REST/gRPC contracts, and queues.', type: 'snippet', colorHex: '#3b82f6', itemCount: 18 },
  { id: 'cat-3', name: 'Database', description: 'SQL tuning, migrations, indexing strategies, and retention queries.', type: 'snippet', colorHex: '#6366f1', itemCount: 11 },
  { id: 'cat-4', name: 'DevOps', description: 'Dockerfiles, Kubernetes manifests, CI pipelines, and rollout scripts.', type: 'snippet', colorHex: '#38bdf8', itemCount: 13 },
  { id: 'cat-5', name: 'Security', description: 'Input sanitization, rate limiting, secret hygiene, and auth patterns.', type: 'snippet', colorHex: '#a855f7', itemCount: 9 },
  { id: 'cat-6', name: 'Performance', description: 'Caching, concurrency caps, profiling, and bundle optimizations.', type: 'snippet', colorHex: '#60a5fa', itemCount: 10 },
  { id: 'cat-7', name: 'Networking', description: 'Fetch retries, timeouts, backoff strategies, and HTTP headers.', type: 'snippet', colorHex: '#818cf8', itemCount: 7 },
  { id: 'cat-8', name: 'Observability', description: 'Structured logging, trace propagation, and metrics conventions.', type: 'snippet', colorHex: '#7c3aed', itemCount: 8 },
];

export const MONTHLY_CONTRIBUTION_DATA = [
  { month: 'Jul', snippets: 18, questions: 14, solutions: 21 },
  { month: 'Aug', snippets: 24, questions: 19, solutions: 27 },
  { month: 'Sep', snippets: 29, questions: 22, solutions: 34 },
  { month: 'Oct', snippets: 35, questions: 26, solutions: 41 },
  { month: 'Nov', snippets: 42, questions: 31, solutions: 49 },
  { month: 'Dec', snippets: 48, questions: 36, solutions: 58 },
];

export const POPULAR_SEARCHES = [
  'fetch retry',
  'PostgreSQL retention',
  'Tailwind v4 dark',
  'HikariCP timeout',
  'Kubernetes HPA',
  'useDebouncedValue',
  'distroless Dockerfile',
];
