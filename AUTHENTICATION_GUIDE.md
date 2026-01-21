# Workloads MFE - Authentication & Testing Guide

## Overview

The workloads MFE is now a fully functional UI that connects to the workloads backend API. This guide explains how to obtain authentication tokens from Authentik and test both standalone and integrated modes.

## Architecture

### Authentication Flow

```
1. User authenticates via Authentik OAuth2/OIDC
2. Receives access_token (JWT)
3. Token is sent in Authorization header: "Bearer <token>"
4. Backend validates token using JWKS from Authentik
5. API returns data if token is valid
```

## Getting Started

### Prerequisites

1. **Authentik running** on `http://localhost:9000`
2. **Workloads backend** running on `http://localhost:8088`
3. **Workloads MFE** running on `http://localhost:3004`
4. **OAuth Application configured** in Authentik (see config below)

### Authentik OAuth Configuration

Your workloads backend config.yaml should have:

```yaml
auth:
  enabled: true
  provider: "authentik"
  jwks_url: "http://localhost:9000/application/o/plate-local/jwks/"
  issuer: "http://localhost:9000/application/o/plate-local/"
  audience: "t0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY"  # Your Client ID
  skip_verify: false
```

The workloads-mfe config.js should have matching settings:

```javascript
AUTH_AUTHORITY: 'http://localhost:9000/application/o/plate-local/',
AUTH_CLIENT_ID: 't0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY',
AUTH_REDIRECT_URI: 'http://localhost:3004/auth/callback',
```

## Method 1: Get Token via Browser (Recommended for Testing)

### Step 1: Access Authentik

```bash
# Make sure Authentik is running
cd /Users/bramha/development/workspace/plate
make run-authentik

# Access admin panel
open http://localhost:9000/if/admin
# Login: akadmin / password123
```

### Step 2: Verify OAuth Application

1. Go to **Applications → Providers**
2. Find provider: `plate-local`
3. Verify settings:
   - **Client ID**: Copy this value
   - **Client Type**: `confidential` or `public`
   - **Redirect URIs**: Must include:
     - `http://localhost:3000/auth/callback` (shell)
     - `http://localhost:3004/auth/callback` (workloads-mfe standalone)

### Step 3: Get Token Using OAuth Flow

#### Option A: Via Shell (Integrated Mode)

```bash
# Start the shell
cd /Users/bramha/development/workspace/plate-platform/plate-mfe/shell
npm run dev

# Visit http://localhost:3000
# Click "Sign in with SSO"
# After login, open browser console:
console.log(window.__PLATE_AUTH_TOKEN__)
# Or check sessionStorage
sessionStorage.getItem('oidc.user:http://localhost:9000/application/o/plate-local/:t0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY')
```

#### Option B: Via Workloads MFE (Standalone Mode)

```bash
# Start workloads MFE
cd /Users/bramha/development/workspace/plate-platform/plate-mfe/workloads-mfe
npm install  # if not done yet
npm run dev

# Visit http://localhost:3004
# The MFE will automatically redirect to login if not authenticated
# After login, check console:
console.log(workloadsApi.getAuthToken())
```

### Step 4: Extract Token

Open browser DevTools (F12) and run:

```javascript
// Method 1: From OIDC storage
const oidcKey = 'oidc.user:http://localhost:9000/application/o/plate-local/:t0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY'
const oidcUser = JSON.parse(sessionStorage.getItem(oidcKey))
const token = oidcUser.access_token
console.log('Token:', token)

// Method 2: From localStorage
const token = localStorage.getItem('plate_auth_token')
console.log('Token:', token)

// Copy token to clipboard
copy(token)
```

## Method 2: Get Token via API (Direct OAuth)

### Using cURL to get token:

```bash
# Step 1: Get authorization code (manual - open in browser)
AUTH_URL="http://localhost:9000/application/o/authorize/"
CLIENT_ID="t0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY"
REDIRECT_URI="http://localhost:3004/auth/callback"

echo "Open this URL in browser:"
echo "${AUTH_URL}?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&scope=openid%20profile%20email"

# After login, you'll be redirected to:
# http://localhost:3004/auth/callback?code=XXXXX
# Copy the 'code' value

# Step 2: Exchange code for token
CODE="<paste-code-here>"
CLIENT_SECRET="<get-from-authentik-provider-settings>"

curl -X POST "http://localhost:9000/application/o/token/" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "code=${CODE}" \
  -d "client_id=${CLIENT_ID}" \
  -d "client_secret=${CLIENT_SECRET}" \
  -d "redirect_uri=${REDIRECT_URI}"

# Response will contain:
# {
#   "access_token": "eyJ...",
#   "token_type": "Bearer",
#   "expires_in": 3600,
#   "refresh_token": "...",
#   "id_token": "..."
# }
```

## Testing the API

### 1. Test Health Endpoint (No Auth Required)

```bash
curl http://localhost:8088/api/v1/health
# Expected: {"status": "healthy"}
```

### 2. Test with Swagger UI (Recommended)

The easiest way to test the API with authentication:

1. **Start the workloads backend**:
   ```bash
   cd /Users/bramha/development/workspace/plate/workloads
   go run main.go serve
   ```

2. **Get a token** (use Method 1 above - via browser)

3. **Open Swagger UI**:
   ```
   http://localhost:8088/docs
   ```

4. **Click "Authorize" button** (top right, lock icon)

5. **Enter your token**:
   ```
   Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
   **Important**: Include the word `Bearer` followed by a space and your token

6. **Click "Authorize"** then **"Close"**

7. **Test any endpoint**: Click "Try it out" → "Execute"

All your requests will now include the Authorization header automatically!

### 3. Test Protected Endpoint with Token (cURL)

```bash
# Set your token
TOKEN="eyJhbGc..."  # Your actual JWT token

