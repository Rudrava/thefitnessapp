"use client";

const quotes = [
  "The only bad workout is the one that didn't happen.",
  "Your body can stand almost anything. It's your mind that you have to convince.",
  "Success isn't always about greatness. It's about consistency.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "Don't limit your challenges. Challenge your limits.",
  "Strive for progress, not perfection.",
  "The harder you work, the luckier you get.",
  "Discipline is choosing between what you want now and what you want most.",
  "The difference between try and triumph is a little umph.",
  "Small daily improvements over time lead to stunning results.",
  "You don't have to be extreme, just consistent.",
  "The secret of getting ahead is getting started.",
  "It never gets easier. You just get stronger.",
  "Your future self will thank you.",
  "Be stronger than your excuses.",
  "Fall seven times, stand up eight.",
  "The best project you'll ever work on is you.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Believe you can and you're halfway there.",
  "One day or day one. You decide.",
  "Your health is an investment, not an expense.",
  "The body achieves what the mind believes.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Don't stop when you're tired. Stop when you're done.",
  "You're only one workout away from a good mood.",
  "Sweat is just fat crying.",
  "The best time to start was yesterday. The next best time is now.",
  "Motivation is what gets you started. Habit is what keeps you going.",
  "Champions keep playing until they get it right.",
];

export function MotivationQuote() {
  // Pick quote based on day of year for consistency within a day
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      (1000 * 60 * 60 * 24)
  );
  const quote = quotes[dayOfYear % quotes.length];

  return (
    <div className="rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 p-6 text-center">
      <p className="text-lg font-medium italic">&ldquo;{quote}&rdquo;</p>
    </div>
  );
}
