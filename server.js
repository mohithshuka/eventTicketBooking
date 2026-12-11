// Event Ticket Booking System - Backend
// Run: node server.js
// Frontend: http://localhost:3000

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = 3000;
const DB_FILE = path.join(__dirname, "db.json");
const PUBLIC_DIR = path.join(__dirname, "public");

let db = { users: [], events: [], bookings: [] };

if (fs.existsSync(DB_FILE)) {
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (error) {
    console.error("Could not read db.json:", error.message);
  }
}

function save() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function hash(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// NOTE: This is a simple demo token, not secure authentication.
// For production, use signed sessions/JWTs and a password hashing algorithm
// such as bcrypt or Argon2. Do not allow public users to choose the admin role.
function makeToken(user) {
  return Buffer.from(
    JSON.stringify({ id: user.id, email: user.email, role: user.role })
  ).toString("base64");
}

function getUser(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;

  try {
    return JSON.parse(
      Buffer.from(header.slice(7), "base64").toString("utf8")
    );
  } catch {
    return null;
  }
}

function send(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(data));
}

function readBody(req, callback) {
  let data = "";

  req.on("data", chunk => {
    data += chunk;
    if (data.length > 1_000_000) {
      req.destroy();
    }
  });

  req.on("end", () => {
    try {
      callback(JSON.parse(data || "{}"));
    } catch {
      callback({});
    }
  });
}

