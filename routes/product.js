const router = require('express').Router();
const connection = require('../config/db');


router.get('/products', (req, res) => {

    let { page = 1, limit = 10, search = '', sort = 'id', order = 'DESC' } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;

    const offset = (page - 1) * limit;

    // 🔐 SAFE SORT FIELDS (IMPORTANT)
    const allowedSort = ['id', 'name', 'price', 'quantity'];

    if (!allowedSort.includes(sort)) {
        sort = 'id';
    }

    order = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const searchValue = `%${search}%`;

    const query = `
        SELECT * FROM product_items
        WHERE name LIKE ?
        ORDER BY ${sort} ${order}
        LIMIT ? OFFSET ?
    `;

    connection.query(query, [searchValue, limit, offset], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'DB Error' });
        }

        connection.query(
            `SELECT COUNT(*) AS total FROM product_items WHERE name LIKE ?`,
            [searchValue],
            (err2, countResult) => {

                if (err2) {
                    return res.status(500).json({ message: 'Count Error' });
                }

                const total = countResult[0].total;

                res.json({
                    success: true,
                    data: results,
                    pagination: {
                        total,
                        page,
                        limit,
                        totalPages: Math.ceil(total / limit)
                    }
                });
            }
        );
    });
});



router.get('/products/:id', (req, res) => {
    const { id } = req.params;

    connection.query(
        `SELECT * FROM product_items WHERE id = ${id}`,
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'DB Error' });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: 'Product not found' });
            }

            res.json({
                success: true,
                data: results[0]
            });
        }
    );
});



router.post('/AddProducts', (req, res) => {
    console.log(req.userPayload, 'userPayload');
    const { name, description, price, quantity } = req.body;

    connection.query(
        `INSERT INTO product_items (name, description, price, quantity) VALUES ('${name}', '${description}', ${price}, ${quantity})`,
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Insert failed' });
            }

            res.status(201).json({
                success: true,
                message: 'Product created',
                productId: result.insertId
            });
        }
    );
});



router.put('/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, description, price, quantity } = req.body;

    connection.query(
        `UPDATE product_items SET name='${name}', description='${description}', price=${price}, quantity=${quantity} WHERE id=${id}`,
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Update failed' });
            }

            res.json({
                success: true,
                message: 'Product updated'
            });
        }
    );
});



router.delete('/products/:id', (req, res) => {
    const { id } = req.params;

    connection.query(
        `DELETE FROM product_items WHERE id = ${id}`,
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Delete failed' });
            }

            res.json({
                success: true,
                message: 'Product deleted'
            });
        }
    );
});

module.exports = router;