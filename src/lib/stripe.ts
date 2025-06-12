import Stripe from 'stripe'
import { loadStripe } from '@stripe/stripe-js'

// Server-side Stripe client - only use in API routes or server components
export const createStripeClient = () => {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY
  
  if (!stripeSecretKey) {
    throw new Error('Missing STRIPE_SECRET_KEY environment variable.')
  }
  
  return new Stripe(stripeSecretKey, {
    apiVersion: '2025-05-28.basil',
  })
}

// Client-side Stripe loader
export const getStripe = () => {
  return loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
}
