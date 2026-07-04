export const regoCheckLinks = [
  {
    state: "NT",
    label: "Northern Territory",
    url: "https://nt.gov.au/driving/rego/existing-nt-registration/rego-check"
  },
  {
    state: "VIC",
    label: "Victoria",
    url: "https://www.vicroads.vic.gov.au/registration/buy-sell-or-transfer-a-vehicle/check-vehicle-registration/vehicle-registration-enquiry/"
  },
  {
    state: "SA",
    label: "South Australia",
    url: "https://account.ezyreg.sa.gov.au/account/check-registration.htm"
  },
  {
    state: "WA",
    label: "Western Australia",
    url: "https://online.transport.wa.gov.au/webExternal/registration/?0"
  },
  {
    state: "QLD",
    label: "Queensland",
    url: "https://www.service.transport.qld.gov.au/checkrego/application/VehicleSearch.xhtml?dswid=-3129"
  },
  {
    state: "TAS",
    label: "Tasmania",
    url: "https://www.transport.tas.gov.au/rego-status/search"
  },
  {
    state: "NSW",
    label: "New South Wales",
    url: "https://check-registration.service.nsw.gov.au/frc?isLoginRequired=true"
  }
] as const;

export type RegoCheckState = (typeof regoCheckLinks)[number]["state"];

export function findRegoCheckLink(state?: string) {
  return regoCheckLinks.find((item) => item.state === state) ?? regoCheckLinks[0];
}
