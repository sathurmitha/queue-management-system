const http = require("http");

const data = JSON.stringify({
  query: `
    query {
      getTokenByNumber(tokenNumber: "C-001") {
        id
        tokenNumber
        status
        queuePosition
        department {
          name
        }
      }
    }
  `
});

const req = http.request(
  {
    hostname: "localhost",
    port: 3000,
    path: "/api/graphql",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": data.length,
    },
  },
  (res) => {
    let body = "";
    res.on("data", (chunk) => (body += chunk));
    res.on("end", () => console.log(body));
  }
);

req.on("error", (e) => console.error(e));
req.write(data);
req.end();
