# Corelax Dashboard - Technical Documentation & Roadmap

## Project Overview

Corelax Dashboard is a comprehensive admin panel for managing a 24-hour unmanned massage chair business. It provides real-time monitoring, user management, payment processing, and business analytics for multiple locations.

### Business Context

- **Target Market**: 24/7 unmanned massage parlors with multiple locations
- **Revenue Model**: Subscription-based memberships + pay-per-use sessions
- **Key Features**: Real-time chair monitoring, automated payments, door access control
- **Geographic Focus**: Primarily Japan (JPY currency, timezone support)

### Tech Stack

- **Frontend**: Next.js 15 with TypeScript, React 19
- **Styling**: Tailwind CSS with shadcn/ui components
- **Backend**: Next.js API routes
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Payments**: Stripe integration for subscriptions and one-time payments
- **Icons**: Lucide React
- **Deployment**: Fly.io (configured with Dockerfile)

## Project Structure

```
/src
 /app                    # Next.js 15 app router pages
   /(admin)             # Admin dashboard routes (protected)
     /chairs            # Chair management page
     /locations         # Location management page
     /membership-plans  # Subscription plan management
     /sessions          # Session monitoring page
     /settings          # Environment & system settings
   /api                 # API routes
     /webhooks/stripe   # Stripe webhook handler
   /layout.tsx          # Root layout
   /page.tsx            # Landing/redirect page
 /components            # Reusable UI components
   /ui                  # shadcn/ui base components
   Dashboard.tsx        # Main navigation and layout
   ChairGrid.tsx        # Real-time chair status monitoring
   UserManagement.tsx   # Customer lifecycle management
   PaymentManagement.tsx # Payment processing and analytics
   SessionManagement.tsx # Active session monitoring
   LocationManagement.tsx # Multi-location support
   MembershipPlanManagement.tsx # Subscription plans
   SettingsManagement.tsx # System configuration
 /lib                   # Utilities and configurations
   /supabase.ts         # Client-side Supabase config
   /supabaseAdmin.ts    # Server-side admin client
   /stripe.ts           # Stripe client configuration
   /payments.ts         # Payment processing utilities
   /users.ts            # User management utilities
   /utils.ts            # General utilities
 /types                 # TypeScript definitions
   /index.ts            # General types
   /supabase.ts         # Generated Supabase types
/sql                    # Database schema and migrations
 schema.sql             # Complete database schema
 seed.sql               # Sample data for development
 sample-data.sql        # Additional test data
```

## Current Implementation Status

### ✅ Completed Features

#### Core Infrastructure

- **Next.js 15 Setup**: App router, TypeScript, Tailwind CSS configured
- **UI Components**: Complete shadcn/ui component library implementation
- **Supabase Integration**: Client and admin configurations with type safety
- **Stripe Integration**: Basic client/server setup with webhook handling
- **Deployment**: Fly.io configuration with Docker

#### Database Schema (100% Complete)

- **Comprehensive Schema**: 8 core tables with proper relationships
- **Row Level Security**: User data protection and access control
- **Real-time Subscriptions**: Live updates for chair status
- **Automated Triggers**: Session duration calculation, chair usage tracking
- **Enum Types**: Consistent status values across all entities

**Core Tables:**

```sql
- profiles (user information extending auth.users)
- locations (physical parlor locations with timezone support)
- chairs (individual massage chair inventory and status)
- membership_plans (subscription plan definitions with Stripe integration)
- subscriptions (user subscription records with partial unique constraints)
- payments (payment transactions with Stripe integration)
- sessions (massage session tracking and analytics)
- door_events (access logging for security and analytics)
```

#### Admin Dashboard UI (90% Complete)

- **Navigation**: Collapsible sidebar with 8 main sections
- **Overview Dashboard**: KPI cards with mock analytics data
- **Responsive Design**: Mobile-friendly layouts across all components
- **Loading States**: Proper user feedback during data operations
- **Error Handling**: Basic error boundaries and user messaging

#### Real-time Chair Monitoring (80% Complete)

- **Chair Grid Display**: Visual status indicators with color coding
- **Location Filtering**: Multi-location support with dynamic filtering
- **Status Management**: Manual status toggling (available/maintenance/offline)
- **Usage Tracking**: Total hours and maintenance scheduling
- **Mock Data**: Complete demo functionality while database is being set up

#### User Management System (70% Complete)

- **User Listing**: Searchable table with pagination
- **Membership Tracking**: Badge system for subscription types and status
- **Basic CRUD**: User creation, editing, and deletion interfaces
- **Analytics Integration**: Session count and spending summaries

#### Payment Management (60% Complete)

- **Stripe Webhook**: Payment intent success/failure handling
- **Payment Status Tracking**: Complete payment lifecycle management
- **UI Components**: Payment overview and analytics displays
- **Mock Integration**: Demo data for payment flows

### 🚧 Partially Implemented

#### Authentication System (30% Complete)