function serveFrontend(res) {
  const filePath = path.join(PUBLIC_DIR, "index.html");

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Could not load frontend.");
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  // FRONTEND
  if (req.method === "GET" && url.pathname === "/") {
    return serveFrontend(res);
  }

  // AUTH: REGISTER
  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    return readBody(req, body => {
      if (!body.name || !body.email || !body.password) {
        return send(res, 400, { message: "All fields required" });
      }

      const email = String(body.email).trim().toLowerCase();

      if (db.users.some(user => user.email === email)) {
        return send(res, 400, { message: "Email already exists" });
      }

      // Demo behavior retained from the original app.
      // For a real deployment, force role="user" here and create admins manually.
      const user = {
        id: Date.now(),
        name: String(body.name).trim(),
        email,
        password: hash(String(body.password)),
        role: body.role === "admin" ? "admin" : "user",
      };

      db.users.push(user);
      save();

      return send(res, 201, {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    });
  }

  // AUTH: LOGIN
  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    return readBody(req, body => {
      const email = String(body.email || "").trim().toLowerCase();
      const user = db.users.find(
        item =>
          item.email === email &&
          item.password === hash(String(body.password || ""))
      );

      if (!user) {
        return send(res, 401, { message: "Invalid credentials" });
      }

      return send(res, 200, {
        token: makeToken(user),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    });
  }

  // EVENTS: CREATE
  if (req.method === "POST" && url.pathname === "/api/events") {
    const user = getUser(req);
    if (!user || user.role !== "admin") {
      return send(res, 403, { message: "Admin only" });
    }

    return readBody(req, body => {
      if (
        !body.eventCode ||
        !body.name ||
        !body.venue ||
        !body.category ||
        !body.dateTime ||
        body.price == null ||
        body.seatsAvailable == null
      ) {
        return send(res, 400, { message: "All fields required" });
      }

      if (db.events.some(event => event.eventCode === body.eventCode)) {
        return send(res, 400, { message: "Event code already exists" });
      }

      const event = { id: Date.now(), ...body };
      db.events.push(event);
      save();

      return send(res, 201, event);
    });
  }

  // EVENTS: LIST
  if (req.method === "GET" && url.pathname === "/api/events") {
    const events = db.events
      .filter(event => new Date(event.dateTime) >= new Date())
      .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

    return send(res, 200, events);
  }

  // EVENTS: SEARCH/FILTER
  if (req.method === "GET" && url.pathname === "/api/events/search") {
    let events = [...db.events];
    const params = url.searchParams;

    const name = params.get("name");
    const venue = params.get("venue");
    const category = params.get("category");
    const from = params.get("from");
    const to = params.get("to");
    const minPrice = params.get("minPrice");
    const maxPrice = params.get("maxPrice");

    if (name) {
      events = events.filter(event =>
        event.name.toLowerCase().includes(name.toLowerCase())
      );
    }

    if (venue && !name) {
      events = events.filter(event =>
        event.venue.toLowerCase().includes(venue.toLowerCase())
      );
    }

    if (category) {
      events = events.filter(event => event.category === category);
    }

    if (from) {
      events = events.filter(
        event => new Date(event.dateTime) >= new Date(from)
      );
    }

    if (to) {
      events = events.filter(
        event => new Date(event.dateTime) <= new Date(to)
      );
    }

    if (minPrice !== null && minPrice !== "") {
      events = events.filter(event => event.price >= Number(minPrice));
    }

    if (maxPrice !== null && maxPrice !== "") {
      events = events.filter(event => event.price <= Number(maxPrice));
    }

    return send(res, 200, events);
  }

  // EVENTS: UPDATE
  if (req.method === "PUT" && url.pathname.startsWith("/api/events/")) {
    const user = getUser(req);
    if (!user || user.role !== "admin") {
      return send(res, 403, { message: "Admin only" });
    }

    const id = Number(url.pathname.split("/")[3]);

    return readBody(req, body => {
      if (
        db.events.some(
          event => event.eventCode === body.eventCode && event.id !== id
        )
      ) {
        return send(res, 400, { message: "Event code already exists" });
      }

      const index = db.events.findIndex(event => event.id === id);
      if (index < 0) {
        return send(res, 404, { message: "Not found" });
      }

      db.events[index] = { ...db.events[index], ...body };
      save();

      return send(res, 200, { message: "Updated" });
    });
  }

  // EVENTS: DELETE
  if (req.method === "DELETE" && url.pathname.startsWith("/api/events/")) {
    const user = getUser(req);
    if (!user || user.role !== "admin") {
      return send(res, 403, { message: "Admin only" });
    }

    const id = Number(url.pathname.split("/")[3]);
    db.events = db.events.filter(event => event.id !== id);
    save();

    return send(res, 200, { message: "Deleted" });
  }

  // BOOKINGS: CREATE
  if (req.method === "POST" && url.pathname.endsWith("/book")) {
    const user = getUser(req);
    if (!user) {
      return send(res, 401, { message: "Login required" });
    }

    const id = Number(url.pathname.split("/")[3]);

    return readBody(req, body => {
      const tickets = body.tickets;

      if (!Number.isInteger(tickets) || tickets < 1) {
        return send(res, 400, {
          message: "Tickets must be whole number >=1",
        });
      }

      const event = db.events.find(item => item.id === id);
      if (!event) {
        return send(res, 404, { message: "Event not found" });
      }

      if (new Date(event.dateTime) < new Date()) {
        return send(res, 400, { message: "Cannot book past event" });
      }

      if (tickets > event.seatsAvailable) {
        return send(res, 400, { message: "Not enough seats" });
      }

      const totalPrice = event.price * tickets;
      const booking = {
        id: Date.now(),
        userId: user.id,
        eventId: event.id,
        eventName: event.name,
        tickets,
        totalPrice,
        bookingDate: new Date().toISOString(),
        status: "confirmed",
      };

      db.bookings.push(booking);
      event.seatsAvailable -= tickets;
      save();

      return send(res, 201, booking);
    });
  }

  // BOOKINGS: ADD EVENT SEATS
  if (req.method === "POST" && url.pathname.endsWith("/add-seats")) {
    const user = getUser(req);
    if (!user || user.role !== "admin") {
      return send(res, 403, { message: "Admin only" });
    }

    const id = Number(url.pathname.split("/")[3]);

    return readBody(req, body => {
      if (!Number.isInteger(body.seats) || body.seats < 1) {
        return send(res, 400, { message: "Seats must be >=1" });
      }

      const event = db.events.find(item => item.id === id);
      if (!event) {
        return send(res, 404, { message: "Not found" });
      }

      event.seatsAvailable += body.seats;
      save();

      return send(res, 200, { message: "Seats added" });
    });
  }

  // BOOKINGS: CURRENT USER
  if (req.method === "GET" && url.pathname === "/api/bookings/me") {
    const user = getUser(req);
    if (!user) {
      return send(res, 401, { message: "Login required" });
    }

    return send(
      res,
      200,
      db.bookings.filter(booking => booking.userId === user.id)
    );
  }

  // BOOKINGS: CANCEL
  if (
    req.method === "POST" &&
    url.pathname.startsWith("/api/bookings/") &&
    url.pathname.endsWith("/cancel")
  ) {
    const user = getUser(req);
    if (!user) {
      return send(res, 401, { message: "Login required" });
    }

    const id = Number(url.pathname.split("/")[3]);
    const booking = db.bookings.find(item => item.id === id);

    if (!booking) {
      return send(res, 404, { message: "Booking not found" });
    }

    if (booking.userId !== user.id) {
      return send(res, 403, { message: "Not your booking" });
    }

    if (booking.status === "cancelled") {
      return send(res, 400, { message: "Already cancelled" });
    }

    const event = db.events.find(item => item.id === booking.eventId);

    if (event && new Date(event.dateTime) < new Date()) {
      return send(res, 400, {
        message: "Cannot cancel after event started",
      });
    }

    booking.status = "cancelled";
    if (event) event.seatsAvailable += booking.tickets;
    save();

    return send(res, 200, { message: "Cancelled" });
  }

  return send(res, 404, { message: "Not found" });
});

server.listen(PORT, () => {
  console.log(`Event Ticket Booking backend running at http://localhost:${PORT}`);
});
