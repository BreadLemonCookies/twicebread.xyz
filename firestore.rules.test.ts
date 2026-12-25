export interface GuestbookLikeRuleCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete';
  path: string;
  auth: { email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

const ADMIN_AUTH = { email: 'aryangirn12@gmail.com', email_verified: true };
const VISITOR_AUTH = { email: 'stranger@example.com', email_verified: true };

export const SECURITY_TEST_CASES: GuestbookLikeRuleCase[] = [
  {
    id: 1,
    name: 'Visitor creates valid note (no spoofed likes/ownerLiked)',
    operation: 'create',
    path: 'notes/note_01',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'REQUEST_TIME' },
    expected: 'ALLOW',
  },
  {
    id: 2,
    name: 'Visitor spoofing ownerLiked on create denied',
    operation: 'create',
    path: 'notes/note_02',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'REQUEST_TIME', ownerLiked: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Visitor spoofing likesCount on create denied',
    operation: 'create',
    path: 'notes/note_03',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'REQUEST_TIME', likesCount: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Visitor incrementing likesCount by +1 allowed',
    operation: 'update',
    path: 'notes/note_01',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'EXISTING_TIME', likesCount: 1 },
    expected: 'ALLOW',
  },
  {
    id: 5,
    name: 'Visitor inflating likesCount by +100 denied',
    operation: 'update',
    path: 'notes/note_01',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'EXISTING_TIME', likesCount: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Visitor setting negative likesCount denied',
    operation: 'update',
    path: 'notes/note_01',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'EXISTING_TIME', likesCount: -1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Visitor setting ownerLiked denied',
    operation: 'update',
    path: 'notes/note_01',
    auth: VISITOR_AUTH,
    payload: { authorHandle: 'visitor', message: 'hi!', createdAt: 'EXISTING_TIME', ownerLiked: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Verified owner setting ownerLiked and +1 like allowed',
    operation: 'update',
    path: 'notes/note_01',
    auth: ADMIN_AUTH,
    payload: {
      authorHandle: 'visitor',
      message: 'hi!',
      createdAt: 'EXISTING_TIME',
      ownerLiked: true,
      likesCount: 1,
    },
    expected: 'ALLOW',
  },
  {
    id: 9,
    name: 'Visitor modifying message during like denied',
    operation: 'update',
    path: 'notes/note_01',
    auth: null,
    payload: { authorHandle: 'visitor', message: 'tampered', createdAt: 'EXISTING_TIME', likesCount: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Visitor delete denied',
    operation: 'delete',
    path: 'notes/note_01',
    auth: VISITOR_AUTH,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Verified owner delete allowed',
    operation: 'delete',
    path: 'notes/note_01',
    auth: ADMIN_AUTH,
    expected: 'ALLOW',
  },
  {
    id: 12,
    name: 'Verified owner settings update allowed',
    operation: 'update',
    path: 'settings/guestbook',
    auth: ADMIN_AUTH,
    payload: { postingOpen: true, announcement: 'Welcome!', updatedAt: 'REQUEST_TIME' },
    expected: 'ALLOW',
  },
];
