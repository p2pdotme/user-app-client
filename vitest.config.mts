import react from "@vitejs/plugin-react-swc";
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Same ordering rule as vite.config.mts: real package subpaths must be
      // listed before the "@p2pdotme" catch-all or they resolve into src.
      // A string alias also matches every subpath under it, so each
      // "@p2p-foundation/sdk/<entry>" the app imports needs its own line above the
      // bare "@p2p-foundation/sdk" line, or it rewrites to index.mjs/<entry>.
      // @p2pdotme/widgets still imports the SDK under its old name; see
      // vite.config.mts.
      "@p2pdotme/sdk/country": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/country.mjs",
      ),
      "@p2pdotme/sdk/fraud-engine": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/fraud-engine.mjs",
      ),
      "@p2pdotme/sdk/orders": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/orders.mjs",
      ),
      "@p2pdotme/sdk": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/index.mjs",
      ),
      "@p2pdotme/widgets/support": path.resolve(
        __dirname,
        "node_modules/@p2pdotme/widgets/dist/support.js",
      ),
      "@p2p-foundation/sdk/country": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/country.mjs",
      ),
      "@p2p-foundation/sdk/fraud-engine": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/fraud-engine.mjs",
      ),
      "@p2p-foundation/sdk/orders": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/orders.mjs",
      ),
      "@p2p-foundation/sdk/qr-parsers": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/qr-parsers.mjs",
      ),
      "@p2p-foundation/sdk/react": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/react.mjs",
      ),
      "@p2p-foundation/sdk/stake": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/stake.mjs",
      ),
      "@p2p-foundation/sdk/zkkyc": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/zkkyc.mjs",
      ),
      "@p2p-foundation/sdk": path.resolve(
        __dirname,
        "node_modules/@p2p-foundation/sdk/dist/index.mjs",
      ),
      "@": path.resolve(__dirname, "./src"),
      "@tests": path.resolve(__dirname, "./tests"),
      "@p2pdotme": path.resolve(__dirname, "./src/core/p2pdotme"),
    },
  },
  test: {
    // Three modules read these at import time and throw without them, so any
    // test that renders a real page needs them set. Add more as tests reach
    // more of the app. Nothing here is a real key.
    env: {
      VITE_CHAIN: "base",
      VITE_RANGO_API_KEY: "test-rango-key",
      VITE_THIRDWEB_CLIENT_ID: "test-client-id",
      VITE_WS_RPC_URL: "wss://rpc.invalid",
    },
    environment: "jsdom",
    globals: false,
    setupFiles: [
      "./tests/helpers/setup.ts",
      "./tests/helpers/thirdweb.ts",
      "./tests/tax/helpers/setup.ts",
    ],
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
  },
});
