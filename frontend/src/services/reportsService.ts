import { fetchApi } from "./api";
import { Report, DuplicateCandidate } from "@/types";

export interface DuplicateCheckResponse {
  possible_duplicates_found: boolean;
  matched_count: number;
  duplicates: DuplicateCandidate[];
  message: string;
}

export interface ReportCreateInput {
  category_id: string;
  title?: string;
  description: string;
  lat: number;
  lng: number;
  address: string;
  locality?: string;
  ward?: string;
  landmark?: string;
  image_url?: string;
  join_incident_id?: string;
}

export const reportsService = {
  async checkDuplicates(data: {
    category_code: string;
    lat: number;
    lng: number;
    description?: string;
  }): Promise<DuplicateCheckResponse> {
    return await fetchApi<DuplicateCheckResponse>("/reports/check-duplicates", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async createReport(data: ReportCreateInput): Promise<Report> {
    return await fetchApi<Report>("/reports", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getReports(): Promise<Report[]> {
    return await fetchApi<Report[]>("/reports");
  },

  async getReportById(id: string): Promise<Report> {
    return await fetchApi<Report>(`/reports/${id}`);
  },
};
