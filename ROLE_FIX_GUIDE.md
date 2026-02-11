# Quick Fix for Trainer Role Issue

## 🐛 The Problem

Your session doesn't have the `role` field because:
1. You logged in before we added role support
2. The session is cached and doesn't include the role
3. Need to log out and log back in to refresh the session

## ✅ Solution Steps

### Step 1: Check Your Current Session
Visit: `http://localhost:3000/debug`

This will show you:
- Your current session data
- Whether role is set
- Your user details

### Step 2: Update Your User Role in Database

**Option A: Using Drizzle Studio**
```bash
npm run db:studio
```
Then:
1. Open the `users` table
2. Find your user
3. Set `role` to `"trainer"`
4. Save

**Option B: Using SQL**
```bash
# Open SQLite
sqlite3 fitness.db

# Update your user (replace with your email)
UPDATE users SET role = 'trainer' WHERE email = 'your-email@example.com';

# Verify
SELECT email, role FROM users;

# Exit
.exit
```

### Step 3: Log Out and Log Back In

1. Go to your app
2. Click logout (or clear cookies)
3. Log back in
4. Your session will now have the role!

### Step 4: Verify It Works

1. Visit `/debug` again
2. Check that `role: "trainer"` is shown
3. Try visiting `/trainer`
4. Should work without redirecting!

## 🔍 Debugging

### If role is still not showing:

1. **Clear browser cookies**
   - Open DevTools → Application → Cookies
   - Delete all cookies for localhost:3000

2. **Check database**
   ```bash
   sqlite3 fitness.db "SELECT email, role FROM users;"
   ```

3. **Restart dev server**
   ```bash
   # Stop server (Ctrl+C)
   pnpm run dev
   ```

### If you keep getting redirected:

1. Make sure you're logged in as a user with `role = 'trainer'`
2. Check `/debug` to see your actual role
3. Look at server logs for any errors

## 📝 Why This Happened

1. **Session is cached** - NextAuth caches the session
2. **Role added later** - We added role support after you created your account
3. **Need fresh login** - Logging out/in creates a new session with role

## 🎯 Quick Test

After logging back in, test these:

```
✅ Visit /debug → Should show role: "trainer"
✅ Visit /trainer → Should work (not redirect)
✅ Visit /dashboard → Should redirect to /trainer
```

## 💡 For New Users

New users who sign up now will automatically have:
- Role selected during signup
- Role included in session from the start
- No need to manually update database

## 🔧 Manual Role Update Script

If you want to update multiple users:

```sql
-- Make all existing users clients
UPDATE users SET role = 'client' WHERE role IS NULL;

-- Make specific user a trainer
UPDATE users SET role = 'trainer' WHERE email = 'trainer@example.com';

-- Check all users
SELECT id, email, name, role FROM users;
```

## ✅ Expected Behavior After Fix

| User Role | Visits /dashboard | Visits /trainer |
|-----------|------------------|-----------------|
| trainer   | → Redirects to /trainer | ✅ Shows trainer dashboard |
| client    | ✅ Shows client dashboard | → Redirects to /dashboard |
| null/undefined | ✅ Shows client dashboard | → Redirects to /dashboard |

The key is: **Log out and log back in** to refresh your session with the role field!
