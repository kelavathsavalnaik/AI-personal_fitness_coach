import { Router, Response } from 'express';
import { db } from './db';
import { requireAuth, AuthenticatedRequest, hashPassword, comparePassword, generateToken } from './auth';
import { generateAIWorkoutPlan, generateAINutritionPlan, chatWithFitnessCoach } from './gemini';
import { generateMLRecommendation } from './ml';
import { calculateBMI, getBMICategory, calculateBMR, calculateTDEE, calculateTargetCalories, calculateIdealHydration } from '../src/utils/fitness_math';
import { FitnessProfile, DayWorkout } from '../src/types';

export const apiRouter = Router();

// ==================== AUTHENTICATION ROUTES ====================

// POST /api/auth/register
apiRouter.post('/auth/register', (req, res: Response): void => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ error: 'All fields (name, email, password) are required.' });
    return;
  }

  if (confirmPassword && password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email address already exists.' });
    return;
  }

  const passwordHash = hashPassword(password);
  const result = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)').run(
    name.trim(),
    normalizedEmail,
    passwordHash
  );

  const userId = Number(result.lastInsertRowid);

  // Initialize default user settings
  db.prepare(`
    INSERT INTO user_settings (user_id, theme, email_notifications, workout_reminders, weekly_summary)
    VALUES (?, 'dark', 1, 1, 1)
  `).run(userId);

  const token = generateToken({ userId, email: normalizedEmail });
  res.status(201).json({
    message: 'Registration successful!',
    token,
    user: { id: userId, name: name.trim(), email: normalizedEmail },
  });
});

// POST /api/auth/login
apiRouter.post('/auth/login', (req, res: Response): void => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail) as any;

  if (!user || !comparePassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = generateToken({ userId: user.id, email: user.email });
  res.json({
    message: 'Login successful',
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// POST /api/auth/logout
apiRouter.post('/auth/logout', (_req, res: Response): void => {
  res.json({ message: 'Successfully logged out.' });
});

// GET /api/auth/me
apiRouter.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const user = db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?').get(req.userId) as any;
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as any;
  res.json({ user, profile: profile || null });
});

// ==================== PROFILE ROUTES ====================

// GET /api/profile
apiRouter.get('/profile', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as any;
  res.json({ profile: profile || null });
});

