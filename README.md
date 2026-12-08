
# ReturnReason360 – Intelligence

An intelligent product return management system designed to help businesses track product returns, monitor return trends, identify recurring issues, and manage corrective actions.

ReturnReason360 provides a centralized dashboard for managing products, suppliers, batches, returns, and corrective actions, with AI-powered insights to support better operational decisions.

## Overview

Product returns can create significant operational challenges for businesses. Without proper tracking and analysis, identifying recurring product defects and supplier-related issues becomes difficult.

ReturnReason360 addresses this problem through a centralized return management platform that organizes return data and helps businesses monitor product quality and return patterns.

## Key Features

### 1. Dashboard
- Overview of product return operations.
- Display important business statistics.
- Visualize return trends using charts.
- Monitor return-related performance indicators.

### 2. Product Management
- Add and manage products.
- View product information.
- Update and maintain product records.
- Track products associated with returns.

### 3. Supplier Management
- Maintain supplier information.
- Add and update supplier records.
- Associate suppliers with products and batches.

### 4. Batch Management
- Create and manage product batches.
- Maintain batch-related information.
- Connect batches with products and suppliers.

### 5. Return Management
- Record product returns.
- Associate returns with relevant products and batches.
- Track return reasons and related information.
- Manage return records through CRUD operations.

### 6. Corrective Actions
- Create corrective action records.
- Track pending and completed actions.
- Update action status.
- Support systematic follow-up on recurring issues.

### 7. AI-Powered Insights
- AI-assisted analysis of return-related information.
- Generate insights to support understanding of return patterns.
- Explore AI-based recommendations for operational improvements.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide React

### Backend
- Python
- Django
- Django REST Framework
- REST APIs

### Database
- MySQL

### AI Integration
- Google Gemini API

### Development Tools
- Git
- GitHub
- VS Code
- Postman
- Swagger / OpenAPI

## System Architecture

The application follows a frontend-backend architecture.

1. React.js provides the user interface.
2. Axios communicates with backend REST APIs.
3. Django REST Framework handles business logic and API requests.
4. MySQL stores application data.
5. Gemini API supports AI-powered functionality.

## Project Structure

```text
ReturnReason360/
│
├── backend/
│   ├── config/
│   ├── products/
│   ├── suppliers/
│   ├── batches/
│   ├── returns/
│   ├── actions/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api/
│   │   └── assets/
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

*Note: The structure above is a simplified overview. Adjust folder names if your actual project differs.*

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Python 3.10+
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/bhakti-sonpetkar/ReturnReason360.git

cd ReturnReason360
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

Use the following template:

```env
SECRET_KEY=your-django-secret-key
DEBUG=True

DB_NAME=returnreason360
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_HOST=localhost
DB_PORT=3306

GEMINI_API_KEY=your-gemini-api-key
```

Replace the placeholder values with your local configuration.

Never commit your actual `.env` file or API keys to GitHub.

### 4. Database Setup

Create a MySQL database:

```sql
CREATE DATABASE returnreason360;
```

Run migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000/
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173/
```

## API Documentation

The backend exposes REST API endpoints for managing application resources.

API documentation is available through Swagger/OpenAPI if configured in the backend.

Example local documentation URL:

```text
http://127.0.0.1:8000/swagger/
```

The API supports operations related to:

- Products
- Suppliers
- Batches
- Returns
- Corrective Actions

## Security

- Environment variables are used for sensitive configuration.
- API keys and database credentials should not be committed.
- `.env` and virtual environment directories are excluded using `.gitignore`.

## Future Enhancements

- Advanced return trend analysis.
- More detailed AI-generated insights.
- Improved reporting and analytics.
- Role-based access control.
- Exportable business reports.
- Enhanced supplier performance analysis.

## Author

**Bhakti Balaji Sonpetkar**

- GitHub: https://github.com/bhakti-sonpetkar
- LinkedIn: https://linkedin.com/in/bhakti-sonpetkar-0b91b137b

---

If you find this project useful, consider giving the repository a star.

**ReturnReason360 – Turning Product Return Data into Actionable Insights.**
