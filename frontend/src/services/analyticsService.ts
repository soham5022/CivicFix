import { fetchApi } from "./api";
import { AnalyticsOverview, AnalyticsTrends, IssueCategory, Department } from "@/types";

export const analyticsService = {
  async getOverview(): Promise<AnalyticsOverview> {
    return await fetchApi<AnalyticsOverview>("/analytics/overview");
  },

  async getTrends(): Promise<AnalyticsTrends> {
    return await fetchApi<AnalyticsTrends>("/analytics/trends");
  },

  async getCategories(): Promise<IssueCategory[]> {
    return await fetchApi<IssueCategory[]>("/admin/categories");
  },

  async getDepartments(): Promise<Department[]> {
    return await fetchApi<Department[]>("/admin/departments");
  },
};
