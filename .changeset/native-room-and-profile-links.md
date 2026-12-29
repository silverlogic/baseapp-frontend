---
'@baseapp-frontend/components': minor
'@baseapp-frontend/design-system': minor
---

Links match the web paths, so apps need these routes:

- Native chat rooms open at `/messages/{roomId}`, with the id URL-encoded, instead of `/rooms/{id}`. The app must serve the route inside its messages stack.
- Leaving a group on native returns to the rooms list with `dismissTo`, so Back no longer leads to the group.
- Native comments open the author's profile by id (`/profile/{id}`) when the profile has no path of its own. Before, pressing the author did nothing.
- Edit Profile on the web profile opens `/profile/{id}/settings/edit-profile` instead of `/user/settings`.
- A mention in rendered markdown links to the profile's own path (`/{urlPath}`) instead of `/profile/{urlPath}`.
- `BottomNavigationLayout` (native) hides its tabs on pages that are not one of them, such as a chat room.
