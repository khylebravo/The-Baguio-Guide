import { MongoClient } from "mongodb";

let database;

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Check your .env file.");

  const client = new MongoClient(uri);
  await client.connect();
  database = client.db(process.env.DB_NAME || "bgdb");
  console.log(`Connected to MongoDB database: ${database.databaseName}`);
  return database;
}

export function getDb() {
  if (!database) throw new Error("Database is not connected yet.");
  return database;
}
