// Define model associations
import { MySQLUser } from './User.js';
import { Payment } from './Payment.js';
import { sequelize } from '../../config/db/sequelize.js';

// Only set up associations if MySQL is configured
if (sequelize) {
    // User has many Payments
    MySQLUser.hasMany(Payment, {
        foreignKey: 'userId',
        as: 'payments',
    });

    // Payment belongs to User
    Payment.belongsTo(MySQLUser, {
        foreignKey: 'userId',
        as: 'user',
    });
}

export { MySQLUser, Payment };
