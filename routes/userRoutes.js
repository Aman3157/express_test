const router = require('express').Router();
const connection = require('../config/db');
const { generateToken } = require('../utl/jwtutl');
const bcrypt = require('bcrypt');


// ✅ REGISTER API
router.post('/register', async (req, res) => {
    try {
        console.log(req.body,'bodyPart');
        const { user_name, email, password,role } = req.body;

        // check user already exists
        connection.query(
            `SELECT * FROM user_registration WHERE email = '${email}'`,
            async (err, results) => {
                if (err) {
                    return res.status(500).json({ message: 'DB Error' });
                }

                if (results.length > 0) {
                    return res.status(400).json({ message: 'User already exists' });
                }

                // hash password
                const hashedPassword = await bcrypt.hash(password, 10);

                // insert user
                connection.query(
                    `INSERT INTO user_registration (user_name, email, password, role) VALUES ('${user_name}', '${email}', '${hashedPassword}', '${role}')`,
                    (err, result) => {
                        console.log(err)
                        if (err) {
                            return res.status(500).json({ message: 'Insert failed' });
                        }

                        res.json({
                            success: true,
                            message: 'User registered successfully'
                        });
                    }
                );
            }
        );
    } catch (error) {
        logger.error('Registration error:', error);
        res.status(500).json({ message: error.message });
    }
});


// ✅ LOGIN API
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    connection.query(
        `SELECT * FROM user_registration WHERE email = '${email}'`,
        async (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'DB Error' });
            }

            if (results.length === 0) {
                return res.status(400).json({ message: 'User not found' });
            }

            const user = results[0];

            // compare password
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid password' });
            }

            // generate token
            const token = generateToken({
                id: user.id,
                email: user.email,
                role: user.role
            });

            res.json({
                success: true,
                token
            });
        }
    );
});


// ✅ GET USERS
router.get('/users', (req, res) => {
    connection.query('SELECT id, user_name, email,role FROM user_registration', (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'DB Error' });
        }

        res.json({
            success: true,
            data: results
        });
    });
});

module.exports = router;