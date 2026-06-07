import { Client } from "@elastic/elasticsearch";

import { ES_ENDPOINT } from "@/CONFIG";

let client: Client | null = null;

export const connectElasticsearch = async(): Promise<Client> => {
  if (client) {
    return client;
  }

  const nextClient = new Client({ node: ES_ENDPOINT });

  await nextClient.ping();
  client = nextClient;

  return nextClient;
};

export const pingElasticsearch = async(): Promise<boolean> => {
  try {
    const es = await connectElasticsearch();

    await es.ping();

    return true;
  }
  catch {
    return false;
  }
};
