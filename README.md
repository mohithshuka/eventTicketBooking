<div align="center">

# 🎟️ Event Ticket Booking

**A lightweight, single-file Node.js app for discovering events and booking tickets.**

*Built for the Incubyte Assessment*

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Frontend](https://img.shields.io/badge/UI-Tailwind%20CSS-38BDF8?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/status-active-brightgreen)

</div>

---

## 📸 Preview

![Event Ticket Booking App](docs/screenshot.png)

---

## ✨ Features

- 🔐 **Authentication**: register, log in and log out with email and password
- 👥 **Role selection**: sign up as a **User** or another role (e.g. Admin)
- 🔎 **Search & filter**: find events by name, venue or category, with min/max price filters
- 🎫 **Book tickets**: choose the number of tickets and book in one click
- 📉 **Live seat count**: available seats update as bookings are made
- 📋 **My Bookings**: view all your bookings with quantity, total price and status
- ❌ **Cancel bookings**: cancel a confirmed booking at any time
- 📦 **Single file**: the whole backend lives in one Node.js file

---

## 🧰 Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Runtime   | Node.js                     |
| Backend   | Node.js (single file)       |
| Frontend  | HTML, JavaScript, Tailwind CSS |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/mohithshuka/eventTicketBooking.git

# 2. Move into the project folder
cd eventTicketBooking

# 3. Install dependencies
npm install

# 4. Start the server
node server.js
```

Then open **http://localhost:3000** in your browser.

> 💡 If your entry file or port is different, adjust the commands above to match.

---

## 🖱️ How to Use

1. **Register**: enter a name, email, password and role, then click **Register**.
2. **Login**: click **Login** with the same email and password.
3. **Browse events**: use the search bar and price filters, or click **All Events**.
4. **Book**: set the number of tickets on an event card and click **Book**.
5. **Manage bookings**: click **My Bookings** to see your bookings, and **Cancel** to cancel one.

---

## 🎭 Event Details

Each event card shows:

| Field    | Example            |
|----------|--------------------|
| Title    | Music Concert      |
| Category | `concert`          |
| Venue    | Mumbai             |
| Date     | 12/12/2026, 9:47 pm |
| Code     | EVT001             |
| Price    | ₹500               |
| Seats    | 98                 |

---

## 📁 Project Structure

```
eventTicketBooking/
├── docs/
│   └── screenshot.png   # App preview used in this README
├── server.js            # Single-file Node.js app (API + UI)
├── package.json
└── README.md
```

---

## 🤝 Contributing

Contributions, issues and feature requests are welcome. Feel free to open an issue or submit a pull request.

---

## 👤 Author

**Mohith Shuka**
GitHub: [@mohithshuka](https://github.com/mohithshuka)

---

<div align="center">

⭐ If you found this project useful, consider giving it a star!

</div>
