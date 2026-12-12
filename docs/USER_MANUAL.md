# PassItOn — Website User Manual

> **Live Website:** [https://pass-it-on-deploy.vercel.app/](https://pass-it-on-deploy.vercel.app/)  
> **Project Overview & Architecture:** [Open `PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md)  
> **GitHub Repository:** [https://github.com/JoshJovancio/PassItOn](https://github.com/JoshJovancio/PassItOn)

Welcome to **PassItOn**, a local peer-to-peer marketplace web application for **buying/selling, renting, exchanging (bartering), and giving away free items** with people in your surrounding area.

PassItOn combines **privacy-first location discovery** (Haversine proximity filtering without ever exposing your exact street address or GPS coordinates) with a **dedicated real-time Transaction Room** so owners and requesters can arrange safe in-person handoffs from start to finish.

---

## Table of Contents
1. [Quick Overview & Site Map](#1-quick-overview--site-map)
2. [User Roles & Demo Accounts](#2-user-roles--demo-accounts)
3. [Creating an Account, OTP Verification & Signing In](#3-creating-an-account-otp-verification--signing-in)
4. [Configuring Your Profile, Location & Search Radius](#4-configuring-your-profile-location--search-radius)
5. [Browsing & Discovering Nearby Items](#5-browsing--discovering-nearby-items)
6. [Posting, Editing & Managing Listings](#6-posting-editing--managing-listings)
7. [Sending Requests & Using the Transaction Room](#7-sending-requests--using-the-transaction-room)
8. [Notifications & Activity Alerts](#8-notifications--activity-alerts)
9. [Reporting Listings or Users (Safety)](#9-reporting-listings-or-users-safety)
10. [Operator Guide — Moderation Desk](#10-operator-guide--moderation-desk)
11. [Administrator Guide — Platform Operations Portal](#11-administrator-guide--platform-operations-portal)
12. [Troubleshooting & FAQ](#12-troubleshooting--faq)

---

## 1. Quick Overview & Site Map

### Supported Transaction Types
Every item listed on PassItOn uses one of four transaction types:
- **Sale (`SALE`)**: Buy or sell personal items for an agreed in-person cash settlement.
- **Rent (`RENT`)**: Temporarily borrow an item with a defined **price per day** and **maximum rental duration**.
- **Exchange (`EXCHANGE`)**: Barter by offering one of your own active listings in return for another member's item.
- **Free (`FREE`)**: Give away or claim unused personal items at no cost.

> **Important Scope Note:** PassItOn is designed exclusively for **local, in-person handoffs**. The platform does not process online payments, escrow, or nationwide shipping.

### Navigation & Routes

All routes below are relative to the live website base URL: **[https://pass-it-on-deploy.vercel.app](https://pass-it-on-deploy.vercel.app)** (or `http://localhost:3000` when running locally).

| Page | Path | Who Can Access | Purpose |
| :--- | :--- | :--- | :--- |
| **Home / Landing** | [`/`](https://pass-it-on-deploy.vercel.app/) | Everyone | Platform intro, popular categories, and quick search |
| **Explore / Browse Items** | [`/browse`](https://pass-it-on-deploy.vercel.app/browse) | Everyone | Search, multi-filter (`AND` logic), and distance-sorted catalog |
| **About** | [`/about`](https://pass-it-on-deploy.vercel.app/about) | Everyone | Platform overview and safety guidelines |
| **Listing Detail** | `/listings/[id]` | Everyone | Photos, description, condition, approximate area/distance, Request & Report actions |
| **Login** | [`/login`](https://pass-it-on-deploy.vercel.app/login) | Guests | Sign in with email and password |
| **Register** | [`/register`](https://pass-it-on-deploy.vercel.app/register) | Guests | Create a new Member account |
| **OTP Verification** | [`/verify-otp`](https://pass-it-on-deploy.vercel.app/verify-otp) | Unverified Members | Enter 6-digit email OTP to unlock posting & transactions |
| **Member Dashboard** | [`/dashboard`](https://pass-it-on-deploy.vercel.app/dashboard) | Logged-in Users | Overview metrics (active listings, pending requests, unread alerts) |
| **Profile & Location** | [`/dashboard/profile`](https://pass-it-on-deploy.vercel.app/dashboard/profile) | Logged-in Users | Edit contact info, calibrate GPS, set search radius (`1–25 km`) |
| **My Listings** | [`/dashboard/listings`](https://pass-it-on-deploy.vercel.app/dashboard/listings) | Logged-in Users | Manage Active, Reserved, Unavailable, and Archived items |
| **Post an Item** | [`/post`](https://pass-it-on-deploy.vercel.app/post) | Verified Members | Publish a new listing (`SALE`, `RENT`, `EXCHANGE`, or `FREE`) |
| **Edit Listing** | `/listings/[id]/edit` | Listing Owner | Modify terms, photos, or availability status |
| **Transactions Hub** | [`/dashboard/transactions`](https://pass-it-on-deploy.vercel.app/dashboard/transactions) | Verified Members | Tabs for Incoming Requests, Outgoing Requests, and History |
| **Transaction Room** | `/transactions/[id]` | Owner & Requester only | Real-time chat, progress stepper, meeting lock, completion & cancel/dispute |
| **Notifications** | [`/notifications`](https://pass-it-on-deploy.vercel.app/notifications) | Logged-in Users | Full alert feed with mark-as-read controls |
| **Staff / Admin Portal** | [`/admin`](https://pass-it-on-deploy.vercel.app/admin) | Operators & Admins | Moderation Desk (Operators & Admins) + Operations, Users & Categories (Admins only) |

---

## 2. User Roles & Demo Accounts

PassItOn enforces role-based access control across four user states:
1. **Guest (Unauthenticated):** Can browse items, search/filter listings, view item details, and read the About page.
2. **Member (`MEMBER`):** Can act as both an **Item Owner** and an **Item Requester**. Posting items, sending requests, and submitting reports require **6-digit OTP verification**.
3. **Operator (`OPERATOR`):** Authorized moderator with access to the **Moderation Desk** inside `/admin` to review user reports and take moderation actions (`Dismiss`, `Remove Listing`, `Flag User`, `Suspend User`).
4. **Administrator (`ADMIN`):** Full platform control inside `/admin`, including moderation, **Platform Operations Metrics & 5xx Error Logs**, **User Role & Status Management**, and **Category Taxonomy Settings**.

### Pre-Seeded Accounts (For Testing / Demo)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@gmail.com` | `Password123` |
| **Operator** | `operator@gmail.com` | `Password123` |
| **Verified Member** | `member@gmail.com` | `Password123` |

---

## 3. Creating an Account, OTP Verification & Signing In

### Step 1: Register a New Account (`/register`)
1. Click **Sign Up / Register** from the header or Login page.
2. Fill in the required fields:
   - **Full Name** (2–100 characters)
   - **Email Address** (must be unique and valid)
   - **Phone Number** (8–20 digits/valid phone format)
   - **Password** (minimum **8 characters** and must contain **at least one number**)
3. Submit the form. PassItOn creates your account and emails a **6-digit One-Time Password (OTP)** valid for **10 minutes**.

### Step 2: Verify Your Account (`/verify-otp`)
1. Check your email inbox for the 6-digit PassItOn verification code.
2. Enter the 6-digit code on the **Verify OTP** screen and click **Verify**.
   - You have up to **5 attempts** per OTP code.
   - If the code expires or you didn't receive it, click **Resend OTP** to invalidate the old code and receive a fresh one.
3. Once verified (`isVerified = true`), you are redirected to `/dashboard` and all marketplace actions (posting listings, submitting requests, reporting) are unlocked.

> **Why can't I post or request before verifying?** To protect local meetups from spam and fake accounts, unverified users are automatically redirected to `/verify-otp` if they try to open `/post`, submit a transaction request, or submit a report.

### Step 3: Sign In & Sign Out (`/login`)
1. Go to `/login`, enter your **Email** and **Password**, and click **Log In**.
2. PassItOn automatically routes you based on your role:
   - `ADMIN` / `OPERATOR` → Staff Desk link appears in the header (and `/admin` is accessible)
   - Verified `MEMBER` → `/dashboard`
   - Unverified `MEMBER` → `/verify-otp`
3. To sign out, click your **Profile Avatar** in the header and choose **Log Out**.

---

## 4. Configuring Your Profile, Location & Search Radius

Before posting items or searching for nearby listings, configure your base location at **`/dashboard/profile`**:

### Account Information
- View your verification badge (`Verified` / `Unverified`), role, and account status.
- Update your **Full Name**, **Phone Number**, or **Email Address**, then click **Save Profile**.

### Location & Search Radius Settings
1. Click **Use My Current Location** (grant browser location permission when prompted).
2. PassItOn captures your approximate coordinates and automatically resolves a public **approximate neighborhood/area name** (e.g., *"Bulaksumur, Sleman"*) via Google Maps Geocoding.
3. Drag the **Search Radius Slider** between **`1 km` and `25 km`** (default is `5 km`) to set how far you are willing to travel for local handoffs.
4. Click **Save Location**.

> **Privacy Guarantee:** Your exact latitude, longitude, and street address are **never shown** to other users. Public listings only display your approximate area name and the calculated distance (e.g., *"2.4 km away"*).

---

## 5. Browsing & Discovering Nearby Items

Open **Explore** (`/browse`) or use the search bar in the sticky header:

1. **Keyword Search:** Type keywords matching an item's title or description (e.g., *"camera"*, *"textbook"*, *"chair"*).
2. **Multi-Filter (`AND` Logic):** Combine any of the following filters simultaneously:
   - **Category** (e.g., Electronics, Books & Stationery, Furniture & Home, etc.)
   - **Transaction Type** (`Sale`, `Rent`, `Exchange`, `Free`)
   - **Item Condition** (`New`, `Like New`, `Used / Fair`)
   - **Price Range** (`Min Price` / `Max Price`)
3. **Proximity Sorting & Expand Radius:**
   - When your location is set, results are automatically filtered within your configured search radius (`1–25 km`) and sorted from **closest to farthest** using the Haversine distance formula.
   - Want to see items farther away? Toggle **Expand Radius** to remove the maximum distance cutoff while keeping results sorted by nearest distance first.
4. Click any **Product Card** to open **`/listings/[id]`** for full details, photo gallery, owner summary, and action buttons.

---

## 6. Posting, Editing & Managing Listings

### Publishing a New Item (`/post`)
Click **List an item** in the header (requires a verified account):
1. **Item Details:**
   - **Title** (3–80 characters)
   - **Category** (choose from active platform categories)
   - **Condition** (`NEW`, `LIKE_NEW`, or `USED_FAIR`)
   - **Description** (5–2000 characters)
2. **Transaction Type & Terms:**
   - **Sale (`SALE`)**: Enter the **Price**.
   - **Rent (`RENT`)**: Enter **Price Per Day** and **Maximum Rental Days** (at least 1 day).
   - **Exchange (`EXCHANGE`)**: Enter **Desired Exchange Info** (describe what item or category you want in return).
   - **Free (`FREE`)**: No price, rental, or exchange details needed.
3. **Photos (Required):**
   - Upload **at least 1 photo** (up to **5 photos**, JPEG/PNG/WebP, max **5 MB** each).
4. **Pickup Area:**
   - Automatically inherits your calibrated profile location, or lets you capture item-specific GPS coordinates (approximate neighborhood is resolved automatically).
5. Click **Publish Listing**. Your item goes live immediately with status **`ACTIVE`**.

### Managing Your Listings (`/dashboard/listings` & `/listings/[id]/edit`)
- View all items you have posted filtered by status:
  - **`ACTIVE`**: Visible in search and open to incoming requests.
  - **`RESERVED`**: Automatically set when you accept a transaction request (or when you offer the item in an Exchange request). Reserved listings cannot be edited or deleted until the transaction finishes or is cancelled.
  - **`UNAVAILABLE`**: Temporarily hidden or already handed off after a completed transaction.
  - **`ARCHIVED`**: Soft-deleted by you.
  - **`REMOVED_BY_MOD`**: Removed by a moderator due to a policy violation (cannot be edited).
- Click **Edit** on any non-reserved listing to update its description, terms, status, or photos.
- Click **Delete / Archive** to remove an active listing from public search.

---

## 7. Sending Requests & Using the Transaction Room

### Step 1: Submit a Transaction Request (Requester)
On any `ACTIVE` listing owned by another member (`/listings/[id]`):
1. Click **Request Item** to open the request modal.
2. Provide the required input for that listing's transaction type:
   - **Sale:** Enter a **Cash Agreement Note** (confirming cash/in-person settlement).
   - **Rent:** Enter **Proposed Rental Days** (must not exceed the owner's maximum rental days) and optional start/end dates.
   - **Exchange:** Select one of your own **`ACTIVE`** listings from your inventory to offer in barter. *(Your offered item is temporarily marked `RESERVED` while the request is pending.)*
   - **Free:** Optionally add a short pickup note and submit.
3. Click **Submit Request**.
   - *Guardrails:* You cannot request your own listing, request an unavailable/reserved listing, or submit duplicate pending requests for the same item.

### Step 2: Accept or Reject Incoming Requests (Owner)
Go to **`/dashboard/transactions`** → **Incoming Requests** tab:
- **Click Accept:**
  - The transaction status changes from **`REQUESTED`** → **`ACCEPTED`**.
  - Your listing automatically changes to **`RESERVED`** (blocking other users from requesting it, and automatically declining any competing pending requests while releasing their barter items).
  - A private **Transaction Room** opens for you and the accepted requester.
- **Click Reject:**
  - Optionally enter a **Rejection Reason**.
  - Status changes to **`REJECTED`**, and if the requester offered a barter item (`EXCHANGE`), it is automatically released back to **`ACTIVE`** in their inventory.

### Step 3: Coordinate Inside the Real-Time Transaction Room (`/transactions/[id]`)
Click **Open Transaction Room** from `/dashboard/transactions` (accessible **only** to the owner and requester):

1. **Visual Progression Stepper:** Tracks the live state at the top of the room:
   `Requested` → `Accepted` → `In-Meeting` → `Completion Pending` → `Completed`
2. **Real-Time Chat:**
   - Send messages in real time over WebSocket to discuss item condition and handoff details.
   - Messages persist with timestamps and delivery indicators (**`SENT`**, **`DELIVERED`**, **`READ`**).
3. **Arrange & Lock the Meeting:**
   - Use the **Meeting Arrangement** panel to propose a safe public **Meeting Location** (e.g., campus gate, coffee shop, library lobby) and **Scheduled Date & Time**.
   - Once both parties agree, check **Lock Meeting** and submit.
   - Locking moves the transaction to **`IN_MEETING`** and records the locked schedule in the audit log.

### Step 4: Confirm Completion (or Auto-Complete After 48 Hours)
1. Meet in person and complete the sale, rental handoff, exchange, or free pickup.
2. Once the **scheduled meeting timestamp has passed**, the **Mark as Completed** button becomes active for both parties inside the Transaction Room.
3. **First Confirmation:**
   - When the first party clicks **Mark as Completed**, status moves to **`COMPLETION_PENDING`** and a **48-hour confirmation timer** starts.
4. **Finalizing (`COMPLETED`):**
   - If the **second party confirms**, the transaction immediately transitions to **`COMPLETED`**.
   - If the second party does not confirm and does **not** raise a dispute within **48 hours**, PassItOn's background worker automatically marks the transaction **`COMPLETED`**.
5. Once **`COMPLETED`**, the Transaction Room becomes **permanently read-only** (chat input is disabled), listings are marked `UNAVAILABLE`, and the full record + immutable audit trail are preserved in **`/dashboard/transactions` → History**.

### Cancelling or Raising a Dispute
- Before a transaction is finalized, either participant can click **Cancel / Raise Dispute** inside the Transaction Room and provide a reason:
  - **Cancel (`CANCELLED`)** or **Dispute (`DISPUTED`)** permanently closes the Transaction Room and automatically releases any reserved listing(s) back to **`ACTIVE`**.

---

## 8. Notifications & Activity Alerts

Click the **Bell Icon** in the header (showing your live unread badge count) or visit **`/notifications`**:
- You receive notifications automatically for:
  - **`NEW_REQUEST`**: Someone submitted a request on your listing.
  - **`REQUEST_ACCEPTED`** / **`REQUEST_REJECTED`**: An owner responded to your outgoing request.
  - **`NEW_MESSAGE`**: New chat message in your Transaction Room.
  - **`STATUS_CHANGED`**: Meeting locked, completion confirmed, auto-completed, cancelled, or disputed.
  - **`MODERATION_ACTION`**: Report review outcome or account/listing moderation notice.
- Click any notification to mark it as read and jump straight to the related transaction, or click **Mark all as read** to clear all badges.

---

## 9. Reporting Listings or Users (Safety)

If you encounter prohibited items, suspected fraud, harassment, or a meetup no-show:
1. Open the listing detail page (`/listings/[id]`) and click **Report Listing** (requires a verified account; you cannot report your own listing or account).
2. Select a **Report Category**:
   - `Prohibited Item`
   - `Suspected Fraud`
   - `Harassment`
   - `No-Show`
3. Write an **Explanation** of **at least 20 characters** describing the issue.
4. Click **Submit Report**. Your report immediately enters the Operator Moderation Queue (`PENDING`).

---

## 10. Operator Guide — Moderation Desk

Users with the **`OPERATOR`** (or `ADMIN`) role see the **Staff Desk** link in the header pointing to **`/admin`**:

1. Open the **Moderation Desk** tab to inspect the **Incident Reports Queue** (filterable by status: `PENDING`, `UNDER_REVIEW`, `RESOLVED`, `DISMISSED`, or by category).
2. Click a report to inspect the reporter, reported user, reported listing, category, and explanation.
3. Choose a **Moderation Action**, enter a **Resolution Note** (minimum 3 characters), and submit:
   - **`DISMISS`**: Marks report as `DISMISSED` with no penalty.
   - **`REMOVE_LISTING`**: Marks report as `RESOLVED` and sets the listing to `REMOVED_BY_MOD` (immediately hiding it from public browse/search).
   - **`FLAG_USER`**: Marks report as `RESOLVED` and sets the user's status to `FLAGGED`.
   - **`SUSPEND_USER`**: Marks report as `RESOLVED` and sets the user's status to `SUSPENDED` (immediately blocking the account from logging in or using authenticated endpoints).
4. Every moderation decision is automatically recorded in the immutable **Admin Audit Log** and sends notifications to the relevant users.

> **Note:** Operators cannot flag or suspend an `ADMIN` account and cannot access Admin-only System Operations tabs.

---

## 11. Administrator Guide — Platform Operations Portal

Users with the **`ADMIN`** role have full access to all tabs inside **`/admin`**:

1. **Platform Operations Dashboard:**
   - Live platform metrics: total/verified/flagged/suspended users (by role), listing counts by status, active & completed transaction volumes, and open report counts.
   - **System Error Logs (`5xx`):** Inspect server error logs and stack traces (restricted strictly to Administrators) plus recent **Admin Audit Logs**.
2. **User Role & Status Management:**
   - Search accounts by name or email and filter by role, status, or verification state.
   - **Assign / Revoke Roles:** Promote members to `OPERATOR` or `ADMIN`, or revert them to `MEMBER` *(admins cannot demote themselves)*.
   - **Manage Account Status:** Set any account to `ACTIVE`, `FLAGGED`, or `SUSPENDED` with an optional reason *(admins cannot suspend themselves)*.
3. **Category & Taxonomy Settings:**
   - View all categories (including retired/inactive ones).
   - **Add New Category** (auto-generates a clean URL slug or accepts a custom slug).
   - **Rename or Retire (`isActive = false`)** categories safely without breaking historical listings in the database.

---

## 12. Troubleshooting & FAQ

- **I registered, why can't I post an item or send a request?**
  Check `/verify-otp` and enter the 6-digit OTP sent to your email. Click **Resend OTP** if it expired after 10 minutes.
- **Why don't I see any nearby items on `/browse`?**
  Make sure your location is calibrated in `/dashboard/profile`, increase your search radius (`1–25 km`), or toggle **Expand Radius** on `/browse`.
- **Why is the "Mark as Completed" button disabled in my Transaction Room?**
  Both parties must first **lock a meeting location & time**, and the button unlocks only after the scheduled meeting timestamp has passed.
- **Why can't I send messages in a Transaction Room anymore?**
  Once a transaction enters **`COMPLETED`**, **`CANCELLED`**, or **`DISPUTED`**, the Transaction Room is permanently locked as read-only for audit preservation.
- **Why can't I edit or delete my listing?**
  Listings in **`RESERVED`** status are locked to an active transaction (or pending barter offer). Listings in **`REMOVED_BY_MOD`** status were taken down by moderation.
- **Why am I getting "403 Forbidden" on `/admin`?**
  `/admin` is restricted to `OPERATOR` (Moderation Desk) and `ADMIN` (full portal) accounts.
