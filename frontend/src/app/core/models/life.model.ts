export type FinanceRecordType =
  | 'purchase'
  | 'expense'
  | 'savings'
  | 'income'
  | 'debt'
  | 'loan'
  | 'bill'
  | 'transfer';

export const FINANCE_TYPES: FinanceRecordType[] = [
  'expense',
  'purchase',
  'income',
  'savings',
  'bill',
  'debt',
  'loan',
  'transfer',
];

export type FinanceStatus = 'pending' | 'completed' | 'overdue' | 'cancelled';

export interface FinanceRecord {
  id: string;
  date: string;
  type: FinanceRecordType;
  status: FinanceStatus;
  title: string;
  amount: number;
  category: string | null;
  method: string | null;
  counterparty: string | null;
  dueDate: string | null;
  linkedModule: string | null;
  linkedEntityId?: string | null;
  notes: string | null;
}

export interface FinanceSummary {
  income: number;
  expenses: number;
  purchases: number;
  bills: number;
  savings: number;
  debts: number;
  loans: number;
  transfers: number;
  netCashFlow: number;
  bankrollBalance: number | null;
}

export type HouseholdItemCategory =
  | 'food'
  | 'cleaning'
  | 'toiletries'
  | 'cooking_gas'
  | 'utilities'
  | 'other';

export interface HouseholdItem {
  id: string;
  name: string;
  category: HouseholdItemCategory;
  quantity: number;
  unit: string;
  minThreshold: number;
  status: 'in_stock' | 'low' | 'out_of_stock';
  notes: string | null;
}

export type HouseholdLogCategory =
  | 'food_purchase'
  | 'meal'
  | 'cooking_cost'
  | 'household_goods'
  | 'water_usage'
  | 'electricity_usage'
  | 'cooking_gas';

export const HOUSEHOLD_LOG_CATEGORIES: HouseholdLogCategory[] = [
  'food_purchase',
  'meal',
  'cooking_cost',
  'household_goods',
  'water_usage',
  'electricity_usage',
  'cooking_gas',
];

export interface HouseholdLog {
  id: string;
  date: string;
  category: HouseholdLogCategory;
  title: string;
  quantity: number | null;
  unit: string | null;
  cost: number;
  calories: number | null;
  itemId: string | null;
  financeTransactionId: string | null;
  notes: string | null;
}

export interface HouseholdSummary {
  totalCost: number;
  foodPurchaseCost: number;
  cookingCost: number;
  utilitiesCost: number;
  mealsLogged: number;
  lowStockItems: number;
  outOfStockItems: number;
}

export type HealthCategory =
  | 'exercise'
  | 'sleep'
  | 'water_intake'
  | 'weight'
  | 'hospital_appointment'
  | 'medication'
  | 'body_condition';

export const HEALTH_CATEGORIES: HealthCategory[] = [
  'exercise',
  'sleep',
  'water_intake',
  'weight',
  'hospital_appointment',
  'medication',
  'body_condition',
];

export interface HealthLog {
  id: string;
  date: string;
  category: HealthCategory;
  title: string;
  value: number | null;
  unit: string | null;
  sleepTime: string | null;
  wakeTime: string | null;
  bodyCondition: string | null;
  doctorOrFacility: string | null;
  dosage: string | null;
  cost: number;
  notes: string | null;
}

export interface HealthSummary {
  workoutsCount: number;
  totalExerciseMinutes: number;
  waterIntakeLiters: number;
  latestWeightKg: number | null;
  averageSleepHours: number | null;
  hospitalAppointments: number;
  totalCost: number;
}

export type TransportCategory =
  | 'fare'
  | 'fuel'
  | 'parking'
  | 'trip'
  | 'distance'
  | 'vehicle_maintenance';

export const TRANSPORT_CATEGORIES: TransportCategory[] = [
  'fare',
  'fuel',
  'parking',
  'trip',
  'distance',
  'vehicle_maintenance',
];

export type VehicleType =
  | 'car'
  | 'motorcycle'
  | 'bus'
  | 'boda'
  | 'bicycle'
  | 'walk'
  | 'other';

export interface TransportLog {
  id: string;
  date: string;
  category: TransportCategory;
  vehicleType: VehicleType;
  title: string;
  origin: string | null;
  destination: string | null;
  distanceKm: number;
  fuelLiters: number | null;
  cost: number;
  assetId: string | null;
  financeTransactionId?: string | null;
  notes: string | null;
}

export interface TransportSummary {
  totalCost: number;
  fareCost: number;
  fuelCost: number;
  parkingCost: number;
  maintenanceCost: number;
  totalDistanceKm: number;
  totalFuelLiters: number;
  tripsCount: number;
}

export interface BusinessClient {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  notes: string | null;
}

export interface BusinessProject {
  id: string;
  title: string;
  description: string | null;
  status: 'planned' | 'ongoing' | 'completed' | 'on_hold';
  startDate: string | null;
  deadline: string | null;
  budget: number;
  clientId: string | null;
}

