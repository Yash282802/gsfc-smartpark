# GSFC SmartPark

## Smart Campus Parking Management System

**Tagline:** Find. Reserve. Park. Verify.\
**Version:** 1.0\
**Platform:** Responsive web application (desktop and mobile)\
**Institution:** GSFC University, Vadodara\
**Target:** Functional hackathon prototype, with a path to production

------------------------------------------------------------------------

## 1. Product Vision

GSFC SmartPark is a centralized campus parking management platform. It
enables students and staff to view parking availability, select
individual parking slots through an interactive campus map, reserve
slots in advance, or obtain an immediately allocated slot through Quick
Parking.

The map experience should resemble the seat-selection flow on
BookMyShow: users choose a parking area, view its individual slots,
select an available slot, and confirm their booking.

### Product objectives

-   Display all campus parking locations on one interactive map.
-   Show Reserved and Quick Parking availability separately.
-   Allow advance booking of a specific parking slot.
-   Allocate an available unreserved slot for immediate parking.
-   Generate a digital QR parking pass.
-   Allow security personnel to validate passes and record entry and
    exit.
-   Provide administrators with controls for locations, slots, users,
    and activity.

## 2. User Roles

  -----------------------------------------------------------------------
  Role                                Responsibilities
  ----------------------------------- -----------------------------------
  Student                             Book parking, manage vehicles, view
                                      QR passes and history

  Staff                               Reserve parking and manage
                                      registered vehicles

  Security                            Scan QR codes, verify bookings,
                                      record entry and exit

  Administrator                       Manage parking locations, slots,
                                      capacities, users, and reports
  -----------------------------------------------------------------------

Each role must have a separate dashboard and role-based permissions.

## 3. Campus Parking Locations

The initial prototype supports five parking areas.

  Parking location         Illustrative total capacity
  ---------------------- -----------------------------
  SOT Parking                                       60
  Anviksha Parking                                  50
  Anganva Parking                                   40
  Girls Hostel Parking                              30
  SOS Parking                                       45
  **Total**                                    **225**

> These capacities are illustrative seed data for the prototype. Confirm
> actual capacities with the university before production use.

Each location has two independent parking pools:

-   **Reserved Parking:** Slots booked in advance for a selected date
    and time.
-   **Quick Parking:** Slots available for immediate, walk-in
    allocation.

The same slot must never be allocated to both pools or to overlapping
bookings.

## 4. Authentication and Onboarding

### 4.1 Authentication

Support the following account roles:

-   Student
-   Staff
-   Security
-   Administrator

Requirements:

-   Registration and login.
-   Institutional email or university ID where applicable.
-   Password authentication.
-   Role-based dashboard redirection.
-   Session persistence across page refreshes.
-   Logout and protected routes.

### 4.2 Student onboarding

1.  Register or log in.
2.  Enter name, university ID, department, and semester.
3.  Enter contact number.
4.  Optionally enter parent/guardian contact number.
5.  Register at least one vehicle.
6.  Select vehicle type: two-wheeler or four-wheeler.
7.  Enter vehicle registration number, brand/model, and colour.
8.  Submit profile for verification if required.
9.  Continue to the Student Dashboard.

### 4.3 Vehicle management

A user may register multiple vehicles.

Vehicle fields:

-   Vehicle registration number.
-   Vehicle type.
-   Brand/model.
-   Colour.
-   Verification status.

Only eligible, verified vehicles should be allowed to make real bookings
if vehicle verification is enabled by the administrator.

## 5. Student and Staff Dashboard

The dashboard should follow the supplied frontend design and act as the
primary entry point.

Display:

-   Total parking locations.
-   Available Reserved slots.
-   Available Quick Parking slots.
-   Active parking session.
-   Reserve Parking shortcut.
-   Quick Parking shortcut.
-   Campus Parking Map preview.
-   Availability by location.
-   Upcoming and recent bookings.
-   Recent parking activity.
-   Notifications.
-   QR pass access.

All counts must be derived from backend records and update after
booking, cancellation, check-in, and check-out.

## 6. Reserved Parking

Reserved Parking allows a student or staff member to book a specific
slot before arriving on campus.

### 6.1 Booking workflow

1.  Open **Reserve Parking**.
2.  Select a parking location.
3.  Select a date.
4.  Select arrival and departure time.
5.  Select a registered vehicle.
6.  Open the interactive parking map for that location.
7.  Select an available Reserved slot.
8.  Review booking details.
9.  Confirm the reservation.
10. Generate a unique booking reference and QR pass.

### 6.2 Booking rules

-   Only Reserved slots can be selected in this workflow.
-   Occupied, blocked, or already-reserved slots cannot be selected.
-   A slot cannot have overlapping confirmed bookings.
-   Availability must be rechecked at confirmation time.
-   Use a database transaction or equivalent atomic operation to prevent
    race conditions.
