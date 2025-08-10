// index.js
require("dotenv").config(); // Load environment variables from .env file

const TelegramBot = require("node-telegram-bot-api");
const { SocksProxyAgent } = require("socks-proxy-agent");
const database = require("./database"); // Import database module
const messageHandler = require("./src/handlers/messageHandler"); // Import message handler
const callbackHandler = require("./src/handlers/callbackHandler"); // Import callback handler
const config = require("./config"); // Import global configurations

// Get bot token and admin IDs from environment variables
const token = process.env.BOT_TOKEN;
const adminIds = config.adminIds; // Admin IDs are parsed in config.js now
const proxy = process.env.PROXY;
// Create a new Telegram Bot instance
// 'polling: true' means the bot will continuously fetch updates from Telegram.
// For production, webhooks are generally preferred for scalability and efficiency.

const agent = new SocksProxyAgent(proxy);
const bot = new TelegramBot(token, {
  polling: true,
  request: { agent: agent }
});

// --- Bot Event Listeners ---

// Listen for any incoming message
bot.on("message", msg => {
  // console.log(`Received message from ${msg.chat.id}: ${msg.text}`); // For debugging
  messageHandler(bot, msg); // Delegate message processing to messageHandler
});

// Listen for callback queries (inline keyboard button presses)
bot.on("callback_query", query => {
  // console.log(`Received callback query from ${query.from.id}: ${query.data}`); // For debugging
  callbackHandler(bot, query); // Delegate callback query processing to callbackHandler
});

// Listen for the /start command
bot.onText(/\/start/, async msg => {
  const chatId = msg.chat.id;
  try {
    let user = await database.getUser(chatId); // Try to fetch the user from DB

    // If user does not exist (first time interacting with the bot)
    if (!user) {
      // Send welcome message and ask user to select their type (owner/driver)
      await bot.sendMessage(
        chatId,
        config.botMessages.start,
        config.keyboardMarkups.userTypeSelection
      );
      // Set the user's state to await user type selection.
      // The actual user creation will happen after phone number submission.
      await database.updateUserByTelegramId(chatId, {
        current_state: "await_user_type_selection",
        state_data: "{}"
      });
    } else {
      // If user already exists, direct them to their respective panel
      if (user.user_type === "owner") {
        await bot.sendMessage(
          chatId,
          config.botMessages.ownerPanelMenu,
          config.keyboardMarkups.ownerMenu
        );
      } else if (user.user_type === "driver") {
        await bot.sendMessage(
          chatId,
          config.botMessages.driverPanelMenu,
          config.keyboardMarkups.driverMenu
        );
      } else {
        // Fallback for unexpected user_type or corrupted data
        await bot.sendMessage(
          chatId,
          "نوع کاربری شما نامشخص است. لطفا دوباره ثبت‌نام کنید.",
          config.keyboardMarkups.userTypeSelection
        );
        await database.updateUserByTelegramId(chatId, {
          current_state: "await_user_type_selection",
          state_data: "{}"
        });
      }
    }
  } catch (error) {
    console.error(`❌ Error in /start command for chat ID ${chatId}:`, error);
    await bot.sendMessage(chatId, config.botMessages.tryAgain); // Generic error message
  }
});

// Listen for the /admin command (restricted access)
bot.onText(/\/admin/, async msg => {
  const chatId = msg.chat.id;
  if (adminIds.includes(chatId)) {
    // Check if the user's ID is in the list of admin IDs
    await bot.sendMessage(
      chatId,
      config.botMessages.adminPanelWelcome,
      config.keyboardMarkups.adminMenu
    );
    // Optionally, set admin state here: await database.updateUserByTelegramId(chatId, { current_state: 'admin_main_menu' });
  } else {
    await bot.sendMessage(chatId, config.botMessages.accessDenied);
  }
});

// --- Error Handling ---

// Handle polling errors (e.g., network issues, invalid token)
bot.on("polling_error", err => {
  console.error(`❌ Polling error [${err.code}]: ${err.message}`);
  // Implement more sophisticated error handling, like exponential backoff or restart logic
});

// Handle general bot errors
bot.on("error", err => {
  console.error(`❌ General bot error: ${err.message}`);
});

// --- Database Initialization and Bot Start ---

// Initialize the database connection and create tables
database
  .initDb()
  .then(() => {
    console.log("🚀 Database initialized successfully. Bot is now running.");
  })
  .catch(err => {
    console.error("Fatal: Failed to initialize database and start bot:", err);
    process.exit(1); // Exit the process if database connection fails
  });

// --- Graceful Shutdown ---
// Ensure database connection is closed when the process is terminated
process.once("SIGINT", async () => {
  console.log("Received SIGINT. Shutting down gracefully...");
  if (database.closeDb) {
    await database.closeDb();
  }
  bot.stopPolling(); // Stop polling for updates
  process.exit(0);
});

process.once("SIGTERM", async () => {
  console.log("Received SIGTERM. Shutting down gracefully...");
  if (database.closeDb) {
    await database.closeDb();
  }
  bot.stopPolling(); // Stop polling for updates
  process.exit(0);
});
