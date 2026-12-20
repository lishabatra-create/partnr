# SE app: rules for every chat (read once, then your own page; nothing else)
- App: `Partnr Sales (App)/index.html`, one 3 MB file. **Never read it whole**: `grep -o` a small window around a word. Running at http://localhost:5174 (start: `node "Partnr Sales (App)/tools/serve.js" 5174`).
- Edit only with `python3 sales-app-notes/tools/edit.py swap old.txt new.txt` (exact text, once) or `layer style fixNNN file.css`. Your chat owns only its own screens and layer ids; other chats work in the same file.
- Check once at the end: `node sales-app-notes/tools/shot.mjs "<demo state or #/route>" out.jpg`. It prints errors. One picture per changed screen.
- **Keep usage low**: do only what was asked. No audits, no subagents, no reports, no extra screens. Read Figma only for the component named. Short answers in plain words; the designer isn't a developer. Don't read `sales-app-notes/history/` unless the designer asks about the past.
- Save (commit) or publish (push = live for everyone) only when the designer says so.

## Design system (Figma `zwOlzvbAPeDidw5jR1G0fX`, globals on page 22:3)
- Poppins. Body 12/16, buttons, fields and item titles 14/16 Medium, headings 16 and 20 SemiBold. Text #111318, grey #4B5563, placeholder #9CA3AF, link #2450A3.
- Button 48 (small 40), corner 8; primary black gradient, border #4B5563; secondary white-grey, border #E1E3E8. Already on `.btn`.
- Field 48, corner 12, border #E1E3E8, label above it 12 Medium; error #D93025. Chip 36, corner 10. Tag 24, corner 8.
- Icon holder = Icon button (outline): 36 or 48, corner 8, white + #E1E3E8, red #FDECEA, or green #E7F6EE. No circles, except photos, medals, coins, map pins and the round 52 pop-up close (32 below the card).
- Cards corner 12, small 8. Card shadow: always `var(--sh-card)` (Figma Shadow/Card), never typed out; visit and call cards use Shadow/Pop-up. Divider 1px solid #E9ECF1. Page #F6F7F9. Spacing 4, 8, 12, 16, 20, 24, 32.
- Shared styles (headings, pop-ups, buttons, chips, fields) are in layers fix80 and fix81: don't repeat or override them.
- Words: Gurugram. CM, never ASM. New customers, Reactivated customers and First orders are three different things. No long dashes. "Behind", never "At risk". Made-up data only.
