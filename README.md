# Luxpure CRM

## Structure

```
luxpurcrm/
├── back_office/     # Laravel API backend
├── front_office/    # React frontend
├── .gitignore
└── README.md
```

## Quick Start

### Backend
```bash
cd back_office
cp .env.example .env   # configure database
php artisan key:generate
php artisan migrate
php artisan serve      # http://localhost:8000
```

### Frontend
```bash
cd front_office
npm install
npm run dev            # http://localhost:5174
```
