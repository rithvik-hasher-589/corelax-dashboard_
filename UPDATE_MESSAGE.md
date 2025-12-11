Hey bro!

Update on the tasks:

**✅ User Management Policy** - Done! Applied the Supabase policy and it's working. Master admin can see all 586 customers now. The policy handles all roles (master_admin, franchisee, staff) and doesn't mess with authentication - tested it, signup/login still works fine.

**✅ Settings Page** - UI/UX stuff is done. Fixed spacing, added better env var displays, cleaned up the layout. Looks good now.

**✅ Main Dashboard** - Fixed the data fetching. Stats cards are pulling real data from APIs now (not hardcoded). Recent activities feed is also working with actual data.

**✅ Sessions Tab** - Fixed this! The `machine_sessions` table structure was different - uses `machine_id` (not `chair_id`) and `user_id` is TEXT instead of UUID. Fixed the API route to handle this properly. It's working now - sessions are loading, showing user info, machine details, status, and all that. Tested it and it's displaying correctly.

All the main tasks are done bro! Everything should be working now. Let me know if you see any issues or want me to test anything specific.

I'll push all the changes to my branch now so you can pull and review.
