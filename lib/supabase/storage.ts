import type { IncidentImage } from "@/lib/types";

const evidenceBucket = process.env.SUPABASE_STORAGE_BUCKET ?? "incident-evidence";

export function getEvidencePath(incidentId: string, fileName: string) {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
  return `${incidentId}/${Date.now()}-${safeName}`;
}

export function getEvidenceBucket() {
  return evidenceBucket;
}

export function mapStorageFileToIncidentImage(
  incidentId: string,
  filePath: string,
  file: File,
  uploadedBy: string
): Omit<IncidentImage, "id" | "download_count" | "uploaded_at"> {
  return {
    incident_id: incidentId,
    file_url: filePath,
    file_name: file.name,
    file_type: file.type,
    image_category: "Other",
    caption: "",
    uploaded_by: uploadedBy
  };
}
