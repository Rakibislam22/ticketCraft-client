export const clientEnv = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? '',
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
};
