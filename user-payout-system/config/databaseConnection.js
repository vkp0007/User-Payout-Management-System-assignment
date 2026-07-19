import mongoose from "mongoose";

const databaseConnection = async () => {

    try {

        const { MONGODB_URI, DB_NAME } = process.env;

        const connection = await mongoose.connect(
            MONGODB_URI,
            {
                dbName: DB_NAME
            }
        );

        console.log(
            `Database connected successfully: ${connection.connection.host}`
        );

    } catch (error) {

        console.error(
            `Database connection failed: ${error.message}`
        );

        process.exit(1);

    }

};

export { databaseConnection };