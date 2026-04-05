export interface CustomLocation {
  id: string;
  lat: number;
  lng: number;
  shortName: string;
  shortNameEn?: string;
  innerIconUrl: string;
  imageUrl?: string;
  themeColor: string; // Hex code, e.g., "#FF5733"
  description?: string;
  descriptionEn?: string;
}

export const customLocations: CustomLocation[] = [
  {
    id: "custom_01",
    lat: 13.7402266, // ใส่_lat_1
    lng: 100.5255022, // ใส่_lng_1
    shortName: "จุดขึ้นรถวินมอเตอร์ไซค์",
    shortNameEn: "Motorcycle Taxi",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/5245/5245133.png", // ใส่_URL_รูปไอคอน_1
    imageUrl: "https://cdn.phototourl.com/free/2026-03-31-631b3c0e-9ddc-41f5-af4a-2d724d0c0f43.jpg",
    themeColor: "#ff3a86ff", // Example User Theme Color
    description: "วินจุฬาซอย 9 ด้านถนนพระราม 4 จุด CU Terrace",
    descriptionEn: "Win Chula Soi 9, on the Rama IV Road side, near CU Terrace"
  },
  {
    id: "custom_02",
    lat: 13.7415701, // ใส่_lat_2
    lng: 100.5257653, // ใส่_lng_2
    shortName: "จุดขึ้นรถวินมอเตอร์ไซค์",
    shortNameEn: "Motorcycle Taxi",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/5245/5245133.png", // ใส่_URL_รูปไอคอน_2
    imageUrl: "https://cdn.phototourl.com/free/2026-03-31-5818a72d-53b0-435d-a31e-8c21fba8e2f0.jpg",
    themeColor: "#ff3a86ff", // Example User Theme Color
    description: "วินจุฬาซอย 9 หน้าตึก CU I House",
    descriptionEn: "Win Chula Soi 9, in front of CU I House building"
  },
  {
    id: "custom_03",
    lat: 13.7368506, // ใส่_lat_2
    lng: 100.5249077, // ใส่_lng_2
    shortName: "จุดขึ้นรถวินมอเตอร์ไซค์",
    shortNameEn: "Motorcycle Taxi",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/5245/5245133.png", // ใส่_URL_รูปไอคอน_2
    imageUrl: "https://cdn.phototourl.com/free/2026-03-31-fd37b727-aae3-4222-97da-2f1d25136b03.jpg",
    themeColor: "#ff3a86ff", // Example User Theme Color
    description: "วิน ตลาดสามย่าน (จุฬาซอย 9 พระราม 4)",
    descriptionEn: "Win, Samyan Market (Chula Soi 9, Rama IV)"
  },
  {
    id: "custom_04",
    lat: 13.7364855, // ใส่_lat_2
    lng: 100.5292157, // ใส่_lng_2
    shortName: "อุโมงค์ข้ามฝั่งจุฬา",
    shortNameEn: "Chula Crossing Tunnel",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/14059/14059228.png", // ใส่_URL_รูปไอคอน_2
    imageUrl: "https://cdn.phototourl.com/free/2026-03-31-b8ce9d8e-b3b8-449f-a830-982fc7a1d1f4.jpg",
    themeColor: "#f6c822dc", // Example User Theme Color
    description: "ถนนพญาไท เชื่อมระหว่างฝั่งคณะวิทยาศาสตร์/หอประชุม กับฝั่งคณะนิเทศศาสตร์/คณะสถาปัตยกรรมศาสตร์",
    descriptionEn: "Phaya Thai Road connects the Faculty of Science/Auditorium side with the Faculty of Communication Arts/Faculty of Architecture side."
  },
  {
    id: "custom_05",
    lat: 13.7406585, // ใส่_lat_2
    lng: 100.5298252, // ใส่_lng_2
    shortName: "จุดขึ้นรถวินมอเตอร์ไซค์",
    shortNameEn: "Motorcycle Taxi",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/5245/5245133.png", // ใส่_URL_รูปไอคอน_2
    imageUrl: "https://cdn.phototourl.com/free/2026-04-01-b119e2c1-7ecf-4d33-a161-a86ee43a5bee.jpg",
    themeColor: "#ff3a86ff", // Example User Theme Color
    description: "วินหอพักนิสิต (หอใน) ถ.พญาไท",
    descriptionEn: "Win, student dormitory, Phaya Thai Road."
  },
  {
    id: "custom_06",
    lat: 13.7428842, // ใส่_lat_2
    lng: 100.5291932, // ใส่_lng_2
    shortName: "จุดขึ้นรถวินมอเตอร์ไซค์",
    shortNameEn: "Motorcycle Taxi",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/5245/5245133.png", // ใส่_URL_รูปไอคอน_2
    imageUrl: "https://cdn.phototourl.com/free/2026-04-01-71f836d2-76e8-4383-909c-90b19d73815c.jpg",
    themeColor: "#ff3a86ff", // Example User Theme Color
    description: "วินจุฬาซอย 2 ถนนพญาไท",
    descriptionEn: "Win Chula Soi 2, Phaya Thai Road"
  },
  {
    id: "custom_07",
    lat: 13.737938074278711, // ใส่_lat_2
    lng: 100.52646462129576, // ใส่_lng_2
    shortName: "ห้องน้ำ",
    shortNameEn: "Toilet",
    innerIconUrl: "https://cdn-icons-png.flaticon.com/128/6543/6543661.png", // ใส่_URL_รูปไอคอน_2
    imageUrl: "https://cdn.phototourl.com/free/2026-04-05-08feb171-5543-49ff-a155-281974c69d48.png",
    themeColor: "#1c51f0ff", // Example User Theme Color
    description: "ห้องน้ำสาธารณะ สนามกีฬาจุฬาลงกรณ์ มหาวิทยาลัย",
    descriptionEn: "Public restrooms at Chulalongkorn University Stadium"
  }

];
