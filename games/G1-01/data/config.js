// UTF-8; dùng được với script thường, không cần fetch.
window.G101Config = {
  "gameId": "G1-01",
  "title": "Chuyến tàu từ vựng",
  "website": "VUI HỌC TIẾNG VIỆT CÙNG MI MI",
  "slogan": "Học thật vui – Chơi thật giỏi!",
  "grade": 3,
  "stages": [
    {
      "id": "NT",
      "count": 12,
      "groups": [
        "Người",
        "Đồ vật",
        "Hoạt động",
        "Địa điểm"
      ]
    },
    {
      "id": "TV",
      "count": 12,
      "groups": [
        "Người",
        "Đồ vật",
        "Hoạt động"
      ]
    }
  ],
  "colors": {
    "Người": "đỏ",
    "Đồ vật": "vàng",
    "Hoạt động": "xanh lá",
    "Địa điểm": "xanh dương"
  },
  "modes": {
    "sgk": "NT: 4 từ mẫu + 8 từ mở rộng, 3 mỗi nhóm; TV: đủ 12 từ SGK",
    "expanded": "NT: 3 mỗi nhóm; TV: 4 mỗi nhóm, lấy ngẫu nhiên không lặp trong chặng",
    "journey": "Hai chặng theo chế độ SGK; trao cúp, huy hiệu khi hoàn thành"
  },
  "scoring": {
    "firstUnaided": 10,
    "retryOrHint": 5,
    "wrong": 0,
    "max": 240,
    "stars": {
      "3": 0.9,
      "2": 0.7,
      "1": 0
    },
    "denominator": "24 từ đã hoàn thành; tử số là đúng lần đầu không gợi ý"
  },
  "idleSeconds": 30,
  "timeLimit": null,
  "storageKey": "mimi.G1-01.v2",
  "badge": "Lái tàu thông thái"
};
