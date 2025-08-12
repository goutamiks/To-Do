import { NhostClient } from '@nhost/nhost-js';

const backendUrl = process.env.NEXT_PUBLIC_NHOST_BACKEND_URL;
const subdomain = process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN;
const region = process.env.NEXT_PUBLIC_NHOST_REGION;

export const nhost = new NhostClient(
  backendUrl
    ? { backendUrl }
    : {
        subdomain: subdomain || '',
        region: region || '',
      }
);