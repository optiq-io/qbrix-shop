# qbrix-shop

A small demo shop for [qbrix](https://github.com/optiq-io/qbrix): a product page, a cart and an
order step, with generated traffic.

**It starts unwired.** There is no qbrix code in it. It is an ordinary Next.js app to add qbrix
to, and the traffic is there so that whatever you change gets visitors.

Nothing is for sale, there are no payments, and we keep orders in memory, so they're gone when you stop the server.

## Run the shop

You need Node 22 or later and pnpm.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

| Path | What it is |
| --- | --- |
| `/` | the product page, with a headline and "Add to cart" |
| `/cart` | the cart, with "Checkout" |
| `POST /api/order` | takes `{ "productId", "quantity", "decisions"? }` and confirms the order |
| `/order/[id]` | the confirmation |

Each browser gets a random `visitor_id` cookie. The browser keeps the cart.

## qbrix

Two loops decide what visitors see, keyed by the `visitor_id` cookie. The server calls `select`
when it renders a page and hands the page the decision's signed token. Results come back as
`track` events carrying that token:

| Loop | Decides | Learns from | Tracked from |
| --- | --- | --- | --- |
| `product-headline` | the product page's `h1` | `add_to_cart` | the browser, on Add to cart |
| `checkout-label` | the cart's checkout button | `order_placed` | `POST /api/order`, with the token the cart sends |

Copy `.env.example` to `.env.local` and fill in the keys. The server key is used for `select` and
orders. The `NEXT_PUBLIC_` key is readable in the page and only tracks adds to cart: an order is
credited only once the server has accepted it. Without keys, or when qbrix doesn't answer within 300 ms, each
loop shows its current text and learns nothing. The shop keeps nothing in the visitor's storage.

## Run the traffic

Install the headless browser once:

```bash
pnpm exec playwright install chromium
```

For anything longer than a quick look, run the shop as a production build:

```bash
pnpm build && pnpm start
```

Then, in another terminal:

```bash
pnpm traffic --visitors 3000 --rate 1/s
```

That takes about 50 minutes. `pnpm traffic --help` lists every flag. Ctrl-C stops early and
still prints the summary.

## What it simulates

Each visitor is a new browser context, so visitors never share cookies or local storage. A visitor
opens the product page and reads the headline. Some add to cart, then open the cart and read the
checkout button. Some of those order.

How likely each step is depends on the words the visitor saw. Every headline has its own odds of
an add to cart, and every checkout label its own odds of an order: between half and one and a half
times the base rate (`--add-rate`, `--order-rate`), derived from the text and `--seed`. The same
text always gets the same odds, and the shop knows nothing about them. Change a headline and the
traffic responds to it. The numbers are invented and say nothing about what real people prefer.

At the end the traffic prints what it saw:

- per headline: its add odds, visits, carts and orders
- per checkout label: its order odds, carts and orders

The traffic finds things by the page's `h1` and by `data-testid` (`add-to-cart`, `added`,
`checkout`). Keep those when you change the pages.

## Checks

```bash
pnpm lint
pnpm test
pnpm build
pnpm type-check
```

## License

[Apache-2.0](LICENSE)
