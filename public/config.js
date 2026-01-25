// Workloads MFE Configuration
// This file is loaded before the app starts and can be replaced via ConfigMap in Kubernetes
window.__WORKLOADS_CONFIG__ = {
  // Application
  APP_TITLE: 'Workloads Management',
  APP_DESCRIPTION: 'Manage applications, deployments, and environments',
  
  // Authentication (for standalone mode - OAuth2 Authorization Code with PKCE)
  // Using same client as shell to avoid token audience issues when embedded
  // AUTH_ENABLED: true,
  // AUTH_AUTHORITY: 'http://localhost:9000/application/o/plate-local/',
  // AUTH_CLIENT_ID: 't0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY',
  // AUTH_REDIRECT_URI: 'http://localhost:3002/callback',
  // AUTH_POST_LOGOUT_REDIRECT_URI: 'http://localhost:3002/',
  // AUTH_SCOPE: 'openid profile email',

  AUTH_ENABLED: true,
  AUTH_AUTHORITY: 'https://authentik.konsolit.org/application/o/plate-local/',
  AUTH_CLIENT_ID: 'LL5SrnhX42gRML23o1DWpn9d09IWUIMKcPZXhtmt',
  AUTH_REDIRECT_URI: 'http://localhost:3002/callback',
  AUTH_POST_LOGOUT_REDIRECT_URI: 'http://localhost:3002/',
  AUTH_SCOPE: 'openid profile email',

  
  // API Endpoint
  WORKLOADS_API_URL: 'http://localhost:8088/api/v1',
  
  // Features
  ENABLE_DARK_MODE: true,
  
  // Refresh intervals (in milliseconds)
  REFRESH_INTERVAL: 30000, // 30 seconds
}
