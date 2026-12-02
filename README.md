# Crack Papers

Crack Papers is a web application that provides previous year question papers for KCET, NEET, and JEE examinations. Students can register, log in, browse exam- and year-wise papers, and open local PDFs or direct external PDF files.

## Features

* User Registration and Login
* MongoDB Database Integration
* Secure Authentication System
* Previous Year Question Papers for:

  * KCET
  * NEET
  * JEE
* Direct 2025-2026 PDFs for KCET, NEET, and JEE
* Year-wise paper selection
* Local PDFs and external PDF links that do not require provider sign-in
* Responsive User Interface
* Navigation Drawer with:

  * Night Mode
  * Share App
  * Rate Us
  * Logout

## Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas
* Mongoose

## Project Structure

```text
backend/
  models/
  routes/
  uploads/
  server.js
  package.json
crack-papers-ui-update/
  backend/public/
    home.html
    login.html
    register.html
    *.css
    *.js
```

The Express server serves the UI from `crack-papers-ui-update/backend/public`.
Paper records come from `/api/papers`, and their PDFs remain in `backend/uploads`.

## Installation

1. Clone the repository:
   ```bash
git clone https://github.com/vidya-cse-dev/crack-papers.git
   ```

2. Install backend dependencies from the repository root:
   ```bash
npm install --prefix backend
   ```

3. Create `backend/.env`:
   ```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
   ```

4. Start the app from the repository root:
   ```bash
npm start --prefix backend
   ```

5. Open `http://localhost:5000`.

### Render deployment

Set the service root directory to the repository root, leave it blank if Render
uses the repository root by default, and use:

* Build command: `npm install --prefix backend`
* Start command: `npm start --prefix backend`
* Environment variable: `MONGO_URI`

## Future Enhancements

* Search Papers
* Download PDF Feature
* Admin Panel
* Bookmark Papers
* Mobile App Version
* Cloud Deployment

## Author

Vidya P
Computer Science Engineering Student
