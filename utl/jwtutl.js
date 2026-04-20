const jwt = require('jsonwebtoken');
const Globals = require('../config/global');

const generateToken = (payload) => {
    const secretKey = Globals.JWT_SECRET;
    const options = {
        expiresIn: '12h',//expiry time
    };
    const token = jwt.sign(payload, secretKey, options);
    return token;
}
var fixedkey = Globals.tokenNumber

function encrypt(str) {
    let result = '';
    for (let i = 0; i < str.length; i++) {
        let charCode = str.charCodeAt(i);
        if (charCode >= 65 && charCode <= 90) { // uppercase letters (A-Z)
            result += String.fromCharCode((charCode - 65 + fixedkey[i % fixedkey.length]) % 26 + 65);
        } else if (charCode >= 97 && charCode <= 122) { // lowercase letters (a-z)
            result += String.fromCharCode((charCode - 97 + fixedkey[i % fixedkey.length]) % 26 + 97);
        } else {
            result += str[i]; // non-alphabetic characters remain unchanged
        }
    }

    return result; // Return both encrypted string and fixed key
}

function decrypt(str, key) {
    let result = '';
    for (let i = 0; i < str.length; i++) {
        let charCode = str.charCodeAt(i);
        if (charCode >= 65 && charCode <= 90) { // uppercase letters (A-Z)
            result += String.fromCharCode((charCode - 65 - key[i % key.length] + 26) % 26 + 65);
        } else if (charCode >= 97 && charCode <= 122) { // lowercase letters (a-z)
            result += String.fromCharCode((charCode - 97 - key[i % key.length] + 26) % 26 + 97);
        } else {
            result += str[i]; // non-alphabetic characters remain unchanged
        }
    }
    return result;
}

///authorizationtoken

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];

    console.log(authHeader, 'authHeader');

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Token missing"
        });
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(token, Globals.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        req.userPayload = user;
        next();
    });
}

function conditionalMiddleware(middleware, excludedRoutes) {
    return function (req, res, next) {
        console.log(req.path, excludedRoutes.includes(req.path));
        if (excludedRoutes.includes(req.path)) {
            next();
        } else {
            // console.log(req?.headers, "Header");
            middleware(req, res, next);
        }
    };
}


// app.use(conditionalMiddleware(authenticateToken(), excludedRoutes));
module.exports = {
    generateToken,
    encrypt,
    decrypt,
    authenticateToken,
    conditionalMiddleware,
    fixedkey
};