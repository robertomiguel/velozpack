import type { StateCreator } from "zustand";
import type { ClientesSlice } from "./slices/clientesSlice";
import type { CostosSlice } from "./slices/costosSlice";
import type { EmpleadosSlice } from "./slices/empleadosSlice";
import type { SesionSlice } from "./slices/sesionSlice";
import type { TicketsSlice } from "./slices/ticketsSlice";
import type { UiSlice } from "./slices/uiSlice";
import type { VehiculosSlice } from "./slices/vehiculosSlice";

export type AppState = EmpleadosSlice &
  SesionSlice &
  ClientesSlice &
  TicketsSlice &
  CostosSlice &
  VehiculosSlice &
  UiSlice;

export type SliceCreator<T> = StateCreator<
  AppState,
  [["zustand/persist", unknown]],
  [],
  T
>;
