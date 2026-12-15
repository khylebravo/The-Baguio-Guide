// MongoDB Atlas setup script
// Run with:
//   mongosh "mongodb+srv://<user>:<password>@<cluster>.mongodb.net/" setup-database.js
//
// Safe to run more than once: existing collections get their validators
// updated and indexes are only created if missing.

const DB_NAME = "bgdb";

const database = db.getSiblingDB(DB_NAME);

function ensureCollection(name, validator) {
  const exists = database.getCollectionNames().includes(name);
  if (!exists) {
    database.createCollection(name, {
      validator: { $jsonSchema: validator },
      validationLevel: "strict",
      validationAction: "error",
    });
    print("Created collection: " + name);
  } else {
    database.runCommand({
      collMod: name,
      validator: { $jsonSchema: validator },
      validationLevel: "strict",
      validationAction: "error",
    });
    print("Updated validator: " + name);
  }
}

// ---------------------------------------------------------------- users
ensureCollection("users", {
  bsonType: "object",
  required: ["name", "email", "password_hash", "created_at"],
  properties: {
    name: { bsonType: "string" },
    email: { bsonType: "string" },
    phone: { bsonType: "string", description: "E.164 format, e.g. +639171234567" },
    password_hash: { bsonType: "string", description: "bcrypt/argon2 hash, never plain text" },
    email_verified: { bsonType: "bool" },
    phone_verified: { bsonType: "bool" },
    status: { enum: ["active", "suspended", "deleted"] },
    failed_attempts: { bsonType: "int", minimum: 0 },
    last_failed_at: { bsonType: ["date", "null"] },
    lock_until: { bsonType: ["date", "null"] },
    last_login_at: { bsonType: ["date", "null"] },
    created_at: { bsonType: "date" },
    updated_at: { bsonType: "date" },
  },
});
database.users.createIndex({ email: 1 }, { unique: true });
database.users.createIndex(
  { phone: 1 },
  { unique: true, partialFilterExpression: { phone: { $type: "string" } } }
);

// --------------------------------------------------------------- admins
ensureCollection("admins", {
  bsonType: "object",
  required: ["name", "email", "password_hash", "role", "created_at"],
  properties: {
    name: { bsonType: "string" },
    email: { bsonType: "string" },
    password_hash: { bsonType: "string" },
    role: { enum: ["admin", "super_admin"] },
    status: { enum: ["active", "disabled"] },
    failed_attempts: { bsonType: "int", minimum: 0 },
    last_failed_at: { bsonType: ["date", "null"] },
    lock_until: { bsonType: ["date", "null"] },
    last_login_at: { bsonType: ["date", "null"] },
    created_at: { bsonType: "date" },
    updated_at: { bsonType: "date" },
  },
});
database.admins.createIndex({ email: 1 }, { unique: true });

// -------------------------------------------------------- notifications
// Unread = read_at is null. No separate is_read field needed.
ensureCollection("notifications", {
  bsonType: "object",
  required: ["user_id", "title", "message", "created_at"],
  properties: {
    user_id: { bsonType: "objectId" },
    type: { bsonType: "string" },
    title: { bsonType: "string" },
    message: { bsonType: "string" },
    link: { bsonType: ["string", "null"] },
    read_at: { bsonType: ["date", "null"] },
    created_at: { bsonType: "date" },
  },
});
database.notifications.createIndex({ user_id: 1, read_at: 1, created_at: -1 });

// ----------------------------------------------------------- audit_logs
ensureCollection("audit_logs", {
  bsonType: "object",
  required: ["actor_type", "action", "created_at"],
  properties: {
    actor_type: { enum: ["user", "admin", "system", "anonymous"] },
    actor_id: { bsonType: ["objectId", "null"], description: "null for failed logins by unknown emails" },
    email: { bsonType: ["string", "null"] },
    action: { bsonType: "string", description: "e.g. login_success, login_failed, password_changed" },
    ip_address: { bsonType: ["string", "null"] },
    user_agent: { bsonType: ["string", "null"] },
    details: { bsonType: ["object", "null"] },
    created_at: { bsonType: "date" },
  },
});
database.audit_logs.createIndex({ created_at: -1 });
database.audit_logs.createIndex({ actor_id: 1, created_at: -1 });
database.audit_logs.createIndex({ action: 1, created_at: -1 });

// ------------------------------------------------------- verifications
// Email + phone OTPs in one collection
ensureCollection("verifications", {
  bsonType: "object",
  required: ["user_id", "type", "code_hash", "expires_at", "created_at"],
  properties: {
    user_id: { bsonType: "objectId" },
    type: { enum: ["email", "phone"] },
    code_hash: { bsonType: "string", description: "Hash of the OTP, never the raw code" },
    expires_at: { bsonType: "date" },
    attempts: { bsonType: "int", minimum: 0 },
    locked_until: { bsonType: ["date", "null"] },
    created_at: { bsonType: "date" },
  },
});
// One active code per user per type (upsert a new one when resending)
database.verifications.createIndex({ user_id: 1, type: 1 }, { unique: true });
// Expired codes delete themselves
database.verifications.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });

// -------------------------------------------------------------- reports
// ASSUMPTION: the app handles reports/issues/incidents submitted by users.
// Rename or remove this collection if it doesn't fit your app.
ensureCollection("reports", {
  bsonType: "object",
  required: ["reporter_id", "title", "description", "status", "created_at"],
  properties: {
    reporter_id: { bsonType: "objectId" },
    title: { bsonType: "string" },
    description: { bsonType: "string" },
    category: { bsonType: "string" },
    status: { enum: ["pending", "in_progress", "resolved", "rejected"] },
    location: {
      bsonType: ["object", "null"],
      properties: {
        address: { bsonType: "string" },
        lat: { bsonType: "double" },
        lng: { bsonType: "double" },
      },
    },
    attachments: { bsonType: "array", items: { bsonType: "string" } },
    assigned_to: { bsonType: ["objectId", "null"], description: "admins._id" },
    status_history: {
      bsonType: "array",
      items: {
        bsonType: "object",
        required: ["status", "changed_at"],
        properties: {
          status: { bsonType: "string" },
          changed_by: { bsonType: ["objectId", "null"] },
          note: { bsonType: ["string", "null"] },
          changed_at: { bsonType: "date" },
        },
      },
    },
    created_at: { bsonType: "date" },
    updated_at: { bsonType: "date" },
  },
});
database.reports.createIndex({ reporter_id: 1, created_at: -1 });
database.reports.createIndex({ status: 1, created_at: -1 });

print("Done. Collections in " + DB_NAME + ": " + database.getCollectionNames().join(", "));
