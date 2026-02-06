# Project Nexus  
### AI Fusion Hackathon 2026

**Project Nexus** is a campus super-app prototype that transforms fragmented campus information into **structured, actionable intelligence** using automation and lightweight AI.

Instead of acting as a dashboard of features, Nexus behaves like a **digital control room** for students — reducing cognitive load by automatically processing academic data and campus communications.

---

## 🧠 Core Idea

Students are overwhelmed by:
- long administrative emails
- scattered academic information
- missed deadlines

Project Nexus solves this by:
- authenticating users via OTP
- understanding academic context (timetable)
- **automatically summarising campus emails**
- extracting urgency and deadlines
- presenting insights instead of raw data

---

## ✨ Key Features

### 🔐 Authentication
- Email-based OTP authentication
- Passwordless, low-friction login
- Session-based authorization

---

### 📅 Timetable
- User-specific academic timetable
- Enables schedule awareness
- Designed to integrate with AI insights

---

### 📧 Automated Mail Summariser (Core Feature)
- Accepts raw campus email text
- Automatically processes it (no manual steps)
- Produces:
  - short summary
  - category (academic / urgent / event / other)
  - deadline (if present)
  - urgency score

This converts **information overload → clarity**.

---

## 🏗️ Tech Stack

### Frontend
- **Next.js (App Router)**
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- Dark, control-room inspired UI

### Backend
- Next.js API routes
- Node.js runtime
- Event-driven automation

### AI Layer
- Lightweight summarisation logic (fast, deterministic)
- Architecture supports swapping in ML models later

### Database
- **PostgreSQL (NeonDB – serverless)**
- UUID-based schema
- User-scoped data ownership

---

## 🧩 System Architecture (High Level)

