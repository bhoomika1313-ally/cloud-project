
# ☁️ CloudWise

### Smart Cloud Workload Planning and Cost Optimisation

**Project:** CloudWise  
**Problem Statement:** Cloud Hackathon 2026 – Problem 2  
**Student Name:** Bhoomika Rajput  
**College:** ABES Engineering College  
**Roll Number:** [ADD YOUR ROLL NUMBER]

## 1. Project Overview

CloudWise is a cloud workload planning and cost optimisation platform that helps startups choose suitable cloud service and deployment models.

It analyses workload requirements, estimates monthly infrastructure costs, simulates elastic scaling and recommends cost-effective cloud solutions.

## 2. Key Features

- Workload planning using user and traffic information.
- Cloud service and deployment model recommendations.
- Monthly cost comparison of IaaS, PaaS, SaaS and on-premise.
- 24-hour elastic scaling simulation.
- Saved workload scenarios using MongoDB.
- Shareable scenario links.
- Side-by-side scenario comparison.
- Break-even cost analysis.
- Mixed reserved and on-demand cloud plan.
- Downloadable PDF reports.

## 3. System Parameters

CloudWise uses the following fixed parameters:

| Parameter | Value |
|---|---:|
| Target utilisation | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Billing month | 30 days |
| Monthly billing hours | 720 |
| Storage rate | ₹2/GB-month |
| Data transfer rate | ₹5/GB |

The parameters and fictional ABES Cloud pricing rates are maintained in:

`src/lib/config.ts`

## 4. Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS and custom CSS |
| Backend | Next.js API Routes |
| Database | MongoDB Atlas |
| PDF generation | jsPDF |
| Deployment | [ADD DEPLOYMENT PLATFORM] |

## 5. Architecture

```text
             USER
               |
               v
        CLOUDWISE FRONTEND
          (Next.js / React)
               |
       -------------------
       |        |        |
       v        v        v
    Workload  Cost    Scaling
     Planner  Engine  Simulator
       |
       v
     API ROUTES
       |
       v
    MongoDB Atlas
       |
       v
  Saved Scenarios
```

### Architecture Explanation

1. The user enters workload information through the frontend.
2. The backend processes workload information through API routes.
3. The recommendation engine evaluates workload requirements.
4. The cost engine calculates estimated monthly expenses.
5. MongoDB Atlas stores saved scenarios.
6. Users can compare, share and download scenario reports.

## 6. Cloud Service Models

CloudWise evaluates:

- **IaaS:** Virtual machines with different capacities.
- **PaaS:** Managed application instances.
- **SaaS:** Subscription-based software services.

## 7. Deployment Models

The recommendation engine evaluates:

- Public Cloud
- Private Cloud

The deployment recommendation considers whether workload data must remain on campus.

## 8. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Application health check |
| POST | `/api/estimate` | Calculate workload costs |
| GET | `/api/scenarios` | Fetch saved scenarios |
| POST | `/api/scenarios` | Save a scenario |
| DELETE | `/api/scenarios` | Delete a scenario |
| GET | `/api/scenarios/[id]` | Fetch an individual scenario |

## 9. Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account

### Steps

1. Clone the repository.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Enter the project folder.

```bash
cd cloudwise
```

3. Install dependencies.

```bash
npm install
```

4. Create `.env.local` in the project root.

Add the following variables:

```env
MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
ROLL_NO=YOUR_ROLL_NUMBER
COMMIT_ID=YOUR_COMMIT_ID
```

5. Start the development server.

```bash
npm run dev
```

6. Open:

`http://localhost:3000`

## 10. Cost and Free-Tier Usage

The project uses free-tier development and deployment services wherever available.

- MongoDB Atlas free tier.
- Free hosting tier, subject to provider limits.
- Open-source npm packages.

No paid infrastructure is required for the intended demonstration setup.

## 11. Scalability

CloudWise demonstrates workload-based capacity planning using traffic information and instance requirements.

The application can be extended to support larger workloads through scalable hosting, database optimisation, caching and additional backend capacity.

## 12. Important Links

- **GitHub Repository:** [ADD REPOSITORY URL]
- **Live Demo:** [ADD DEPLOYED URL]
- **Health Endpoint:** [ADD HEALTH URL]
- **Project Demonstration Video:** [ADD VIDEO URL]

## 13. Declaration

CloudWise was developed as an individual project for Cloud Hackathon 2026.

AI tools were used for development assistance. The project implementation, architecture and functionality are intended to be understood and explained by the developer.

---

Made with ❤️ by Bhoomika Rajput
