import { MongoClient, Db } from "mongodb";

let client: MongoClient | null = null;
let db: Db | null = null;

/**
 * Inicializa as coleções necessárias se elas não existirem
 */
async function initializeCollections(database: Db) {
  const collections = await database.listCollections().toArray();
  // @ts-ignore
  const collectionNames = collections.map((c: any) => c.name);

  // Coleção para histórico de varreduras
  if (!collectionNames.includes("scan_history")) {
    console.log("Creating collection: scan_history");
    await database.createCollection("scan_history");
    await database.collection("scan_history").createIndex({ timestamp: -1 });
  }

  // Você pode adicionar outras coleções aqui se necessário
  if (!collectionNames.includes("app_config")) {
    console.log("Creating collection: app_config");
    await database.createCollection("app_config");
  }
}

export async function getDb(): Promise<Db> {
  if (db) return db;

  const mongoUrl = process.env.MONGO_URL;
  const dbName = process.env.DB_NAME;

  if (!mongoUrl) {
    throw new Error("MONGO_URL environment variable is not set");
  }

  if (!dbName) {
    throw new Error("DB_NAME environment variable is not set");
  }

  try {
    client = new MongoClient(mongoUrl);
    await client.connect();
    db = client.db(dbName);

    // Configuração automática das coleções
    await initializeCollections(db);

    console.log(`Connected and initialized MongoDB database: ${dbName}`);
    return db;
  } catch (error) {
    console.error("Failed to connect/initialize MongoDB:", error);
    throw error;
  }
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log("MongoDB connection closed");
  }
}
