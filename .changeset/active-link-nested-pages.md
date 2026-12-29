---
'@baseapp-frontend/components': minor
---

Navigation menu items without children stay highlighted on the pages under their path: `/messages` is active on `/messages/abc`, not only on `/messages`. `/messages-archive` does not match it, and the home item (`/`) still only matches the home page. Items with children work as before.
