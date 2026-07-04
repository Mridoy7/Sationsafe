import type { DashboardMetric, DriveOff, Incident, Store, Vehicle } from "@/lib/types";

export const stores: Store[] = [
  {
    id: "store-palmerston",
    store_name: "StationSafe Palmerston",
    address: "12 Stuart Highway, Palmerston NT",
    manager_name: "Amelia Hart",
    contact_number: "08 8900 1122",
    created_at: "2026-07-01T08:00:00Z"
  },
  {
    id: "store-darwin",
    store_name: "StationSafe Darwin",
    address: "44 Smith Street, Darwin NT",
    manager_name: "Noah Singh",
    contact_number: "08 8900 3322",
    created_at: "2026-07-01T08:00:00Z"
  }
];

export const incidents: Incident[] = [
  {
    id: "inc-1007",
    incident_type: "Drive-off",
    title: "White Hilux left pump 4 unpaid",
    description: "Vehicle drove off after refuelling without entering the store.",
    incident_date: "2026-07-04",
    incident_time: "07:42",
    store_id: "store-palmerston",
    staff_id: "staff-1",
    amount_lost: 126.45,
    status: "Reported to Police",
    cctv_timestamp: "Cam 2 07:40-07:44",
    police_required: true,
    insurance_required: false,
    locked: true,
    created_at: "2026-07-04T07:47:00Z",
    updated_at: "2026-07-04T08:12:00Z"
  },
  {
    id: "inc-1006",
    incident_type: "Shoplifting",
    title: "Confectionery and charging cable taken",
    description: "Customer concealed items in jacket pocket and exited.",
    incident_date: "2026-07-04",
    incident_time: "09:18",
    store_id: "store-palmerston",
    staff_id: "staff-2",
    amount_lost: 38.9,
    status: "Pending",
    cctv_timestamp: "Cam 5 09:16-09:20",
    police_required: false,
    insurance_required: false,
    locked: false,
    created_at: "2026-07-04T09:22:00Z",
    updated_at: "2026-07-04T09:22:00Z"
  },
  {
    id: "inc-1005",
    incident_type: "IOU",
    title: "Customer IOU for fuel",
    description: "Regular customer could not complete card payment and signed IOU.",
    incident_date: "2026-07-04",
    incident_time: "11:05",
    store_id: "store-darwin",
    staff_id: "staff-3",
    amount_lost: 74.2,
    status: "Open",
    cctv_timestamp: "Cam 1 11:04",
    police_required: false,
    insurance_required: false,
    locked: false,
    created_at: "2026-07-04T11:08:00Z",
    updated_at: "2026-07-04T11:08:00Z"
  }
];

export const vehicles: Vehicle[] = [
  {
    id: "veh-1",
    rego: "NT42HF",
    make: "Toyota",
    model: "Hilux",
    colour: "White",
    build_year: "2019",
    body_type: "Ute",
    notes: "Previous unpaid fuel event at Palmerston.",
    watchlist_status: true,
    created_at: "2026-07-03T13:00:00Z"
  },
  {
    id: "veh-2",
    rego: "CB08RA",
    make: "Holden",
    model: "Commodore",
    colour: "Blue",
    build_year: "2015",
    body_type: "Sedan",
    notes: "Marked paid after manager review.",
    watchlist_status: false,
    created_at: "2026-07-02T15:30:00Z"
  }
];

export const driveOffs: DriveOff[] = [
  {
    id: "drive-1",
    incident_id: "inc-1007",
    vehicle_id: "veh-1",
    pump_number: "4",
    fuel_type: "Diesel",
    litres: 61.7,
    amount_unpaid: 126.45,
    driver_description: "Male, dark cap, high-vis shirt",
    paid_status: "Unpaid",
    created_at: "2026-07-04T07:47:00Z"
  }
];

export const dashboardMetrics: DashboardMetric[] = [
  { label: "Today incidents", value: "3", helper: "Across 2 stores", tone: "neutral" },
  { label: "Today loss", value: "$239.55", helper: "Fuel, stock, IOU", tone: "danger" },
  { label: "Shoplifting loss", value: "$38.90", helper: "1 event", tone: "warning" },
  { label: "Drive-off loss", value: "$126.45", helper: "1 unpaid", tone: "danger" },
  { label: "IOU unpaid", value: "$74.20", helper: "Due this week", tone: "warning" },
  { label: "Unresolved", value: "2", helper: "Needs manager review", tone: "info" },
  { label: "Watchlist", value: "1", helper: "Active vehicle", tone: "danger" },
  { label: "Police pending", value: "1", helper: "Awaiting reference", tone: "info" }
];