export type BusinessActivityType =
  | 'task'
  | 'sale'
  | 'purchase'
  | 'payment_received'
  | 'work_log';

export interface BusinessActivity {
  id: string;
  date: string;
  type: BusinessActivityType;
  title: string;
  status: 'pending' | 'completed';
  amount: number;
  durationMinutes: number;
  projectId: string | null;
  clientId: string | null;
  financeTransactionId?: string | null;
  notes: string | null;
}

export interface ProfitLossSummary {
  totalSales: number;
  paymentsReceived: number;
  businessPurchases: number;
  netProfit: number;
  totalWorkMinutes: number;
  ongoingProjects: number;
  completedTasks: number;
}

export type LearningCategory =
  | 'book'
  | 'course'
  | 'study_session'
  | 'lesson'
  | 'skill'
  | 'exam_assignment';

export interface LearningLog {
  id: string;
  date: string;
  category: LearningCategory;
  title: string;
  providerOrAuthor: string | null;
  status: 'planned' | 'in_progress' | 'completed';
  durationMinutes: number;
  progressPercent: number;
  score: number | null;
  dueDate: string | null;
  skillName: string | null;
  notes: string | null;
}

export interface LearningSummary {
  totalStudyMinutes: number;
  booksCompleted: number;
  coursesCompleted: number;
  lessonsCompleted: number;
  skillsAcquired: number;
  examsLogged: number;
}

export interface SocialContact {
  id: string;
  name: string;
  relationshipType: 'family' | 'friend' | 'colleague' | 'community' | 'other';
  phone: string | null;
  notes: string | null;
}

export type SocialCategory =
  | 'family_visit'
  | 'friend_contact'
  | 'help_support'
  | 'contribution'
  | 'gift_given'
  | 'gift_received'
  | 'event';

export interface SocialActivity {
  id: string;
  date: string;
  category: SocialCategory;
  title: string;
  location: string | null;
  amount: number;
  contactId: string | null;
  notes: string | null;
}

export interface SocialSummary {
  totalActivities: number;
  familyVisits: number;
  eventsAttended: number;
  contributionsAndHelp: number;
  giftsGivenValue: number;
  giftsReceivedValue: number;
}

export type AssetCategory =
  | 'device_equipment'
  | 'phone_computer'
  | 'furniture'
  | 'land_house'
  | 'vehicle'
  | 'other';

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  status: 'active' | 'damaged' | 'in_repair' | 'disposed';
  purchaseDate: string | null;
  purchaseValue: number;
  currentValue: number;
  serialNumber: string | null;
  location: string | null;
  notes: string | null;
}

export interface AssetMaintenance {
  id: string;
  assetId: string;
  date: string;
  description: string;
  cost: number;
  status: 'scheduled' | 'completed';
  notes: string | null;
}

export interface AssetsSummary {
  totalAssets: number;
  activeAssets: number;
  damagedAssets: number;
  totalPurchaseValue: number;
  totalCurrentValue: number;
  totalMaintenanceCost: number;
}

export type TimeCategory =
  | 'wake_up'
  | 'work'
  | 'rest'
  | 'activity'
  | 'social_media'
  | 'schedule'
  | 'daily_goal';

export interface TimeEntry {
  id: string;
  date: string;
  category: TimeCategory;
  title: string;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number;
  completed: boolean;
  linkedModule: string | null;
  notes: string | null;
}

export interface DailyTimeSummary {
  date: string;
  wakeUpTime: string | null;
  workMinutes: number;
  restMinutes: number;
  socialMediaMinutes: number;
  completedActivities: number;
  completedDailyGoals: number;
  totalScheduledCount: number;
}

export interface Goal {
  id: string;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly';
  domain: 'financial' | 'health' | 'educational' | 'career' | 'personal' | 'social';
  title: string;
  description: string | null;
  targetValue: number | null;
  currentValue: number;
  unit: string | null;
  startDate: string | null;
  targetDate: string | null;
  status: 'active' | 'achieved' | 'paused' | 'abandoned';
}

export interface DevelopmentReflection {
  id: string;
  date: string;
  type: 'achievement' | 'challenge' | 'lesson_learned';
  title: string;
  description: string | null;
  goalId: string | null;
}

export interface GoalsSummary {
  totalGoals: number;
  activeGoals: number;
  achievedGoals: number;
  achievementsLogged: number;
  challengesLogged: number;
  lessonsLearned: number;
}

export interface LifeOverview {
  period: { startDate: string; endDate: string };
  finance: FinanceSummary | null;
  household: HouseholdSummary | null;
  health: HealthSummary | null;
  transport: TransportSummary | null;
  business: ProfitLossSummary | null;
  learning: LearningSummary | null;
  social: SocialSummary | null;
  assets: AssetsSummary | null;
  time: DailyTimeSummary | null;
  goals: GoalsSummary | null;
}
