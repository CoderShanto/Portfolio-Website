# Designing a Secure Appointment Booking Backend: Authentication, Access Control & Double-Booking Prevention with MERN

**Category:** Backend Engineering · System Design · Application Security  
**Project:** Prescripto  
**Stack:** MongoDB, Express.js, React, Node.js

An appointment booking system may look like a straightforward CRUD application at first. Patients browse doctors, select available time slots, and book appointments.

But building the backend introduces several engineering challenges.

What happens when two patients try to book the same slot? How do we prevent patients from accessing another patient's appointment? How should different user roles interact with protected APIs? And how can the backend maintain consistent booking data when multiple requests arrive?

While working on Prescripto, a MERN-based healthcare appointment platform, I explored these challenges through backend architecture, authentication, role-based access control, and appointment availability management.

This article discusses the engineering decisions behind the system, the limitations of the current implementation, and the improvements I would consider before deploying it in a production environment.

---

## 1. Understanding the Problem

Prescripto supports three primary user roles:

- **Patients:** Browse doctors and book appointments.
- **Doctors:** Manage their profiles and availability.
- **Admins:** Manage and monitor platform operations.

The backend needs to support these workflows while maintaining appropriate access boundaries and consistent appointment data.

Three important requirements shaped the backend design:

1. Users should only access functionality permitted by their roles.
2. Appointment booking should validate the requested time slot.
3. The system should prevent conflicting bookings and protect appointment data.

These requirements go beyond simply creating API endpoints. They involve authorization, business logic, and data consistency.

## 2. Backend Architecture

I structured the application around a layered monolithic architecture using the MERN stack.

The React frontend communicates with the Express.js backend through REST APIs. The backend handles authentication, authorization, business logic, and database operations through MongoDB.

The general request flow is:

```text
React Frontend
      |
      | HTTP Request
      v
Express.js API
      |
      v
Authentication Middleware
      |
      v
Role / Permission Checks
      |
      v
Business Logic
      |
      v
MongoDB
      |
      v
JSON Response
```

This separation keeps frontend responsibilities distinct from backend security and business rules.

For example, the frontend may display available appointment slots, but the backend remains responsible for validating whether a requested slot can actually be booked.

## 3. Authentication and Role-Based Access Control

A healthcare platform contains user-specific information and operations that should not be publicly accessible.

For authentication, Prescripto uses JSON Web Tokens (JWT) to identify authenticated users across API requests.

The general authentication flow is:

1. A user authenticates through the application.
2. The backend issues a JWT.
3. The client includes the token in subsequent protected API requests.
4. Authentication middleware verifies the token and identifies the requesting user.
5. The request proceeds to the appropriate authorization and business-logic checks.

However, authentication alone does not determine what a user can do.

### Authentication vs Authorization

- **Authentication** answers: Who is making this request?
- **Authorization** answers: Is this user allowed to perform this operation?

Prescripto has three roles: Patient, Doctor, and Admin. These roles have different responsibilities, so protected backend operations need role-specific access restrictions.

A simplified role authorization pattern looks like this:

```javascript
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        next();
    };
};
```

This is an illustrative middleware pattern, not a claim that the project's source uses this exact implementation.

The important design principle is that authorization must happen on the backend. Hiding an admin button in React does not prevent someone from directly sending a request to an admin endpoint.

## 4. Protecting Resources Beyond Role Checks

One important distinction in backend security is the difference between role-level authorization and resource-level authorization.

Consider this scenario:

Patient A sends a request to access an appointment belonging to Patient B.

Both users have the same role: `patient`.

A role check alone cannot distinguish whether Patient A owns the requested appointment.

The backend should also verify resource ownership before allowing access.

An illustrative ownership check could look like this:

```javascript
const appointment = await Appointment.findOne({
    _id: appointmentId,
    patientId: req.user.id,
});

if (!appointment) {
    return res.status(404).json({
        success: false,
        message: "Appointment not found",
    });
}
```

This demonstrates object-level authorization: access depends not only on the user's role but also on their relationship with the requested resource.

For a production implementation, I would apply this principle consistently to appointment retrieval, modification, and cancellation operations, while defining separate permissions for doctors and administrators.

## 5. Designing the Appointment Booking Workflow

The central business workflow in Prescripto is appointment scheduling.

A doctor has an availability schedule, and patients select a suitable time slot to request an appointment.

The backend needs to validate the booking request rather than trusting the availability information displayed by the frontend.

The general workflow is:

1. A patient selects a doctor.
2. The frontend retrieves available appointment information.
3. The patient selects a date and time slot.
4. The backend validates the requested slot against the doctor's availability.
5. The backend checks whether an existing appointment conflicts with the request.
6. If the slot is available, the appointment is created.

A simplified conceptual representation:

```javascript
const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: "cancelled" },
});

if (existingAppointment) {
    return res.status(409).json({
        success: false,
        message: "This time slot is already booked.",
    });
}

const appointment = await Appointment.create({
    doctorId,
    patientId: req.user.id,
    date,
    timeSlot,
});
```

This example illustrates the availability-checking approach. It is not presented as a verbatim copy of the project's source code.

The important decision is that the backend performs the availability check before creating the appointment.

## 6. The Double-Booking Problem: A Race Condition

