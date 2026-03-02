# Karungal Jewellery Management System

A comprehensive full-stack jewelry management system built with React and Node.js, featuring inventory management, sales tracking, purchase management, and customer relationship management.

## 🚀 Features

### Core Functionality
- **Inventory Management** - Track jewelry products, categories, and stock levels
- **Sales Management** - Create invoices, manage sales transactions, and credit settlements
- **Purchase Management** - Record vendor purchases and manage purchase orders
- **Estimate Management** - Generate and convert estimates to sales
- **Customer Management** - Maintain customer records and credit ledgers
- **Vendor Management** - Track vendor information and transactions
- **Employee Management** - Role-based access control with custom permissions
- **Finance Tracking** - Monitor transactions and credit settlements
- **Rate Management** - Manage gold/silver rates and pricing

### Technical Features
- **Authentication & Authorization** - JWT-based secure authentication with role-based permissions
- **Offline Support** - IndexedDB integration for offline functionality
- **Responsive Design** - Luxury-themed UI with Tailwind CSS
- **Print Support** - Generate printable invoices and estimates
- **Real-time Updates** - Redux Toolkit for state management
- **Data Validation** - Comprehensive input validation on both frontend and backend

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling with custom luxury theme
- **Framer Motion** - Animations
- **Vite** - Build tool
- **Axios** - HTTP client
- **Dexie.js** - IndexedDB wrapper for offline support
- **React Hot Toast** - Notifications
- **jsPDF** - PDF generation

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize** - ORM for MySQL
- **MySQL** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Nodemailer** - Email functionality
- **Winston** - Logging
- **Morgan** - HTTP request logging

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm or yarn

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Abish133/KarungalJewellery.git
cd KarungalJewellery
```

### 2. Backend Setup

```bash
cd Backend

# Install dependencies
npm install

# Create .env file
# Copy the following and update with your credentials:
```

Create `Backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=jewelry_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
NODE_ENV=development

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

```bash
# Create database and run migrations
npm run db:create
npm run migrate

# Seed initial data (optional)
npm run seed

# Start backend server
npm start
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd Frontend

# Install dependencies
npm install

# Create .env file
```

Create `Frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

```bash
# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🗄️ Database Schema

The system includes the following main tables:
- **stores** - Store information
- **role_masters** - User roles and permissions
- **employee_masters** - Employee/user accounts
- **categories** - Product categories
- **subcategories** - Product subcategories
- **products** - Jewelry products
- **inventory** - Stock management
- **customers** - Customer information
- **vendors** - Vendor information
- **purchases** - Purchase records
- **sales** - Sales transactions
- **estimates** - Estimate/quotations
- **credit_ledger** - Credit tracking
- **finance_transactions** - Financial records

## 👤 Default Admin Credentials

After seeding the database:
- **Email**: admin@jewelry.com
- **Password**: admin123

⚠️ **Important**: Change the default password after first login!

## 📁 Project Structure

```
Jewelry_Management/
├── Backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth & logging middleware
│   ├── migrations/      # Database migrations
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   ├── seeders/         # Database seeders
│   ├── utils/           # Helper functions
│   └── server.js        # Entry point
│
└── Frontend/
    ├── public/          # Static assets
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   ├── store/       # Redux store & API
    │   ├── hooks/       # Custom hooks
    │   └── utils/       # Helper functions
    └── vite.config.js   # Vite configuration
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Reset password

### Products & Inventory
- `GET /api/products` - List products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Sales & Purchases
- `GET /api/sales` - List sales
- `POST /api/sales` - Create sale
- `GET /api/purchases` - List purchases
- `POST /api/purchases` - Create purchase

### Customers & Vendors
- `GET /api/customers` - List customers
- `POST /api/customers` - Create customer
- `GET /api/vendors` - List vendors
- `POST /api/vendors` - Create vendor

## 🎨 UI Theme

The application features a luxury jewelry theme with:
- Gold gradient accents (#D4AF37)
- Elegant typography (Cinzel, Playfair Display)
- Smooth animations
- Responsive design
- Dark mode support

## 🚀 Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Run migrations: `npm run migrate`
3. Start server: `npm start`

### Frontend Deployment
1. Build production bundle: `npm run build`
2. Deploy `dist` folder to hosting service (Vercel, Netlify, etc.)
3. Update `VITE_API_URL` to production backend URL

## 📝 Scripts

### Backend
- `npm start` - Start server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with initial data
- `npm run db:undo` - Undo last migration

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 👨‍💻 Author

**Abish**
- GitHub: [@Abish133](https://github.com/Abish133)

## 🙏 Acknowledgments

- Built for Karungal Jewellery
- Designed with luxury and elegance in mind
- Optimized for jewelry retail operations

---

For support or queries, please contact the development team.
