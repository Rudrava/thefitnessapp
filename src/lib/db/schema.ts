import {
  sqliteTable,
  text,
  integer,
  real,
  primaryKey,
} from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// ─── NextAuth Tables ────────────────────────────────────────────────────────

export const users = sqliteTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: integer("emailVerified", { mode: "timestamp_ms" }),
  image: text("image"),
  password: text("password"), // hashed, null for OAuth users
  role: text("role").default("client"), // client, trainer, admin
});

export const accounts = sqliteTable(
  "accounts",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ]
);

export const sessions = sqliteTable("sessions", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
});

export const verificationTokens = sqliteTable(
  "verificationTokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

// ─── App Tables ─────────────────────────────────────────────────────────────

export const workouts = sqliteTable("workouts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  date: text("date").notNull(), // ISO date string YYYY-MM-DD
  duration: integer("duration"), // minutes
  notes: text("notes"),
  completedAt: text("completedAt"), // ISO timestamp or null if in-progress
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const workoutExercises = sqliteTable("workout_exercises", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  workoutId: text("workoutId")
    .notNull()
    .references(() => workouts.id, { onDelete: "cascade" }),
  exerciseId: text("exerciseId").notNull(), // references Free Exercise DB id
  exerciseName: text("exerciseName").notNull(),
  order: integer("order").notNull(),
});

export const workoutSets = sqliteTable("workout_sets", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  workoutExerciseId: text("workoutExerciseId")
    .notNull()
    .references(() => workoutExercises.id, { onDelete: "cascade" }),
  setNumber: integer("setNumber").notNull(),
  reps: integer("reps"),
  weight: real("weight"), // in kg or lbs (for strength)
  distance: real("distance"), // in km or miles (for cardio)
  duration: integer("duration"), // in seconds (for cardio)
  completed: integer("completed", { mode: "boolean" }).default(false),
});

export const workoutTemplates = sqliteTable("workout_templates", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"), // weight_loss, muscle_gain, cardio, etc.
  isPublic: integer("isPublic", { mode: "boolean" }).default(false),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const templateExercises = sqliteTable("template_exercises", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  templateId: text("templateId")
    .notNull()
    .references(() => workoutTemplates.id, { onDelete: "cascade" }),
  exerciseId: text("exerciseId").notNull(),
  exerciseName: text("exerciseName").notNull(),
  exerciseType: text("exerciseType").notNull(), // strength, cardio
  order: integer("order").notNull(),
  defaultSets: integer("defaultSets").default(3),
  defaultReps: integer("defaultReps").default(10),
  defaultWeight: real("defaultWeight"),
  defaultDistance: real("defaultDistance"),
  defaultDuration: integer("defaultDuration"),
});

export const weightEntries = sqliteTable("weight_entries", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  weight: real("weight").notNull(), // in kg or lbs
  date: text("date").notNull(), // ISO date YYYY-MM-DD
  notes: text("notes"),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const smokingLog = sqliteTable("smoking_log", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // ISO date YYYY-MM-DD
  cigarettes: integer("cigarettes").notNull().default(0),
  notes: text("notes"),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const progressPhotos = sqliteTable("progress_photos", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  imagePath: text("imagePath").notNull(),
  date: text("date").notNull(), // ISO date YYYY-MM-DD
  notes: text("notes"),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const personalRecords = sqliteTable("personal_records", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  exerciseId: text("exerciseId").notNull(),
  exerciseName: text("exerciseName").notNull(),
  weight: real("weight").notNull(),
  reps: integer("reps").notNull(),
  date: text("date").notNull(),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

// ─── Trainer-Client Tables ──────────────────────────────────────────────────

export const trainerClients = sqliteTable("trainer_clients", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  trainerId: text("trainerId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  clientId: text("clientId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  startDate: text("startDate").notNull(),
  endDate: text("endDate"),
  status: text("status").default("active"), // active, inactive, pending
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const clientPayments = sqliteTable("client_payments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  trainerClientId: text("trainerClientId")
    .notNull()
    .references(() => trainerClients.id, { onDelete: "cascade" }),
  amount: real("amount").notNull(),
  dueDate: text("dueDate").notNull(),
  paidDate: text("paidDate"),
  status: text("status").default("pending"), // pending, paid, overdue
  notes: text("notes"),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const assignedTemplates = sqliteTable("assigned_templates", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  templateId: text("templateId")
    .notNull()
    .references(() => workoutTemplates.id, { onDelete: "cascade" }),
  clientId: text("clientId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  trainerId: text("trainerId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  assignedDate: text("assignedDate").notNull(),
  scheduledDate: text("scheduledDate"),
  notes: text("notes"),
  createdAt: text("createdAt")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

// ─── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  workouts: many(workouts),
  workoutTemplates: many(workoutTemplates),
  weightEntries: many(weightEntries),
  smokingLog: many(smokingLog),
  progressPhotos: many(progressPhotos),
  personalRecords: many(personalRecords),
}));

export const workoutsRelations = relations(workouts, ({ one, many }) => ({
  user: one(users, { fields: [workouts.userId], references: [users.id] }),
  exercises: many(workoutExercises),
}));

export const workoutExercisesRelations = relations(
  workoutExercises,
  ({ one, many }) => ({
    workout: one(workouts, {
      fields: [workoutExercises.workoutId],
      references: [workouts.id],
    }),
    sets: many(workoutSets),
  })
);

export const workoutSetsRelations = relations(workoutSets, ({ one }) => ({
  exercise: one(workoutExercises, {
    fields: [workoutSets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
}));

export const workoutTemplatesRelations = relations(
  workoutTemplates,
  ({ one, many }) => ({
    user: one(users, {
      fields: [workoutTemplates.userId],
      references: [users.id],
    }),
    exercises: many(templateExercises),
  })
);

export const templateExercisesRelations = relations(
  templateExercises,
  ({ one }) => ({
    template: one(workoutTemplates, {
      fields: [templateExercises.templateId],
      references: [workoutTemplates.id],
    }),
  })
);

export const trainerClientsRelations = relations(
  trainerClients,
  ({ one, many }) => ({
    trainer: one(users, {
      fields: [trainerClients.trainerId],
      references: [users.id],
    }),
    client: one(users, {
      fields: [trainerClients.clientId],
      references: [users.id],
    }),
    payments: many(clientPayments),
  })
);

export const clientPaymentsRelations = relations(
  clientPayments,
  ({ one }) => ({
    trainerClient: one(trainerClients, {
      fields: [clientPayments.trainerClientId],
      references: [trainerClients.id],
    }),
  })
);

export const assignedTemplatesRelations = relations(
  assignedTemplates,
  ({ one }) => ({
    template: one(workoutTemplates, {
      fields: [assignedTemplates.templateId],
      references: [workoutTemplates.id],
    }),
    client: one(users, {
      fields: [assignedTemplates.clientId],
      references: [users.id],
    }),
    trainer: one(users, {
      fields: [assignedTemplates.trainerId],
      references: [users.id],
    }),
  })
);
