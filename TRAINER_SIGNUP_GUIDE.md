# Trainer Signup & Role-Based Access - Complete Guide

## ✅ What's Been Added

### 1. **Role Selection During Signup**
When users register, they can now choose their role:
- **Client** (default) - Regular users tracking their own fitness
- **Trainer** - Professionals managing multiple clients

### 2. **Automatic Role-Based Routing**
- **Trainers** → Redirected to `/trainer` dashboard
- **Clients** → Redirected to `/dashboard`
- Middleware automatically enforces these rules

### 3. **Protected Routes**
- `/trainer/*` routes are now protected
- Only users with `role: "trainer"` can access
- Non-trainers are automatically redirected to `/dashboard`

## 🎯 How to Sign Up as a Trainer

### Step 1: Go to Login Page
Navigate to: `http://localhost:3000/login`

### Step 2: Switch to Register Mode
Click "Don't have an account? Register"

### Step 3: Fill Out the Form
1. **Name**: Your full name
2. **Email**: Your email address
3. **Password**: At least 6 characters
4. **Role Selection**: 
   - ⚪ Client (default)
   - 🔘 **Trainer** ← Select this!

### Step 4: Create Account
Click "Create Account"

### Step 5: Automatic Redirect
You'll be automatically redirected to `/trainer` dashboard

## 🔐 Role-Based Access Control

### What Happens When You Login

**As a Trainer:**
```
Login → Authenticated → Check Role → Redirect to /trainer
```

**As a Client:**
```
Login → Authenticated → Check Role → Redirect to /dashboard
```

### Protected Routes

| Route | Who Can Access | What Happens to Others |
|-------|---------------|----------------------|
| `/trainer` | Trainers only | Redirected to `/dashboard` |
| `/trainer/clients/*` | Trainers only | Redirected to `/dashboard` |
| `/trainer/payments` | Trainers only | Redirected to `/dashboard` |
| `/dashboard` | Everyone | Trainers redirected to `/trainer` |

## 🛠️ Technical Implementation

### Files Modified/Created

1. **`src/app/api/auth/register/route.ts`**
   - Added `role` field to registration schema
   - Accepts `client` or `trainer` role
   - Defaults to `client` if not specified

2. **`src/components/auth/login-form.tsx`**
   - Added role selection radio buttons
   - Role-based redirect after registration
   - Sends role to registration API

3. **`src/lib/auth.ts`**
   - Added role to JWT token
   - Added role to session object
   - Available as `session.user.role`

4. **`src/types/next-auth.d.ts`** (NEW)
   - TypeScript type definitions
   - Extends NextAuth types with `role` field

5. **`src/middleware.ts`** (NEW)
   - Protects `/trainer` routes
   - Automatic role-based redirects
   - Runs on every request

6. **`src/app/(trainer)/layout.tsx`**
   - Server-side role check
   - Navigation bar for trainers
   - Quick links to switch views

## 📊 Database Schema

The `users` table now includes:
```sql
role TEXT DEFAULT 'client'  -- Values: 'client', 'trainer', 'admin'
```

All existing users have `role = 'client'` by default.

## 🎨 UI Changes

### Registration Form Now Shows:

```
┌─────────────────────────────────┐
│  Name:     [________________]   │
│  Email:    [________________]   │
│  Password: [________________]   │
│                                 │
│  I am a:                        │
│  ⚪ Client   🔘 Trainer         │
│                                 │
│  [Create Account]               │
└─────────────────────────────────┘
```

### Trainer Navigation Bar:

```
┌────────────────────────────────────────────────┐
│ Trainer Dashboard                              │
│                  Dashboard | Payments | Client View │
└────────────────────────────────────────────────┘
```

## 🧪 Testing the Feature

### Test Case 1: Register as Trainer
1. Go to `/login`
2. Click "Register"
3. Fill form and select "Trainer"
4. Submit
5. ✅ Should redirect to `/trainer`

### Test Case 2: Register as Client
1. Go to `/login`
2. Click "Register"
3. Fill form and select "Client" (or leave default)
4. Submit
5. ✅ Should redirect to `/dashboard`

### Test Case 3: Access Protection
1. Login as a client
2. Try to visit `/trainer`
3. ✅ Should be redirected to `/dashboard`

### Test Case 4: Trainer Accessing Client View
1. Login as a trainer
2. Click "Client View" in nav
3. ✅ Should see regular dashboard
4. Try to visit `/dashboard` directly
5. ✅ Should be redirected to `/trainer`

## 🔧 Troubleshooting

### "Role is undefined in session"
- Clear your browser cookies
- Log out and log back in
- The role is added to the JWT token on login

### "Still can access /trainer as client"
- Check that middleware.ts is in the `src/` directory
- Restart your dev server: `npm run dev`
- Clear Next.js cache: `rm -rf .next`

### "TypeScript errors about role"
- Make sure `src/types/next-auth.d.ts` exists
- Restart your TypeScript server in VS Code
- Check that the file is included in `tsconfig.json`

## 🚀 Next Steps

Now that role-based access is working, you can:

1. **Add Client Management UI**
   - Create `/trainer/clients/add` page
   - Form to add clients by email

2. **Enhance Navigation**
   - Add role indicator in header
   - Show different menus based on role

3. **Add Admin Role**
   - Extend to support `admin` role
   - Admin can manage both trainers and clients

4. **Role Switching**
   - Allow trainers to switch to "client mode"
   - Useful for trainers who also track their own workouts

## 📝 Summary

✅ Users can now sign up as trainers
✅ Role-based routing is automatic
✅ Trainer routes are protected
✅ Session includes user role
✅ Middleware enforces access control
✅ TypeScript types are updated

The system now fully supports both client and trainer roles with proper access control and automatic routing!
