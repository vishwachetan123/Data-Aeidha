# Data Marketplace Backend

This is the backend service for the Data Marketplace application, built with FastAPI and Uvicorn.

## Setup and Installation

1. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Environment Variables**:
   - Copy `.env.example` to `.env` and update the values as needed.
   - For production, set appropriate values for `SECRET_KEY` and `DATABASE_URL`.

## Running the Application

### Development Mode
```bash
uvicorn src.backend.main:app --reload
```

The server will start at `http://localhost:8000`

### Production Mode
For production, use a process manager like Gunicorn with Uvicorn workers:
```bash
gunicorn -w 4 -k uvicorn.workers.UvicornWorker src.backend.main:app
```

## API Documentation

Once the server is running, you can access:
- **Interactive API docs (Swagger UI)**: http://localhost:8000/docs
- **Alternative API docs (ReDoc)**: http://localhost:8000/redoc

## Project Structure

```
backend/
├── main.py           # Main application file
├── models/           # Database models
├── routes/           # API routes
├── services/         # Business logic
├── utils/            # Utility functions
└── tests/            # Test files
```

## Environment Variables

- `HOST`: Server host (default: 0.0.0.0)
- `PORT`: Server port (default: 8000)
- `SECRET_KEY`: Secret key for JWT token generation
- `DATABASE_URL`: Database connection URL

## Next Steps

1. Set up a proper database (PostgreSQL recommended for production)
2. Implement user authentication and authorization
3. Add more API endpoints as per your requirements
4. Implement proper error handling and logging
5. Add unit and integration tests
