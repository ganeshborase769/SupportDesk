# 🎫 SupportDesk – Customer Support & Ticket Management System

**SupportDesk** is a MERN stack-based customer support and ticket management platform designed to simplify communication between customers, support agents, and administrators.

It allows customers to create and track support tickets, agents to manage and resolve assigned tickets, and administrators to monitor the entire support operation through a centralized dashboard.

## 🌐 Live Demo

**Live Application:** https://supportdesk-ganesh-app.vercel.app/

**GitHub Repository:** https://github.com/ganeshborase769/SupportDesk

## ✨ Features

### 🔐 Authentication & Authorization
- Secure user authentication using JWT.
- Password hashing with bcrypt.
- Role-based access control.
- Customer registration and login.
- Separate dashboards for Admin, Agent, and Customer.

### 👨‍💼 Admin Dashboard
- Overview of support activities.
- View and manage all support tickets.
- Create and manage support agents.
- Assign tickets to agents.
- Monitor ticket status and priorities.
- Analytics and reports.
- Notification management.
- Profile and notification settings.

### 🧑‍💻 Agent Dashboard
- View assigned support tickets.
- Search and filter tickets.
- Update ticket status.
- Communicate with customers.
- Track assigned ticket activities.

### 👤 Customer Dashboard
- Create new support tickets.
- View personal tickets.
- Track ticket status.
- Communicate with support agents.
- Receive notifications.
- Access the Help Center and FAQs.

### 🔔 Additional Features
- Real-time communication using Socket.IO.
- In-app notifications.
- Ticket attachments.
- Ticket activity logs.
- Pagination and search functionality.
- Responsive user interface.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Lucide React
- Recharts
- Socket.IO Client

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Socket.IO
- Multer
- Helmet

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- Version Control: Git & GitHub

## 📁 Project Structure

```text
SupportDesk/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   └── dashboards/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── server.js
│   └── app.js
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ganeshborase769/SupportDesk.git

cd SupportDesk
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage tickets, agents, assignments, analytics and settings |
| Agent | Handle assigned tickets and communicate with customers |
| Customer | Create tickets, track progress and communicate with agents |

## 🎯 Ticket Management

SupportDesk supports the following ticket statuses:

- Open
- In Progress
- Resolved
- Closed

**Ticket Priorities:**
- Low
- Medium
- High
- Urgent

**Ticket Categories:**
- Technical
- Billing
- Account
- General

## 🔒 Security

- JWT-based authentication.
- Password encryption using bcrypt.
- Role-based route protection.
- Environment variables for sensitive configuration.
- Secure HTTP headers using Helmet.
- Input validation and access control.

## 👨‍💻 Developer

**Ganesh Sanjay Borse**

MCA Student | MERN Stack Developer

- GitHub: https://github.com/ganeshborase769
- LinkedIn: https://www.linkedin.com/in/ganesh-borse-803a0b394
- Portfolio: https://ganeshborase769.github.io/ganesh-portfolio/

## 📄 License

This project was developed for learning purposes and portfolio demonstration.

---

⭐ If you like this project, consider giving it a star on GitHub!