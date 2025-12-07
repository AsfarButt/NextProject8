import fs from "fs";
import { google } from "googleapis";

// Paths
const TOKEN_PATH = "token.json";
const CREDENTIALS_PATH = "credentials.json";

// Load credentials
const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf-8"));
const { client_id, client_secret, redirect_uris } = credentials.installed;

// Create OAuth2 client
const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  'urn:ietf:wg:oauth:2.0:oob'
);

// Load token.json
if (!fs.existsSync(TOKEN_PATH)) {
  throw new Error("token.json not found. Run getTokens.js first.");
}

const token = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf-8"));
oAuth2Client.setCredentials(token);

// Auto-refresh access_token
oAuth2Client.on("tokens", (tokens) => {
  if (tokens.refresh_token) token.refresh_token = tokens.refresh_token;
  if (tokens.access_token) token.access_token = tokens.access_token;
  if (tokens.expiry_date) token.expiry_date = tokens.expiry_date;
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2));
});

// Helper function to send email
async function sendMail(to: string, subject: string, body: string) {
  const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

  const message = Buffer.from(`To: ${to}\nSubject: ${subject}\n\n${body}`)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: message },
  });

  console.log("Email sent to", to);
}

// **Next.js App Router POST handler**
export async function POST(req: Request) {
  try {
    const data = await req.json(); // expecting { to, subject, body }

    if (!data.to || !data.subject || !data.body) {
      return new Response(JSON.stringify({ error: "Missing fields" }), { status: 400 });
    }

    await sendMail(data.to, data.subject, data.body);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err: any) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message || "Internal error" }), { status: 500 });
  }
}
