/**
 * Vitest-only replacement for the Next.js server-only marker.
 *
 * The application bundler retains responsibility for enforcing
 * server/client module boundaries.
 *
 * This fixture allows Node-based unit tests to exercise server
 * modules without requiring the Next.js application runtime.
 *
 * Never reference this fixture from application source code,
 * production aliases or Next.js configuration.
 */

export {};