// POST /api/profile & PUT /api/profile
const saveProfileHandler = (req: AuthenticatedRequest, res: Response): void => {
  const {
    full_name,
    age,
    gender,
    height,
    weight,
    fitness_level,
    fitness_goal,
    medical_conditions,
    exercise_restrictions,
    equipment,
    workout_duration,
    workout_frequency,
    dietary_preferences,
    food_allergies,
  } = req.body;

  if (!full_name || !age || !gender || !height || !weight || !fitness_level || !fitness_goal || !equipment || !workout_duration || !workout_frequency) {
    res.status(400).json({ error: 'Please provide all required profile fields.' });
    return;
  }

  const numAge = Number(age);
  const numHeight = Number(height);
  const numWeight = Number(weight);

  if (numAge < 12 || numAge > 120) {
    res.status(400).json({ error: 'Age must be between 12 and 120.' });
    return;
  }

  if (numHeight < 90 || numHeight > 260) {
    res.status(400).json({ error: 'Height must be between 90cm and 260cm.' });
    return;
  }

  if (numWeight < 30 || numWeight > 350) {
    res.status(400).json({ error: 'Weight must be between 30kg and 350kg.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM fitness_profiles WHERE user_id = ?').get(req.userId);

  if (existing) {
    db.prepare(`
      UPDATE fitness_profiles SET
        full_name = ?, age = ?, gender = ?, height = ?, weight = ?,
        fitness_level = ?, fitness_goal = ?, medical_conditions = ?,
        exercise_restrictions = ?, equipment = ?, workout_duration = ?,
        workout_frequency = ?, dietary_preferences = ?, food_allergies = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `).run(
      full_name, numAge, gender, numHeight, numWeight,
      fitness_level, fitness_goal, medical_conditions || '',
      exercise_restrictions || '', equipment, workout_duration,
      workout_frequency, dietary_preferences || 'Standard Balanced', food_allergies || 'None',
      req.userId
    );
  } else {
    db.prepare(`
      INSERT INTO fitness_profiles (
        user_id, full_name, age, gender, height, weight,
        fitness_level, fitness_goal, medical_conditions, exercise_restrictions,
        equipment, workout_duration, workout_frequency, dietary_preferences, food_allergies
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.userId, full_name, numAge, gender, numHeight, numWeight,
      fitness_level, fitness_goal, medical_conditions || '',
      exercise_restrictions || '', equipment, workout_duration,
      workout_frequency, dietary_preferences || 'Standard Balanced', food_allergies || 'None'
    );
  }

  // Update user's name if modified
  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(full_name, req.userId);

  const savedProfile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId);
  res.json({ message: 'Profile saved successfully.', profile: savedProfile });
};

apiRouter.post('/profile', requireAuth, saveProfileHandler);
apiRouter.put('/profile', requireAuth, saveProfileHandler);

// ==================== DASHBOARD ROUTES ====================

// GET /api/dashboard
apiRouter.get('/dashboard', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const user = db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?').get(req.userId) as any;
  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as FitnessProfile | undefined;

  const totalLogs = db.prepare(
    "SELECT COUNT(*) as count FROM workout_logs WHERE user_id = ? AND completion_status = 'completed'"
  ).get(req.userId) as { count: number };

  const weightProgress = db.prepare(
    'SELECT recorded_at as date, weight FROM progress_logs WHERE user_id = ? ORDER BY recorded_at ASC'
  ).all(req.userId) as Array<{ date: string; weight: number }>;

  const recentLogs = db.prepare(
    'SELECT * FROM workout_logs WHERE user_id = ? ORDER BY workout_date DESC, id DESC LIMIT 5'
  ).all(req.userId);

  const activePlanRaw = db.prepare(
    "SELECT * FROM workout_plans WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1"
  ).get(req.userId) as any;

  let activePlan = null;
  if (activePlanRaw) {
    try {
      activePlan = {
        ...activePlanRaw,
        schedule: JSON.parse(activePlanRaw.workout_data),
      };
    } catch {
      activePlan = null;
    }
  }

  // Calculate completion percentage from active schedule
  let weeklyCompletion = 0;
  let weeklyActivity = [
    { day: 'Mon', target_minutes: 45, actual_minutes: 0, completed: false },
    { day: 'Tue', target_minutes: 45, actual_minutes: 0, completed: false },
    { day: 'Wed', target_minutes: 30, actual_minutes: 0, completed: false },
    { day: 'Thu', target_minutes: 45, actual_minutes: 0, completed: false },
    { day: 'Fri', target_minutes: 45, actual_minutes: 0, completed: false },
    { day: 'Sat', target_minutes: 0, actual_minutes: 0, completed: false },
    { day: 'Sun', target_minutes: 0, actual_minutes: 0, completed: false },
  ];

  if (activePlan && Array.isArray(activePlan.schedule)) {
    const totalDays = activePlan.schedule.filter((d: DayWorkout) => !d.is_rest).length;
    const completedDays = activePlan.schedule.filter((d: DayWorkout) => d.completed).length;
    weeklyCompletion = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;

    const dayAbbr: Record<string, string> = {
      Monday: 'Mon',
      Tuesday: 'Tue',
      Wednesday: 'Wed',
      Thursday: 'Thu',
      Friday: 'Fri',
      Saturday: 'Sat',
      Sunday: 'Sun',
    };

    weeklyActivity = activePlan.schedule.map((d: DayWorkout) => ({
      day: dayAbbr[d.day] || d.day.slice(0, 3),
      target_minutes: d.estimated_minutes,
      actual_minutes: d.completed ? d.estimated_minutes : 0,
      completed: !!d.completed,
    }));
  }

  // Calculate metrics
  const currentWeight = profile ? profile.weight : (weightProgress.length ? weightProgress[weightProgress.length - 1].weight : 70);
  const bmi = profile ? calculateBMI(profile.weight, profile.height) : 22.5;
  const bmiCategory = getBMICategory(bmi);
  const bmr = profile ? calculateBMR(profile.weight, profile.height, profile.age, profile.gender) : 1700;
  const freqDays = profile ? parseInt(profile.workout_frequency.charAt(0)) || 3 : 3;
  const tdee = calculateTDEE(bmr, freqDays);
  const targetCalories = calculateTargetCalories(tdee, profile?.fitness_goal || 'General Fitness');
  const waterTarget = profile ? calculateIdealHydration(profile.weight) : 2.5;

  res.json({
    user,
    profile: profile || null,
    metrics: {
      current_weight: currentWeight,
      fitness_goal: profile?.fitness_goal || 'General Fitness',
      fitness_level: profile?.fitness_level || 'Beginner',
      weekly_workout_completion: weeklyCompletion,
      total_workouts_completed: totalLogs.count,
      daily_calories_target: targetCalories,
      water_target_liters: waterTarget,
      bmi,
      bmi_category: bmiCategory,
    },
    weekly_activity: weeklyActivity,
    weight_progress: weightProgress,
    recent_logs: recentLogs,
    active_plan: activePlan,
  });
});

// ==================== WORKOUT ROUTES ====================

// POST /api/workouts/generate
apiRouter.post('/workouts/generate', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as FitnessProfile | undefined;
  if (!profile) {
    res.status(400).json({ error: 'Please complete your fitness profile before generating a workout plan.' });
    return;
  }

  const { customNotes } = req.body;
  try {
    const generated = await generateAIWorkoutPlan(profile, customNotes);

    // Set any existing active plans to archived
    db.prepare("UPDATE workout_plans SET status = 'archived' WHERE user_id = ? AND status = 'active'").run(req.userId);

    // Insert new plan
    const insertResult = db.prepare(`
      INSERT INTO workout_plans (user_id, plan_name, fitness_goal, fitness_level, workout_data, status)
      VALUES (?, ?, ?, ?, ?, 'active')
    `).run(
      req.userId,
      generated.plan_name,
      profile.fitness_goal,
      profile.fitness_level,
      JSON.stringify(generated.schedule)
    );

    const planId = Number(insertResult.lastInsertRowid);
    res.status(201).json({
      message: 'Personalized workout plan created successfully!',
      plan: {
        id: planId,
        user_id: req.userId,
        plan_name: generated.plan_name,
        fitness_goal: profile.fitness_goal,
        fitness_level: profile.fitness_level,
        schedule: generated.schedule,
        status: 'active',
        created_at: new Date().toISOString(),
      },
      status_info: generated.status_info,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate workout plan: ' + err.message });
  }
});

// GET /api/workouts
apiRouter.get('/workouts', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const plans = db.prepare(
    'SELECT * FROM workout_plans WHERE user_id = ? ORDER BY id DESC'
  ).all(req.userId) as any[];

  const parsed = plans.map(p => ({
    ...p,
    schedule: JSON.parse(p.workout_data),
  }));

  res.json({ plans: parsed });
});

// GET /api/workouts/:id
apiRouter.get('/workouts/:id', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const plan = db.prepare(
    'SELECT * FROM workout_plans WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.userId) as any;

  if (!plan) {
    res.status(404).json({ error: 'Workout plan not found.' });
    return;
  }

  res.json({
    plan: {
      ...plan,
      schedule: JSON.parse(plan.workout_data),
    },
  });
});

// PUT /api/workouts/:id (e.g. toggle completion of days/exercises or status)
apiRouter.put('/workouts/:id', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { schedule, status } = req.body;
  const plan = db.prepare('SELECT id FROM workout_plans WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);

  if (!plan) {
    res.status(404).json({ error: 'Workout plan not found.' });
    return;
  }

  if (schedule) {
    db.prepare('UPDATE workout_plans SET workout_data = ? WHERE id = ?').run(
      JSON.stringify(schedule),
      req.params.id
    );
  }

  if (status) {
    db.prepare('UPDATE workout_plans SET status = ? WHERE id = ?').run(status, req.params.id);
  }

  res.json({ message: 'Workout plan updated successfully.' });
});

// POST /api/workouts/log
apiRouter.post('/workouts/log', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { workout_plan_id, exercise_name, sets, repetitions, duration, completion_status, workout_date, notes } = req.body;

  if (!exercise_name || !sets || !repetitions) {
    res.status(400).json({ error: 'Exercise name, sets, and repetitions are required.' });
    return;
  }

  const result = db.prepare(`
    INSERT INTO workout_logs (
      user_id, workout_plan_id, exercise_name, sets, repetitions,
      duration, completion_status, workout_date, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    req.userId,
    workout_plan_id || null,
    exercise_name,
    Number(sets),
    String(repetitions),
    Number(duration) || 30,
    completion_status || 'completed',
    workout_date || new Date().toISOString().split('T')[0],
    notes || ''
  );

  res.status(201).json({
    message: 'Workout logged successfully.',
    log_id: Number(result.lastInsertRowid),
  });
});

// ==================== NUTRITION ROUTES ====================

// POST /api/nutrition/generate
apiRouter.post('/nutrition/generate', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as FitnessProfile | undefined;
  if (!profile) {
    res.status(400).json({ error: 'Please complete your fitness profile before generating a nutrition plan.' });
    return;
  }

  try {
    const nutrition = await generateAINutritionPlan(profile);

    const result = db.prepare(`
      INSERT INTO nutrition_plans (user_id, plan_name, bmi, bmi_category, daily_calories, water_intake_liters, meal_data, tips)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.userId,
      nutrition.plan_name,
      nutrition.bmi,
      nutrition.bmi_category,
      nutrition.daily_calories,
      nutrition.water_intake_liters,
      JSON.stringify(nutrition.meals),
      JSON.stringify(nutrition.tips)
    );

    res.status(201).json({
      message: 'Personalized nutrition plan generated!',
      plan: {
        id: Number(result.lastInsertRowid),
        user_id: req.userId,
        ...nutrition,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate nutrition plan: ' + err.message });
  }
});

// GET /api/nutrition
apiRouter.get('/nutrition', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const latestPlan = db.prepare(
    'SELECT * FROM nutrition_plans WHERE user_id = ? ORDER BY id DESC LIMIT 1'
  ).get(req.userId) as any;

  if (!latestPlan) {
    res.json({ plan: null });
    return;
  }

  res.json({
    plan: {
      id: latestPlan.id,
      user_id: latestPlan.user_id,
      plan_name: latestPlan.plan_name,
      bmi: latestPlan.bmi,
      bmi_category: latestPlan.bmi_category,
      daily_calories: latestPlan.daily_calories,
      water_intake_liters: latestPlan.water_intake_liters,
      meals: JSON.parse(latestPlan.meal_data),
      tips: JSON.parse(latestPlan.tips),
      created_at: latestPlan.created_at,
    },
  });
});

// GET /api/nutrition/:id
apiRouter.get('/nutrition/:id', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const plan = db.prepare('SELECT * FROM nutrition_plans WHERE id = ? AND user_id = ?').get(req.params.id, req.userId) as any;
  if (!plan) {
    res.status(404).json({ error: 'Nutrition plan not found.' });
    return;
  }

  res.json({
    plan: {
      ...plan,
      meals: JSON.parse(plan.meal_data),
      tips: JSON.parse(plan.tips),
    },
  });
});

// ==================== CHATBOT ROUTES ====================

// POST /api/chat
apiRouter.post('/chat', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { message, conversation_id = 'default' } = req.body;

  if (!message || !message.trim()) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as FitnessProfile | undefined;

  // Save user message to database
  db.prepare(`
    INSERT INTO chat_messages (user_id, conversation_id, role, message)
    VALUES (?, ?, 'user', ?)
  `).run(req.userId, conversation_id, message.trim());

  // Get previous messages for conversation context
  const history = db.prepare(`
    SELECT role, message FROM chat_messages
    WHERE user_id = ? AND conversation_id = ?
    ORDER BY id ASC LIMIT 10
  `).all(req.userId, conversation_id) as Array<{ role: 'user' | 'assistant'; message: string }>;

  try {
    const aiReply = await chatWithFitnessCoach(message.trim(), profile || null, history);

    // Save AI reply to database
    db.prepare(`
      INSERT INTO chat_messages (user_id, conversation_id, role, message)
      VALUES (?, ?, 'assistant', ?)
    `).run(req.userId, conversation_id, aiReply);

    res.json({
      role: 'assistant',
      message: aiReply,
      conversation_id,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process chat: ' + err.message });
  }
});

// GET /api/chat/history
apiRouter.get('/chat/history', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const conversation_id = (req.query.conversation_id as string) || 'default';
  const messages = db.prepare(`
    SELECT id, role, message, created_at FROM chat_messages
    WHERE user_id = ? AND conversation_id = ?
    ORDER BY id ASC
  `).all(req.userId, conversation_id);

  res.json({ messages });
});

// ==================== PROGRESS TRACKING ROUTES ====================

// GET /api/progress
apiRouter.get('/progress', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const logs = db.prepare(`
    SELECT * FROM progress_logs
    WHERE user_id = ?
    ORDER BY recorded_at DESC, id DESC
  `).all(req.userId);

  res.json({ logs });
});

// POST /api/progress
apiRouter.post('/progress', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { weight, activity, workout_duration, notes, recorded_at } = req.body;

  if (!weight || !activity) {
    res.status(400).json({ error: 'Weight and activity are required.' });
    return;
  }

  const numWeight = Number(weight);
  if (numWeight < 30 || numWeight > 350) {
    res.status(400).json({ error: 'Weight must be between 30kg and 350kg.' });
    return;
  }

  const date = recorded_at || new Date().toISOString().split('T')[0];

  const result = db.prepare(`
    INSERT INTO progress_logs (user_id, weight, activity, workout_duration, notes, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    req.userId,
    numWeight,
    activity,
    Number(workout_duration) || 45,
    notes || '',
    date
  );

  // Synchronize current profile weight if newer
  db.prepare('UPDATE fitness_profiles SET weight = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?').run(
    numWeight,
    req.userId
  );

  res.status(201).json({
    message: 'Progress recorded successfully.',
    id: Number(result.lastInsertRowid),
  });
});

// PUT /api/progress/:id
apiRouter.put('/progress/:id', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { weight, activity, workout_duration, notes, recorded_at } = req.body;

  const existing = db.prepare('SELECT id FROM progress_logs WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!existing) {
    res.status(404).json({ error: 'Progress entry not found.' });
    return;
  }

  db.prepare(`
    UPDATE progress_logs SET
      weight = ?, activity = ?, workout_duration = ?, notes = ?, recorded_at = ?
    WHERE id = ? AND user_id = ?
  `).run(
    Number(weight),
    activity,
    Number(workout_duration),
    notes || '',
    recorded_at,
    req.params.id,
    req.userId
  );

  res.json({ message: 'Progress updated.' });
});

// DELETE /api/progress/:id
apiRouter.delete('/progress/:id', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const result = db.prepare('DELETE FROM progress_logs WHERE id = ? AND user_id = ?').run(
    req.params.id,
    req.userId
  );

  if (result.changes === 0) {
    res.status(404).json({ error: 'Progress entry not found.' });
    return;
  }

  res.json({ message: 'Progress entry deleted.' });
});

// ==================== ML RECOMMENDATION ROUTE ====================

// GET /api/ml/recommend
apiRouter.get('/ml/recommend', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const profile = db.prepare('SELECT * FROM fitness_profiles WHERE user_id = ?').get(req.userId) as FitnessProfile | undefined;
  if (!profile) {
    res.status(400).json({ error: 'Fitness profile required for ML exercise recommendation.' });
    return;
  }

  const recommendation = generateMLRecommendation(profile);
  res.json({ recommendation });
});

// ==================== SETTINGS ROUTES ====================

// GET /api/settings
apiRouter.get('/settings', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  let settings = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(req.userId) as any;
  if (!settings) {
    db.prepare('INSERT INTO user_settings (user_id) VALUES (?)').run(req.userId);
    settings = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(req.userId);
  }
  res.json({ settings });
});

// PUT /api/settings
apiRouter.put('/settings', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { theme, email_notifications, workout_reminders, weekly_summary } = req.body;

  db.prepare(`
    UPDATE user_settings SET
      theme = COALESCE(?, theme),
      email_notifications = COALESCE(?, email_notifications),
      workout_reminders = COALESCE(?, workout_reminders),
      weekly_summary = COALESCE(?, weekly_summary)
    WHERE user_id = ?
  `).run(
    theme,
    email_notifications !== undefined ? (email_notifications ? 1 : 0) : null,
    workout_reminders !== undefined ? (workout_reminders ? 1 : 0) : null,
    weekly_summary !== undefined ? (weekly_summary ? 1 : 0) : null,
    req.userId
  );

  res.json({ message: 'Settings saved successfully.' });
});

// PUT /api/settings/password
apiRouter.put('/settings/password', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Both current password and new password are required.' });
    return;
  }

  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }

  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.userId) as any;
  if (!user || !comparePassword(currentPassword, user.password_hash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, req.userId);

  res.json({ message: 'Password updated successfully.' });
});

// DELETE /api/account
apiRouter.delete('/account', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.userId);
  res.json({ message: 'Account and all associated fitness records deleted.' });
});
