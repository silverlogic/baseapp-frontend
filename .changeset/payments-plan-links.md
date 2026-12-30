---
'@baseapp-frontend/components': major
---

**Breaking:** `AvailableSubscriptions` and `CheckoutComponent` no longer default `manageSubscriptionUrl` and `planDetailsUrl` to `/user/settings?tab=subscription`, a page that BaseApp does not have. Without a URL, the active plan has no Manage Subscription link, and the confirmation after a purchase has a Close button instead of Plan Details. Pass the URL if your app relied on the default.

`manageHref` of `SubscriptionCard` and `planDetailsHref` of `ConfirmationSubscriptionModal` are now optional. A project that passes its own `ConfirmationSubscriptionModal` has to accept a missing `planDetailsHref`.
