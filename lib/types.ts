export type UserRole = "staff" | "manager" | "business_admin" | "product_admin" | "admin";

export type IncidentType =
  | "Shoplifting"
  | "Drive-off"
  | "IOU"
  | "Suspicious activity"
  | "Abusive customer"
  | "Damage"
  | "Other";

export type IncidentStatus =
  | "Open"
  | "Pending"
  | "Reported to Police"
  | "Resolved"
  | "Paid"
  | "Locked";

export type ImageCategory =
  | "Vehicle"
  | "Person"
  | "Item"
  | "CCTV"
  | "Police confirmation"
  | "Video"
  | "Other";

export type Store = {
  id: string;
  store_name: string;
  address: string;
  manager_name: string;
  contact_number: string;
  created_at: string;
};

export type UserProfile = {
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  phone: string;
  store_id: string;
  active: boolean;
  created_at: string;
};

export type Incident = {
  id: string;
  incident_type: IncidentType;
  title: string;
  description: string;
  incident_date: string;
  incident_time: string;
  store_id: string;
  staff_id: string;
  amount_lost: number;
  status: IncidentStatus;
  cctv_timestamp: string;
  police_required: boolean;
  insurance_required: boolean;
  locked: boolean;
  created_at: string;
  updated_at: string;
};

export type Vehicle = {
  id: string;
  rego: string;
  make: string;
  model: string;
  colour: string;
  build_year: string;
  body_type: string;
  notes: string;
  watchlist_status: boolean;
  created_at: string;
};

export type DriveOff = {
  id: string;
  incident_id: string;
  vehicle_id: string;
  pump_number: string;
  fuel_type: string;
  litres: number;
  amount_unpaid: number;
  driver_description: string;
  paid_status: "Paid" | "Unpaid";
  created_at: string;
};

export type IncidentImage = {
  id: string;
  incident_id: string;
  file_url: string;
  file_name: string;
  file_type: string;
  image_category: ImageCategory;
  caption: string;
  uploaded_by: string;
  uploaded_at: string;
  download_count: number;
};

export type PoliceReport = {
  id: string;
  incident_id: string;
  reported_by: string;
  reported_date: string;
  police_reference_number: string;
  confirmation_file_url: string;
  status: "Required" | "Pending" | "Reported" | "Not required";
  notes: string;
  created_at: string;
};

export type DashboardMetric = {
  label: string;
  value: string;
  helper: string;
  tone: "neutral" | "danger" | "warning" | "success" | "info";
};
