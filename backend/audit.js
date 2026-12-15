import { getDb } from "./db.js";

// Writes one row to the audit_logs collection.
// Never throws: a logging problem must not break a login.
export async function logAudit(
  req,
  { actorType, actorId = null, email = null, action, details = null }
) {
  try {
    await getDb().collection("audit_logs").insertOne({
      actor_type: actorType, // "user" | "admin" | "system" | "anonymous"
      actor_id: actorId,
      email,
      action,
      ip_address: req.ip || null,
      user_agent: req.get("user-agent") || null,
      details,
      created_at: new Date(),
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
  }
}
