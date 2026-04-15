import type { Answer } from "@/engine/types";

function originPrefix(): string {
  if (typeof window === "undefined") return "";
  const origin = window.location.origin;
  let hash = 0;
  for (let i = 0; i < origin.length; i++) {
    hash = ((hash << 5) - hash + origin.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36).slice(0, 4);
}

function isValidUUID(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}

const ANSWERS_KEY = (slug: string) => `${originPrefix()}_quiz_${slug}_answers`;
const SESSION_KEY = (slug: string) => `${originPrefix()}_quiz_${slug}_session`;
const TOKEN_KEY = (slug: string) => `${originPrefix()}_quiz_${slug}_token`;

const DEFAULT_TTL = 86400000; // 24h

function setWithTTL(key: string, value: string, ttlMs = DEFAULT_TTL) {
  try {
    const item = JSON.stringify({ value, expiresAt: Date.now() + ttlMs });
    localStorage.setItem(key, item);
  } catch {
    // quota exceeded or unavailable
  }
}

function getWithTTL(key: string): string | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { value, expiresAt } = JSON.parse(raw);
    if (Date.now() > expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

export function saveAnswers(slug: string, answers: Record<string, Answer>) {
  setWithTTL(ANSWERS_KEY(slug), JSON.stringify(answers));
}

export function loadAnswers(slug: string): Record<string, Answer> | null {
  const raw = getWithTTL(ANSWERS_KEY(slug));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveSession(slug: string, sessionId: string) {
  setWithTTL(SESSION_KEY(slug), sessionId);
}

export function loadSession(slug: string): string | null {
  const val = getWithTTL(SESSION_KEY(slug));
  if (val && !isValidUUID(val)) {
    localStorage.removeItem(SESSION_KEY(slug));
    return null;
  }
  return val;
}

export function saveToken(slug: string, token: string) {
  try {
    sessionStorage.setItem(TOKEN_KEY(slug), token);
  } catch {}
}

export function loadToken(slug: string): string | null {
  try {
    const val = sessionStorage.getItem(TOKEN_KEY(slug));
    if (val && !isValidUUID(val)) {
      sessionStorage.removeItem(TOKEN_KEY(slug));
      return null;
    }
    return val;
  } catch {
    return null;
  }
}

export function clearQuizStorage(slug: string) {
  try {
    localStorage.removeItem(ANSWERS_KEY(slug));
    localStorage.removeItem(SESSION_KEY(slug));
  } catch {}
  try {
    sessionStorage.removeItem(TOKEN_KEY(slug));
  } catch {}
}
