const req = async () => {
  const res = await fetch('http://localhost:3000/api/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTJhNjJiOGFjNjcwNDM5Y2I0NmZkODEiLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc4MTE2NzUwNn0.0_H5Fd0dlWxME20ezAQrPtiziIzJPW0YIAFuKIcg4ak'
    },
    body: JSON.stringify({
      query: `mutation {
        createToken(departmentId: "6a2a62b8ac670439cb46fd81") {
          id
          tokenNumber
          status
          estimatedWaitTime
        }
      }`
    })
  });
  console.log(JSON.stringify(await res.json(), null, 2));
};
req();
