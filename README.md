# AgriTech – Smart Farm Management

A beginner-friendly MERN-stack project built with React, Node.js, Express and MongoDB.

## Features
- Farmer registration and login (JWT + bcrypt password hashing)
- Farmer and admin roles
- Farm and crop CRUD (create, read, update, delete)
- Weather information from the free Open-Meteo API
- General pest and farm alerts
- Resource order requests
- Community discussion posts
- Admin dashboard and user listing
- Responsive layout and crop activity chart

## Requirements
- Node.js 18 or newer
- MongoDB Community Server locally OR a free MongoDB Atlas database
- VS Code (recommended)

## 1. Configure MongoDB
For local MongoDB, keep the example URI:
`mongodb://127.0.0.1:27017/agritech`

For MongoDB Atlas, create a free cluster, create a database user, allow your current IP address, and copy the Node.js connection string. Replace the database name if needed.

## 2. Configure the server
Open a terminal in the project folder:
```bash
cd server
```
Copy `.env.example` to `.env` and update the values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/agritech
JWT_SECRET=use_a_long_random_secret_here
```
Install and start:
```bash
npm install
npm run dev
```
The API runs at `http://localhost:5000`.

## 3. Configure the frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the local URL printed by Vite, usually `http://localhost:5173`.

## 4. Create an admin account
Register normally in the app. To make your account an admin for demonstration, open MongoDB Compass or Atlas, open the `users` collection, edit your account document and change:
`role: "farmer"` to `role: "admin"`.
Log out and log in again so the new role is included in your JWT.

## 5. GitHub submission
1. Create a free account at https://github.com if you do not have one.
2. Click **New repository** and name it `agritech-farm-management`.
3. Do not upload your `.env` file. The `.gitignore` already excludes it.
4. In VS Code, open the project folder and open Terminal:
```bash
git init
git add .
git commit -m "Initial AgriTech project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/agritech-farm-management.git
git push -u origin main
```
5. Replace `YOUR-USERNAME` with your GitHub username. Your repository link will be:
`https://github.com/YOUR-USERNAME/agritech-farm-management`

## Notes
- Weather uses Open-Meteo's public forecast endpoint. The sample location is around Palwal; update latitude/longitude in `server/server.js` if you want another location.
- Pest alerts are general demo reminders, not a diagnosis or pesticide recommendation.
- This is a student project starter. Before real-world deployment, add stronger validation, rate limiting, secure production CORS settings, HTTPS, and moderation for community content.