```typescript
// CRITICAL GAPS:
- No authentication middleware or route protection
- Missing login/logout flows
- No role-based access control
- Supabase auth integration incomplete

// Current Status:
- Supabase client configured
- Admin routes exist but not protected
- No auth UI components
```

#### API Endpoints (40% Complete)

```typescript
// Implemented:
- Stripe webhook handler (/api/webhooks/stripe)
- Supabase client and admin utilities

// Missing Critical APIs:
- User authentication endpoints
- Payment processing (create/refund)
- Session management (start/end)
- Chair control and status updates
- Real-time subscription setup
```

#### Real-time Features (20% Complete)

```typescript
// Current Limitations:
- Real-time subscriptions disabled (database not connected)
- Chair status updates are mock/client-side only
- No live session monitoring
- No automatic status refresh

// Infrastructure Ready:
- Supabase real-time client configured
- Component architecture supports real-time updates
```

### ❌ Not Implemented (High Priority TODOs)

#### 1. Authentication & Authorization (1 weeks) - CRITICAL

```typescript
// Priority: CRITICAL
// Blockers: Dashboard is completely unsecured

Required Implementation:
- Supabase Auth integration with Next.js middleware
- Protected route middleware for admin pages
- Login/logout UI components
- Role-based access control (admin/staff levels)
- Session management and token refresh
- Password reset and account recovery

Files to Create/Modify:
- middleware.ts (route protection)
- /app/(auth)/login/page.tsx
- /app/(auth)/signup/page.tsx
- /lib/auth.ts (auth utilities)
- /components/AuthProvider.tsx
```

#### 2. Database Connection & Live Data (1 weeks) - HIGH

```typescript
// Priority: HIGH
// Current: All data is mocked

Required Tasks:
- Apply schema.sql to production Supabase instance
- Connect all components to real database queries
- Implement CRUD operations for all entities
- Enable real-time subscriptions for live updates
- Add proper error handling for database operations
- Create database migration and seeding scripts

Critical Components to Update:
- ChairGrid.tsx (connect to chairs table)
- UserManagement.tsx (connect to profiles/subscriptions)
- SessionManagement.tsx (connect to sessions table)
- PaymentManagement.tsx (connect to payments table)
```

#### 3. Complete Payment System (1 weeks) - HIGH

```typescript
// Priority: HIGH
// Current: Only webhook handling exists

Required Features:
- Payment intent creation for pay-per-use sessions
- Subscription management (create/update/cancel)
- Refund processing and dispute handling
- Usage-based billing calculations
- Payment method management
- Invoice generation and history
- Revenue analytics and reporting

API Endpoints to Create:
- /api/payments/create-intent
- /api/payments/create-subscription
- /api/payments/refund
- /api/payments/usage-billing
- /api/analytics/revenue
```

#### 4. Session Management System (1 weeks) - HIGH

```typescript
// Priority: HIGH
// Current: UI exists but no backend logic

Required Features:
- Session start/end API endpoints
- Real-time session monitoring
- Automatic session timeout handling
- Usage tracking and billing integration
- Session history and analytics
- Emergency session termination
- Chair reservation system

Key Components:
- Session timer with real-time updates
- Chair unlock/lock integration
- Usage billing calculations
- Session analytics dashboard
```

#### 5. Location & Door Access (1 weeks) - MEDIUM

```typescript
// Priority: MEDIUM
// Depends on: Hardware integration decisions

Required Features:
- Location management CRUD operations
- Door access logging and monitoring
- QR code generation for entry (if needed)
- Security event monitoring
- Location-specific analytics
- Staff access control per location

Integration Considerations:
- Door controller API (hardware dependent)
- Security camera integration (future)
- Access card system compatibility
```

## Development Roadmap

### Phase 1: Core Security & Data (3-4 weeks) - IMMEDIATE

**Objective**: Make the dashboard production-ready with secure access and real data

#### Week 1: Authentication Implementation

- Set up Supabase Auth with Next.js middleware
- Create login/logout flows with proper UI
- Implement route protection for admin pages
- Add role-based access control
- Test authentication edge cases

#### Week 2: Database Integration

- Deploy schema.sql to production Supabase
- Connect all components to real database
- Implement proper error handling
- Enable real-time subscriptions
- Add data validation and sanitization

#### Week 3-4: Payment System Core

- Complete Stripe integration for subscriptions
- Implement payment intent creation
- Add refund processing capabilities
- Create usage billing calculations
- Build payment analytics dashboard

### Phase 2: Operations & Monitoring (3-4 weeks)

**Objective**: Enable full business operations and monitoring

#### Session Management

- Real-time session monitoring
- Automatic billing and usage tracking
- Session analytics and reporting
- Emergency controls and overrides

#### Advanced Chair Management

- Hardware integration (if available)
- Maintenance scheduling and tracking
- Usage analytics and optimization
- Predictive maintenance alerts

#### Business Analytics

- Revenue tracking and forecasting
- Customer behavior analytics
- Operational efficiency metrics
- Location performance comparison

### Phase 3: Advanced Features (2-3 weeks)

