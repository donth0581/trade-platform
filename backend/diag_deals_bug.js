async function diag() {
  const impLogin = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "imp@test.com", password: "password123" })
  });
  const { token } = await impLogin.json();
  console.log("Token obtained.");

  const res = await fetch("http://localhost:5000/api/deals", {
    headers: { "Authorization": `Bearer ${token}` }
  });
  const text = await res.text();
  console.log("Response:", text);
}
diag();
