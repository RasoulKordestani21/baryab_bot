// database.js
const sqlite3 = require("sqlite3").verbose();
const { DB_PATH } = process.env;
const fs = require("fs");
const path = require("path");

let db;

/**
 * Initialises the SQLite database connection and creates necessary tables if they don't exist.
 * Also populates provinces and cities data if tables are empty.
 * @returns {Promise<void>} A promise that resolves when the database is initialised.
 */
function initDb() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, err => {
      if (err) {
        console.error("❌ Could not connect to database:", err.message);
        return reject(err);
      }
      console.log("✅ Connected to SQLite database:", DB_PATH);

      db.serialize(() => {
        // Ensure sequential execution of schema creation
        // Create users table
        db.run(
          `CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    telegram_id INTEGER UNIQUE,
                    first_name TEXT,
                    last_name TEXT,
                    phone_number TEXT UNIQUE,
                    user_type TEXT NOT NULL, -- 'driver' or 'owner'
                    truck_type TEXT, -- NULLABLE for owners
                    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    is_verified BOOLEAN DEFAULT FALSE,
                    current_state TEXT,
                    state_data TEXT, -- Stored as JSON string
                    subscription_end_date DATETIME, -- NULLABLE
                    balance INTEGER DEFAULT 0,
                    rating_as_driver REAL DEFAULT 0.0,
                    rating_as_owner REAL DEFAULT 0.0,
                    referral_code TEXT UNIQUE,
                    referred_by INTEGER,
                    FOREIGN KEY (referred_by) REFERENCES users(id)
                )`,
          err => {
            if (err) {
              console.error("❌ Error creating users table:", err.message);
              return reject(err);
            }
            console.log("✅ Users table ensured.");
          }
        );

        // Create cargo_listings table
        db.run(
          `CREATE TABLE IF NOT EXISTS cargo_listings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    owner_id INTEGER NOT NULL,
                    origin_province TEXT NOT NULL,
                    origin_city TEXT NOT NULL,
                    destination_province TEXT NOT NULL,
                    destination_city TEXT NOT NULL,
                    cargo_type TEXT NOT NULL,
                    cargo_weight REAL NOT NULL,
                    required_truck_type TEXT NOT NULL,
                    description TEXT,
                    post_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    is_active BOOLEAN DEFAULT TRUE,
                    telegram_message_id INTEGER,
                    telegram_channel_id TEXT,
                    FOREIGN KEY (owner_id) REFERENCES users(id)
                )`,
          err => {
            if (err) {
              console.error(
                "❌ Error creating cargo_listings table:",
                err.message
              );
              return reject(err);
            }
            console.log("✅ Cargo_listings table ensured.");
          }
        );

        // Create interests table
        db.run(
          `CREATE TABLE IF NOT EXISTS interests (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    cargo_id INTEGER NOT NULL,
                    driver_id INTEGER NOT NULL,
                    interest_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'rejected', 'completed'
                    FOREIGN KEY (cargo_id) REFERENCES cargo_listings(id),
                    FOREIGN KEY (driver_id) REFERENCES users(id)
                )`,
          err => {
            if (err) {
              console.error("❌ Error creating interests table:", err.message);
              return reject(err);
            }
            console.log("✅ Interests table ensured.");
          }
        );

        // Create transactions table
        db.run(
          `CREATE TABLE IF NOT EXISTS transactions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    type TEXT NOT NULL, -- 'subscription', 'commission_in', 'commission_out', 'balance_charge', 'referral_bonus'
                    amount INTEGER NOT NULL,
                    date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    status TEXT DEFAULT 'success', -- 'success', 'failed', 'pending'
                    reference_id TEXT UNIQUE, -- For payment gateway transaction IDs
                    description TEXT,
                    FOREIGN KEY (user_id) REFERENCES users(id)
                )`,
          err => {
            if (err) {
              console.error(
                "❌ Error creating transactions table:",
                err.message
              );
              return reject(err);
            }
            console.log("✅ Transactions table ensured.");
          }
        );

        // Create ratings table
        db.run(
          `CREATE TABLE IF NOT EXISTS ratings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    rater_user_id INTEGER NOT NULL,
                    rated_user_id INTEGER NOT NULL,
                    cargo_id INTEGER, -- NULLABLE if rating is not cargo-specific
                    rating INTEGER NOT NULL, -- 1 to 5 stars
                    comment TEXT,
                    date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    is_driver_rating BOOLEAN NOT NULL, -- TRUE if rater rated a driver, FALSE if rated an owner
                    FOREIGN KEY (rater_user_id) REFERENCES users(id),
                    FOREIGN KEY (rated_user_id) REFERENCES users(id),
                    FOREIGN KEY (cargo_id) REFERENCES cargo_listings(id)
                )`,
          err => {
            if (err) {
              console.error("❌ Error creating ratings table:", err.message);
              return reject(err);
            }
            console.log("✅ Ratings table ensured.");
          }
        );

        // Create provinces table
        db.run(
          `CREATE TABLE IF NOT EXISTS provinces (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT UNIQUE NOT NULL
                )`,
          err => {
            if (err) {
              console.error("❌ Error creating provinces table:", err.message);
              return reject(err);
            }
            console.log("✅ Provinces table ensured.");
          }
        );

        // Create cities table
        db.run(
          `CREATE TABLE IF NOT EXISTS cities (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    province_id INTEGER NOT NULL,
                    name TEXT NOT NULL,
                    FOREIGN KEY (province_id) REFERENCES provinces(id),
                    UNIQUE(province_id, name) -- Ensure city names are unique within a province
                )`,
          err => {
            if (err) {
              console.error("❌ Error creating cities table:", err.message);
              return reject(err);
            }
            console.log("✅ Cities table ensured.");
            // After all tables are created, check and populate initial data
            populateProvincesCities().then(resolve).catch(reject);
          }
        );

        // Create admin_broadcasts table
        db.run(
          `CREATE TABLE IF NOT EXISTS admin_broadcasts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    message_text TEXT NOT NULL,
                    target_user_type TEXT, -- 'all', 'driver', 'owner', NULLABLE
                    send_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    status TEXT DEFAULT 'pending' -- 'pending', 'sent', 'failed'
                )`,
          err => {
            if (err) {
              console.error(
                "❌ Error creating admin_broadcasts table:",
                err.message
              );
              return reject(err);
            }
            console.log("✅ Admin_broadcasts table ensured.");
          }
        );
      }); // End db.serialize()
    });
  });
}

