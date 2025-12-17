/**
 * Instant.dev Permissions
 * 
 * הרשאות לטבלאות:
 * - pois: קריאה לכולם (read-only - נקודות העניין קבועות)
 * - ratings: קריאה וכתיבה לכולם (כל אחד יכול לדרג)
 * - familyMembers: קריאה לכולם (רשימת בני המשפחה קבועה)
 */

export const permissions = {
  pois: {
    allow: {
      view: "true",
      create: "false",
      update: "false",
      delete: "false",
    },
  },
  ratings: {
    allow: {
      view: "true",
      create: "true",
      update: "true",
      delete: "true",
    },
  },
  familyMembers: {
    allow: {
      view: "true",
      create: "false",
      update: "false",
      delete: "false",
    },
  },
};