-   Users may cancel eligible future reservations.
-   A cancelled reservation releases the slot.
-   Booking status must be updated consistently.

Suggested statuses:

-   `PENDING`
-   `CONFIRMED`
-   `CANCELLED`
-   `EXPIRED`
-   `CHECKED_IN`
-   `COMPLETED`

## 7. Quick Parking

Quick Parking is for users who arrive without an advance reservation.

### 7.1 Allocation workflow

1.  Open **Quick Parking**.
2.  View parking locations and their Quick Parking availability.
3.  Select a location.
4.  Select a registered vehicle.
5.  Request an available Quick Parking slot.
6.  Backend allocates an eligible slot atomically.
7.  Display the allocated location and slot.
8.  Generate a QR parking pass.
9.  Present the QR code at the entry gate.

### 7.2 Quick Parking rules

-   Never allocate a Reserved slot through Quick Parking.
-   Allocate only a currently available Quick Parking slot.
-   If a location is full, suggest other locations with availability.
-   The prototype may use a 15-minute entry validity window,
    configurable by the administrator.
-   An expired, unused allocation must release its slot.
-   The backend must prevent two users from receiving the same slot.

## 8. Interactive Campus Parking Map

**This is a core differentiating feature.** The map must be interactive,
not just a static image with location markers.

### 8.1 Level 1: Campus map

Display a campus layout with clickable parking zones:

-   SOT Parking
-   Anviksha Parking
-   Anganva Parking
-   Girls Hostel Parking
-   SOS Parking

Each location marker or zone card should display:

-   Location name.
-   Total capacity.
-   Available Reserved slots.
-   Available Quick Parking slots.
-   Current availability status.

Clicking a zone opens its individual parking layout.

### 8.2 Level 2: Individual slot selection

The interaction should resemble BookMyShow's theatre seat-selection
interface.

Display individual parking spaces as selectable tiles. Each tile must
have a unique slot ID.

Example IDs:

-   Reserved: `R-01`, `R-02`, `R-03`
-   Quick Parking: `U-01`, `U-02`, `U-03`

Suggested visual legend:

  Colour   Meaning
  -------- --------------------------
  Green    Available
  Blue     Selected by current user
  Red      Occupied
  Grey     Blocked / unavailable
  Amber    Reserved by another user

The interface must also include text labels or icons so availability is
not communicated by colour alone.

### 8.3 Map interactions

-   Click an available slot to select it.
-   Click it again to deselect it.
-   Prevent selection of occupied, blocked, or unavailable slots.
-   Display slot number and parking category.
-   Display the selected vehicle and booking details.
-   Show a confirmation panel before final booking.
-   Refresh availability after successful allocation.
-   Keep map availability and dashboard counts synchronized.
-   Support mobile screens and touch interactions.

### 8.4 Level 3: Booking confirmation

Show:

-   Parking location.
-   Slot number.
-   Parking category.
-   Date and time for Reserved Parking.
-   Selected vehicle and registration number.
-   Booking reference.
-   Confirm Booking action.

### 8.5 Map implementation notes

Use a configurable campus map with zone coordinates and a separate
slot-layout configuration for each parking area.

The supplied design may use illustrative map geometry. Actual university
site-plan geometry and exact slot positions must be configured using
verified campus information.

The map should support:

-   Zoom and pan where useful.
-   Clickable location zones.
-   Individual slot selection.
-   Slot status updates.
-   A clear legend.
-   Responsive layout.

## 9. Digital QR Parking Pass

Every successful reservation or Quick Parking allocation generates a
unique QR pass.

The QR code should contain an opaque, unguessable token or a secure
reference---not trusted, user-editable booking details.

The backend should use that token to retrieve and validate:

-   Booking ID.
-   User identity.
-   Vehicle registration.
-   Parking location.
-   Slot number.
-   Parking category.
-   Validity window.
-   Current booking/session status.

A QR code must be validated against the backend. A QR image displayed on
a screen is not proof of a valid booking by itself.

## 10. Security Dashboard

Security personnel need a dedicated dashboard.

Features:

-   QR code scanner using a supported device camera.
-   Backend verification of QR token.
-   Booking and vehicle details.
-   Assigned parking location and slot.
-   Entry eligibility check.
-   Mark vehicle as checked in.
-   Mark vehicle as checked out.
-   Reject expired, cancelled, already-used, or invalid passes.
-   View current occupancy.
-   View recent entry and exit logs.

Check-in and check-out actions must be recorded with the security user's
identity and timestamp.

## 11. Notifications

### 11.1 Student notifications

-   Booking confirmation.
-   Booking cancellation.
-   QR pass generated.
-   Entry successfully verified.
-   Exit successfully verified.
-   Booking expiry reminder.
-   Selected parking location full.

