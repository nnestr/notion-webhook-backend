import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json()); // Parse JSON bodies

// ENV VARIABLES
const NOTION_TOKEN = process.env.NOTION_TOKEN;   // secret_xxxx
const DATABASE_ID = process.env.DATABASE_ID;     // Copy from URL in Notion

// WEBHOOK ENDPOINT — Your third-party website will POST here
app.post("/incoming-event", async (req, res) => {
  try {
    const eventData = req.body;

    // Create a page (row) in Notion database
    const notionRes = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${NOTION_TOKEN}`,
        "Content-Type": "application/json",
        "Notion-Version": "2022-06-28"
      },
      body: JSON.stringify({
        parent: { database_id: DATABASE_ID },
        properties: {
          Name: {
            title: [{ text: { content: eventData.title || "Untitled Event" }}]
          },
          Data: {
            rich_text: [
              { text: { content: JSON.stringify(eventData, null, 2) }}
            ]
          }
        }
      })
    });

    const data = await notionRes.json();
    console.log("Created in Notion:", data);

    return res.status(200).json({ success: true, notion_response: data });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to write to Notion" });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Webhook server running on port ${PORT}`));
