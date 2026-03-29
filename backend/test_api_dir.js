const axios = require("axios");

async function testApi() {
  try {
    const resExp = await axios.get("http://localhost:5000/api/auth/directory/exporter");
    console.log("EXPORTERS FROM API:", resExp.data.length);
    
    const resImp = await axios.get("http://localhost:5000/api/auth/directory/importer");
    console.log("IMPORTERS FROM API:", resImp.data.length);
  } catch (err) {
    console.error("API ERROR:", err.message);
  }
}
testApi();
