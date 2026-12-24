# QueueLess – Hospital Queue & Appointment Management System

## 1. Project Description

QueueLess is a MERN stack-based Hospital Queue and Appointment Management System designed to simplify appointment booking and reduce waiting time in hospitals and clinics.

The application allows patients to book appointments and track their queue status, while administrators can manage appointments, monitor waiting patients, and control the patient queue efficiently.

The main objective of QueueLess is to improve the patient experience and make hospital queue management easier and more organized.

## 2. Features and Functionality

### Patient Module
- Patient registration and login.
- Secure authentication using JWT.
- Patient dashboard.
- Book hospital appointments.
- View appointment details and status.
- Track queue status and token information.

### Admin Module
- Admin login and dashboard.
- View and manage patient appointments.
- View waiting patients.
- Display the current queue and token number.
- Call the next patient.
- Mark patients as completed.
- Skip patients when necessary.
- Monitor queue status.

## 3. Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- Tailwind CSS / CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

**Development and Deployment Tools**
- Visual Studio Code
- Git and GitHub
- Code0
- MongoDB Atlas
- Netlify (Frontend Deployment)
- Render (Backend Deployment)

## 4. Application Architecture

QueueLess follows a client-server architecture using the MERN stack.

The application consists of three main layers:

1. **Frontend:** React.js provides the user interface for patients and administrators.
2. **Backend:** Node.js and Express.js handle API requests, authentication, appointment management, and queue operations.
3. **Database:** MongoDB stores patient details, user accounts, appointments, and queue-related information.

### Application Flow

Patient / Admin
↓
React Frontend (Netlify)
↓
REST API (Express.js / Node.js)
↓
MongoDB Atlas

The frontend communicates with the backend through REST APIs using Axios.

## 5. Setup and Installation Instructions

### Prerequisites
- Node.js and npm
- Git
- MongoDB Atlas account
- Visual Studio Code

### Clone the repositories

**Frontend**
```bash
git clone https://github.com/kirishapriya3/QueueLess-Frontend.git
cd QueueLess-Frontend
npm install
```

Create a `.env` file in the Frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

**Backend**
```bash
git clone https://github.com/kirishapriya3/QueueLess-Backend.git
cd QueueLess-Backend
npm install
```

Create a `.env` file in the Backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Replace the example values with your own configuration. Never upload `.env` files or credentials to GitHub.

## 6. Instructions to Run the Application

### Start the Backend

```bash
npm run dev
```

The backend server runs on:

`http://localhost:5000`

### Start the Frontend

Open another terminal:

```bash
npm run dev
```

The frontend runs on:

`http://localhost:5173`

Open the frontend URL in your browser to access QueueLess.

## 7. Screenshots or a short demonstration.

### Admin Dashboard
![Admin Dashboard](screenshots/AdminDashboard.png)

### Book Appointment
![Book Appointment](screenshots/BookAppointment.png)

### Patient Dashboard
![Patient Dashboard](screenshots/PatientDashboard.png)

### Queue Management
![Queue Management](screenshots/QueueManagement.png)

### CLICK AND WATCH 4MIN DEMO VIDEO : https://www.youtube.com/watch?v=RawvtAz3FbQ

## Live Demonstration Links

- **Live Application:** https://lustrous-cat-aed11f.netlify.app
- **Frontend GitHub Repository:** https://github.com/kirishapriya3/QueueLess-Frontend.git
- **Backend GitHub Repository:** https://github.com/kirishapriya3/QueueLess-Backend.git

## 8. AI Development Experience – Code0

I used Code0 as an AI-assisted development tool during the development of QueueLess.

It helped me understand implementation approaches, work through development challenges, and improve my development workflow.

I used AI assistance while developing the application, but reviewed and tested the generated suggestions and integrated the required changes into the project.

## 9. Specific Tasks Where I Used Code0

The following are the areas where I used AI assistance during development:

1. **Project Structure:** Getting guidance on organizing the frontend and backend folders and structuring the MERN application.
2. **Authentication:** Getting assistance with implementing patient and admin registration, login, and JWT-based authentication.
3. **API Integration:** Understanding how to connect React frontend components with Express backend APIs using Axios.
4. **Appointment Management:** Getting implementation guidance for appointment booking, displaying appointment details, and managing appointment status.
5. **Queue Management:** Getting assistance with queue-related functionality, including calling the next patient, skipping patients, and marking appointments as completed.

## Conclusion

QueueLess demonstrates the practical implementation of a full-stack web application using the MERN stack. Through this project, I gained hands-on experience in frontend development, backend API development, database integration, authentication, and application deployment.

The project helped me understand how different components of a real-world web application work together to solve a practical problem in hospital management.
