# Demystifying the Laravel Service Container

## The Problem

As a Laravel application grows, controllers and services start depending on many other classes —
repositories, API clients, queue dispatchers. Manually wiring these with `new` everywhere makes
code brittle and hard to test.

## My Approach

Laravel's **service container** resolves dependencies automatically through type-hinting.
Instead of constructing objects by hand, you ask for them in the constructor and the container
builds the graph for you.

## Implementation

Register a binding once, resolve it anywhere:

```php
// AppServiceProvider::register()
$this->app->bind(
    \App\Contracts\PaymentGateway::class,
    \App\Services\StripeGateway::class
);

// Anywhere — controller, job, command
public function __construct(PaymentGateway $gateway) {
    $this->gateway = $gateway; // auto-resolved
}