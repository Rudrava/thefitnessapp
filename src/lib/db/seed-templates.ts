import { db } from "./index";
import { workoutTemplates, templateExercises } from "./schema";

const weightLossTemplates = [
  {
    name: "Beginner Fat Burn Circuit",
    description: "A beginner-friendly circuit combining cardio and bodyweight exercises for maximum fat burn",
    category: "weight_loss",
    isPublic: true,
    exercises: [
      { name: "Jumping Jacks", type: "cardio", sets: 3, duration: 60, order: 1 },
      { name: "Bodyweight Squats", type: "strength", sets: 3, reps: 15, order: 2 },
      { name: "Push-ups", type: "strength", sets: 3, reps: 10, order: 3 },
      { name: "Mountain Climbers", type: "cardio", sets: 3, duration: 45, order: 4 },
      { name: "Plank", type: "strength", sets: 3, duration: 30, order: 5 },
    ],
  },
  {
    name: "HIIT Cardio Blast",
    description: "High-intensity interval training for rapid calorie burn",
    category: "weight_loss",
    isPublic: true,
    exercises: [
      { name: "Burpees", type: "cardio", sets: 4, reps: 10, order: 1 },
      { name: "High Knees", type: "cardio", sets: 4, duration: 30, order: 2 },
      { name: "Jump Squats", type: "cardio", sets: 4, reps: 12, order: 3 },
      { name: "Running in Place", type: "cardio", sets: 4, duration: 60, order: 4 },
    ],
  },
  {
    name: "Walking & Light Cardio",
    description: "Low-impact cardio routine perfect for beginners or recovery days",
    category: "weight_loss",
    isPublic: true,
    exercises: [
      { name: "Brisk Walking", type: "cardio", sets: 1, distance: 3.0, duration: 1800, order: 1 },
      { name: "Light Jogging", type: "cardio", sets: 3, distance: 0.5, duration: 300, order: 2 },
      { name: "Cycling", type: "cardio", sets: 1, distance: 5.0, duration: 1200, order: 3 },
    ],
  },
  {
    name: "Full Body Strength & Cardio",
    description: "Balanced workout combining strength training with cardio intervals",
    category: "weight_loss",
    isPublic: true,
    exercises: [
      { name: "Dumbbell Squats", type: "strength", sets: 4, reps: 12, weight: 10, order: 1 },
      { name: "Jump Rope", type: "cardio", sets: 3, duration: 60, order: 2 },
      { name: "Dumbbell Bench Press", type: "strength", sets: 4, reps: 10, weight: 15, order: 3 },
      { name: "Rowing Machine", type: "cardio", sets: 3, distance: 0.5, duration: 180, order: 4 },
      { name: "Lunges", type: "strength", sets: 3, reps: 12, order: 5 },
      { name: "Battle Ropes", type: "cardio", sets: 3, duration: 45, order: 6 },
    ],
  },
  {
    name: "Core & Cardio Combo",
    description: "Focus on core strength while maintaining elevated heart rate",
    category: "weight_loss",
    isPublic: true,
    exercises: [
      { name: "Bicycle Crunches", type: "strength", sets: 3, reps: 20, order: 1 },
      { name: "Jumping Jacks", type: "cardio", sets: 3, duration: 45, order: 2 },
      { name: "Russian Twists", type: "strength", sets: 3, reps: 30, order: 3 },
      { name: "High Knees", type: "cardio", sets: 3, duration: 45, order: 4 },
      { name: "Plank to Downward Dog", type: "strength", sets: 3, reps: 10, order: 5 },
      { name: "Burpees", type: "cardio", sets: 3, reps: 8, order: 6 },
    ],
  },
];

export async function seedWeightLossTemplates(userId: string) {
  console.log("Seeding weight loss templates...");

  for (const template of weightLossTemplates) {
    const [insertedTemplate] = await db
      .insert(workoutTemplates)
      .values({
        userId,
        name: template.name,
        description: template.description,
        category: template.category,
        isPublic: template.isPublic,
      })
      .returning();

    const exercisesToInsert = template.exercises.map((ex) => ({
      templateId: insertedTemplate.id,
      exerciseId: `ex_${ex.name.toLowerCase().replace(/\s+/g, "_")}`,
      exerciseName: ex.name,
      exerciseType: ex.type,
      order: ex.order,
      defaultSets: ex.sets,
      defaultReps: ex.reps || null,
      defaultWeight: ex.weight || null,
      defaultDistance: ex.distance || null,
      defaultDuration: ex.duration || null,
    }));

    await db.insert(templateExercises).values(exercisesToInsert);
  }

  console.log(`✓ Created ${weightLossTemplates.length} weight loss templates`);
}
