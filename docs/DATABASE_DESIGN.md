# Database Design

This MongoDB design supports the ecommerce user and admin flows with clear relationships, indexes, and validation rules.

## Users
- Collection: `users`
- Relationships: owns orders, addresses, cart, wishlist, reviews.
- Key fields: `name`, `email`, `password`, `role`, `phone`, `addresses`, `wishlist`, reset token fields, `isActive`.
- Indexes: unique `email`; wishlist references products.
- Validation: valid email, password minimum length 8, role enum `user/admin`, active status boolean.

## Products
- Collection: `products`
- Relationships: belongs to a category, appears in order items, reviews, wishlists, carts.
- Key fields: `name`, `slug`, `description`, `brand`, `category`, `price`, `compareAtPrice`, `countInStock`, `images`, `reviews`, `rating`, `numReviews`, `featured`, `isActive`.
- Indexes: unique `slug`, indexed `category`, text index on `name`, `description`, `brand`, `category`.
- Validation: required name/slug/description/category/price, non-negative price and inventory, rating 0-5.

## Categories
- Collection: `categories`
- Relationships: optional self-reference through `parent`; products can map to category by name/slug or ObjectId in future migrations.
- Key fields: `name`, `slug`, `description`, `image`, `parent`, `isActive`.
- Indexes: unique `name`, unique indexed `slug`, active status index, text search.
- Validation: required name and slug, max lengths, lowercase slug.

## Orders
- Collection: `orders`
- Relationships: belongs to `User`; embeds order item snapshots pointing to `Product`; embeds shipping address snapshot.
- Key fields: `user`, `items`, `shippingAddress`, `paymentMethod`, `paymentResult`, prices, `status`, paid/delivery timestamps.
- Indexes: user lookup, status/date reporting can be extended with compound indexes.
- Validation: required user/items/address/payment, payment enum `razorpay/cod`, status enum, non-negative totals.

## Reviews
- Collection: `reviews`
- Relationships: belongs to one `User` and one `Product`.
- Key fields: `user`, `product`, `rating`, `title`, `comment`, `isApproved`.
- Indexes: unique `{ user, product }`, product lookup, user lookup, rating/date sorting.
- Validation: rating 1-5, required comment, max text lengths.

## Wishlist
- Collection: `wishlists`
- Relationships: one wishlist per user; each item references a product.
- Key fields: `user`, `items.product`.
- Indexes: unique `user`, compound `{ user, items.product }`.
- Validation: required user and product references.

## Cart
- Collection: `carts`
- Relationships: one cart per user; each item references a product.
- Key fields: `user`, `items.product`, `items.quantity`, `items.priceSnapshot`, `couponCode`, `expiresAt`.
- Indexes: unique `user`, compound `{ user, items.product }`, TTL on `expiresAt`.
- Validation: quantity 1-99, non-negative price snapshot, required references.

## Addresses
- Collection: `addresses`
- Relationships: belongs to one user; order stores a snapshot so historical orders do not change when addresses are edited.
- Key fields: `user`, `fullName`, `phone`, `line1`, `line2`, `city`, `state`, `postalCode`, `country`, `isDefault`.
- Indexes: `{ user, isDefault }`, `{ city, state, postalCode }`.
- Validation: required recipient/contact/location fields, mobile-phone validation, max lengths.