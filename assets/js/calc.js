// Shared numbers, straight from the build file.
export const SLAB = 200;
export const LEAD_DEPTH = 0.5, EFFICIENCY = 0.85, VOLTS = 12;
export const batteryAh = (watts, hours, depth = LEAD_DEPTH) => (watts * hours) / VOLTS / depth / EFFICIENCY;
