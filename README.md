# 🎓 InternFlow — Academic Internship & Credit Management System

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-6.x-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/Neon_PostgreSQL-336791?style=for-the-badge&logo=postgresql)](https://neon.tech/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Auth.js v5](https://img.shields.io/badge/Auth.js-v5_Beta-black?style=for-the-badge&logo=auth0)](https://authjs.dev/)

> A full-stack, enterprise-grade academic platform designed to govern, track, and verify experiential industry internships and auto-calculate academic credits under the **National Education Policy (NEP 2020)** guidelines (*1 Credit = 30–40 Verified Industry Hours*).

---

## 📑 Table of Contents

- [Overview & Problem Statement](#-overview--problem-statement)
- [NEP 2020 Credit Governance Formula](#-nep-2020-credit-governance-formula)
- [Core Features & Role-Based Workspaces](#-core-features--role-based-workspaces)
  - [1. Student Portal](#1-student-portal)
  - [2. Faculty Supervisor Portal](#2-faculty-supervisor-portal)
  - [3. Institution Administrator Portal](#3-institution-administrator-portal)
  - [4. Security & Authentication](#4-security--authentication)
- [Dual-Project Architecture (For Academic Vivas)](#-dual-project-architecture-for-academic-vivas)
- [Tech Stack](#-tech-stack)
- [Database Relational Architecture (Prisma & PostgreSQL)](#-database-relational-architecture)
- [Getting Started & Local Development](#-getting-started--local-development)
  - [Prerequisites](#prerequisites)
  - [Environment Variables Setup](#environment-variables-setup)
  - [Database Migration](#database-migration)
  - [Running the Applications](#running-the-applications)
- [Deployment Guide (Vercel & Neon PostgreSQL)](#-deployment-guide-vercel--neon-postgresql)
  - [Google Cloud OAuth Whitelist](#google-cloud-oauth-whitelist)
- [Viva Evaluation & Examiner Talking Points](#-viva-evaluation--examiner-talking-points)
- [Project Authors](#-project-authors)

---

## 💡 Overview & Problem Statement

Modern higher education institutions operating under NEP 2020 require students to undertake mandatory industry internships. However, most colleges manage this using fragmented spreadsheets, manual physical logbooks, and unverified completion certificates. This introduces:

1. **Credit Inflation & Fraud:** Unverified attendance timesheets and counterfeit certificates.
2. **Supervisor Overhead:** Faculty mentors lack real-time visibility into weekly industry activities.
3. **Administrative Bottlenecks:** Manual conversion from hours worked to academic credits.

**InternFlow** solves this end-to-end by providing a cryptographic ledger of daily student work logs, granular faculty verification workflows, AICTE-aligned internship catalogs, and automated NEP credit calculations.

---

## 📐 NEP 2020 Credit Governance Formula

Under University Grants Commission (UGC) and NEP 2020 directives, experiential industry training is converted into credits using an institutional multiplier:

$$\text{Earned Academic Credits} = \min\left(\text{Max Allowed Credits},\; \frac{\sum \text{Verified Hours}}{\text{Hours Per Credit Multiplier}}\right)$$

* **Standard Multiplier:** `1 Academic Credit = 10 Verified Hours` (configurable by Admin up to 40 hours).
* **Work Log Integrity:** Hours are only counted towards credits once their status changes from `PENDING` to `VERIFIED` by an assigned supervisor.

---

## 🚀 Core Features & Role-Based Workspaces

### 1. Student Portal
* **Academic Profile Completion:** Dynamic onboarding for USN/Roll Number, Institution, Department/Branch, and Semester with real-time feedback.
* **Internship Catalog & Application:** Browse AICTE-verified internships by mode (`REMOTE`, `HYBRID`, `ONSITE`), view requirements, and apply with personalized cover notes.
* **Work Log Timesheet Engine:** Log daily tasks, hours worked, and self-reflection/learning notes.
* **Credit Progress Visualizer:** Real-time progress bar computing verified hours against academic target credits.

### 2. Faculty Supervisor Portal
* **Application Review Hub:** Review incoming internship applications from assigned students with instant Approve/Reject capabilities.
* **Timesheet Audit Desk:** Deep-dive into submitted daily work logs, inspect learning notes, and verify or flag suspicious hours.
* **Mentee Directory:** Roster showing individual student progress, total verified hours, and cumulative credits earned.

### 3. Institution Administrator Portal
* **Opportunity Publishing Engine:** Form to publish curated internship postings with modes, stipend rates, durations, required skill tags, and credit caps.
* **Institutional Metrics:** High-level dashboard displaying active supervisors, total registered candidates, and cumulative credits awarded.
* **Credit Rate Configurator:** Dynamic settings to adjust the institutional hours-to-credit conversion ratio (e.g., 30 vs 40 hours/credit).

### 4. Security & Authentication
* **Dual Auth Providers:** Email/Password Credentials with `bcryptjs` hashing + Google OAuth 2.0 Single Sign-On.
* **Role-Based Isolation (RBAC):** Next.js Edge Middleware prevents unauthorized cross-role access (e.g., Students cannot access `/admin` or `/supervisor`).
* **Self-Healing Profile Creation:** Automatic onboarding flow for OAuth accounts lacking default passwords.
* **Forgot Password Flow:** 6-digit OTP verification mechanism.



## 🛠 Tech Stack

| Domain | Technology | Description |
| :--- | :--- | :--- |
| **Full-Stack Framework** | **Next.js 16 (App Router)** | Hybrid Server Components, Server Actions, Streaming |
| **Frontend SPA Client** | **React 19 + Vite 6** | Fast refresh, client-side demonstrations |
| **Language** | **TypeScript 5.x** | End-to-end static typing across DB, server, and client |
| **Database** | **PostgreSQL (Neon Serverless)** | Cloud-hosted relational database with connection pooling |
| **ORM** | **Prisma 6.x** | Schema-first migrations and type-safe query engine |
| **Authentication** | **Auth.js v5 (NextAuth)** | JWT-based session management with OAuth 2.0 |
| **Styling** | **Tailwind CSS v4** | Custom OKLCH ivory-and-slate design system with dark mode |
| **UI Primitives** | **Radix UI & Lucide Icons** | Accessible headless dialogs, dropdowns, and iconography |
| **Hosting & CI/CD** | **Vercel** | Edge runtime serverless deployments |

---

## 🗄 Database Relational Architecture

The system is governed by a normalized relational schema configured in `prisma/schema.prisma`:

```mermaid
erDiagram
    User ||--o{ Application : "submits"
    User ||--o{ WorkLog : "logs"
    User ||--o{ Evaluation : "receives/gives"
    Internship ||--o{ Application : "receives"
    Internship ||--o{ WorkLog : "tracks"
    Internship ||--o{ Evaluation : "evaluates"
    User ||--o{ Account : "authenticates"
    User ||--o{ Session : "maintains"

    User {
        string id PK
        string email UK
        string name
        enum role "STUDENT | SUPERVISOR | ADMIN"
        string rollNumber
        string branch
        int semester
        string institution
    }

    Internship {
        string id PK
        string title
        string company
        enum mode "REMOTE | HYBRID | ONSITE"
        int maxCredits
        enum status "OPEN | CLOSED"
        datetime deadline
    }

    Application {
        string id PK
        string studentId FK
        string internshipId FK
        enum status "PENDING | ACCEPTED | REJECTED"
        string coverNote
        datetime appliedAt
    }

    WorkLog {
        string id PK
        string studentId FK
        string internshipId FK
        float hours
        string title
        string description
        enum status "PENDING | VERIFIED | REJECTED"
        datetime date
    }


Authors🙋‍♂️ - Devansh Baghel, Harsh kumar Verma, Gaurav Gurjar, Akshat Trigunayat