/**
 * Populates the provinces and cities tables from a JSON file if they are empty.
 */
async function populateProvincesCities() {
  try {
    const row = await get("SELECT COUNT(*) AS count FROM provinces");
    if (row.count === 0) {
      console.log("ℹ️ Populating provinces and cities data...");
      const dataPath = path.join(__dirname, "..", "provinces-cities.json"); // Adjust path based on your structure
      const provincesCitiesData = JSON.parse(fs.readFileSync(dataPath, "utf8"));

      for (const provinceData of provincesCitiesData) {
        const provinceId = await run(
          "INSERT INTO provinces (name) VALUES (?)",
          [provinceData.name]
        );
        for (const cityName of provinceData.cities) {
          await run("INSERT INTO cities (province_id, name) VALUES (?, ?)", [
            provinceId.lastID,
            cityName
          ]);
        }
      }
      console.log("✅ Provinces and cities data populated successfully.");
    } else {
      console.log(
        "ℹ️ Provinces and cities tables already contain data, skipping population."
      );
    }
  } catch (error) {
    console.error("❌ Error populating provinces/cities:", error.message);
    throw error;
  }
}

/**
 * Runs an SQL query with parameters. For INSERT, UPDATE, DELETE statements.
 * @param {string} sql - The SQL query string.
 * @param {Array<any>} [params=[]] - Parameters for the SQL query.
 * @returns {Promise<sqlite3.RunResult>} A promise that resolves with the run result.
 */
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this); // 'this' contains lastID and changes
    });
  });
}

/**
 * Retrieves a single row from the database.
 * @param {string} sql - The SQL query string.
 * @param {Array<any>} [params=[]] - Parameters for the SQL query.
 * @returns {Promise<any>} A promise that resolves with the row, or undefined if not found.
 */
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

/**
 * Retrieves all rows from the database.
 * @param {string} sql - The SQL query string.
 * @param {Array<any>} [params=[]] - Parameters for the SQL query.
 * @returns {Promise<Array<any>>} A promise that resolves with an array of rows.
 */
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

// --- Specific CRUD operations (Placeholders - will be implemented later in detail) ---

