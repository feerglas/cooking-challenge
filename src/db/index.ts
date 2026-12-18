// The public interface intentionally excludes the pool, tables and operator jobs.
export { closeDatabase, migrateDatabase } from "@/db/connection";
export {
  getCatalogue,
  insertCatalogueIngredient,
  insertCategory,
  upsertCatalogue,
  type LocalizedNames,
  type StoredCatalogue,
} from "@/db/catalogue";
export {
  createChallengeWithCourses,
  getChallengeByShareToken,
  insertChallenge,
  insertCourse,
  insertCourseIngredient,
  type NewChallengeCourse,
  type NewChallengeIngredient,
  type NewCourseIngredient,
  type StoredChallenge,
  type StoredCourse,
  type StoredCourseIngredient,
} from "@/db/challenges";
export { consumeRateLimit, recordRateLimitHit } from "@/db/rate-limit";
