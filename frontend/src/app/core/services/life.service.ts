import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import type {
  Asset,
  AssetMaintenance,
  AssetsSummary,
  BusinessActivity,
  BusinessClient,
  BusinessProject,
  DailyTimeSummary,
  DevelopmentReflection,
  FinanceRecord,
  FinanceSummary,
  Goal,
  GoalsSummary,
  HealthLog,
  HealthSummary,
  HouseholdItem,
  HouseholdLog,
  HouseholdSummary,
  LearningLog,
  LearningSummary,
  LifeOverview,
  ProfitLossSummary,
  SocialActivity,
  SocialContact,
  SocialSummary,
  TimeEntry,
  TransportLog,
  TransportSummary,
} from '../models/life.model';

@Injectable({ providedIn: 'root' })
export class LifeService {
  private readonly api = inject(ApiService);

  overview(startDate: string, endDate: string) {
    return this.api.get<LifeOverview>('/stats/overview', { startDate, endDate });
  }

  // Finance
  listFinance(params: Record<string, string> = {}) {
    return this.api.get<FinanceRecord[]>('/finance', params);
  }
  financeSummary() {
    return this.api.get<FinanceSummary>('/finance/summary');
  }
  createFinance(dto: unknown) {
    return this.api.post<FinanceRecord>('/finance', dto);
  }
  updateFinance(id: string, dto: unknown) {
    return this.api.patch<FinanceRecord>(`/finance/${id}`, dto);
  }
  removeFinance(id: string) {
    return this.api.delete(`/finance/${id}`);
  }

  // Household
  listHouseholdItems() {
    return this.api.get<HouseholdItem[]>('/household/items');
  }
  createHouseholdItem(dto: unknown) {
    return this.api.post<HouseholdItem>('/household/items', dto);
  }
  updateHouseholdItem(id: string, dto: unknown) {
    return this.api.patch<HouseholdItem>(`/household/items/${id}`, dto);
  }
  removeHouseholdItem(id: string) {
    return this.api.delete(`/household/items/${id}`);
  }
  listHouseholdLogs(params: Record<string, string> = {}) {
    return this.api.get<HouseholdLog[]>('/household/logs', params);
  }
  createHouseholdLog(dto: unknown) {
    return this.api.post<HouseholdLog>('/household/logs', dto);
  }
  updateHouseholdLog(id: string, dto: unknown) {
    return this.api.patch<HouseholdLog>(`/household/logs/${id}`, dto);
  }
  removeHouseholdLog(id: string) {
    return this.api.delete(`/household/logs/${id}`);
  }
  householdSummary() {
    return this.api.get<HouseholdSummary>('/household/summary');
  }

  // Health
  listHealth(params: Record<string, string> = {}) {
    return this.api.get<HealthLog[]>('/health-logs', params);
  }
  createHealth(dto: unknown) {
    return this.api.post<HealthLog>('/health-logs', dto);
  }
  updateHealth(id: string, dto: unknown) {
    return this.api.patch<HealthLog>(`/health-logs/${id}`, dto);
  }
  removeHealth(id: string) {
    return this.api.delete(`/health-logs/${id}`);
  }
  healthSummary() {
    return this.api.get<HealthSummary>('/health-logs/summary');
  }

  // Transport
  listTransport(params: Record<string, string> = {}) {
    return this.api.get<TransportLog[]>('/transport', params);
  }
  createTransport(dto: unknown) {
    return this.api.post<TransportLog>('/transport', dto);
  }
  updateTransport(id: string, dto: unknown) {
    return this.api.patch<TransportLog>(`/transport/${id}`, dto);
  }
  removeTransport(id: string) {
    return this.api.delete(`/transport/${id}`);
  }
  transportSummary() {
    return this.api.get<TransportSummary>('/transport/summary');
  }

  // Business
  listClients() {
    return this.api.get<BusinessClient[]>('/business/clients');
  }
  createClient(dto: unknown) {
    return this.api.post<BusinessClient>('/business/clients', dto);
  }
  updateClient(id: string, dto: unknown) {
    return this.api.patch<BusinessClient>(`/business/clients/${id}`, dto);
  }
  removeClient(id: string) {
    return this.api.delete(`/business/clients/${id}`);
  }
  listProjects() {
    return this.api.get<BusinessProject[]>('/business/projects');
  }
  createProject(dto: unknown) {
    return this.api.post<BusinessProject>('/business/projects', dto);
  }
  updateProject(id: string, dto: unknown) {
    return this.api.patch<BusinessProject>(`/business/projects/${id}`, dto);
  }
  removeProject(id: string) {
    return this.api.delete(`/business/projects/${id}`);
  }
  listBusinessActivities(params: Record<string, string> = {}) {
    return this.api.get<BusinessActivity[]>('/business/activities', params);
  }
  createBusinessActivity(dto: unknown) {
    return this.api.post<BusinessActivity>('/business/activities', dto);
  }
  updateBusinessActivity(id: string, dto: unknown) {
    return this.api.patch<BusinessActivity>(`/business/activities/${id}`, dto);
  }
  removeBusinessActivity(id: string) {
    return this.api.delete(`/business/activities/${id}`);
  }
  profitLoss() {
    return this.api.get<ProfitLossSummary>('/business/profit-loss');
  }

