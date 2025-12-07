const fs = require("fs");
const readline = require("readline");
const { google } = require("googleapis");

const SCOPES = ["https://www.googleapis.com/auth/gmail.send"];
const TOKEN_PATH = "token.json";

function loadCredentials() {
  return JSON.parse(fs.readFileSync("credentials.json"));
}

function authorize(credentials) {
  const { client_secret, client_id, redirect_uris } = credentials.installed;

  const oAuth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
   'urn:ietf:wg:oauth:2.0:oob'
  );

  // If token exists, STOP asking again
  if (fs.existsSync(TOKEN_PATH)) {
    const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
    oAuth2Client.setCredentials(token);

    console.log("token.json exists. Using saved refresh_token.");
    return;
  }

  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",  
    include_granted_scopes: true,
    scope: SCOPES,
  });

  console.log("\nVisit this URL:\n", authUrl);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question("\nPaste the code here: ", async (code) => {
    try {
      const { tokens } = await oAuth2Client.getToken(code);
      oAuth2Client.setCredentials(tokens);

      fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
      console.log("\nTokens saved to token.json");
      console.log("\nrefresh_token:", tokens.refresh_token);

      rl.close();
    } catch (err) {
      console.error("Error retrieving tokens:", err);
      rl.close();
    }
  });
}

authorize(loadCredentials());
