import type { Cents } from "./money";

export type Transmission = "automatico" | "estandar";
export type BookingStatus = "pendiente" | "confirmada" | "completada" | "cancelada" | "no_asistio";
export type VehicleStatus = "disponible" | "en_clase" | "reservado" | "mantenimiento" | "fuera_de_servicio";

export interface Service {
  id: string; name: string; description: string; price: Cents; classes: number;
  durationMin: number; transmission: Transmission | "ambas"; depositBps: number; active: boolean;
  level: "principiante" | "intermedio" | "avanzado" | "especial"; unitCost: Cents;
}
export interface Instructor {
  id: string; name: string; branchId: string; transmissions: Transmission[];
  /** 0=domingo..6=sábado → [inicioMin, finMin] hora local de la sucursal */
  weekly: Record<number, [number, number] | undefined>;
  timeOff: { from: string; to: string; reason: string; approved: boolean }[];
  rating: number; licenseExpires: string;
}
export interface Vehicle {
  id: string; label: string; transmission: Transmission; branchId: string; status: VehicleStatus;
  insuranceExpires: string; circulationCardExpires: string; km: number; nextServiceKm: number;
  dualControl: boolean; criticalFault: boolean;
}
export interface Booking {
  id: string; studentId: string; serviceId: string; instructorId: string; vehicleId: string;
  branchId: string; start: string; end: string; status: BookingStatus; source: "web" | "recepcion" | "asistente";
  createdAt: string; notes?: string;
}
export interface Block { id: string; scope: "instructor" | "vehicle" | "branch"; refId: string; start: string; end: string; reason: string }
export interface Branch {
  id: string; name: string; timezone: string; address: string; opHours: Record<number, [number, number] | undefined>;
  holidays: string[]; meetingPoints: string[];
}
export interface Student {
  id: string; name: string; phone: string; email: string; transmission: Transmission; serviceId: string;
  creditsTotal: number; creditsUsed: number; paid: Cents; price: Cents; instructorId: string; progress: number; demo: true;
}
export interface Prospect {
  id: string; name: string; phone: string; channel: string; interest: string; stage: string;
  budget: Cents; owner: string; prob: number; next: string;
}
