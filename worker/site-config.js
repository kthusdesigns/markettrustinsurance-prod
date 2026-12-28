// Site-specific settings. No registration of individual forms required.
export const SITE = {
  "testMode": false, // true = testing (agency only); false = production emails
  "domain": "satushealthwellness.com",
  "postPath": "/thank-you/",
  "successPath": "/thank-you/",
  "recipients": [
    "kenny.zwick@satushealthwellness.com"
  ],
  "turnstileAction": "satus_form",
  "agency": "hello@kthusdesigns.com",
  "from": "satushealthwellness.com <forms@notifications.kthusdesigns.com>",
  "allowedHosts": [
    "satushealthwellness.com",
    "www.satushealthwellness.com",
    "satushealthwellness-prod.netlify.app",
    "satushealthwellness-stg.netlify.app"
  ]
};
