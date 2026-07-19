import User from "../models/User.js";
import Wallet from "../models/Wallet.js";

class UserService {

    async createUser(data) {

        const { name, email } = data;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error("User already exists");
        }

        const user = await User.create({
            name,
            email
        });

        await Wallet.create({
            userId: user._id
        });

        return user;
    }

}

export default new UserService();