const express = require('express');
const app = express();
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();


const mongoSanitize = require('express-mongo-sanitize');
const userRoutes = require('./routes/userRoutes');
const fileRoutes = require('./routes/fileRoutes');
const productRoutes = require('./routes/product');
const { authenticateToken, conditionalMiddleware } = require('./utl/jwtutl');

app.use(cors({ origin: '*' }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


const excludedRoutes = ['/userRoutes/login', '/userRoutes/register', '/fileRoutes/upload-multiple'];



app.use(conditionalMiddleware(authenticateToken, excludedRoutes));


app.use('/userRoutes', userRoutes);
app.use('/fileRoutes', fileRoutes);
app.use('/uploads', express.static('uploads'));
app.use('/products', productRoutes);
// ✅ ERROR HANDLER (should be last)
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;
const http = require('http');
const server = http.createServer(app);

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});