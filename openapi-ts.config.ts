import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "http://localhost:5176/swagger/v1/swagger.json", // or './swagger.json'
  output: "src/api",
  plugins: [
    "@hey-api/client-axios",
    // Uncomment if you use TanStack Query:
    // '@tanstack/react-query',
  ],
});
