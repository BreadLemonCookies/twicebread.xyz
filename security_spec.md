# Security Specification: twicebread Guestbook & Owner Admin Controls

## 1. Data Invariants

1. **No PII Storage**: Neither `/notes/{noteId}` nor `/settings/guestbook` stores visitor emails, phone numbers, addresses, or user IDs.
2. **Owner Admin Identity**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'aryangirn12@gmail.com'`.
3. **Public Visitor Create**: Visitors may create a note **only** with exact keys `authorHandle` (`1..32`), `message` (`1..140`), `createdAt` (`== request.time`), and only while posting is open. Visitors cannot set `adminReply`, `adminRepliedAt`, `pinned`, `likesCount`, or `ownerLiked`.
4. **Public Likes (`±1` only)**: Anyone may update **only** `likesCount` by exactly `+1` (or `1` if previously absent), or `-1` while keeping `likesCount >= 0` and `<= 1000000`.
5. **Owner-Liked Badge**: Only `isAdmin()` may set or toggle `ownerLiked` (`bool`), alone or atomically alongside a valid `±1` `likesCount` change.
6. **Immutable Visitor Content**: `authorHandle`, `message`, and `createdAt` can never be altered on update—even by `isAdmin()`.
7. **Admin-Only Reply, Pin, Delete, Settings**: Only `isAdmin()` may edit replies (`adminReply` `1..200`, `adminRepliedAt == request.time`), toggle `pinned`, delete notes, or update `/settings/guestbook`.
8. **Default Deny & Bounded Reads**: All other paths deny all reads/writes; `/notes` `list` enforces `request.query.limit != null && request.query.limit <= 50`.
