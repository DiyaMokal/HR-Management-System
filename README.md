# HR Employee Management System

A 3-Tier Web-Based Employee Management System designed for HR teams to manage employee records efficiently using React, Flask, and Google BigQuery.

## 🚀 Live Project

- **Live Application:** [HR Employee Management System](https://diya-hr-management-system-project-dot-tt-labs-001.uc.r.appspot.com/)

## 📌 Project Overview

The HR Employee Management System is a web application that allows HR users to view, search, filter, and upload employee records.

The application uses Google BigQuery as its database and implements incremental data uploads to ensure that existing employee records are not duplicated.

## ✨ Key Features

- **Employee Data Display:** Fetch and display employee records directly from Google BigQuery.
- **Employee Search:** Search employees by their name.
- **Department Filter:** Filter employee records based on department.
- **CSV Upload:** Upload incremental employee data through a CSV file.
- **Duplicate Prevention:** Check employee IDs before insertion and skip records that already exist.
- **Cloud Deployment:** Hosted using Google App Engine.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS |
| Backend | Python, Flask |
| Database | Google BigQuery |
| API Communication | REST APIs, Axios |
| Cloud Platform | Google Cloud Platform |
| Deployment | Google App Engine |

## 🏗️ System Architecture

```text
       HR User
          |
          v
   React Frontend
   (Presentation Layer)
          |
          v
    Flask Backend
   (Application Layer)
          |
          v
    Google BigQuery
      (Data Layer)
```

## 📂 Project Structure

```text
HR-Management-System/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app.py
│   ├── app.yaml
│   ├── requirements.txt
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── static/
│
├── .gitignore
└── README.md
```

## 🗄️ BigQuery Database

**Dataset:** `hr_management_project`

**Table:** `employee_data`

### Employee Table Schema

| Column | Data Type |
|---|---|
| employee_id | STRING |
| employee_name | STRING |
| department | STRING |
| email | STRING |
| joining_date | DATE |

## 🔄 Incremental Data Upload Workflow

1. HR user uploads a CSV file through the dashboard.
2. Flask backend reads and validates the uploaded data.
3. Existing employee IDs are retrieved from BigQuery.
4. Uploaded employee IDs are compared with existing records.
5. Duplicate employee records are skipped.
6. Only new employee records are inserted into BigQuery.
7. Updated employee records are displayed on the dashboard.

**Note:** The employee_id field is used as the unique identifier for duplicate checking.

## ⚙️ Local Setup and Installation

### Prerequisites

- Python 3.x
- Node.js and npm
- Google Cloud SDK
- Google Cloud project with BigQuery access

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/HR-Management-System.git

cd HR-Management-System
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Google Cloud Authentication

Authenticate using your Google account:

```bash
gcloud auth application-default login
```

Set your Google Cloud project:

```bash
gcloud config set project YOUR_PROJECT_ID
```

Ensure your account has the required BigQuery permissions.

### 4. Start Backend

```bash
python app.py
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the local application in your browser using the URL displayed by Vite (usually `http://localhost:5173`).

## ☁️ Deployment

The application is deployed using Google App Engine.

Deployment command:

```bash
cd backend

gcloud app deploy
```

To open the deployed application:

```bash
gcloud app browse
```

## 🔐 Security

- Google Cloud Application Default Credentials are used for local authentication.
- App Engine uses its configured runtime service account for BigQuery access.
- Credentials and environment files are excluded from version control.
- BigQuery access requires appropriate IAM permissions.

## 🎯 Project Objective

The primary objective of this project is to develop a scalable 3-tier web application that simplifies employee data management for HR teams while ensuring efficient data retrieval and duplicate-free incremental data insertion using Google BigQuery.

---

**Developed as a Google Cloud and BigQuery-based Employee Management System project.**
