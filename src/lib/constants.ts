export const TRANSPORT_EMISSION_FACTORS: Record<string, number> = {
  car: 0.17, // kg CO2e per km
  bus: 0.08, // kg CO2e per km
  bike: 0,
};

export const ELECTRICITY_EMISSION_FACTOR = 0.39; // kg CO2e per kWh, UK average

export const FOOD_EMISSION_FACTORS: Record<string, number> = {
  veg: 2.5, // kg CO2e per day
  'non-veg': 5.5, // kg CO2e per day
};

export const WASTE_EMISSION_FACTOR = 0.5; // kg CO2e per kg
