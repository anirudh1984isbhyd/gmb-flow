import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68d3731a03fc6a0aade1652d", 
  requiresAuth: true // Ensure authentication is required for all operations
});
