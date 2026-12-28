// Site-specific settings. No registration of individual forms required.
export const SITE = {
  "testMode": false, // true = testing (agency only); false = production emails
  "domain": "markettrustinsurance.com",
  "postPath": "/thank-you/",
  "successPath": "/thank-you/",
  "recipients": [
    "admin@markettrustinsurance.com"
  ],
  "turnstileAction": "form",
  "agency": "hello@kthusdesigns.com",
  "from": "markettrustinsurance.com <forms@notifications.kthusdesigns.com>",
  "allowedHosts": [
    "markettrustinsurance.com",
    "www.markettrustinsurance.com",
    "markettrustinsurance-prod.netlify.app",
    "markettrustinsurance-stg.netlify.app"
  ]
};
