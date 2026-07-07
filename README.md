<h1 align="center">🏥 Sistema Hospitalario</h1>
<p align="center">
  <b>A full-stack clinical management platform for patients, appointments, triage, consultations, insurance and staff.</b>
</p>
<p align="center">
  <img src="https://img.shields.io/badge/Status-Work%20In%20Progress-orange?style=flat-square" alt="Status">
  <img src="https://img.shields.io/badge/Backend-Django%20REST-092E20?style=flat-square&logo=django&logoColor=white" alt="Django REST">
  <img src="https://img.shields.io/badge/Frontend-Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License">
</p>
---
 
## 📌 About the Project
 
**Sistema Hospitalario** is a decoupled full-stack application for managing core hospital
operations: patient records, appointment scheduling, triage, clinical consultations, insurance
information, and staff/department administration. The backend exposes a REST API built with
**Django REST Framework**, and the frontend is a **Next.js + TypeScript** dashboard built with
**shadcn/ui** components.
 
> ⚠️ **Note:** This project is currently **under active development (Work in Progress)**. Some
> modules listed below are functional, others are partially implemented. This README will be
> updated as features are completed — see the [Roadmap](#-roadmap--current-status) for the
> up-to-date status of each module.
 
---
 
## 🛠️ Tech Stack
 
* **Backend:** Django + Django REST Framework (Python), split into modular apps.
* **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui components.
* **Auth:** Custom authentication app (`backend/authentication`) with a Next.js `middleware.ts` guarding dashboard routes.
* **Architecture:** Decoupled — the frontend consumes the backend exclusively through a typed service layer (`frontend/src/services/*.ts`).
---
 
## 📂 Project Structure
 
### Backend (`/backend`)
 
```
backend/
├── config/            # Project settings, root URLs, WSGI/ASGI
├── core/               # Shared/base models & utilities
├── authentication/      # Auth endpoints, serializers, models
├── users/               # User accounts
├── patients/             # Patient records
├── appointments/          # Appointment scheduling
├── clinical/               # Clinical consultations / triage domain logic
├── departments/            # Hospital departments
├── employees/               # Staff / employee management
├── insurance/                # Insurance providers & patient coverage
└── manage.py
```
 
Each app follows the standard Django REST pattern: `models.py`, `serializers.py`, `views.py`,
`urls.py`, `admin.py`, plus its own `migrations/`.
 
### Frontend (`/frontend`)
 
```
frontend/
├── app/
│   ├── login/                     # Login page
│   └── dashboard/
│       ├── page.tsx                # Dashboard home
│       ├── patients/                # Patients module
│       ├── appointments/             # Appointments module
│       ├── triage/                    # Triage module
│       ├── consultations/              # Clinical consultations module
│       ├── employees/                   # Employees module
│       └── insurance/                    # Insurance module
├── src/
│   ├── components/                 # Form & details modals per module
│   │   ├── patients/, appointments/, triage/, consultations/, employees/, insurance/
│   └── services/                   # Typed API clients (api.ts, patients.ts, appointments.ts, clinical.ts, employees.ts, insurance.ts)
├── components/ui/                  # shadcn/ui primitives (button, input, label, card)
├── middleware.ts                    # Route protection
└── lib/utils.ts
```
 
---
 
## ✨ Modules
 
| Module | Description |
|---|---|
| 👥 **Patients** | Patient registry — create/edit/view patient records and their insurance info. |
| 📅 **Appointments** | Scheduling and management of patient appointments. |
| 🩺 **Triage** | Initial patient assessment prior to consultation. |
| 📋 **Consultations** | Clinical consultation records. |
| 🏢 **Employees** | Staff management, including specialties/roles. |
| 🛡️ **Insurance** | Insurance providers and patient coverage details. |
| 🔐 **Authentication** | Login and session/route protection for the dashboard. |
 
> Each module in the frontend follows the same pattern: a list page, a **Form Modal** (create/edit)
> and a **Details Modal** (read-only view), backed by its own typed service and Django REST
> endpoints.
 
---
 
## 🚀 Getting Started
 
### Prerequisites
- Python 3.11+
- Node.js 18+ / npm
- PostgreSQL (or your configured `DATABASES` engine in `backend/config/settings.py`)
### Backend setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Linux / Mac
 
pip install -r requirements.txt   # add this file if not present yet: pip freeze > requirements.txt
 
# configure your database and secrets as environment variables
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
 
### Frontend setup
```bash
cd frontend
npm install
npm run dev
```
 
By default the frontend expects the API base URL to be provided via an environment variable
(e.g. `NEXT_PUBLIC_API_URL`) consumed in `src/services/api.ts` — confirm the exact variable name
there and add it to a `frontend/.env.local` file.
 
---
 
## ⚙️ Environment Variables (to confirm/complete)
 
| Variable | Where | Description |
|---|---|---|
| `SECRET_KEY` | backend | Django secret key |
| `DEBUG` | backend | `True` / `False` |
| `DATABASE_*` (name/user/password/host/port) | backend | Database credentials |
| `NEXT_PUBLIC_API_URL` | frontend | Base URL of the Django REST API |
 
> These names are a best guess based on the project structure — replace them with the actual
> variable names used in `backend/config/settings.py` and `frontend/src/services/api.ts`.
 
---
 
## 🗺️ Roadmap / Current Status
 
- [x] Backend apps scaffolded: authentication, patients, appointments, clinical, departments, employees, insurance, users, core.
- [x] Frontend dashboard pages for all core modules (patients, appointments, triage, consultations, employees, insurance).
- [x] Form and Details modals per module on the frontend.
- [ ] End-to-end testing of each module's CRUD flow.
- [ ] Finalize authentication/permissions (roles per staff type).
- [ ] Automated tests (backend `tests.py` files are currently scaffolded but empty).
- [ ] API documentation (e.g. drf-spectacular / Swagger).
- [ ] Production deployment configuration.
- [ ] `requirements.txt` / lockfile audit for both backend and frontend.
---
 
## 🤝 Contributing
 
This is a personal project still taking shape — feedback, ideas and pull requests are welcome
once the core modules stabilize. Feel free to open an issue if you'd like to discuss a feature.
 
---
 
## 👤 Author
 
**Bryan Pineda**
📍 Quito, Ecuador · 📧 bryancr2004@gmail.com
🔗 [LinkedIn](https://www.linkedin.com/in/bryan-pineda-199610348/) · [GitHub](https://github.com/BryanRC99)
