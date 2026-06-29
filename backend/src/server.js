import { config } from "./config.js";
import { createApp } from "./app.js";
import { store } from "./lib/jsonStore.js";

const app = createApp();

await store.read();

app.listen(config.port, config.host, () => {
  console.log(`Saniwa POS backend listening on http://${config.host}:${config.port}`);
  console.log(`SQL Account mode: ${config.sqlAccount.mock ? "mock" : "live"}`);
});
