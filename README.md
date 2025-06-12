# Corelax Dashboard

Comprehensive admin panel for Corelax - a 24-hour unmanned massage chair business. Features real-time chair monitoring, user management, payment processing, and business analytics.

## Features

- **Real-time Chair Monitoring**: Live status updates for all massage chairs across locations
- **User Management**: Complete customer lifecycle management with membership tracking
- **Payment Processing**: Stripe integration for payments, refunds, and subscription management
- **Session Tracking**: Monitor active sessions and usage analytics
- **Location Management**: Multi-location support with door access logging
- **Membership Plans**: Configurable subscription tiers with Stripe integration
- **Business Analytics**: KPIs, revenue tracking, and operational insights
- **Responsive Design**: Mobile-friendly UI with dark mode support

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript
- **Backend**: Next.js API routes
- **Database**: Supabase (PostgreSQL)
- **Payments**: Stripe
- **UI**: Tailwind CSS + shadcn/ui components
- **Icons**: Lucide React

## Setup

1. **Clone and install dependencies:**
   ```bash
   cd corelax-dashboard
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file in the root directory with the following required variables:
   
   ```bash
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   
   # Stripe Configuration
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   ```
   
   **Environment Variable Details:**
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL (found in Settings > API)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public anonymous key for client-side access
   - `SUPABASE_SERVICE_ROLE_KEY`: Service role key for server-side admin operations (bypasses RLS)
   - `STRIPE_SECRET_KEY`: Stripe secret key for payment processing
   - `STRIPE_WEBHOOK_SECRET`: Webhook signing secret for Stripe event verification

3. **Set up Supabase database:**
   ```bash
   # Apply the database schema
   # Run sql/schema.sql in your Supabase SQL editor
   
   # Optional: Add sample data for testing
   # Run sql/seed.sql after the schema is applied
   ```

4. **Generate TypeScript types:**
   ```bash
   # Install Supabase CLI if not already installed
   npm install -g supabase
   
   # Generate types for your project
   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/supabase.ts
   ```

5. **Configure Stripe webhooks:**
   - Create a webhook endpoint in your Stripe dashboard
   - Point it to `https://your-domain.com/api/webhooks/stripe`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy the webhook signing secret to your environment variables

6. **Run the development server:**
   ```bash
   npm run dev
   ```
   
   The application will be available at `http://localhost:3000`

## Database Schema

The application uses a comprehensive schema with the following main tables:

### Core Tables
- **`profiles`** - User information extending Supabase auth.users
- **`locations`** - Physical parlor locations with timezone support
- **`chairs`** - Individual massage chair inventory and status tracking
- **`membership_plans`** - Subscription plan definitions with Stripe integration
- **`subscriptions`** - User subscription records linked to plans
- **`payments`** - Payment transactions with Stripe integration
- **`sessions`** - Individual massage session tracking and analytics
- **`door_events`** - Access logging for security and analytics

### Key Features
- **Row Level Security (RLS)** enabled for data protection
- **Real-time subscriptions** for live chair status updates
- **Automatic triggers** for session duration calculation
- **Foreign key relationships** ensuring data integrity
- **Enum types** for consistent status values

## API Routes

### Webhooks
- `/api/webhooks/stripe` - Stripe webhook handler for payment events

### Future API Endpoints (planned)
- `/api/payments/create` - Create payment intents
- `/api/payments/refund` - Process refunds
- `/api/sessions/start` - Start new massage sessions
- `/api/sessions/end` - End active sessions
- `/api/doors/unlock` - Smart lock integration

## Component Architecture

### Main Layout
- **`Dashboard`** - Primary navigation and layout container
- **`ChairGrid`** - Real-time chair status monitoring with location filtering

### Management Modules
- **`UserManagement`** - Customer CRUD, membership tracking, and search
- **`PaymentManagement`** - Payment overview, refunds, and revenue analytics
- **`SessionManagement`** - Active session monitoring and force-end capabilities
- **`LocationManagement`** - Parlor management with door event timeline
- **`MembershipPlanManagement`** - Subscription plan configuration
- **`SettingsManagement`** - Environment validation and system configuration

### UI Components
Built with shadcn/ui for consistency:
- Cards, Tables, Buttons, Badges, Inputs
- Loading states and error boundaries
- Responsive design with mobile support

## Development

The project uses:
- TypeScript for type safety
- Tailwind CSS for styling
- shadcn/ui for consistent UI components
- ESLint for code quality

## Next Steps

1. Set up authentication (recommended: Supabase Auth)
2. Add role-based access control
3. Implement real-time updates
4. Add reporting and analytics
5. Set up monitoring and logging