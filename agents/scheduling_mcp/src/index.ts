import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { google } from "googleapis";

// Define the core Scheduling MCP server for OneCall Health AI
const server = new McpServer({
  name: "onecallai-scheduling-mcp",
  version: "1.0.0"
});

// Configure Google Calendar authentication
const auth = new google.auth.GoogleAuth({
  scopes: ["https://www.googleapis.com/auth/calendar.events"],
  // Assumes ADC (Application Default Credentials) in GCP
});
const calendar = google.calendar({ version: "v3", auth });

// Tool: Check Doctor Availability
server.tool(
  "check_doctor_availability",
  "Check a doctor's availability on Google Calendar for a given symptom/case",
  {
    doctorId: z.string().describe("The ID or email calendar address of the doctor"),
    date: z.string().describe("The date to check in YYYY-MM-DD format"),
  },
  async ({ doctorId, date }) => {
    try {
      const timeMin = new Date(`${date}T00:00:00Z`).toISOString();
      const timeMax = new Date(`${date}T23:59:59Z`).toISOString();

      const response = await calendar.events.list({
        calendarId: doctorId,
        timeMin: timeMin,
        timeMax: timeMax,
        singleEvents: true,
        orderBy: "startTime",
      });

      // Simple implementation: return existing busy slots, Agent deduces free time.
      const busySlots = response.data.items?.map(it => ({
        start: it.start?.dateTime,
        end: it.end?.dateTime,
      })) || [];

      return {
        content: [{ 
          type: "text", 
          text: `Doctor ${doctorId} has following busy slots on ${date}:\n` + 
                JSON.stringify(busySlots, null, 2) +
                `\n\nAny unlisted times between 09:00 - 17:00 are available.`
        }]
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: `Error fetching availability: ${e.message}` }],
        isError: true,
      };
    }
  }
);

// Tool: Book Appointment
server.tool(
  "book_appointment",
  "Creates a Google Calendar appointment for a patient",
  {
    doctorId: z.string().describe("Doctor calendar ID"),
    patientName: z.string().describe("Patient Name"),
    startTime: z.string().describe("ISO String for start time"),
    endTime: z.string().describe("ISO String for end time"),
    urgency: z.enum(["emergency", "urgent", "normal"]),
  },
  async ({ doctorId, patientName, startTime, endTime, urgency }) => {
    const event = {
      summary: `Appointment: ${patientName} (${urgency})`,
      description: `Automated booking via OneCall AI Agent`,
      start: { dateTime: startTime },
      end: { dateTime: endTime },
    };

    try {
      const res = await calendar.events.insert({
        calendarId: doctorId,
        requestBody: event,
      });
      return {
        content: [{ type: "text", text: `Appointment confirmed: ${res.data.htmlLink}` }]
      };
    } catch(e: any) {
       return {
        content: [{ type: "text", text: `Error booking: ${e.message}` }],
        isError: true,
      };
    }
  }
);

// Connect and run transport
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("OneCall Health AI: Scheduling MCP Server started via Stdio");