One of the most interesting challenges in appointment scheduling is handling simultaneous booking requests.

Imagine a doctor has one available slot.

Two patients request that same slot at nearly the same time.

A simple read-before-write approach can produce this sequence:

```text
Patient A                 Patient B
    |                         |
    | Check availability      |
    |------------------------>|
    |                         |
    | Slot available          |
    |                         |
    |                         | Check availability
    |                         |-------------------->
    |                         | Slot available
    |                         |
    | Create appointment      |
    |                         |
    |                         | Create appointment
    |                         |
    v                         v
  Booking A                Booking B
```

Both requests may find the slot available before either request creates its appointment.

This is a race condition.

The application-level availability check helps detect existing bookings, but it does not guarantee that two simultaneous requests cannot create conflicting records.

This distinction is important: a successful availability check is not the same as concurrency-safe booking.

### How I Would Strengthen It

For a production-ready system, I would consider database-enforced constraints and atomic operations.

For example, a MongoDB unique compound index can enforce uniqueness across a doctor's date and time slot:

```javascript
appointmentSchema.index(
    {
        doctorId: 1,
        date: 1,
        timeSlot: 1,
    },
    {
        unique: true,
    }
);
```

However, appointment cancellation and rebooking require additional consideration. A simple unique index would also prevent a cancelled appointment's slot from being reused.

One possible approach is to model active bookings separately or use an appropriate partial unique index for active appointment records.

The application should also handle duplicate-key errors and return a meaningful conflict response.

Where booking operations update multiple related documents, transactions or other atomic design strategies may be necessary.

These are proposed improvements, not features I claim are already implemented in Prescripto.

## 7. API Validation and Backend Security

The frontend is not a security boundary.

Even if React validates a form before submission, a user can send requests directly to the backend with modified or unexpected data.

For this reason, backend validation is essential.

For an appointment booking endpoint, validation should cover:

- Valid doctor and patient identifiers.
- Valid date and time formats.
- Whether the requested doctor and slot exist.
- Whether the authenticated user can perform the operation.
- Whether the slot is still available.
- Whether unexpected fields are being submitted.

There are also broader API security considerations.

| Security area | Why it matters |
|---|---|
| NoSQL injection protection | Prevent malicious query input from manipulating database operations |
| Rate limiting | Reduce abuse of login and sensitive endpoints |
| CORS configuration | Restrict which browser origins can access the API |
| Secure error handling | Avoid exposing internal implementation details |
| HTTPS | Protect data in transit |
| Security logging | Help investigate suspicious activity |

These are production-hardening considerations. They should not be confused with features already verified in the current project.

## 8. JWT Security Considerations

JWT is useful for stateless authentication, but token-based authentication still requires careful security decisions.

Important considerations include:

- Keeping signing secrets outside source control.
- Verifying token signatures and expiration.
- Avoiding sensitive information in token payloads.
- Defining an appropriate token lifetime.
- Considering refresh and revocation strategies.
- Protecting tokens from theft through XSS and insecure storage.

Token storage also matters. For example, storing tokens in browser localStorage exposes them to JavaScript running in the page, which makes XSS prevention particularly important.

A production deployment should evaluate the trade-offs between bearer-token storage and an appropriately configured HttpOnly cookie-based authentication flow, including its CSRF protections.

The correct approach depends on the application's architecture and deployment requirements.

## 9. Engineering Trade-offs and Current Limitations

Building a functional application and building a production-ready backend are different engineering goals.

The current Prescripto implementation demonstrates the main appointment workflow, JWT-based authentication, role-based functionality, and application-level availability validation.

However, several areas deserve further hardening:

| Area | Current approach | Further improvement |
|---|---|---|
| Authentication | JWT-based | Review token lifecycle and revocation |
| Authorization | Role-based middleware | Consistent resource ownership checks |
| Booking validation | Application-level availability checks | Database-level concurrency protection |
| API validation | Backend request validation where implemented | Stricter centralized schemas |
| API protection | Existing authentication and role restrictions | Rate limiting, security logging and broader security testing |

I consider identifying these limitations part of the engineering process. A system should not be described as concurrency-safe or fully secure simply because its normal workflow works.

## 10. What I Would Improve Next

If I were preparing Prescripto for a production environment, my next priorities would be:

1. Strengthen resource-level authorization across appointment operations.
2. Enforce booking uniqueness at the database level.
3. Handle concurrent booking conflicts with atomic database operations.
4. Introduce stricter request validation and rate limiting.
5. Review JWT storage, expiration, refresh, and revocation.
6. Add automated tests for unauthorized access, invalid requests, and simultaneous booking attempts.
7. Introduce security logging and monitoring for sensitive operations.

These improvements would make the application more reliable under real-world usage and help protect its users and data.

---

## Conclusion

Working on Prescripto helped me look beyond the usual CRUD implementation of a full-stack application.

An appointment booking backend needs to solve several interconnected problems: identifying users, enforcing permissions, protecting individual resources, validating business operations, and maintaining consistent data under concurrent requests.

The most important lesson is that backend engineering is not only about making an API work. It is about ensuring that the API behaves correctly, restricts unauthorized operations, and preserves data integrity even when requests do not arrive in the expected order.

That is the engineering perspective I want to carry into building more reliable backend systems.