import "dotenv/config";
import http from "http";
import app from "./app.js";
import { logger } from "./utils/logger/logger.js";
import appConfig from "./config/app_config.js";
import { connectToDB } from "./config/db.js";
const httpServer = http.createServer(app);
const initializeApp = async () => {
    try {
        httpServer.listen(appConfig.PORT, () => {
            logger.info(`[TonytorEstate Backend]: Server is running at http://localhost:${appConfig.PORT}`);
        });
        await connectToDB();
    }
    catch (err) {
        logger.error("Failed to start server:", err);
        process.exit(1);
    }
};
// Start application
initializeApp();