  // Learning
  listLearning(params: Record<string, string> = {}) {
    return this.api.get<LearningLog[]>('/learning', params);
  }
  createLearning(dto: unknown) {
    return this.api.post<LearningLog>('/learning', dto);
  }
  updateLearning(id: string, dto: unknown) {
    return this.api.patch<LearningLog>(`/learning/${id}`, dto);
  }
  removeLearning(id: string) {
    return this.api.delete(`/learning/${id}`);
  }
  learningSummary() {
    return this.api.get<LearningSummary>('/learning/summary');
  }

  // Social
  listContacts() {
    return this.api.get<SocialContact[]>('/social/contacts');
  }
  createContact(dto: unknown) {
    return this.api.post<SocialContact>('/social/contacts', dto);
  }
  updateContact(id: string, dto: unknown) {
    return this.api.patch<SocialContact>(`/social/contacts/${id}`, dto);
  }
  removeContact(id: string) {
    return this.api.delete(`/social/contacts/${id}`);
  }
  listSocialActivities(params: Record<string, string> = {}) {
    return this.api.get<SocialActivity[]>('/social/activities', params);
  }
  createSocialActivity(dto: unknown) {
    return this.api.post<SocialActivity>('/social/activities', dto);
  }
  updateSocialActivity(id: string, dto: unknown) {
    return this.api.patch<SocialActivity>(`/social/activities/${id}`, dto);
  }
  removeSocialActivity(id: string) {
    return this.api.delete(`/social/activities/${id}`);
  }
  socialSummary() {
    return this.api.get<SocialSummary>('/social/summary');
  }

  // Assets
  listAssets() {
    return this.api.get<Asset[]>('/assets');
  }
  createAsset(dto: unknown) {
    return this.api.post<Asset>('/assets', dto);
  }
  updateAsset(id: string, dto: unknown) {
    return this.api.patch<Asset>(`/assets/${id}`, dto);
  }
  removeAsset(id: string) {
    return this.api.delete(`/assets/${id}`);
  }
  listAssetMaintenance() {
    return this.api.get<AssetMaintenance[]>('/assets/maintenance');
  }
  createAssetMaintenance(dto: unknown) {
    return this.api.post<AssetMaintenance>('/assets/maintenance', dto);
  }
  updateAssetMaintenance(id: string, dto: unknown) {
    return this.api.patch<AssetMaintenance>(`/assets/maintenance/${id}`, dto);
  }
  removeAssetMaintenance(id: string) {
    return this.api.delete(`/assets/maintenance/${id}`);
  }
  assetsSummary() {
    return this.api.get<AssetsSummary>('/assets/summary');
  }

  // Time
  listTime(params: Record<string, string> = {}) {
    return this.api.get<TimeEntry[]>('/time', params);
  }
  createTime(dto: unknown) {
    return this.api.post<TimeEntry>('/time', dto);
  }
  updateTime(id: string, dto: unknown) {
    return this.api.patch<TimeEntry>(`/time/${id}`, dto);
  }
  removeTime(id: string) {
    return this.api.delete(`/time/${id}`);
  }
  dailyTimeSummary(date: string) {
    return this.api.get<DailyTimeSummary>('/time/daily-summary', { date });
  }

  // Goals
  listGoals() {
    return this.api.get<Goal[]>('/goals');
  }
  createGoal(dto: unknown) {
    return this.api.post<Goal>('/goals', dto);
  }
  updateGoal(id: string, dto: unknown) {
    return this.api.patch<Goal>(`/goals/${id}`, dto);
  }
  removeGoal(id: string) {
    return this.api.delete(`/goals/${id}`);
  }
  listReflections() {
    return this.api.get<DevelopmentReflection[]>('/goals/reflections');
  }
  createReflection(dto: unknown) {
    return this.api.post<DevelopmentReflection>('/goals/reflections', dto);
  }
  updateReflection(id: string, dto: unknown) {
    return this.api.patch<DevelopmentReflection>(`/goals/reflections/${id}`, dto);
  }
  removeReflection(id: string) {
    return this.api.delete(`/goals/reflections/${id}`);
  }
  goalsSummary() {
    return this.api.get<GoalsSummary>('/goals/summary');
  }
}
