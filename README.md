# User Management System

A full-stack CRUD application for managing users with real-time search, filtering, and a clean RESTful API backend.

## Overview

This application demonstrates complete create, read, update, and delete operations with a responsive frontend and PHP-powered API. Users can search across multiple fields, filter results, and perform all management tasks through an intuitive modal-based interface.

## Key Features

- **Real-Time Search** - Instantly searches across names, emails, positions, and status as you type
- **Dynamic Filtering** - Sort records by any column with live updates
- **Input Validation** - Both client-side and server-side validation prevent invalid data
- **REST API** - Clean API supporting all standard HTTP methods (GET, POST, PUT, DELETE)
- **Custom Query Builder** - Built using BuildQL, a Laravel-inspired PHP query builder published on Packagist
- **URL State Management** - Search and filter parameters persist in the browser URL for shareable links

## Technical Implementation

**Frontend Architecture**  
The JavaScript uses a static API class to handle all server communication. Debouncing prevents excessive API calls during typing. The URLSearchParams API syncs filter states with the browser address bar.

**Backend Design**  
The PHP API follows REST conventions with proper HTTP status codes (200, 404, 409, 422, 500). All database operations use the BuildQL query builder with join support for relational data. Server-side validation checks email uniqueness and position validity before processing requests.

**Performance Optimizations**  
Search inputs use 500ms debouncing to reduce server load. Event delegation attaches a single listener to the table instead of individual row listeners. The modal system prevents unnecessary DOM manipulation by toggling visibility rather than recreating elements.

## Database Schema

Requires two tables: `users` (id, name, email, position, status) and `positions` (id, position). The API performs a join query to display position names alongside user records.

## Project Structure

```
├── index.html          # Main interface
├── script.js           # Frontend logic and API class
├── api/
│   └── user.php        # RESTful API endpoint
└── .env.example        # Database credentials (create .env and paste .env.example code in it.)
```

## Setup Instructions

1. Import the SQL schema to create required tables
2. Configure database credentials in `.env` file
3. Install BuildQL via Composer: `composer require buildql/query-builder`
4. Point your web server to the project directory
5. Access via browser - the interface loads immediately

## API Endpoints

**GET** `/api/user.php` - Fetch all users (supports search and filter_by params)  
**GET** `/api/user.php?user_id=1` - Fetch single user  
**POST** `/api/user.php` - Create new user  
**PUT** `/api/user.php?update_id=1` - Update existing user  
**DELETE** `/api/user.php?delete_id=1` - Delete user

All responses return JSON with status, data, and message fields.

## Technologies Used

- **Frontend:** Vanilla JavaScript (ES6 Classes), Tailwind CSS, HTML5
- **Backend:** PHP, MySQL
- **Libraries:** BuildQL Query Builder (custom package on Packagist)

## Author

**Umar Ali**  
Email: umar.pwu786@gmail.com

## License

Open source - free to use for learning or personal projects.