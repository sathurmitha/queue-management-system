fetch('http://localhost:3000/api/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: 'query { getDepartments { id name } }' })
}).then(r => r.json()).then(data => {
  const target = data.data.getDepartments[0].id;
  console.log('Testing delete on:', target);
  return fetch('http://localhost:3000/api/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'mutation { deleteDepartment(id: \"' + target + '\") }' })
  });
}).then(r => r.json()).then(console.log).catch(console.error);
