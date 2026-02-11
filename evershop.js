const EVERSHOP_BASE = 'https://evershop-card-store-bwrqp.kinsta.app';

const query = `
  query Products($page: Int!) {
    products(page: $page) {
      items {
        productId
        name
        sku
        price
      }
      total
    }
  }
`;

async function go1() {
  const res = await fetch(`${EVERSHOP_BASE}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { page: 1 } })
  });

  const json = await res.json();
  console.log(json.data);
}

async function go() {
  const res = await fetch(`${EVERSHOP_BASE}/api/user/tokens`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { page: 1 } })
  });

  const json = await res.json();
  console.log(json.data);
}

go();
