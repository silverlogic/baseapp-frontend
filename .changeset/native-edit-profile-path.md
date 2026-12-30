---
'@baseapp-frontend/components': major
---

**Breaking:** Edit Profile on the native profile opens `/profile/{id}/settings/edit-profile`, with the id URL-encoded, instead of `/profile-settings`. An app that updates without that route shows Not Found.

Move the screen from `profile-settings/` to `profile/[id]/settings/edit-profile/` (`_layout.tsx` and `index.tsx`), and register the new name in the layout of its stack if it is listed there.
