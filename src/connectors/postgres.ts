import { Client } from "pg";

import { PG_URL } from "@/CONFIG";
let client: Client | null = null;

export const connectPostgres = async(): Promise<Client> => {
  if (client) {
    return client;
  }

  const nextClient = new Client({ connectionString: PG_URL });

  await nextClient.connect();
  client = nextClient;

  return nextClient;
};

export const pingPostgres = async(): Promise<boolean> => {
  try {
    const db = await connectPostgres();

    await db.query("SELECT 1");

    return true;
  }
  catch {
    return false;
  }
};

export const disconnectPostgres = async(): Promise<void> => {
  if (!client) {
    return;
  }

  await client.end();
  client = null;
};
