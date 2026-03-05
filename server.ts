import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import Database from "better-sqlite3";
import { PitData, MatchData } from "./types";

const db = new Database('scouting.db');

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS pit_records (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    flagged INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS match_records (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    flagged INTEGER DEFAULT 0
  );
`);

const insertPit = db.prepare('INSERT OR REPLACE INTO pit_records (id, data, flagged) VALUES (?, ?, ?)');
const insertMatch = db.prepare('INSERT OR REPLACE INTO match_records (id, data, flagged) VALUES (?, ?, ?)');
const updatePitFlag = db.prepare('UPDATE pit_records SET flagged = ? WHERE id = ?');
const updateMatchFlag = db.prepare('UPDATE match_records SET flagged = ? WHERE id = ?');
const clearPits = db.prepare('DELETE FROM pit_records');
const clearMatches = db.prepare('DELETE FROM match_records');
const getAllPits = db.prepare('SELECT * FROM pit_records');
const getAllMatches = db.prepare('SELECT * FROM match_records');

function loadPitRecords(): PitData[] {
  return getAllPits.all().map((row: any) => {
    const data = JSON.parse(row.data);
    data.flagged = Boolean(row.flagged);
    return data;
  });
}

function loadMatchRecords(): MatchData[] {
  return getAllMatches.all().map((row: any) => {
    const data = JSON.parse(row.data);
    data.flagged = Boolean(row.flagged);
    return data;
  });
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  const PORT = 3000;

  // In-memory state (Source of Truth)
  let pitRecords: PitData[] = loadPitRecords();
  let matchRecords: MatchData[] = loadMatchRecords();

  // WebSocket Server
  const wss = new WebSocketServer({ server });

  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  wss.on("connection", (ws) => {
    console.log("New client connected");
    
    // Send initial state
    ws.send(JSON.stringify({
      type: "INIT",
      payload: { pitRecords, matchRecords }
    }));

    ws.on("message", (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        switch (data.type) {
          case "ADD_PIT":
            insertPit.run(data.payload.id, JSON.stringify(data.payload), data.payload.flagged ? 1 : 0);
            pitRecords = loadPitRecords();
            broadcast({ type: "PIT_UPDATED", payload: pitRecords });
            break;
          
          case "ADD_MATCH":
            insertMatch.run(data.payload.id, JSON.stringify(data.payload), data.payload.flagged ? 1 : 0);
            matchRecords = loadMatchRecords();
            broadcast({ type: "MATCH_UPDATED", payload: matchRecords });
            break;

          case "TOGGLE_FLAG_PIT":
            const pit = pitRecords.find(r => r.id === data.payload);
            if (pit) {
              updatePitFlag.run(pit.flagged ? 0 : 1, data.payload);
              pitRecords = loadPitRecords();
              broadcast({ type: "PIT_UPDATED", payload: pitRecords });
            }
            break;

          case "TOGGLE_FLAG_MATCH":
            const match = matchRecords.find(r => r.id === data.payload);
            if (match) {
              updateMatchFlag.run(match.flagged ? 0 : 1, data.payload);
              matchRecords = loadMatchRecords();
              broadcast({ type: "MATCH_UPDATED", payload: matchRecords });
            }
            break;

          case "DELETE_PIT":
            db.prepare('DELETE FROM pit_records WHERE id = ?').run(data.payload);
            pitRecords = loadPitRecords();
            broadcast({ type: "PIT_UPDATED", payload: pitRecords });
            break;

          case "DELETE_MATCH":
            db.prepare('DELETE FROM match_records WHERE id = ?').run(data.payload);
            matchRecords = loadMatchRecords();
            broadcast({ type: "MATCH_UPDATED", payload: matchRecords });
            break;

          case "CLEAR_DATA":
            clearPits.run();
            clearMatches.run();
            pitRecords = [];
            matchRecords = [];
            broadcast({ type: "DATA_CLEARED" });
            break;
        }
      } catch (e) {
        console.error("Failed to process message", e);
      }
    });
  });

  // API Route for CSV Export (Real-time Google Sheets Integration)
  app.get("/api/export/csv", (req, res) => {
    console.log(`[CSV Export] Request received from: ${req.headers['user-agent']}`);
    
    // Filter out flagged records for the export
    const validRecords = matchRecords.filter(r => !r.flagged);
    
    // Define CSV headers
    const headers = [
      "ID", "Team Number", "Match Number", "Alliance", "Scout", "Timestamp",
      "Fuel High", "Fuel Low", "Tower Climb", "Notes"
    ];

    // Helper to escape CSV fields
    const escape = (val: any) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    // Map records to CSV rows with escaping
    const rows = validRecords.map(r => [
      escape(r.id),
      escape(r.teamNumber),
      escape(r.matchNumber),
      escape(r.alliancePosition),
      escape(r.scoutName || "Unknown"),
      escape(new Date(r.timestamp).toISOString()),
      escape(r.fuelScoredHigh),
      escape(r.fuelScoredLow),
      escape(r.towerClimbStatus),
      escape(r.generalNotes)
    ]);

    const csvContent = [
      headers.map(escape).join(","),
      ...rows.map(row => row.join(","))
    ].join("\r\n");

    // Set headers for CSV and CORS
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=scouting_data.csv");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    
    res.send(csvContent);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
