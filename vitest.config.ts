import { defineConfig } from "vitest/config";

// One test runner for the whole monorepo: each folder listed here is a
// project with its own settings (e.g., the web app tests run in a browser
// like environment) 
export default defineConfig({
    test: {
        projects: ["packages/*", "apps/*"]
    }
})