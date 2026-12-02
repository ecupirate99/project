# Rivet — Enhancement Recommendations

Review notes only. Nothing here has been implemented yet.

## High Impact — User-Facing

### 1. Conversation persistence
Chat history currently lives in React state — a refresh wipes it. Save the message list to `localStorage` (keyed by session) and restore on load. Optionally add a "conversation history" sidebar or resumable sessions.
- **Why:** single biggest UX win; users expect chats to survive refreshes.
- **Effort:** ~1 hour. Touches `AskRivet.tsx` + a small storage helper.
- **Status:** Not started

### 2. Streaming responses
The user currently stares at bouncing dots for the full n8n round-trip. If the n8n workflow can stream (or the response can be chunked), render text progressively. Even a progressive "typing" reveal of the final answer feels much faster.
- **Depends on:** n8n workflow capabilities (SSE/chunked responses).
- **Status:** Not started

### 3. Loading states with more signal
✅ **Implemented.** The loading bubble now shows a keyword-based status ("Checking invoice and payment records…", "Looking through recent orders…", etc.) plus a live elapsed-seconds counter after 3 seconds. See `src/services/suggestions.ts` (`getLoadingStatus`).

### 4. Export & share answers
Per-message buttons to **copy as markdown**, **download as CSV** (for table answers — the table normalizer already parses them, so this is easy), or **export chat transcript**. Sales users will want tables in email/Excel.
- **Status:** Not started

### 5. Follow-up suggestion chips
✅ **Implemented.** Each assistant answer (except errors) now shows 2–3 suggested follow-up chips matched from the question's keywords. Clicking one pre-fills the Ask Rivet input (consistent with suggested questions). See `src/services/suggestions.ts` (`getFollowUps`), rendered in `ChatMessage.tsx`.

## Medium Impact — Trust & Data Quality

### 6. Data-source / freshness footer on answers
Extend the existing "Live n8n" vs "Demo answer" badge with a data-as-of timestamp ("Data current as of 11:42 AM") so users know how fresh numbers are.
- **Depends on:** n8n returning a timestamp (or use response received-time).
- **Status:** Not started

### 7. Table enhancements in chat
Chat tables now render via GFM. Add: sortable columns, right-aligned currency columns (auto-detect `$` cells), row-count summary ("8 rows shown"), row-level copy.
- **Status:** Not started

### 8. "Show the reasoning" toggle (advanced)
Optional "Show details" expander per answer revealing which tool/data was queried. Builds trust in financial figures. Default off.
- **Status:** Not started

## Medium Impact — App Polish

### 9. Error recovery UX
When a connection error occurs, offer an inline **Retry** button on the failed message and a link to Settings. Currently users must retype.
- **Status:** Not started

### 10. Empty-state / demo-data call-to-action on data pages
Customers/Orders/Invoices pages show demo data with a badge. Add a prominent "This is sample data — connect n8n to see your real numbers" button linking to Settings.
- **Status:** Not started

### 11. Keyboard shortcuts
`/` or `Ctrl+K` to focus the Ask Rivet input, `↑` to edit last question, `Esc` to close mobile nav. Cheap to add.
- **Status:** Not started

### 12. Multi-turn context management
Show a subtle badge for long conversations; auto-summarize or truncate old messages sent to the LLM so webhook payloads stay small.
- **Status:** Not started

## Lower Priority — Nice to Have

### 13. PWA install support
Manifest + service worker so the team can install Rivet from the browser on desktop/phone. No app store needed.
- **Status:** Not started

### 14. Favorites on Dashboard
Surface the user's favorite sample questions (already stored in `localStorage` under `rivet.favoriteQuestions`) on the home page.
- **Status:** Not started

### 15. Theme setting: "Auto (system)" option
Dark mode toggle exists (header sun/moon, persisted in `rivet.theme`). Add an explicit third "Auto" option in Settings for OS-following behavior.
- **Status:** Not started

### 16. Accessibility audit
Run Lighthouse; likely quick wins around dark-mode focus states, color contrast of slate-400-on-navy text, and any remaining icon-only buttons without aria-labels.
- **Status:** Not started

## Shortlist (recommended first three)
1. **Conversation persistence** (#1) — most expected chat feature
2. **Copy/download table answers** (#4) — trivially buildable on the existing table pipeline, high daily value
3. **Retry on error + data-freshness badge** (#6, #9) — trust matters most for a financial assistant