# Test dashboard stats
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:8088/api/v1/dashboard/stats

# Test projects list
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:8088/api/v1/projects

# Test deployments list
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:8088/api/v1/deployments

# Test environments list
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:8088/api/v1/environments
```

### 4. Test App Management Actions

```bash
TOKEN="eyJhbGc..."

# Get app status
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:8088/api/v1/apps/my-app/status

# Scale app
curl -X POST \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"environment":"dev","replicas":3}' \
  http://localhost:8088/api/v1/apps/my-app/scale

# Restart app
curl -X POST \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"environment":"dev"}' \
  http://localhost:8088/api/v1/apps/my-app/restart
```

## Testing Workloads MFE Standalone

### 1. Create Test Token Storage

If you want to test standalone mode without full OAuth flow:

```bash
# Start workloads MFE
cd /Users/bramha/development/workspace/plate-platform/plate-mfe/workloads-mfe
npm run dev

# Open http://localhost:3004 in browser
# Open DevTools console and run:

# Option A: Set token in localStorage
localStorage.setItem('plate_auth_token', 'YOUR_TOKEN_HERE')

# Option B: Set token in sessionStorage (OIDC format)
const token = 'YOUR_TOKEN_HERE'
const oidcUser = {
  access_token: token,
  token_type: 'Bearer',
  expires_in: 3600,
  profile: {
    sub: 'user123',
    name: 'Test User',
    email: 'test@example.com'
  }
}
const oidcKey = 'oidc.user:http://localhost:9000/application/o/plate-local/:t0RJ9rFMpcSIij8FXjz9GaRa4SujhBkzl7X5A5eY'
sessionStorage.setItem(oidcKey, JSON.stringify(oidcUser))

# Reload page
location.reload()
```

### 2. Test API Calls

After setting the token, navigate through the UI:

- **Dashboard** → Should show stats and health
- **Projects** → Should list applications
- **Deployments** → Should list deployment history
- **Environments** → Should list dev/staging/production
- **Click on a project** → Should show app management controls

## Testing Integration with Shell

The workloads MFE can receive the token from the shell application:

```bash
# Start both shell and workloads-mfe
cd /Users/bramha/development/workspace/plate-platform/plate-mfe

# Terminal 1: Start shell
cd shell && npm run dev

# Terminal 2: Start workloads-mfe
cd workloads-mfe && npm run dev

# Visit shell: http://localhost:3000
# Login via Authentik
# Navigate to Workloads section
# Token should automatically be available via window.__PLATE_AUTH_TOKEN__
```

## Troubleshooting

### Issue: "Failed to fetch" errors

**Cause**: CORS or network connectivity

**Solution**:
```bash
# 1. Verify backend is running
curl http://localhost:8088/api/v1/health

# 2. Check CORS headers
curl -X OPTIONS -v \
  -H "Origin: http://localhost:3004" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Authorization" \
  http://localhost:8088/api/v1/projects
```

### Issue: "Unauthorized" or 401 errors

**Cause**: Invalid or expired token

**Solution**:
1. Get a fresh token (tokens expire in 1 hour)
2. Verify token in JWT debugger: https://jwt.io
3. Check audience claim matches your client ID
4. Verify issuer matches your Authentik URL

### Issue: Token not found

**Cause**: Token not stored correctly

**Solution**:
```javascript
// Check all possible locations
console.log('window.__PLATE_AUTH_TOKEN__:', window.__PLATE_AUTH_TOKEN__)
console.log('localStorage:', localStorage.getItem('plate_auth_token'))
console.log('sessionStorage keys:', Object.keys(sessionStorage))
```

### Issue: JWKS validation fails

**Cause**: Backend can't reach Authentik JWKS URL

**Solution**:
```bash
# Test JWKS URL from backend perspective
curl http://localhost:9000/application/o/plate-local/jwks/

# Should return:
# {"keys": [{"kty":"RSA", ...}]}

# If this fails, check:
# 1. Authentik is running
# 2. Port forwarding is set up (make run-authentik-forward)
# 3. Config has correct JWKS URL
```

## Quick Reference

### Important URLs

- **Authentik Admin**: http://localhost:9000/if/admin
- **Authentik OAuth**: http://localhost:9000/application/o/plate-local/
- **Workloads API**: http://localhost:8088/api/v1
- **API Docs**: http://localhost:8088/docs
- **Shell MFE**: http://localhost:3000
- **Workloads MFE**: http://localhost:3004

### Configuration Files

- **Backend Config**: `/Users/bramha/development/workspace/plate/workloads/config.yaml`
- **MFE Config**: `/Users/bramha/development/workspace/plate-platform/plate-mfe/workloads-mfe/public/config.js`
- **Shell Config**: `/Users/bramha/development/workspace/plate-platform/plate-mfe/shell/public/config.js`

### Environment Variables

You can override config with environment variables:

```bash
# Backend
export AUTH_ENABLED=true
export AUTH_JWKS_URL="http://localhost:9000/application/o/plate-local/jwks/"

# Frontend (via config.js)
# Edit public/config.js before starting
```

## Next Steps

1. ✅ Test standalone mode with manual token
2. ✅ Test integrated mode with shell
3. ⏳ Implement full OIDC flow in workloads-mfe (for standalone auth)
4. ⏳ Add token refresh logic
5. ⏳ Add login/logout UI components
6. ⏳ Deploy to Kubernetes with proper ConfigMaps

---

**Need help?** Check the logs:
- Backend: Check terminal running workloads service
- Frontend: Check browser DevTools console (F12)
- Authentik: Check logs via `docker logs <container_id>`
