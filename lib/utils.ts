import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function currency(value: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD"
  }).format(value);
}

export function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
  const monthIndex = Number(month) - 1;

  if (!year || !day || monthIndex < 0 || monthIndex >= monthNames.length) {
    return value;
  }

  return `${day.padStart(2, "0")} ${monthNames[monthIndex]} ${year}`;
}
