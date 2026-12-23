# Building Secure Laravel + React Applications: My Approach to Authentication, RBAC & Input Validation

**Category:** Backend Engineering · Application Security  
**Tech Stack:** Laravel · PHP · React · Laravel Sanctum · REST APIs  
**Projects:** FashionX · EduVerse

## Introduction

When building a full-stack application, implementing features is only one part of the engineering process. The backend must also ensure that users are authenticated, sensitive operations are restricted, and incoming data follows expected rules.

While developing **FashionX**, an e-commerce application, and **EduVerse**, a Learning Management System (LMS), I worked on implementing security mechanisms that protect API endpoints and control access to application functionality.

My approach focused on three important areas:

- Token-based authentication using Laravel Sanctum.
- Role-Based Access Control (RBAC) through custom middleware.
- Server-side input validation for critical application workflows.

Rather than relying on frontend restrictions, I designed the backend to enforce these security checks independently.

This article explains what I implemented, why I chose these approaches, and how I would further strengthen the architecture for production-scale applications.

---

## 1. Establishing a Secure Backend Boundary

In a Laravel + React architecture, the frontend and backend have different responsibilities.

**React frontend**
- Handles user interactions and UI rendering.
- Sends authentication credentials with API requests.
- Provides a user-friendly interface based on available permissions.

**Laravel backend**
- Authenticates incoming requests.
- Checks user roles before allowing access to protected endpoints.
- Validates incoming data.
- Executes authorized business operations.

One architectural decision guided my implementation:

**The frontend can control what users see, but the backend must control what users can actually do.**

For example, hiding an administrative button in React does not prevent an ordinary user from manually sending a request to an administrative API endpoint.

That is why authentication and role checks must happen on the server.

---

## 2. Implementing Token-Based Authentication with Laravel Sanctum

### The challenge

Both FashionX and EduVerse use a separate React frontend communicating with a Laravel backend through REST APIs.

I needed an authentication mechanism that could identify users across API requests without depending on traditional server-rendered page navigation.

### My implementation

I used **Laravel Sanctum personal access tokens** for API authentication.

The authentication flow works as follows:

1. A user submits login credentials through the React frontend.
2. Laravel validates the credentials.
3. The backend generates a Sanctum API token.
4. The frontend stores the returned token in localStorage.
5. Subsequent API requests include the token in the `Authorization` header.
6. Laravel Sanctum authenticates the request before allowing protected endpoints to execute.

Example React API request:

```javascript
const response = await axios.get('/api/user', {
    headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
    },
});
```

On the Laravel side, protected routes use authentication middleware:

```php
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);
});
```

### Why I chose this approach

I used Sanctum because it provides a lightweight solution for Laravel API token authentication.

It allowed me to:

- Keep the React frontend and Laravel backend separated.
- Authenticate API requests using bearer tokens.
- Protect endpoints without implementing a custom token system.
- Reuse the backend API architecture for different frontend clients.

**Engineering consideration:** This implementation uses bearer tokens stored in localStorage. It is important to recognize that JavaScript-accessible storage can expose tokens if an XSS vulnerability occurs. For a production SPA, I would evaluate Sanctum's cookie-based authentication approach or another suitable token-storage architecture based on deployment requirements.

---

## 3. Implementing Role-Based Access Control (RBAC)

Authentication answers one question:

**Who is making the request?**

But an application also needs to answer:

**What is this user allowed to access?**

This became particularly important in EduVerse and FashionX because different users have different responsibilities.

### My implementation: Custom Role Middleware

I implemented custom role middleware to restrict access to protected routes based on user roles.

For example:

- `admin` — administrative operations.
- `instructor` — instructor-specific LMS operations.
- Other application roles — access according to their assigned responsibilities.

Example middleware:

```php
public function handle($request, Closure $next, ...$roles)
{
    $user = $request->user();

    if (!$user || !in_array($user->role, $roles, true)) {
        return response()->json([
            'message' => 'Unauthorized access.',
        ], 403);
    }

    return $next($request);
}
```

Then I can protect routes using role-specific middleware:

```php
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::post('/admin/products', [ProductController::class, 'store']);
});

Route::middleware(['auth:sanctum', 'role:instructor'])->group(function () {
    Route::post('/instructor/courses', [CourseController::class, 'store']);
});
```

### Why this mattered

Without backend role checks, a user could attempt to access restricted functionality by manually calling an API endpoint.

Custom middleware provides a centralized way to enforce role restrictions before requests reach the relevant controllers.

I chose this approach because it was straightforward to understand, reuse, and maintain for the role-based requirements of these projects.

**An important distinction:** Role middleware verifies whether a user has an allowed role. It does not automatically verify whether that user owns a particular resource. Resource-level authorization requires additional checks.

---

## 4. Server-Side Input Validation and Data Integrity

Authentication and authorization do not guarantee that incoming data is valid.

A user can be authenticated and still submit malformed, incomplete, or unexpected data.

I implemented controller-level validation for important workflows across both projects.

### FashionX: E-commerce workflows

Some important validation areas included:

- User registration.
- Checkout and billing information.
- Product-related inputs.
- Customer review submissions.

Example:

```php
$request->validate([
    'name' => ['required', 'string', 'max:100'],
    'email' => ['required', 'email'],
    'comment' => ['required', 'string', 'max:1000'],
]);
```

### EduVerse: LMS workflows

Validation is particularly important when handling user information and learning-related data.

For example:

