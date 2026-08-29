import { fetchApi } from "./api";
import { Incident, IncidentDetail, IssueStatus, Note } from "@/types";

export interface IncidentFilterParams {
  search?: string;
  category_id?: string;
  department_id?: string;
  status?: string;
  severity?: string;
  sort_by?: string;
  order?: "asc" | "desc";
  skip?: number;
  limit?: number;
}

export const incidentsService = {
  async getIncidents(params: IncidentFilterParams = {}): Promise<Incident[]> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, String(value));
      }
    });
    const qs = query.toString() ? `?${query.toString()}` : "";
    return await fetchApi<Incident[]>(`/incidents${qs}`);
  },

  async getIncidentById(id: string): Promise<IncidentDetail> {
    return await fetchApi<IncidentDetail>(`/incidents/${id}`);
  },

  async updateStatus(id: string, status: IssueStatus, note?: string): Promise<Incident> {
    return await fetchApi<Incident>(`/incidents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    });
  },

  async assignIncident(
    id: string,
    data: { department_id?: string; assigned_officer_id?: string; note?: string }
  ): Promise<Incident> {
    return await fetchApi<Incident>(`/incidents/${id}/assign`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async uploadResolution(
    id: string,
    data: { after_image_url: string; resolution_notes: string; trigger_verification?: boolean }
  ): Promise<any> {
    return await fetchApi<any>(`/incidents/${id}/resolution`, {
      method: "POST",
      body: JSON.stringify({
        ...data,
        trigger_verification: data.trigger_verification ?? true,
      }),
    });
  },

  async addNote(id: string, content: string, is_internal: boolean = true): Promise<Note> {
    return await fetchApi<Note>(`/incidents/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ content, is_internal }),
    });
  },
};
