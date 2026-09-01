/**
 * Approximate town centres in Goa, for people whose browser will not share a
 * location. Good enough to find nearby workers; the typed address does the rest.
 * [longitude, latitude]
 */
export const GOA_TOWNS: { name: string; coordinates: [number, number] }[] = [
  { name: "Panaji", coordinates: [73.8278, 15.4909] },
  { name: "Porvorim", coordinates: [73.8186, 15.5314] },
  { name: "Mapusa", coordinates: [73.8087, 15.5915] },
  { name: "Calangute", coordinates: [73.7553, 15.5439] },
  { name: "Bicholim", coordinates: [73.9654, 15.5889] },
  { name: "Ponda", coordinates: [74.0152, 15.4034] },
  { name: "Vasco da Gama", coordinates: [73.8113, 15.3982] },
  { name: "Margao", coordinates: [73.9862, 15.2832] },
  { name: "Curchorem", coordinates: [74.1083, 15.2644] },
  { name: "Canacona", coordinates: [74.0236, 15.01] },
];
