# BUG-TAM-002: Storefront kept mock products after API load

ID: BUG-TAM-002
Status: fixed
Severity: medium
Area: frontend/src/main.jsx
Reported: 2026-12-27
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
The product API returned 24 active products, but the storefront continued to show its 8 mock products after loading.

## Tái hiện
Start Laravel and Vite, seed the local database, then open the storefront. The API returns 24 rows while the page remains at 8.

## Nguyên nhân
The `useMemo` dependency list in `Storefront` omitted its `products` prop, so the filtered list remained memoized from the initial mock data.

## Cách sửa / Lý do không sửa
Include `products` in the memo dependency list so the filtered storefront recalculates when API data arrives.

## Kiểm chứng
PASS: Browser reload against local API displayed 24 product cards, including first `Bình nước Smash` and last `Aero 88`.
