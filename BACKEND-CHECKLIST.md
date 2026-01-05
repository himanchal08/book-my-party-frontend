# Backend Checklist - Wishlist & Bookings

## 🔴 URGENT: Wishlist Issues

### 1. GraphQL Mutation: `addToVenueWishlist`
**Current Problem:** Returns `{success: false}` for all requests

**Check:**
- [ ] Mutation resolver exists and is registered
- [ ] Input validation - does it accept `{id: "venueId"}` format?
- [ ] Does venue with given `databaseId` exist in database?
- [ ] User authentication - is `req.user` or auth context available?
- [ ] Database connection working?
- [ ] Wishlist table/collection exists?
- [ ] Check mutation logs for errors (not exposed to GraphQL response)

**Test Mutation Directly:**
```graphql
mutation TestWishlist {
  addToVenueWishlist(input: {id: "1660"}) {
    success
  }
}
```

**Expected Behavior:**
- Should toggle: if item exists in wishlist → remove it, if not → add it
- Return `{success: true}` on successful add/remove
- Return `{success: false}` only on actual errors

### 2. GraphQL Query: `venueWishlist`
**Frontend expects this structure:**
```graphql
query GetWishlist {
  venueWishlist {
    id
    title
    slug
    user_id
    ipaddress
    featured_image
    date
    address
    description
    google_reviews_id
    pax_price
    cuisine_list
  }
}
```

**Check:**
- [ ] Query resolver returns array of wishlist items for current user
- [ ] Filters by authenticated user ID
- [ ] Returns empty array (not null) when no items
- [ ] All fields are available and properly formatted

---

## 📋 Bookings Functionality

### 3. Booking Creation/Submission
**Frontend sends booking data via:** `bookingService` or similar

**Check:**
- [ ] Booking creation endpoint exists
- [ ] Accepts all booking fields (venue, date, pax, user details, etc.)
- [ ] Validates required fields
- [ ] Returns booking ID and confirmation details
- [ ] Sends confirmation email to user
- [ ] Stores booking in database with correct status

### 4. Booking Retrieval - User Bookings
**Frontend calls:** `bookingService.getUserBookings()` or similar

**Check:**
- [ ] Returns all bookings for authenticated user
- [ ] Includes booking status (pending, confirmed, cancelled, completed)
- [ ] Returns venue details with each booking
- [ ] Properly formatted dates
- [ ] Ordered by date (newest first or chronological)

### 5. Booking Details - Single Booking
**Frontend calls:** `bookingService.getBookingBySlug(slug)` or similar

**Check:**
- [ ] Returns full booking details by ID/slug
- [ ] Includes venue information
- [ ] Includes user information
- [ ] Status and payment details
- [ ] Allows user to view only their own bookings

### 6. Booking Filtering (Frontend implemented, verify backend supports)
**Frontend filters by:**
- Status (all, pending, confirmed, cancelled, completed)
- Search term (venue name)
- Date range (from/to)

**Check:**
- [ ] Backend supports filtering by status
- [ ] Search works on venue name/title
- [ ] Date range filtering works
- [ ] Returns correct count of results

---

## 🔐 Authentication & Authorization

### 7. User Authentication
**Check:**
- [ ] Auth token (stored as `7FGzMoYvy7Zst3sJEQp`) is valid
- [ ] Token is properly verified on backend
- [ ] User context is available in GraphQL resolvers
- [ ] Token doesn't expire too quickly

### 8. User Permissions
**Check:**
- [ ] Authenticated users can add to wishlist
- [ ] Users can only see/modify their own wishlist
- [ ] Users can only see/modify their own bookings
- [ ] Proper error messages for unauthorized actions

---

## 📊 Database Schema

### 9. Wishlist Table/Collection
**Check:**
- [ ] Table exists with correct name
- [ ] Columns: `id`, `user_id`, `venue_id`, `created_at`
- [ ] Unique constraint on `user_id + venue_id` (prevent duplicates)
- [ ] Foreign keys to users and venues tables
- [ ] Indexes on `user_id` for fast queries

### 10. Bookings Table/Collection
**Check:**
- [ ] Table exists with all required fields
- [ ] Columns: `id`, `slug`, `user_id`, `venue_id`, `status`, `date`, `pax`, `total_price`, `created_at`, `updated_at`
- [ ] Status enum/check constraint
- [ ] Foreign keys properly set
- [ ] Indexes on `user_id`, `status`, `date`

---

## 🧪 Testing Steps

### Test Wishlist Flow:
1. **Add to wishlist** (venue not in wishlist)
   - Should return `{success: true}`
   - Query `venueWishlist` → should include new item

2. **Remove from wishlist** (venue already in wishlist)
   - Call same mutation
   - Should return `{success: true}`
   - Query `venueWishlist` → should NOT include item

3. **Multiple users**
   - User A adds venue to wishlist
   - User B queries wishlist → should NOT see User A's item

### Test Booking Flow:
1. **Create booking**
   - Submit booking data
   - Should return booking ID and success

2. **Retrieve bookings**
   - Query user bookings
   - Should see newly created booking

3. **Filter bookings**
   - Filter by status
   - Filter by date
   - Search by venue name

---

## 🐛 Debug Commands

### Check Database (if using SQL):
```sql
-- Check if wishlist table exists
SHOW TABLES LIKE 'wishlist';

-- Check wishlist data
SELECT * FROM wishlist WHERE user_id = <current_user_id>;

-- Check venue exists
SELECT id, title FROM venues WHERE id = 1660;

-- Check bookings
SELECT * FROM bookings WHERE user_id = <current_user_id> ORDER BY created_at DESC;
```

### Check GraphQL Schema:
```graphql
# Verify mutation exists
type Mutation {
  addToVenueWishlist(input: AddToVenueWishlistInput!): AddToVenueWishlistPayload
}

# Verify input type
input AddToVenueWishlistInput {
  id: String!  # or ID! or Int!
}

# Verify payload type
type AddToVenueWishlistPayload {
  success: Boolean!
}
```

---

## 🔍 Backend Logs to Check

Look for:
- [ ] GraphQL resolver execution logs
- [ ] Database query logs
- [ ] Authentication/authorization errors
- [ ] Validation errors
- [ ] Database connection errors
- [ ] Mutation success/failure logs

---

## ✅ Once Fixed

After fixing backend, test:
1. Clear browser cache/storage
2. Login fresh
3. Try adding to wishlist
4. Verify heart icon changes to red
5. Navigate to wishlist page → verify venue appears
6. Click heart again → verify venue is removed
7. Test bookings create/view/filter

---

**Priority Order:**
1. Fix `addToVenueWishlist` mutation (critical)
2. Verify `venueWishlist` query returns correct data
3. Test booking creation and retrieval
4. Verify all filters and searches work
5. Test authentication/authorization

**Frontend is ready. Once backend returns `{success: true}`, everything will work.**