/**
 * Retrieves a user by their Telegram ID.
 * @param {number} telegramId
 * @returns {Promise<object|undefined>} User object if found, otherwise undefined.
 */
async function getUser(telegramId) {
  return get("SELECT * FROM users WHERE telegram_id = ?", [telegramId]);
}

/**
 * Saves or updates a user. If user doesn't exist, it inserts.
 * @param {object} userData - User data object.
 * @returns {Promise<object>} The saved/updated user.
 */
async function saveUser(userData) {
  const existingUser = await getUser(userData.telegram_id);
  if (existingUser) {
    // Update logic (simplified for now)
    const updateSql = `UPDATE users SET 
            first_name = ?, last_name = ?, phone_number = ?, user_type = ?, 
            truck_type = ?, is_verified = ?, current_state = ?, state_data = ?
            WHERE telegram_id = ?`;
    await run(updateSql, [
      userData.first_name,
      userData.last_name,
      userData.phone_number,
      userData.user_type,
      userData.truck_type,
      userData.is_verified,
      userData.current_state,
      userData.state_data,
      userData.telegram_id
    ]);
    return getUser(userData.telegram_id); // Return updated user
  } else {
    // Insert new user
    const insertSql = `INSERT INTO users (
            telegram_id, first_name, last_name, phone_number, user_type, truck_type, 
            is_verified, current_state, state_data, registration_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const result = await run(insertSql, [
      userData.telegram_id,
      userData.first_name,
      userData.last_name,
      userData.phone_number,
      userData.user_type,
      userData.truck_type,
      userData.is_verified,
      userData.current_state,
      userData.state_data,
      new Date().toISOString()
    ]);
    return getUser(userData.telegram_id); // Return the newly created user
  }
}

/**
 * Updates user data by Telegram ID.
 * @param {number} telegramId - The Telegram ID of the user.
 * @param {object} dataToUpdate - Object containing fields to update.
 * @returns {Promise<void>}
 */
async function updateUserByTelegramId(telegramId, dataToUpdate) {
  let setClauses = [];
  let params = [];
  for (const key in dataToUpdate) {
    if (dataToUpdate.hasOwnProperty(key)) {
      setClauses.push(`${key} = ?`);
      params.push(dataToUpdate[key]);
    }
  }
  params.push(telegramId);
  const sql = `UPDATE users SET ${setClauses.join(", ")} WHERE telegram_id = ?`;
  await run(sql, params);
}

// Placeholder functions for other CRUD operations
async function saveCargo(cargoData) {
  /* ... */
}
async function getCargo(id) {
  /* ... */
}
async function getAllCargos(filters) {
  /* ... */ return all(
    "SELECT * FROM cargo_listings WHERE is_active = TRUE",
    []
  );
}
async function getProvinces() {
  return all("SELECT name FROM provinces");
}
async function getCitiesByProvince(provinceName) {
  const province = await get("SELECT id FROM provinces WHERE name = ?", [
    provinceName
  ]);
  if (province) {
    return all("SELECT name FROM cities WHERE province_id = ?", [province.id]);
  }
  return [];
}
async function addInterest(cargoId, driverId) {
  /* ... */
}
async function getInterestedDrivers(cargoId) {
  /* ... */
}
async function updateSubscription(userId, durationDays) {
  /* ... */
}
async function logTransaction(transactionData) {
  /* ... */
}
async function updateRating(userId, ratingType, newRating) {
  /* ... */
}
async function saveRating(ratingData) {
  /* ... */
}
async function getUnverifiedUsers() {
  /* ... */
}
async function saveAdminBroadcast(data) {
  /* ... */
}
async function closeDb() {
  return new Promise((resolve, reject) => {
    db.close(err => {
      if (err) {
        console.error("Error closing database:", err.message);
        return reject(err);
      }
      console.log("Database connection closed.");
      resolve();
    });
  });
}

module.exports = {
  initDb,
  run,
  get,
  all,
  getUser,
  saveUser,
  updateUserByTelegramId,
  saveCargo,
  getCargo,
  getAllCargos,
  getProvinces,
  getCitiesByProvince,
  addInterest,
  getInterestedDrivers,
  updateSubscription,
  logTransaction,
  updateRating,
  saveRating,
  getUnverifiedUsers,
  saveAdminBroadcast,
  closeDb // Export closeDb for graceful shutdown
};
