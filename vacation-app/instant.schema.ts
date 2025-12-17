import { i } from "@instantdb/react";

export const schema = i.schema({
  entities: {
    pois: i.entity({
      name: i.string(),
      date: i.string(),
      arrivalTime: i.string(),
      latitude: i.number(),
      longitude: i.number(),
      description: i.string(),
      website: i.string(),
      adultCost: i.number(),
      childCost: i.number(),
      currency: i.string(),
      suitableFor: i.string(), // 'children' | 'adults' | 'both'
      duration: i.string(),
      day: i.number(),
    }),
    ratings: i.entity({
      poiId: i.string(),
      familyMember: i.string(),
      rating: i.number(), // 1-5
      timestamp: i.number(),
    }),
    familyMembers: i.entity({
      name: i.string(),
      role: i.string(), // 'adult' | 'child'
      age: i.number().optional(),
    }),
  },
});

export type Schema = typeof schema;
export default schema;

