# Edge Runtime Fix - Middleware Issue

## 🐛 The Problem

**Error:**
```
Error: The edge runtime does not support Node.js 'fs' module.
A Node.js module is loaded ('path' at line 4) which is not supported in the Edge Runtime.
```

**Root Cause:**
- Next.js middleware runs in the **Edge Runtime** (not Node.js runtime)
- Edge Runtime doesn't support Node.js modules like `fs`, `path`, `better-sqlite3`
- Our middleware was importing `auth()` from `@/lib/auth`
- `auth()` imports the database (`@/lib/db`)
- Database uses `better-sqlite3` which requires Node.js APIs

**Import Chain:**
```
middleware.ts 
  → auth.ts 
    → db/index.ts 
      → better-sqlite3 (requires Node.js) ❌
```

## ✅ The Solution

**Use `getToken()` instead of `auth()`**

```typescript
// ❌ Before (doesn't work in Edge Runtime)
import { auth } from "@/lib/auth";
const session = await auth();

// ✅ After (works in Edge Runtime)
import { getToken } from "next-auth/jwt";
const token = await getToken({ 
  req: request,
  secret: process.env.AUTH_SECRET,
});
```

## 🔍 Why This Works

1. **`getToken()` is Edge-compatible**
   - Only verifies JWT tokens
   - No database access needed
   - Uses Web Crypto API (available in Edge Runtime)

2. **Token contains all needed data**
   - `token.id` - User ID
   - `token.role` - User role (we added this in auth callbacks)
   - `token.email` - User email

3. **No database import**
   - Avoids importing `better-sqlite3`
   - Keeps middleware lightweight
   - Faster execution

## 📝 What Changed

**File: `src/middleware.ts`**

```typescript
// Changed from:
import { auth } from "@/lib/auth";
const session = await auth();
if (session.user.role !== "trainer") { ... }

// To:
import { getToken } from "next-auth/jwt";
const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
if (token.role !== "trainer") { ... }
```

## 🎯 Key Differences

| Feature | `auth()` | `getToken()` |
|---------|----------|--------------|
| Runtime | Node.js only | Edge Runtime ✅ |
| Database access | Yes | No |
| Returns | Full session object | JWT payload |
| Speed | Slower (DB query) | Faster (JWT verify) |
| Use in | API routes, pages | Middleware |

## ⚙️ Environment Variable Required

Make sure `AUTH_SECRET` is set in `.env.local`:
```bash
AUTH_SECRET=your-secret-key-here
```

This is needed for JWT verification in the middleware.

## 🧪 Testing

After this fix, the middleware should work without errors:

1. **Login as trainer** → Should redirect to `/trainer` ✅
2. **Login as client** → Should redirect to `/dashboard` ✅
3. **Client tries `/trainer`** → Redirected to `/dashboard` ✅
4. **Trainer tries `/dashboard`** → Redirected to `/trainer` ✅

## 📚 Learn More

- [Next.js Edge Runtime](https://nextjs.org/docs/api-reference/edge-runtime)
- [NextAuth.js getToken](https://next-auth.js.org/configuration/nextjs#gettoken)
- [Middleware in Next.js](https://nextjs.org/docs/app/building-your-application/routing/middleware)

## 🎉 Result

✅ Middleware now works in Edge Runtime
✅ No more Node.js module errors
✅ Role-based routing still functions correctly
✅ Faster middleware execution
