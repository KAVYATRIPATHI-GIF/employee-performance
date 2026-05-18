# HRai — AI-Based Employee Performance Analytics System

Full-stack MERN application with AI-powered HR recommendations using OpenRouter API.

---

## Project Structure

```
hr-ai-system/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── employeeController.js
│   │   └── aiController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Employee.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── employeeRoutes.js
│   │   └── aiRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── components/Navbar.js
    │   ├── context/AuthContext.js
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── SignupPage.js
    │   │   ├── DashboardPage.js
    │   │   ├── EmployeeListPage.js
    │   │   ├── AddEmployeePage.js
    │   │   ├── EditEmployeePage.js
    │   │   ├── AIRecommendationPage.js
    │   │   └── RankingPage.js
    │   ├── utils/api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## Local Setup

### 1. Clone / create the project
```bash
git clone <your-repo-url>
cd hr-ai-system
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env and fill in your values
```

**`.env` values to fill:**
```
PORT=5000
MONGO_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<any long random string>
OPENROUTER_API_KEY=<your key from https://openrouter.ai/workspaces/default/keys>
```

```bash
npm run dev   # starts backend on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm start     # starts React on http://localhost:3000
```

---

## API Endpoints

### Auth
| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| POST | /api/auth/signup | name, email, password, role | No |
| POST | /api/auth/login | email, password | No |
| GET | /api/auth/me | — | Yes |

### Employees
| Method | Endpoint | Notes | Auth |
|--------|----------|-------|------|
| POST | /api/employees | Add employee | Yes |
| GET | /api/employees | All employees | Yes |
| GET | /api/employees/search?department=Development | Filter | Yes |
| GET | /api/employees/:id | Single employee | Yes |
| PUT | /api/employees/:id | Update | Yes |
| DELETE | /api/employees/:id | Delete | Yes |

### AI
| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| POST | /api/ai/recommend | { employeeId } | Yes |
| GET | /api/ai/rank | — | Yes |
| POST | /api/ai/training | { employeeId } | Yes |

---

## Postman Test Examples

### Add Employee
```json
POST http://localhost:5000/api/employees
Authorization: Bearer <your-token>
Content-Type: application/json

{
  "name": "Aman Verma",
  "email": "aman@gmail.com",
  "department": "Development",
  "skills": ["React", "Node.js", "MongoDB"],
  "performanceScore": 85,
  "experience": 3
}
```

### AI Recommendation
```json
POST http://localhost:5000/api/ai/recommend
Authorization: Bearer <your-token>
Content-Type: application/json

{
  "employeeId": "<employee-id-from-db>"
}
```

---

## Deployment on Render

### MongoDB Atlas Setup
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Create a database user
4. Get the connection string (replace `<password>`)
5. Whitelist `0.0.0.0/0` in Network Access

### Deploy Backend on Render
1. Push code to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add Environment Variables:
   - `MONGO_URI` = your Atlas URI
   - `JWT_SECRET` = your secret
   - `OPENROUTER_API_KEY` = your OpenRouter key
   - `NODE_ENV` = production
6. Deploy → copy the URL (e.g. `https://hr-ai-backend.onrender.com`)

### Deploy Frontend on Render
1. New → Static Site
2. Connect same repo
3. Settings:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `build`
4. Add Environment Variable:
   - `REACT_APP_API_URL` = `https://hr-ai-backend.onrender.com/api`
5. Deploy

---

## Features
- ✅ JWT Authentication with bcrypt password hashing
- ✅ Full CRUD for employees
- ✅ Search & filter by department/name
- ✅ AI Promotion/Training/Ranking recommendations (OpenRouter)
- ✅ Performance analytics dashboard with charts
- ✅ Protected routes (frontend + backend)
- ✅ MongoDB with schema validation
- ✅ Error handling middleware
- ✅ Responsive UI
