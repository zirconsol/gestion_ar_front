# PVC Production Manager

A comprehensive production management system for PVC doors and windows manufacturing, built with Next.js and TypeScript.

## Features

- 🏭 **Production Scheduling** - Plan and track production orders
- 📦 **Inventory Management** - Monitor stock levels and materials
- ✅ **Task Management** - Assign and track team tasks
- 📊 **Reports & Analytics** - Production insights and metrics
- 🔐 **Authentication** - Secure user registration and login
- 🌙 **Dark Mode** - Toggle between light and dark themes
- 📱 **Responsive Design** - Works on desktop and mobile devices

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Theme**: next-themes

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18.0 or higher)
- **npm** or **yarn** package manager
- **Spring Boot Backend** (running on port 8080)

## Getting Started

### 1. Clone the Repository

\`\`\`bash
git clone <your-repository-url>
cd pvc-production-manager
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
# or
yarn install
\`\`\`

### 3. Environment Setup

Copy the environment example file and configure it:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit `.env.local` and update the backend URL if needed:

\`\`\`bash
NEXT_PUBLIC_API_URL=http://localhost:8080
\`\`\`

### 4. Start the Development Server

\`\`\`bash
npm run dev
# or
yarn dev
\`\`\`

The application will be available at [http://localhost:3000](http://localhost:3000)

## Backend Integration

This frontend is designed to work with a Spring Boot backend. Make sure your backend:

1. **Is running on port 8080** (or update `NEXT_PUBLIC_API_URL`)
2. **Has CORS configured** to allow requests from `http://localhost:3000`
3. **Provides the following endpoints**:
   - `POST /auth/signup` - User registration
   - `POST /auth/login` - User login
   - `POST /auth/verify` - Email verification
   - `POST /auth/resend` - Resend verification code

### CORS Configuration

Your Spring Boot backend should have CORS configured like this:

\`\`\`java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(List.of("http://localhost:3000"));
    configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    configuration.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
}
\`\`\`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Project Structure

\`\`\`
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard page
│   ├── inventory/         # Inventory management
│   ├── production/        # Production scheduling
│   ├── reports/           # Reports and analytics
│   ├── tasks/             # Task management
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # Reusable components
│   ├── ui/               # shadcn/ui components
│   ├── auth-forms.tsx    # Authentication forms
│   ├── debug-panel.tsx   # Development debug panel
│   ├── inventory-levels.tsx
│   ├── production-schedule.tsx
│   ├── task-list.tsx
│   └── theme-toggle.tsx
├── hooks/                # Custom React hooks
│   ├── use-auth.ts       # Authentication hook
│   └── use-toast.ts      # Toast notifications
├── lib/                  # Utility libraries
│   ├── auth.ts           # Authentication API
│   └── utils.ts          # General utilities
└── public/               # Static assets
\`\`\`

## Key Features

### Authentication
- User registration with email verification
- Secure login with JWT tokens
- Password validation and error handling
- Debug panel for testing backend connectivity

### Production Management
- Create and schedule production orders
- Multi-item orders with custom specifications
- Material usage calculations
- Inventory validation
- Team assignment

### Inventory Management
- Real-time stock level monitoring
- Low stock alerts and filtering
- Add new inventory items
- Category-based organization
- Search and filter capabilities

### Task Management
- Create and assign tasks to team members
- Priority levels and due dates
- Task completion tracking
- Team-based task filtering
- Task reassignment

### Reports & Analytics
- Production metrics and trends
- Inventory usage analysis
- Efficiency tracking
- Cost analysis
- Customizable time periods

## Troubleshooting

### Common Issues

1. **"Network error: Unable to connect to server"**
   - Ensure your Spring Boot backend is running on port 8080
   - Check CORS configuration in your backend
   - Use the Debug Panel to test connectivity

2. **Authentication not working**
   - Verify backend endpoints are accessible
   - Check JWT token format and expiration
   - Ensure email verification is working

3. **Styling issues**
   - Run `npm run build` to check for build errors
   - Ensure Tailwind CSS is properly configured

### Debug Panel

The application includes a debug panel (bottom-right corner) that helps diagnose backend connectivity issues:

- Test endpoint connectivity
- Diagnose CORS issues
- Copy CORS configuration examples
- View detailed error logs

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Use the Debug Panel to diagnose connectivity issues
3. Review the browser console for detailed error messages
4. Ensure your backend is properly configured with CORS

---

**Happy Manufacturing! 🏭**
