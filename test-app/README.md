# Auth Service Next.js - Test Application

Comprehensive test application for [@benbraide/auth-service-nextjs](https://github.com/benbraide/auth-service-nextjs) package. This app demonstrates and tests all features including components, hooks, event callbacks, dialog handlers, and PostMessage communication.

## Features Tested

### Components
- ✅ **AccountSwitcherProvider** - Context provider with full configuration
- ✅ **AccountSwitcher** - Iframe widget (embedded + dropdown)
- ✅ **AccountAvatar** - Clickable avatar component

### Hooks
- ✅ **useSession()** - Session state management
- ✅ **useUser()** - Current user access
- ✅ **useAccountSwitcher()** - Account operations

### Account Operations
- ✅ Switch Account
- ✅ Add Account
- ✅ Manage Account
- ✅ Update Avatar
- ✅ Logout Account
- ✅ Logout All
- ✅ Refresh Session

### Event Handlers
- ✅ onSessionChange
- ✅ onAccountChange
- ✅ onError
- ✅ onResize
- ✅ Dialog handlers (confirm, prompt, alert)
- ✅ Navigation handlers

### Advanced Features
- ✅ PostMessage Protocol (READY, HANDSHAKE, SESSION_CHANGED, etc.)
- ✅ Auto-resize functionality
- ✅ Debug mode logging
- ✅ Real-time event monitoring
- ✅ Error handling

## Prerequisites

- Node.js 18+ or higher
- npm or yarn

## Installation

1. **Navigate to the test-app directory:**
   ```bash
   cd test-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```

4. **Edit `.env.local` and fill in your values:**
   ```env
   NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com
   NEXT_PUBLIC_AUTH_SERVICE_URL=https://auth.yourdomain.com
   BACKEND_TOKEN_ENDPOINT=https://api.yourdomain.com/api/account-switcher/token
   NEXT_PUBLIC_DEBUG_MODE=true
   ```

## Running the App

### Development Mode

```bash
npm run dev
```

The app will start on [http://localhost:8100](http://localhost:8100) (or the port specified in your `.env.local`).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
test-app/
├── app/
│   ├── layout.tsx                    # Root layout with AccountSwitcherProvider
│   ├── page.tsx                      # Main dashboard page
│   ├── globals.css                   # Global Tailwind styles
│   └── api/
│       └── account-switcher/
│           └── token/
│               └── route.ts          # Token API endpoint
├── components/
│   ├── TestDashboard.tsx            # Main test interface
│   ├── EventLogger.tsx              # Real-time PostMessage event logger
│   ├── SessionDisplay.tsx           # Session state display
│   ├── AccountOperations.tsx        # Account operation test buttons
│   ├── DialogTests.tsx              # Dialog handler tests
│   └── ConfigDisplay.tsx            # Configuration display
├── .env.local.example               # Environment variable template
├── package.json                      # Dependencies and scripts
├── tsconfig.json                     # TypeScript configuration
├── next.config.ts                    # Next.js configuration
├── tailwind.config.ts               # Tailwind CSS configuration
└── README.md                         # This file
```

## Using the Test Dashboard

### 1. Configuration Panel
- Shows current environment variables
- Displays configuration status
- Quick setup guide

### 2. Session Display
- Real-time session state
- Current user information
- List of all accounts
- Authentication status

### 3. Account Operations Panel
Test all account operations:
- **Switch Account**: Enter a UUID to switch accounts
- **Add Account**: Navigate to add account flow
- **Manage Account**: Navigate to account management
- **Update Avatar**: Navigate to avatar update page
- **Logout Account**: Logout a specific account by UUID
- **Logout All**: Logout all accounts
- **Refresh Session**: Refresh current session state

### 4. Dialog Tests
Test dialog handlers:
- Confirm dialogs (Yes/No prompts)
- Prompt dialogs (Text input)
- Alert dialogs (Acknowledgment)

### 5. Event Logger
- Real-time PostMessage event monitoring
- Filter events by type
- Pause/Resume logging
- Clear logs

### 6. Account Switcher Widget
Two implementations:
- **Dropdown**: Click avatar in header
- **Embedded**: Full widget at bottom of page

## Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_BACKEND_URL` | Yes | Your backend API URL | `https://api.yourdomain.com` |
| `NEXT_PUBLIC_AUTH_SERVICE_URL` | Yes | Auth service iframe origin | `https://auth.yourdomain.com` |
| `BACKEND_TOKEN_ENDPOINT` | No | Backend token endpoint | `https://api.yourdomain.com/api/account-switcher/token` |
| `NEXT_PUBLIC_DEBUG_MODE` | No | Enable debug logging | `true` or `false` |

## API Integration

The test app expects a `/api/account-switcher/token` endpoint that returns:

```json
{
  "token": "eyJ...",
  "embed_url": "https://auth.example.com/widgets/embed?token=eyJ...",
  "expires_at": "2025-10-02 01:30:00"
}
```

### Mock Mode

If `BACKEND_TOKEN_ENDPOINT` is not configured, the app uses mock data for testing:

```typescript
{
  token: 'mock-token-' + Date.now(),
  embed_url: `${authServiceUrl}/widgets/embed?token=mock-token-${Date.now()}`,
  expires_at: new Date(Date.now() + 3600000).toISOString()
}
```

## Customization

### Custom Dialog Handlers

Replace default browser dialogs in [app/layout.tsx](app/layout.tsx):

```typescript
onConfirmRequest={async (payload) => {
  // Use your UI library (e.g., SweetAlert2, Radix UI)
  const result = await Swal.fire({
    title: payload.title,
    text: payload.message,
    icon: payload.variant === 'danger' ? 'warning' : 'question',
    showCancelButton: true,
  });
  return result.isConfirmed;
}}
```

### Custom Navigation Handlers

Override navigation behavior in [app/layout.tsx](app/layout.tsx):

```typescript
onNavigateToAddAccount={(url) => {
  // Use Next.js router instead of window.location
  router.push(url);
}}
```

## Troubleshooting

### CORS Errors
If you see CORS errors in the console:
- Ensure `NEXT_PUBLIC_AUTH_SERVICE_URL` matches the iframe origin
- Check that your backend allows requests from `http://localhost:8100`

### Token Endpoint Errors
If token fetching fails:
- Verify `BACKEND_TOKEN_ENDPOINT` is correct
- Check that your backend is running and accessible
- Review the API route in `app/api/account-switcher/token/route.ts`

### PostMessage Events Not Appearing
If events don't show in the logger:
- Enable debug mode: `NEXT_PUBLIC_DEBUG_MODE=true`
- Check browser console for errors
- Verify iframe loads successfully

## TypeScript

This app is fully typed with TypeScript. Run type checking:

```bash
npm run type-check
```

## Development

The app uses:
- **Next.js 14+** with App Router
- **React 18+**
- **TypeScript 5+**
- **Tailwind CSS 3+**
- **@benbraide/auth-service-nextjs** (local package)

## Contributing

This is a test application. To contribute to the main package, see the [main repository](https://github.com/benbraide/auth-service-nextjs).

## License

MIT

## Support

For issues related to:
- **Test app**: File an issue in the main repository
- **Package features**: See the [main README](../README.md)
- **Integration questions**: Check the [documentation](../README.md)
