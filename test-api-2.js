async function testApi() {
  const res = await fetch("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      message: "อยากไปเที่ยววัดโพธิ์ ต้องเดินทางยังไงครับ มีสถานที่ใกล้เคียงอะไรบ้าง", 
      history: [], 
      userLocation: { lat: 13.736717, lng: 100.523186 }, 
      destinationContext: null 
    })
  });
  if(res.ok) {
     const data = await res.json();
     console.log("RESPONSE:\n", data.response);
  } else {
     console.log("Error:", await res.text());
  }
}
testApi();
