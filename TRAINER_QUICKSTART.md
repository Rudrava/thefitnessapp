# Quick Start Guide - Trainer Features

## 🚀 What's Been Built

### Database Changes
Your database now supports:
- **User roles** (client/trainer/admin)
- **Cardio exercises** (distance + duration tracking)
- **Strength exercises** (weight + reps tracking)
- **Trainer-client relationships**
- **Payment tracking**
- **Template categories** (weight_loss, muscle_gain, etc.)

### New Pages Created

#### For Trainers:
1. **`/trainer`** - Main dashboard
   - View all clients
   - See pending payments
   - Quick stats overview

2. **`/trainer/clients/[clientId]`** - Client detail view
   - View client's workout history
   - See weight progress charts
   - Track client stats

3. **`/trainer/payments`** - Payment management
   - Track all payments
   - Mark payments as paid
   - See overdue payments

### API Endpoints Created

```
GET    /api/trainer/clients              # List all clients
POST   /api/trainer/clients              # Add new client
GET    /api/trainer/clients/[clientId]   # Get client details
GET    /api/trainer/payments             # List payments
POST   /api/trainer/payments             # Create payment
PATCH  /api/trainer/payments/[id]        # Update payment status
```

## 🎯 How to Test

### 1. Access Trainer Dashboard
```
Navigate to: http://localhost:3000/trainer
```

### 2. Add a Client (Manual Database Entry for Now)
Since we haven't built the UI yet, you can add a trainer-client relationship via the database:

```sql
-- First, update a user to be a trainer
UPDATE users SET role = 'trainer' WHERE email = 'your-email@example.com';

-- Then create a client relationship
INSERT INTO trainer_clients (id, trainerId, clientId, startDate, status)
VALUES (
  'tc_' || lower(hex(randomblob(16))),
  'trainer-user-id',
  'client-user-id',
  '2026-02-01',
  'active'
);
```

### 3. Add a Payment Record
```sql
INSERT INTO client_payments (id, trainerClientId, amount, dueDate, status)
VALUES (
  'pay_' || lower(hex(randomblob(16))),
  'trainer-client-id',
  100.00,
  '2026-03-01',
  'pending'
);
```

## 📋 Weight Loss Templates

5 pre-built templates are ready to be seeded:
1. Beginner Fat Burn Circuit
2. HIIT Cardio Blast
3. Walking & Light Cardio
4. Full Body Strength & Cardio
5. Core & Cardio Combo

To seed them, you'll need to:
1. Create a system user or use your trainer account
2. Run the seed function from `src/lib/db/seed-templates.ts`

## ⚠️ Known Limitations

### What Works:
✅ Database schema supports cardio and strength exercises
✅ Trainer can view client workouts and weight progress
✅ Payment tracking system is functional
✅ Template categories are supported

### What Needs Work:
❌ Workout creation UI doesn't distinguish cardio vs strength yet
❌ Calendar is basic, not Google Calendar-style
❌ No UI to add clients (API exists, UI needed)
❌ Template assignment UI not built yet
❌ No role-based access control in UI (anyone can access /trainer)

## 🔨 Next Priority Tasks

### 1. Exercise Type Detection (HIGH PRIORITY)
The workout creation form needs to:
- Detect if an exercise is cardio or strength
- Show appropriate fields (distance/duration OR weight/reps)
- Save data to correct fields

### 2. Add Client UI (MEDIUM PRIORITY)
Create `/trainer/clients/add` page with form:
- Email input to find client
- Start date picker
- Initial payment setup

### 3. Calendar Enhancement (HIGH PRIORITY)
Replace current calendar with:
- Month/week/day views
- Drag-and-drop scheduling
- Visual workout indicators
- Integration with assigned templates

### 4. Role-Based Access (HIGH PRIORITY)
Add middleware to:
- Check user role before allowing trainer access
- Redirect non-trainers to appropriate pages
- Show/hide trainer navigation based on role

## 💡 Quick Wins You Can Implement

1. **Add Navigation Link**: Add a "Trainer Dashboard" link to your main navigation
2. **Role Toggle**: Add a simple toggle in user settings to switch between client/trainer views
3. **Payment Reminders**: Add a notification badge for overdue payments
4. **Template Seeding**: Create a simple admin page to seed the weight loss templates

## 🐛 Troubleshooting

### "Cannot access /trainer"
- Make sure you're logged in
- Check that the route exists: `src/app/(trainer)/trainer/page.tsx`

### "No clients showing"
- You need to manually add trainer-client relationships for now
- Use the SQL commands above or create the add client UI

### "Workouts not showing cardio data"
- The data is there, but the UI needs updating
- Check the workout detail page to add distance/duration display

## 📚 File Structure

```
src/
├── app/
│   ├── (trainer)/
│   │   ├── layout.tsx                    # Trainer route wrapper
│   │   └── trainer/
│   │       ├── page.tsx                  # Main dashboard
│   │       ├── clients/
│   │       │   └── [clientId]/
│   │       │       └── page.tsx          # Client detail
│   │       └── payments/
│   │           └── page.tsx              # Payment management
│   └── api/
│       └── trainer/
│           ├── clients/
│           │   ├── route.ts              # List/add clients
│           │   └── [clientId]/
│           │       └── route.ts          # Client details
│           └── payments/
│               ├── route.ts              # List/create payments
│               └── [paymentId]/
│                   └── route.ts          # Update payment
├── lib/
│   └── db/
│       ├── schema.ts                     # Updated with new tables
│       └── seed-templates.ts             # Weight loss templates
└── components/
    └── shared/
        └── data-importer.tsx             # CSV/manual import (existing)
```

## 🎓 Learning Resources

If you want to enhance the calendar:
- [react-big-calendar](https://github.com/jquense/react-big-calendar)
- [FullCalendar](https://fullcalendar.io/docs/react)

For role-based access:
- NextAuth.js callbacks for role checking
- Middleware for route protection

## 📞 Support

Check `IMPLEMENTATION_SUMMARY.md` for a complete list of what's done and what's pending.
