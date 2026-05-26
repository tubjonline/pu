// Bước 1: Gọi anh "cảnh sát giao thông" Express vào làm việc
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors"); // THÊM DÒNG NÀY
app.use(cors()); // Cấp phép cho mọi tên miền được vào lấy dữ liệu

app.use(cors({ origin: "*" }));
app.use(express.json());
// Thay chuỗi bên dưới bằng Connection String của riêng bạn (nhớ đổi mật khẩu)
const diaChiNhaKho =
  "mongodb://tubjonline:Linhkey123@ac-zmhhana-shard-00-00.8hp1t2r.mongodb.net:27017,ac-zmhhana-shard-00-01.8hp1t2r.mongodb.net:27017,ac-zmhhana-shard-00-02.8hp1t2r.mongodb.net:27017/?ssl=true&replicaSet=atlas-wma8u1-shard-0&authSource=admin&appName=Cluster0";

mongoose
  .connect(diaChiNhaKho)
  .then(function () {
    console.log("Tuyệt vời! Đã kết nối thành công với Database trên đám mây.");
  })
  .catch(function (loi) {
    console.error("Ôi hỏng, kết nối Database thất bại:", loi);
  });
// Lệnh cực kỳ quan trọng: Dạy cho Express cách đọc hiểu gói hàng (JSON) do Front-End gửi lên
app.use(express.json());

// 1. THIẾT KẾ KHUÔN DỮ LIỆU (Schema)
const DichVuSchema = new mongoose.Schema({
  tenDichVu: { type: String, required: true }, // Bắt buộc phải có tên
  giaVe: { type: Number, required: true }, // Bắt buộc phải có giá (và phải là số)
});

// 2. TẠO BẢNG (Model) TRONG DATABASE
// Hệ thống sẽ tự tạo một khu vực tên là "dichvus" trong nhà kho
const DichVu = mongoose.model("DichVu", DichVuSchema);

// 3. MỞ CỬA TIẾP NHẬN DỮ LIỆU (API POST)
app.post("/api/them-dich-vu", async function (yeuCau, phanHoi) {
  try {
    // Bước A: Mở gói hàng Front-End gửi tới
    const thongTinMoi = yeuCau.body;

    // Bước B: Kiểm tra với Khuôn dữ liệu và lưu thẳng vào MongoDB
    const dichVuMoi = await DichVu.create(thongTinMoi);

    // Bước C: Báo cáo thành công cho Front-End
    phanHoi.json({
      thongBao: "Thành công! Đã lưu dịch vụ vào Database.",
      duLieu: dichVuMoi,
    });
  } catch (loi) {
    // Nếu gửi thiếu dữ liệu hoặc sai định dạng, chặn lại ngay
    phanHoi
      .status(400)
      .json({ thongBao: "Lỗi lưu dữ liệu!", chiTiet: loi.message });
  }
});
// API 1: Lấy danh sách (GET) - Đã nâng cấp lấy từ Database
app.get("/api/dich-vu", async function (yeuCau, phanHoi) {
  try {
    // Gọi lệnh find() của Mongoose.
    // Dấu ngoặc nhọn {} để trống nghĩa là "Lấy tất cả hàng hóa không chừa lại gì"
    const danhSachDichVuThat = await DichVu.find({});

    // Gửi trả gói hàng đó ra cho Front-End
    phanHoi.json(danhSachDichVuThat);
  } catch (loi) {
    phanHoi
      .status(500)
      .json({ thongBao: "Lỗi xuất kho dữ liệu", chiTiet: loi.message });
  }
});
// API 3: Sửa thông tin dịch vụ (PUT)
// Chú ý chữ ":id" trên đường link - Đây là một cái "phễu" để hứng mã dịch vụ
app.put("/api/dich-vu/:id", async function (yeuCau, phanHoi) {
  try {
    const maDichVu = yeuCau.params.id; // Lấy cái mã ID từ đường link
    const thongTinCapNhat = yeuCau.body; // Lấy dữ liệu mới cần sửa từ gói hàng gửi lên

    // Lệnh của Mongoose: Tìm đúng cái ID đó và đè thông tin mới lên
    // { new: true } giúp trả về dữ liệu sau khi đã sửa xong, thay vì dữ liệu cũ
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

    // Lệnh của Mongoose: Tìm đúng ID và xóa sổ nó khỏi nhà kho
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
// Bước 3: Khởi động máy chủ, yêu cầu nó liên tục lắng nghe ở "cửa" số 3000
const cong = 8080;
app.listen(cong, function () {
  console.log(`Tuyệt vời! Máy chủ đang chạy rầm rập tại cổng ${cong}`);
});
