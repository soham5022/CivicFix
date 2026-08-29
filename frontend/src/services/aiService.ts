import { fetchApi } from "./api";
import { AIAnalysis, AIVerification } from "@/types";

export const aiService = {
  async analyzeImage(file?: File, imageUrl?: string): Promise<AIAnalysis> {
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      return await fetchApi<AIAnalysis>("/ai/analyze-image", {
        method: "POST",
        body: formData,
      });
    }

    const formData = new FormData();
    if (imageUrl) {
      formData.append("image_url", imageUrl);
    }
    return await fetchApi<AIAnalysis>("/ai/analyze-image", {
      method: "POST",
      body: formData,
    });
  },

  async verifyResolution(incidentId: string, afterImageUrl: string, beforeImageUrl?: string): Promise<AIVerification> {
    return await fetchApi<AIVerification>("/ai/verify-resolution", {
      method: "POST",
      body: JSON.stringify({
        incident_id: incidentId,
        after_image_url: afterImageUrl,
        before_image_url: beforeImageUrl,
      }),
    });
  },

  async uploadFile(file: File): Promise<{ filename: string; url: string; size: number }> {
    const formData = new FormData();
    formData.append("file", file);
    return await fetchApi<{ filename: string; url: string; size: number }>("/ai/upload", {
      method: "POST",
      body: formData,
    });
  },
};
