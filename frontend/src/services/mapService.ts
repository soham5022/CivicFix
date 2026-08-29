import { fetchApi } from "./api";
import { MapIssueItem, MapHotspotItem } from "@/types";

export const mapService = {
  async getIssues(filters?: { category_id?: string; status?: string; severity?: string }): Promise<MapIssueItem[]> {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v) query.append(k, v);
      });
    }
    const qs = query.toString() ? `?${query.toString()}` : "";
    return await fetchApi<MapIssueItem[]>(`/map/issues${qs}`);
  },

  async getHotspots(): Promise<MapHotspotItem[]> {
    return await fetchApi<MapHotspotItem[]>("/map/hotspots");
  },
};
