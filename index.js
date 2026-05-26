// Bước 1: Gọi anh "cảnh sát giao thông" Express vào làm việc
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors"); 

// Cấp phép cho mọi tên miền được vào lấy dữ liệu (Giải quyết triệt để lỗi CORS)
app.use(cors()); 

// Lệnh cực kỳ quan trọng: Dạy cho Express cách đọc hiểu gói hàng (JSON) do Front-End gửi lên
app.use(express.json());

// Thay chuỗi bên dưới bằng Connection String của riêng bạn
const diaChiNhaKho = "mongodb://tubjonline:Linhkey123@ac-zmhhana-shard-00-00.8hp1t2r.mongodb.net:27017,ac-zmhhana-shard-00-01.8hp1t2r.mongodb.net:27017,ac-zmhhana-shard-00-02.8hp1t2r.mongodb.net:27017/?ssl=true&replicaSet=atlas-wma8u1-shard-0&authSource=admin&appName=Cluster0";

mongoose
  .connect(diaChiNhaKho)
  .then(function () {
    console.log("Tuyệt vời! Đã kết nối thành công với Database trên đám mây.");
  })
  .catch(function (loi) {
    console.error("Ôi hỏng, kết nối Database thất bại:", loi);
  });

// 1. THIẾT KẾ KHUÔN DỮ LIỆU (Schema)
const DichVuSchema = new mongoose.Schema({
  tenDichVu: { type: String, required: true }, 
  giaVe: { type: Number, required: true }, 
});

// 2. TẠO BẢNG (Model) TRONG DATABASE
const DichVu = mongoose.model("DichVu", DichVuSchema);

// 3. MỞ CỬA TIẾP NHẬN DỮ LIỆU (API POST)
app.post("/api/them-dich-vu", async function (yeuCau, phanHoi) {
  try {
    const thongTinMoi = yeuCau.body;
    const dichVuMoi = await DichVu.create(thongTinMoi);
    phanHoi.json({
      thongBao: "Thành công! Đã lưu dịch vụ vào Database.",
      duLieu: dichVuMoi,
    });
  } catch (loi) {
    phanHoi
      .status(400)
      .json({ thongBao: "Lỗi lưu dữ liệu!", chiTiet: loi.message });
  }
});

// API 1: Lấy danh sách (GET) 
app.get("/api/dich-vu", async function (yeuCau, phanHoi) {
  try {
    const danhSachDichVuThat = await DichVu.find({});
    phanHoi.json(danhSachDichVuThat);
  } catch (loi) {
    phanHoi
      .status(500)
      .json({ thongBao: "Lỗi xuất kho dữ liệu", chiTiet: loi.message });
  }
});

// API 3: Sửa thông tin dịch vụ (PUT)
app.put("/api/dich-vu/:id", async function (yeuCau, phanHoi) {
  try {
    const maDichVu = yeuCau.params.id; 
    const thongTinCapNhat = yeuCau.body; 

    const dichVuDaSua = await DichVu.findByIdAndUpdate(
      maDichVu,
      thongTinCapNhat,
      { new: true }
    );

    phanHoi.json({
      thongBao: "Tuyệt vời! Đã cập nhật giá vé mới thành công.",
      duLieu: dichVuDaSua,
    });
  } catch (loi) {
    phanHoi
      .status(400)
      .json({ thongBao: "Lỗi cập nhật!", chiTiet: loi.message });
  }
});

// API 4: Xóa dịch vụ (DELETE)
app.delete("/api/dich-vu/:id", async function (yeuCau, phanHoi) {
  try {
    const maDichVu = yeuCau.params.id;
    await DichVu.findByIdAndDelete(maDichVu);
    phanHoi.json({
      thongBao: "Đã xóa dịch vụ khỏi hệ thống vĩnh viễn!",
    });
  } catch (loi) {
    phanHoi
      .status(400)
      .json({ thongBao: "Lỗi khi xóa!", chiTiet: loi.message });
  }
});

// Bước 3: Khởi động máy chủ thích ứng với Đám mây
// Lấy cổng của Render cấp, nếu không có thì chạy cổng 8080
const cong = process.env.PORT || 8080; 
app.listen(cong, function () {
  console.log(`Tuyệt vời! Máy chủ đang chạy rầm rập tại cổng ${cong}`);
});