 const mysql = require('mysql');


    const mysqlSetting = {
    host: 'localhost',
    user: 'root',
    password: '',
    port: 3306,
    database: 'test',
    multipleStatements: true,
    dateStrings: true
};

const connection=mysql.createPool(mysqlSetting);

module.exports=connection;
 