### 11.2 Parent/guardian notifications

Where the student has provided a guardian contact and enabled this
feature:

-   Student successfully entered campus parking.
-   Student successfully exited campus parking.

### 11.3 Prototype delivery

Implement in-app notifications first. SMS and WhatsApp delivery can be
simulated in the prototype. Real delivery requires provider integration,
credentials, user consent, and applicable messaging compliance.

## 12. My Bookings and Parking History

### My Bookings

Separate bookings into:

-   Upcoming.
-   Active.
-   Cancelled.
-   Completed.
-   Expired.

### Parking History

Display:

-   Date.
-   Location.
-   Vehicle.
-   Slot number.
-   Entry time.
-   Exit time.
-   Booking category.
-   Status.

Users should only be able to view their own booking and parking history.

## 13. Administrator Dashboard

Administrators need control over the parking system.

### 13.1 Parking management

-   Add, edit, and deactivate parking locations.
-   Configure Reserved and Quick Parking capacities.
-   Add and edit individual slots.
-   Set slot category.
-   Block or unblock slots.
-   Configure operating hours.
-   View location-wise availability.

### 13.2 User and vehicle management

-   View students and staff.
-   Verify user profiles where required.
-   Approve or reject vehicles.
-   Suspend accounts.
-   View user booking history for operational purposes, subject to
    permissions.

### 13.3 Monitoring and reports

-   Current parking occupancy.
-   Total reservations.
-   Quick Parking allocations.
-   Entry and exit logs.
-   Cancelled and expired bookings.
-   Location-wise usage reports.

Administrative changes must be reflected in user-facing availability.

## 14. Application Pages and Navigation

### Student / Staff

  Page                 Main functionality
  -------------------- -----------------------------------
  Login / Register     Authentication
  Onboarding           Profile and vehicle setup
  Dashboard            Parking overview
  Reserve Parking      Advance booking
  Quick Parking        Immediate allocation
  Campus Parking Map   Location and slot selection
  My Vehicles          Register and manage vehicles
  My Bookings          Manage reservations
  Parking History      Previous parking sessions
  Notifications        Alerts and updates
  Profile              Personal and guardian information
  QR Pass              View active parking pass

### Security

  Page                 Main functionality
  -------------------- --------------------------------
  Security Login       Authentication
  Security Dashboard   Current activity and occupancy
  QR Scanner           Scan and validate passes
  Entry / Exit Logs    View recorded movements

### Administrator

  Page                Main functionality
  ------------------- ------------------------------
  Admin Login         Authentication
  Admin Dashboard     System overview
  Parking Locations   Manage zones
  Parking Slots       Manage individual slots
  Users               Manage accounts
  Vehicles            Verify vehicles
  Bookings            View and manage reservations
  Activity Logs       Audit entry and exit
  Reports             Usage and occupancy

## 15. Functional Requirements

The application must satisfy these requirements:

1.  Authentication persists across page refreshes.
2.  Users can only access pages allowed by their role.
3.  Parking availability is calculated from database records.
4.  Every parking slot has a unique identifier.
5.  A confirmed booking updates availability.
6.  Concurrent requests cannot allocate the same slot.
7.  Cancellation releases eligible slots.
8.  QR verification checks the current backend booking/session state.
9.  Entry and exit update parking occupancy.
10. All dashboards use the same backend data.
11. Map selection and parking availability cards remain synchronized.
12. Admin changes are reflected in availability.
13. All critical actions show loading, success, and error states.
14. Invalid input is rejected with clear validation messages.
15. Important security actions are auditable.

## 16. Non-Functional Requirements

-   Responsive desktop and mobile interface.
-   Secure authentication and authorization.
-   Persistent database-backed storage.
-   Server-side validation for critical operations.
-   Atomic booking and allocation operations.
-   Clear loading, empty, success, and error states.
-   Prevention of duplicate bookings.
-   Fast map interactions.
-   Audit trail for security-sensitive actions.
-   Accessible contrast and non-colour status indicators.
-   Secure handling of personal and vehicle information.

## 17. Suggested Technical Architecture

  Layer            Suggested technology
  ---------------- ---------------------------------------------
  Frontend         Next.js App Router
  Styling          Vanilla CSS / CSS Modules
  Backend          Next.js API routes or Node.js
  Database         PostgreSQL
  ORM              Prisma
  Authentication   Auth.js or secure JWT-based sessions
  QR generation    QR code library
  QR scanning      Browser camera QR scanner
  Notifications    In-app; simulated SMS/WhatsApp in prototype
  Hosting          Vercel and a PostgreSQL hosting provider

Use server-side authorization checks. Do not rely only on hiding buttons
or routes in the frontend.

## 18. Database Structure

