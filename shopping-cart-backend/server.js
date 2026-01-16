const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Đảm bảo thư mục uploads tồn tại để không bị lỗi khi lưu ảnh
const uploadDir = 'public/uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình lưu trữ ảnh
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Cấu hình để trình duyệt có thể xem ảnh qua URL: http://localhost:5000/uploads/...
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'admin', 
    password: '142006',
    database: 'shopping_cart2'
});

// API LẤY DANH SÁCH (Hiển thị sản phẩm)
app.get('/api/cart', (req, res) => {
    // Lấy thêm cột image_url
    db.query('SELECT * FROM cart_items', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// API THÊM SẢN PHẨM (Kèm ảnh)
app.post('/api/cart', upload.single('image'), (req, res) => {
    const { name, price, quantity } = req.body;
    // Nếu có file thì lưu đường dẫn, nếu không thì để null
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const query = 'INSERT INTO cart_items (name, price, quantity, image_url) VALUES (?, ?, ?, ?)';
    db.query(query, [name, price, quantity, imageUrl], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({
            id: result.insertId,
            name,
            price,
            quantity,
            image_url: imageUrl
        });
    });
});

// Các API Delete và Put giữ nguyên đường dẫn /api/cart/:id như của bạn...

app.listen(5000, () => {
    console.log('Server is running on port 5000');
});