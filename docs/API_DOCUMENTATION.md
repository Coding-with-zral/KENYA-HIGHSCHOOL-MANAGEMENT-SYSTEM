# API DOCUMENTATION
## Kenya High School Management System

**Version:** 1.0.0  
**Base URL:** `http://localhost:3001/api`  
**Authentication:** JWT Bearer Token  

---

## TABLE OF CONTENTS

1. [Authentication](#authentication)
2. [Students](#students)
3. [Teachers](#teachers)
4. [Finance](#finance)
5. [Attendance](#attendance)
6. [Exams](#exams)
7. [Error Handling](#error-handling)

---

## AUTHENTICATION

### Login
**Endpoint:** `POST /auth/login`

**Request:**
```json
{
  "email": "admin@school.ke",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "123",
    "name": "Admin User",
    "email": "admin@school.ke",
    "role": "admin"
  }
}
```

**Status:** 200 OK

---

### Register
**Endpoint:** `POST /auth/register`

**Request:**
```json
{
  "email": "teacher@school.ke",
  "password": "password123",
  "name": "John Kipchoge",
  "role": "teacher"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "456",
    "name": "John Kipchoge",
    "email": "teacher@school.ke",
    "role": "teacher"
  }
}
```

**Status:** 201 Created

---

### Logout
**Endpoint:** `POST /auth/logout`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

**Status:** 200 OK

---

### Refresh Token
**Endpoint:** `POST /auth/refresh`

**Request:**
```json
{
  "refreshToken": "refresh_token_here"
}
```

**Response:**
```json
{
  "token": "new_jwt_token_here"
}
```

**Status:** 200 OK

---

## STUDENTS

### Get All Students
**Endpoint:** `GET /students`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Records per page (default: 20)
- `class`: Filter by class (optional)
- `search`: Search by name (optional)

**Response:**
```json
{
  "data": [
    {
      "id": "student1",
      "name": "Brian Kiptoo",
      "admission": "HS2026/001",
      "class": "Form 4 West",
      "fee": "12500",
      "status": "Active"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 2540
  }
}
```

**Status:** 200 OK

---

### Get Student by ID
**Endpoint:** `GET /students/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "student1",
  "name": "Brian Kiptoo",
  "admission": "HS2026/001",
  "class": "Form 4 West",
  "guardian": "Jane Kiptoo",
  "phone": "+254712345678",
  "email": "brian@school.ke",
  "fee": "12500",
  "status": "Active"
}
```

**Status:** 200 OK

---

### Create Student
**Endpoint:** `POST /students`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Grace Kipchoge",
  "admission": "HS2026/004",
  "class": "Form 1 South",
  "guardian": "Paul Kipchoge",
  "phone": "+254712345679",
  "email": "grace@school.ke"
}
```

**Response:**
```json
{
  "id": "student4",
  "message": "Student created successfully"
}
```

**Status:** 201 Created

---

### Update Student
**Endpoint:** `PUT /students/:id`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "class": "Form 2 South",
  "phone": "+254712345680"
}
```

**Response:**
```json
{
  "message": "Student updated successfully"
}
```

**Status:** 200 OK

---

### Delete Student
**Endpoint:** `DELETE /students/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "message": "Student deleted successfully"
}
```

**Status:** 200 OK

---

## FINANCE

### Get All Payments
**Endpoint:** `GET /payments`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "data": [
    {
      "id": "payment1",
      "studentId": "student1",
      "amount": 12500,
      "method": "mpesa",
      "transactionId": "LEF61HH7CH",
      "date": "2026-05-11T10:30:00Z"
    }
  ]
}
```

**Status:** 200 OK

---

### Record Payment
**Endpoint:** `POST /payments`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "studentId": "student1",
  "amount": 12500,
  "method": "mpesa",
  "transactionCode": "LEF61HH7CH"
}
```

**Response:**
```json
{
  "id": "payment2",
  "message": "Payment recorded successfully",
  "receipt": "RCP/2026/001"
}
```

**Status:** 201 Created

---

### Get Fee Balance
**Endpoint:** `GET /fee-balances`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "data": [
    {
      "studentId": "student1",
      "name": "Brian Kiptoo",
      "totalFee": 50000,
      "paid": 37500,
      "balance": 12500,
      "status": "Pending"
    }
  ]
}
```

**Status:** 200 OK

---

### M-Pesa Payment
**Endpoint:** `POST /payments/mpesa`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "phone": "254712345678",
  "amount": 12500,
  "studentId": "student1"
}
```

**Response:**
```json
{
  "message": "STK push sent",
  "checkoutRequestID": "ws_CO_28062026111548584912345678"
}
```

**Status:** 200 OK

---

## ATTENDANCE

### Record Attendance
**Endpoint:** `POST /attendance`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "studentId": "student1",
  "date": "2026-05-11",
  "status": "present",
  "recordedBy": "teacher1"
}
```

**Response:**
```json
{
  "message": "Attendance recorded successfully"
}
```

**Status:** 201 Created

---

### Get Student Attendance
**Endpoint:** `GET /attendance/:studentId`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `month`: Filter by month (e.g., "2026-05")
- `year`: Filter by year

**Response:**
```json
{
  "data": [
    {
      "date": "2026-05-11",
      "status": "present"
    },
    {
      "date": "2026-05-10",
      "status": "absent"
    }
  ],
  "summary": {
    "total": 20,
    "present": 19,
    "absent": 1,
    "percentage": 95
  }
}
```

**Status:** 200 OK

---

### Get Attendance Analytics
**Endpoint:** `GET /attendance/analytics`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "overallRate": 94,
  "byClass": {
    "Form 4": 94,
    "Form 3": 91,
    "Form 2": 88,
    "Form 1": 92
  },
  "trend": {
    "week1": 91,
    "week2": 92,
    "week3": 94,
    "week4": 94
  }
}
```

**Status:** 200 OK

---

## EXAMS

### Submit Exam Results
**Endpoint:** `POST /exams/results`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "studentId": "student1",
  "subject": "Mathematics",
  "marks": 82,
  "examType": "end-term",
  "term": 1,
  "year": 2026
}
```

**Response:**
```json
{
  "message": "Result recorded successfully",
  "grade": "A"
}
```

**Status:** 201 Created

---

### Get Report Card
**Endpoint:** `GET /exams/report-card/:studentId`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `term`: Filter by term (1, 2, 3)
- `year`: Filter by year

**Response:**
```json
{
  "student": "Brian Kiptoo",
  "class": "Form 4 West",
  "term": 1,
  "year": 2026,
  "subjects": [
    {
      "subject": "Mathematics",
      "marks": 82,
      "grade": "A",
      "mean": 78.5
    },
    {
      "subject": "English",
      "marks": 75,
      "grade": "B+",
      "mean": 72.0
    }
  ],
  "overallMean": 75.25,
  "position": 5,
  "totalStudents": 180
}
```

**Status:** 200 OK

---

### KCSE Prediction
**Endpoint:** `GET /exams/kcse-prediction`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "predictions": [
    {
      "grade": "A",
      "count": 34,
      "percentage": 20
    },
    {
      "grade": "B+",
      "count": 78,
      "percentage": 46
    },
    {
      "grade": "B",
      "count": 145,
      "percentage": 86
    },
    {
      "grade": "C+",
      "count": 89,
      "percentage": 53
    }
  ]
}
```

**Status:** 200 OK

---

## ERROR HANDLING

### Error Response Format

**400 Bad Request:**
```json
{
  "error": "Invalid request",
  "message": "Email is required",
  "status": 400
}
```

**401 Unauthorized:**
```json
{
  "error": "Unauthorized",
  "message": "Invalid token",
  "status": 401
}
```

**403 Forbidden:**
```json
{
  "error": "Forbidden",
  "message": "You don't have permission",
  "status": 403
}
```

**404 Not Found:**
```json
{
  "error": "Not found",
  "message": "Student not found",
  "status": 404
}
```

**500 Internal Server Error:**
```json
{
  "error": "Server error",
  "message": "An internal server error occurred",
  "status": 500
}
```

---

## RATE LIMITING

API is rate limited to:
- 100 requests per minute for authenticated users
- 10 requests per minute for public endpoints

Headers included in response:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1620000000
```

---

## PAGINATION

List endpoints support pagination:

**Query Parameters:**
```
?page=1&limit=20&sort=-created_at
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 2540,
    "pages": 127
  }
}
```

---

## FILTERING & SEARCHING

Most endpoints support filtering:

**Query Examples:**
```
GET /students?class=Form4&status=Active
GET /payments?method=mpesa&date=2026-05-11
GET /students?search=Brian
```

---

## VERSION INFO

**API Version:** 1.0.0  
**Last Updated:** May 11, 2026  
**Stability:** Stable  

---

For more information: https://github.com/kevin-10x/KENYA-HIGHSCHOOL-MANAGEMENT-SYSTEM