Suggested core entities:

  -----------------------------------------------------------------------
  Table                               Important fields
  ----------------------------------- -----------------------------------
  `Users`                             id, name, email, university_id,
                                      role

  `Vehicles`                          id, user_id, registration_number,
                                      type, status

  `ParkingLocations`                  id, name, total_capacity,
                                      map_coordinates

  `ParkingSlots`                      id, location_id, slot_number,
                                      pool_type, status

  `Bookings`                          id, user_id, vehicle_id, slot_id,
                                      date, start_time, end_time, status

  `ParkingSessions`                   id, booking_id, entry_time,
                                      exit_time, status

  `QRPasses`                          id, booking_id, token_hash, expiry,
                                      status

  `Notifications`                     id, user_id, type, message,
                                      read_status

  `SecurityLogs`                      id, security_user_id, booking_id,
                                      action, timestamp
  -----------------------------------------------------------------------

### Data integrity requirements

-   Use foreign keys between related records.
-   Enforce unique slot identifiers within the relevant location.
-   Use database transactions for booking and Quick Parking allocation.
-   Prevent overlapping confirmed reservations for the same slot.
-   Store QR tokens securely; avoid exposing sensitive data in QR
    payloads.
-   Record timestamps consistently.
-   Define clear status transitions for bookings and parking sessions.

## 19. Main User Flows

### Student / Staff flow

`Login → Onboarding (if needed) → Dashboard → Reserve Parking or Quick Parking → Select Location → View Slot Map → Select Slot / Allocate Slot → Confirm → QR Pass → Entry → Exit`

### Security flow

`Security Login → Security Dashboard → Scan QR → Validate Booking → Verify Vehicle → Check In → Check Out`

### Administrator flow

`Admin Login → Admin Dashboard → Manage Locations → Manage Slots → Manage Users → Monitor Activity → Reports`

## 20. Prototype Acceptance Criteria

The prototype is functionally demonstrable when:

1.  A student can register, log in, and add a vehicle.
2.  A student can view all five parking locations.
3.  A student can open the campus map and select a parking location.
4.  The user can select an individual available slot through a
    BookMyShow-style interface.
5.  The user can complete a Reserved Parking booking.
6.  The user can obtain a Quick Parking allocation.
7.  The system prevents duplicate slot allocation.
8.  A QR pass is generated and can be scanned.
9.  Security can verify entry and exit.
10. Parking availability updates across dashboards and the map.
11. An administrator can change capacities and block slots.
12. Relevant in-app notifications are generated.

## 21. Recommended 24-Hour Hackathon Scope

Do not attempt to implement every production feature in 24 hours. Build
a complete, working demonstration of the core journey.

  Priority   Feature
  ---------- ----------------------------------------------
  P0         Login and role-based dashboards
  P0         Student onboarding and vehicle registration
  P0         Five parking locations
  P0         Interactive campus map
  P0         BookMyShow-style individual slot selection
  P0         Reserved Parking workflow
  P0         Quick Parking workflow
  P0         QR generation and scanning
  P0         Security entry/exit verification
  P1         Admin slot management
  P1         In-app notifications
  P1         Booking and parking history
  P2         Real SMS/WhatsApp integration
  P2         Advanced analytics and reporting
  P2         Production-grade integrations and deployment

### Suggested 24-hour schedule

  Time           Work
  -------------- -------------------------------------------
  0--3 hours     Database, authentication, and roles
  3--6 hours     Student onboarding and vehicle management
  6--10 hours    Parking locations and interactive map
  10--14 hours   Reserved and Quick Parking workflows
  14--17 hours   QR generation and security dashboard
  17--20 hours   Admin dashboard and notifications
  20--22 hours   Integration and testing
  22--24 hours   Bug fixes and presentation preparation

## 22. Prototype Assumptions and Production Gaps

-   The supplied design's availability figures are illustrative until
    connected to verified live data.
-   Initial parking capacities are configurable seed data.
-   Actual parking geometry and slot positions require a verified
    university site plan.
-   Payment integration is not included because it is not an established
    requirement.
-   SMS/WhatsApp notifications are simulated in the prototype.
-   Production deployment requires institutional authentication, real
    notification providers, operational security controls, privacy
    review, and validation with university staff.
-   A production rollout should include backups, monitoring, rate
    limiting, audit retention, and a tested recovery process.

## 23. Final Product Direction

Preserve the supplied frontend design, but make the interactive campus
map the central booking experience.

A user should be able to:

1.  Open the campus map.
2.  Choose a parking location.
3.  View individual parking slots.
4.  Select an available slot.
5.  Confirm a reservation or receive a Quick Parking allocation.
6.  Receive a QR pass.
7.  Have the pass validated by security at entry and exit.

The BookMyShow-style slot selection is the key differentiator.
Prioritize making that journey reliable and fully connected to backend
data before adding advanced features.
