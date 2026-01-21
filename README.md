# Workloads MFE - Application Management UI

A Vue 3 micro frontend for managing applications, deployments, and environments on the Plate platform.

## Features

✅ **Dashboard** - Real-time statistics and system health monitoring  
✅ **Projects** - Browse and manage applications across environments  
✅ **Deployments** - View deployment history and status  
✅ **Environments** - Manage dev, staging, and production environments  
✅ **App Management** - Start, stop, restart, and scale applications  
✅ **Authentication** - Integrated OIDC/OAuth2 with Authentik  
✅ **Cloud Native** - Runtime configuration via config.js  

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Workloads backend running on `http://localhost:8088`
- (Optional) Authentik for authentication on `http://localhost:9000`

### Installation

```bash
npm install
```

### Development

```bash
# Start development server
npm run dev

# Visit http://localhost:3004
```

### Build

```bash
npm run build
# Output: dist/
```

## Configuration

Configuration is loaded at runtime from `public/config.js`:

```javascript
window.__WORKLOADS_CONFIG__ = {
  // API Endpoint
  WORKLOADS_API_URL: 'http://localhost:8088/api/v1',
  
  // Authentication (for standalone mode)
  AUTH_ENABLED: true,
  AUTH_AUTHORITY: 'http://localhost:9000/application/o/plate-local/',
  AUTH_CLIENT_ID: 'your-client-id',
  AUTH_REDIRECT_URI: 'http://localhost:3004/auth/callback',
  
  // Features
  ENABLE_DARK_MODE: true,
  REFRESH_INTERVAL: 30000, // 30 seconds
}
```

### Kubernetes Deployment

Mount config as ConfigMap:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: workloads-mfe-config
data:
  config.js: |
    window.__WORKLOADS_CONFIG__ = {
      WORKLOADS_API_URL: 'https://api.company.com/workloads/v1',
      AUTH_AUTHORITY: 'https://auth.company.com/application/o/plate/',
      ...
    }
---
apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
      - name: workloads-mfe
        volumeMounts:
        - name: config
          mountPath: /usr/share/nginx/html/config.js
          subPath: config.js
      volumes:
      - name: config
        configMap:
          name: workloads-mfe-config
```

## API Integration

The MFE communicates with the workloads backend API:

### Available Endpoints

- `GET /api/v1/dashboard/stats` - Dashboard statistics
- `GET /api/v1/dashboard/health` - System health
- `GET /api/v1/projects` - List projects
- `GET /api/v1/deployments` - List deployments
- `GET /api/v1/environments` - List environments
- `GET /api/v1/apps/{name}/status` - App status
- `POST /api/v1/apps/{name}/start` - Start app
- `POST /api/v1/apps/{name}/stop` - Stop app
- `POST /api/v1/apps/{name}/restart` - Restart app
- `POST /api/v1/apps/{name}/scale` - Scale app

### Authentication

The API service automatically retrieves tokens from:

1. `window.__PLATE_AUTH_TOKEN__` (set by shell)
2. `localStorage.getItem('plate_auth_token')`
3. `sessionStorage` (OIDC user object)

See [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) for detailed authentication setup.

## Project Structure

```
workloads-mfe/
├── public/
│   ├── config.js              # Runtime configuration
│   └── vite.svg
├── src/
│   ├── services/
│   │   └── workloadsApi.js    # API client
│   ├── views/
│   │   ├── DashboardView.vue  # Dashboard page
│   │   ├── ProjectsView.vue   # Projects list
│   │   ├── DeploymentsView.vue # Deployments table
│   │   ├── EnvironmentsView.vue # Environments grid
│   │   └── AppManagementView.vue # App controls
│   ├── router/
│   │   └── index.js           # Vue Router
│   ├── App.vue                # Root component
│   ├── main.js                # Entry point
│   └── style.css              # Tailwind styles
├── index.html
├── vite.config.js             # Vite + Module Federation
└── package.json
```

## Module Federation

This MFE can be consumed by the shell application:

```javascript
// vite.config.js
export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'workloadsMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './WorkloadsApp': './src/App.vue',
      },
      shared: ['vue', 'vue-router']
    })
  ]
})
```

## Development Workflow

### Standalone Mode

Run the MFE independently:

```bash
npm run dev
# Visit http://localhost:3004
```

### Integrated Mode

Run with the shell:

```bash
# Terminal 1: Start shell
cd ../shell && npm run dev

# Terminal 2: Start workloads-mfe
npm run dev

# Visit http://localhost:3000
# Navigate to Workloads section
```

## Testing

### Manual Testing

1. **Health Check**: Visit dashboard, verify stats load
2. **Projects**: Browse projects, filter by environment
3. **Deployments**: View deployment table
4. **Environments**: Check environment cards
5. **App Management**: Click project → Test start/stop/restart/scale

### With Authentication

See [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) for:
- Getting tokens from Authentik
- Testing with bearer token
- Troubleshooting auth issues

### API Testing

```bash
# Test without auth
curl http://localhost:8088/api/v1/health

# Test with auth
TOKEN="your-jwt-token"
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:8088/api/v1/projects
```

## Troubleshooting

### API Errors

**Issue**: "Failed to fetch"

**Solution**:
- Check backend is running: `curl http://localhost:8088/api/v1/health`
- Verify CORS headers in backend
- Check browser console for details

### Authentication Errors

**Issue**: 401 Unauthorized

**Solution**:
- Verify token is present: `workloadsApi.getAuthToken()`
- Check token expiry (tokens last 1 hour)
- Get fresh token from Authentik

### CORS Issues

**Issue**: CORS policy errors

**Solution**:
- Backend must allow `http://localhost:3004`
- Check `Access-Control-Allow-Origin` header
- Verify `Authorization` is in `Access-Control-Allow-Headers`

## Environment Variables

### Backend Configuration

Edit `workloads/config.yaml`:

```yaml
port: "8088"

auth:
  enabled: true
  provider: "authentik"
  jwks_url: "http://localhost:9000/application/o/plate-local/jwks/"
  issuer: "http://localhost:9000/application/o/plate-local/"
  audience: "your-client-id"
```

### Frontend Configuration

Edit `public/config.js` before building:

```javascript
WORKLOADS_API_URL: 'https://api.production.com/workloads/v1'
```

## Contributing

1. Create feature branch
2. Make changes
3. Test standalone and integrated modes
4. Update documentation
5. Submit PR

## Links

- **Backend API**: [workloads/README.md](../../../plate/workloads/README.md)
- **Authentication Guide**: [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md)
- **Shell Integration**: [../shell/README.md](../shell/README.md)
- **API Docs**: http://localhost:8088/docs

## License

MIT