- Registration details.
- Course-related inputs.
- Learning resource information.
- User-submitted content.

### Why I enforced validation on the backend

Frontend validation improves usability, but it cannot be trusted as a security boundary.

API requests can be sent directly without interacting with React.

Laravel validation helps ensure that incoming data follows defined rules before business logic processes it.

This also improves data consistency and reduces unexpected application behavior.

---

## 5. Understanding XSS and CSRF in My Architecture

While reviewing application security, I considered two common web vulnerabilities: Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF).

Understanding the application's authentication architecture is important because these vulnerabilities require different mitigation strategies.

### Cross-Site Scripting (XSS)

XSS occurs when untrusted content is executed as JavaScript in another user's browser.

In applications such as FashionX and EduVerse, user-generated content may include product reviews, profile information, and learning-related submissions.

For future hardening, I would focus on:

- Context-appropriate output encoding.
- Avoiding unsafe HTML rendering.
- Using React's default JSX escaping.
- Sanitizing HTML only when rich HTML content is intentionally supported.
- Deploying a suitable Content Security Policy as an additional security layer.

Laravel Blade also provides automatic output escaping through:

```php
{{ $user->name }}
```

Raw Blade output should not be used with untrusted content without appropriate sanitization.

**My architectural consideration:** Because my current API authentication uses bearer tokens stored in localStorage, XSS protection is especially important. A successful XSS attack could potentially access JavaScript-readable tokens.

### Cross-Site Request Forgery (CSRF)

CSRF occurs when an attacker tricks a user's browser into sending an unwanted authenticated request.

My current implementation uses Sanctum personal access tokens sent through the `Authorization: Bearer` header rather than relying on automatically attached session cookies.

This changes the CSRF threat model: a browser does not automatically attach a bearer token from localStorage to a cross-origin request.

Therefore, I would not claim that I implemented Laravel's CSRF cookie flow in these projects.

If I migrate to cookie-based SPA authentication, I would configure Sanctum's CSRF protection, appropriate cookie attributes, and origin settings.

**The important engineering lesson:** Security controls must match the authentication architecture. Applying cookie-based CSRF assumptions to a bearer-token API without understanding the difference can lead to incorrect security decisions.

---

## 6. Project-Specific Security Considerations

The two applications have different business requirements, so their security priorities are not identical.

### FashionX — E-commerce Application

<text-placeholder></text-placeholder>

FashionX involves customer interactions and commerce-related workflows.

My security approach focuses on:

- Authenticating users before accessing protected API endpoints.
- Restricting administrative functionality through role middleware.
- Validating registration, checkout, billing, and review inputs.
- Keeping sensitive business operations under backend control.

Additional production considerations include verifying payment status through trusted server-side payment verification, preventing customers from accessing other customers' orders, and ensuring prices are calculated or verified by the backend rather than trusted from the frontend.

### EduVerse — Learning Management System

EduVerse requires access control across different user responsibilities.

My security approach focuses on:

- Protecting authenticated API endpoints with Sanctum.
- Restricting instructor and administrative routes using role middleware.
- Validating user and course-related inputs.
- Separating application functionality according to user roles.

A further improvement would be resource-level authorization, such as ensuring that an instructor can modify only courses they own and that students can access only their permitted learning resources.

---

## 7. What I Would Improve Next

The current implementations provide a foundation for authentication, role-based route protection, and server-side validation. However, I see opportunities to strengthen the architecture further.

**1. Fine-Grained Authorization with Laravel Policies**

Custom role middleware is useful for role-level access control. I would introduce Laravel Policies and Gates for resource ownership and more granular permissions.

For example, an instructor should not automatically be allowed to update every course just because they have the instructor role.

**2. Stronger XSS Protection**

I would review every place where user-generated content is rendered, avoid unsafe HTML insertion, and introduce appropriate sanitization wherever rich HTML is required.

**3. Improved Token Security**

I would evaluate moving from localStorage-based token storage to a suitable HttpOnly cookie-based authentication architecture for browser-based clients, taking CSRF protection and deployment configuration into account.

**4. Rate Limiting**

I would introduce or review rate limits for sensitive endpoints such as login, registration, password reset, and other abuse-prone operations.

**5. Automated Security Testing**

I would add tests for:
- Unauthenticated access to protected endpoints.
- Unauthorized role access.
- Invalid request payloads.
- Cross-user resource access.
- Sensitive business operations.

These tests would help ensure that security rules continue working as the application evolves.

---

## Conclusion

Working on FashionX and EduVerse helped me understand that backend security is not simply about adding authentication to an application.

It requires thinking about who can access an endpoint, what data they can submit, and whether the backend independently enforces the application's rules.

In both projects, I implemented Laravel Sanctum token-based authentication, custom role middleware, and server-side validation for important workflows.

I also identified areas where the architecture can be strengthened, particularly resource-level authorization, XSS hardening, and token-storage security.

**My key engineering takeaway:** A well-designed backend should never assume that a request is safe simply because it comes from the application's own frontend. Every sensitive request must be authenticated, authorized, and validated at the server level.

---

## References

- [Laravel Authentication](https://laravel.com/docs/authentication)
- [Laravel Sanctum](https://laravel.com/docs/sanctum)
- [Laravel Middleware](https://laravel.com/docs/middleware)
- [Laravel Validation](https://laravel.com/docs/validation)
- [Laravel Authorization](https://laravel.com/docs/authorization)
- [OWASP Cross-Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Request_Forgery_Prevention_Cheat_Sheet.html)