**Objective**: Enhanced user experience and business intelligence

#### Enhanced UI/UX

- Advanced filtering and search
- Bulk operations and batch processing
- Export capabilities (CSV, PDF reports)
- Mobile-optimized interfaces

#### Integration & Automation

- Third-party integrations (accounting, CRM)
- Automated reporting and alerts
- API for mobile app integration
- Webhook system for external services

## Technical Debt & Immediate Issues

### Code Quality Issues

```typescript
// Priority: MEDIUM-HIGH
Current Problems:
- TypeScript 'any' types in several components
- Inconsistent error handling patterns
- Mock data mixed with real component logic
- Missing loading states in some components
- No unit tests or integration tests

Immediate Fixes Needed:
- Add proper TypeScript interfaces for all API responses
- Implement consistent error boundary pattern
- Separate mock data into dedicated files
- Add proper loading states with skeleton UI
- Set up testing framework (Jest + React Testing Library)
```

### Performance Considerations

```typescript
// Priority: MEDIUM
Potential Issues:
- No data caching strategy
- Real-time subscriptions could be expensive
- Large tables without pagination
- No image optimization
- Bundle size optimization needed

Optimization Tasks:
- Implement React Query for data caching
- Add proper pagination to all tables
- Optimize real-time subscription scope
- Add image optimization for chair photos
- Implement code splitting and lazy loading
```

### Security Considerations

```typescript
// Priority: HIGH
Critical Security Gaps:
- No rate limiting on API endpoints
- Missing input validation and sanitization
- No CSRF protection
- Insufficient logging for security events
- No environment variable validation

Security Hardening Tasks:
- Add rate limiting middleware
- Implement comprehensive input validation
- Add CSRF tokens for sensitive operations
- Set up security event logging
- Add environment variable validation
```

## Environment Configuration

### Required Environment Variables

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Application Configuration
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=https://your-domain.com
```

### Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your API keys

# 3. Set up Supabase database
# Run sql/schema.sql in your Supabase SQL editor
# Optionally run sql/seed.sql for test data

# 4. Generate TypeScript types
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/supabase.ts

# 5. Start development server
npm run dev
```

### Production Deployment

```bash
# Current: Fly.io configuration ready
# Dockerfile and fly.toml configured

fly deploy

# Database migrations handled separately via Supabase dashboard
# Environment variables configured via Fly.io secrets
```

## Risk Assessment & Mitigation

### High Risk Items

1. **Security**: Dashboard has no authentication - immediate business risk
2. **Data Loss**: No backup strategy or data recovery plan
3. **Payment Processing**: Incomplete Stripe integration could affect revenue
4. **Real-time Performance**: Unlimited real-time subscriptions could be expensive
5. **Hardware Dependencies**: Chair integration complexity unknown

### Risk Mitigation Strategies

- **Authentication**: Highest priority development task
- **Data Protection**: Implement automated Supabase backups
- **Payment Testing**: Comprehensive Stripe integration testing in sandbox
- **Performance Monitoring**: Implement usage tracking and alerts
- **Hardware Fallback**: Design system to work with manual operations

## Team Collaboration Guidelines

### Code Standards

- **TypeScript**: Strict mode, no `any` types without explicit reasoning
- **Components**: Functional components with proper prop interfaces
- **Styling**: Tailwind CSS classes, avoid inline styles
- **State Management**: React hooks for local state, consider Zustand for global state
- **Error Handling**: Consistent error boundaries and user feedback

### Development Workflow

```bash
# Branch naming convention
feature/auth-implementation
bugfix/payment-webhook-error
hotfix/security-vulnerability

# Commit message format
feat: add user authentication middleware
fix: resolve Stripe webhook signature verification
docs: update API documentation for payments
```

### Testing Strategy (To Be Implemented)

- **Unit Tests**: Jest + React Testing Library for components
- **Integration Tests**: API route testing with test database
- **E2E Tests**: Playwright for critical user flows
- **Load Testing**: Real-time subscription performance testing

## Success Metrics & KPIs

### Technical Metrics

- **Performance**: <2s page load times, <500ms API response times
- **Reliability**: 99.9% uptime, zero data loss incidents
- **Security**: Zero unauthorized access events
- **Code Quality**: >80% test coverage, zero TypeScript errors

### Business Metrics

- **User Experience**: <5 clicks for common admin tasks
- **Operational Efficiency**: Real-time monitoring reduces downtime by 50%
- **Revenue Impact**: Automated billing reduces manual processing by 90%
- **Scalability**: Support 10+ locations with 100+ chairs

---

**Next Immediate Actions:**

1. Implement authentication system (Week 1 priority)
2. Connect to production database (Week 1-2)
3. Complete Stripe payment processing (Week 2-3)
4. Enable real-time monitoring (Week 3)
5. Set up proper testing and CI/CD (Week 4)

**Timeline**: 8-10 weeks to full production readiness
**Team Size**: 2-3 developers recommended for parallel development
**Budget Considerations**: Supabase and Stripe usage costs scale with active users
