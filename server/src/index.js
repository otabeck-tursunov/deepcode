import http from "node:http";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { startJudgeLoop } from "./services/judging.js";
import { attachLive } from "./sockets/live.js";
import { startTelegramBot } from "./services/telegram.js";
import { startReminderLoop } from "./services/reminders.js";
import { promoteAdmins } from "./services/bootstrap.js";

// Jonli quiz xonalari server xotirasida turadi: dars paytida deploy qilinmaydi.
const server = http.createServer(createApp());
attachLive(server);
server.listen(config.port, () => { console.log(`Server: http://localhost:${config.port}`); startJudgeLoop(); startTelegramBot(); startReminderLoop(); promoteAdmins().catch((e) => console.error("ADMIN_LOGINS:", e.message)); });
